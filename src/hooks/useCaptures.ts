import { useState, useCallback } from 'react'
import type { Capture, InteractionType } from '../types/capture'
import { storage } from '../services/storage'
import { generateUUID } from '../utils/uuid'

function newCapture(): Capture {
  const now = new Date().toISOString()
  return {
    id: generateUUID(),
    source: 'iphone_capture',
    status: 'draft',
    rawStakeholderName: '',
    rawOrganization: '',
    rawProjectName: '',
    interactionType: 'chat' as InteractionType,
    occurredAt: now,
    notes: '',
    stanceChange: '',
    nextAction: '',
    summary: '',
    createdAt: now,
    updatedAt: now,
  }
}

export function useCaptures() {
  const [captures, setCaptures] = useState<Capture[]>(() => storage.getAll())

  const refresh = useCallback(() => {
    setCaptures(storage.getAll())
  }, [])

  const create = useCallback((): Capture => {
    const c = newCapture()
    storage.save(c)
    setCaptures(storage.getAll())
    return c
  }, [])

  const save = useCallback((capture: Capture) => {
    const updated: Capture = {
      ...capture,
      updatedAt: new Date().toISOString(),
    }
    storage.save(updated)
    setCaptures(storage.getAll())
  }, [])

  const remove = useCallback((id: string) => {
    storage.delete(id)
    setCaptures(storage.getAll())
  }, [])

  const exportAndOptionallyDelete = useCallback(
    (deleteAfter: boolean) => {
      const all = storage.getAll()
      const envelope = storage.buildExport(all)
      storage.downloadJson(envelope)
      if (deleteAfter) {
        storage.deleteMany(all.map((c) => c.id))
        setCaptures([])
      }
      return all.length
    },
    [],
  )

  return { captures, refresh, create, save, remove, exportAndOptionallyDelete }
}
