import type { Capture, ExportEnvelope } from '../types/capture'

const STORAGE_KEY = 'mobile_capture_v1'

function readAll(): Capture[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return JSON.parse(raw) as Capture[]
  } catch {
    return []
  }
}

function writeAll(captures: Capture[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(captures))
}

export const storage = {
  getAll(): Capture[] {
    return readAll().sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
  },

  getById(id: string): Capture | undefined {
    return readAll().find((c) => c.id === id)
  },

  save(capture: Capture): void {
    const all = readAll()
    const idx = all.findIndex((c) => c.id === capture.id)
    if (idx === -1) {
      all.push(capture)
    } else {
      all[idx] = capture
    }
    writeAll(all)
  },

  delete(id: string): void {
    writeAll(readAll().filter((c) => c.id !== id))
  },

  deleteMany(ids: string[]): void {
    const set = new Set(ids)
    writeAll(readAll().filter((c) => !set.has(c.id)))
  },

  buildExport(captures: Capture[]): ExportEnvelope {
    return {
      captures: captures.map((c) => ({
        id: c.id,
        source: c.source,
        rawStakeholderName: c.rawStakeholderName,
        rawOrganization: c.rawOrganization,
        rawProjectName: c.rawProjectName,
        interactionType: c.interactionType,
        notes: c.notes,
        stanceChange: c.stanceChange,
        nextAction: c.nextAction,
        summary: c.summary,
        occurredAt: c.occurredAt,
        createdAt: c.createdAt,
      })),
    }
  },

  downloadJson(envelope: ExportEnvelope): void {
    const blob = new Blob([JSON.stringify(envelope, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const date = new Date().toISOString().slice(0, 10)
    a.download = `captures-${date}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  },
}
