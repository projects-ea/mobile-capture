import type { Capture } from '../types/capture'
import { INTERACTION_TYPE_LABELS } from '../types/capture'

interface Props {
  capture: Capture
  onClick: () => void
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const isToday = d.toDateString() === now.toDateString()
  if (isToday) {
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  }
  const isThisYear = d.getFullYear() === now.getFullYear()
  return d.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
    ...(isThisYear ? {} : { year: 'numeric' }),
  })
}

function firstLine(notes: string): string {
  return notes.split('\n')[0].trim()
}

export function CaptureCard({ capture, onClick }: Props) {
  const isDraft = capture.status === 'draft'
  const preview = firstLine(capture.notes)
  const typeLabel = INTERACTION_TYPE_LABELS[capture.interactionType]

  return (
    <button
      onClick={onClick}
      className="w-full text-left px-4 py-4 active:bg-zinc-800/70 transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        {/* Left: name + meta + preview */}
        <div className="flex-1 min-w-0 space-y-0.5">
          <p className="text-zinc-100 font-semibold text-base leading-snug truncate">
            {capture.rawStakeholderName || <span className="text-zinc-500 font-normal italic">Unnamed</span>}
          </p>

          <p className="text-zinc-400 text-sm truncate">
            {[capture.rawOrganization, typeLabel]
              .filter(Boolean)
              .join(' · ')}
          </p>

          <p className="text-zinc-500 text-xs">
            {formatDate(capture.occurredAt)}
          </p>

          {preview ? (
            <p className="text-zinc-500 text-sm truncate pt-0.5">{preview}</p>
          ) : null}
        </div>

        {/* Right: status badge */}
        <div className="pt-0.5 shrink-0">
          {isDraft ? (
            <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-zinc-800 text-zinc-400 border border-zinc-700">
              Draft
            </span>
          ) : (
            <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-900/60 text-emerald-300 border border-emerald-800/60">
              Ready
            </span>
          )}
        </div>
      </div>
    </button>
  )
}
