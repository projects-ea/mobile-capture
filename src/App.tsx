import { useState } from 'react'
import { useCaptures } from './hooks/useCaptures'
import { CaptureForm } from './components/CaptureForm'
import { CaptureList } from './components/CaptureList'
import type { Capture } from './types/capture'

type View =
  | { name: 'list' }
  | { name: 'edit'; captureId: string; isNew: boolean }

export default function App() {
  const [view, setView] = useState<View>({ name: 'list' })
  const { captures, create, save, remove, exportAndOptionallyDelete } = useCaptures()

  function handleNew() {
    const c = create()
    setView({ name: 'edit', captureId: c.id, isNew: true })
  }

  function handleEdit(id: string) {
    setView({ name: 'edit', captureId: id, isNew: false })
  }

  function handleSave(capture: Capture) {
    save(capture)
  }

  function handleDelete(id: string) {
    remove(id)
    setView({ name: 'list' })
  }

  // ── Edit view ──────────────────────────────────────────────────────────────
  if (view.name === 'edit') {
    const capture = captures.find((c) => c.id === view.captureId)
    if (!capture) {
      setView({ name: 'list' })
      return null
    }
    return (
      <CaptureForm
        key={capture.id}
        capture={capture}
        isNew={view.isNew}
        onSave={handleSave}
        onDelete={handleDelete}
        onBack={() => setView({ name: 'list' })}
      />
    )
  }

  // ── List view ──────────────────────────────────────────────────────────────
  return (
    <CaptureList
      captures={captures}
      onNew={handleNew}
      onEdit={handleEdit}
      onExport={exportAndOptionallyDelete}
    />
  )
}
