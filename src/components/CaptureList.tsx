import { useState } from 'react'
import type { Capture } from '../types/capture'
import { CaptureCard } from './CaptureCard'

interface Props {
  captures: Capture[]
  onNew: () => void
  onEdit: (id: string) => void
  onExport: (deleteAfter: boolean) => number
}

type ExportState =
  | { phase: 'idle' }
  | { phase: 'confirm-clear'; count: number }

export function CaptureList({ captures, onNew, onEdit, onExport }: Props) {
  const [exportState, setExportState] = useState<ExportState>({ phase: 'idle' })

  function handleExport() {
    if (captures.length === 0) return
    const count = onExport(false) // download only, no delete yet
    setExportState({ phase: 'confirm-clear', count })
  }

  function handleClear(yes: boolean) {
    if (yes) onExport(true) // re-export + delete (idempotent download)
    setExportState({ phase: 'idle' })
  }

  const readyCount = captures.filter((c) => c.status === 'ready').length
  const draftCount = captures.length - readyCount

  return (
    <div className="flex flex-col min-h-dvh bg-zinc-900">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center justify-between px-4 py-4">
          <h1 className="text-lg font-semibold text-zinc-100">Captures</h1>
          <button
            onClick={onNew}
            className="flex items-center gap-1 bg-blue-600 active:bg-blue-500 text-white text-sm font-semibold px-4 py-2.5 rounded-xl min-h-[44px]"
          >
            <PlusIcon />
            New
          </button>
        </div>

        {/* Summary bar + export */}
        {captures.length > 0 && (
          <div className="flex items-center justify-between px-4 pb-3 gap-3">
            <p className="text-xs text-zinc-500">
              {captures.length} capture{captures.length !== 1 ? 's' : ''}
              {readyCount > 0 && (
                <span className="text-emerald-500 ml-1.5">· {readyCount} ready</span>
              )}
              {draftCount > 0 && (
                <span className="text-zinc-600 ml-1.5">· {draftCount} draft</span>
              )}
            </p>
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 active:text-zinc-200 border border-zinc-700 active:border-zinc-500 px-3 py-1.5 rounded-lg min-h-[36px]"
            >
              <ExportIcon />
              Export JSON
            </button>
          </div>
        )}
      </header>

      {/* Clear-after-export banner */}
      {exportState.phase === 'confirm-clear' && (
        <div className="mx-4 mt-4 p-4 rounded-xl bg-zinc-800 border border-zinc-700 space-y-3">
          <p className="text-sm text-zinc-200 font-medium">
            Exported {exportState.count} capture{exportState.count !== 1 ? 's' : ''}.
          </p>
          <p className="text-sm text-zinc-400">
            Clear them from this device?
          </p>
          <div className="flex gap-2 pt-1">
            <button
              onClick={() => handleClear(true)}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-red-300 bg-red-950/50 border border-red-900/50 active:bg-red-950/80 min-h-[44px]"
            >
              Clear
            </button>
            <button
              onClick={() => handleClear(false)}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-zinc-300 bg-zinc-700 active:bg-zinc-600 min-h-[44px]"
            >
              Keep
            </button>
          </div>
        </div>
      )}

      {/* List */}
      {captures.length === 0 ? (
        <EmptyState onNew={onNew} />
      ) : (
        <div className="flex-1 divide-y divide-zinc-800/70">
          {captures.map((c) => (
            <CaptureCard key={c.id} capture={c} onClick={() => onEdit(c.id)} />
          ))}
        </div>
      )}
    </div>
  )
}

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-5 px-8 py-16 text-center">
      <div className="w-14 h-14 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center">
        <NoteIcon />
      </div>
      <div className="space-y-1.5">
        <p className="text-zinc-300 font-semibold">No captures yet</p>
        <p className="text-zinc-600 text-sm">
          Tap New to log your first interaction
        </p>
      </div>
      <button
        onClick={onNew}
        className="bg-blue-600 active:bg-blue-500 text-white text-sm font-semibold px-6 py-3 rounded-xl min-h-[44px]"
      >
        + New capture
      </button>
    </div>
  )
}

// ── Icons ─────────────────────────────────────────────────────────────────────

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

function ExportIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  )
}

function NoteIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#52525b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  )
}
