import { useState, useEffect, useRef } from 'react'
import type { Capture, InteractionType } from '../types/capture'
import { INTERACTION_TYPES, INTERACTION_TYPE_LABELS } from '../types/capture'

interface Props {
  capture: Capture
  isNew: boolean
  onSave: (capture: Capture) => void
  onDelete: (id: string) => void
  onBack: () => void
}

// Convert ISO string → value for <input type="datetime-local">
function toDatetimeLocal(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
    `T${pad(d.getHours())}:${pad(d.getMinutes())}`
  )
}

// Convert datetime-local value → ISO string (browser parses as local time)
function fromDatetimeLocal(value: string): string {
  return new Date(value).toISOString()
}

export function CaptureForm({ capture, isNew, onSave, onDelete, onBack }: Props) {
  const [form, setForm] = useState<Capture>({ ...capture })
  const [expanded, setExpanded] = useState(false)
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Debounced auto-save on every form change
  useEffect(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => onSave(form), 600)
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [form]) // eslint-disable-line react-hooks/exhaustive-deps

  function update<K extends keyof Capture>(field: K, value: Capture[K]) {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  function handleBack() {
    // Flush any pending save
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current)
      saveTimerRef.current = null
    }
    const isEmpty =
      !form.rawStakeholderName.trim() &&
      !form.rawOrganization.trim() &&
      !form.rawProjectName.trim() &&
      !form.notes.trim()
    if (isNew && isEmpty) {
      onDelete(form.id)
    } else {
      onSave(form)
    }
    onBack()
  }

  function handleDelete() {
    onDelete(form.id)
    onBack()
  }

  function toggleStatus() {
    update('status', form.status === 'draft' ? 'ready' : 'draft')
  }

  const isDraft = form.status === 'draft'

  return (
    <div className="flex flex-col min-h-dvh bg-zinc-900">
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 px-4 py-3 bg-zinc-900 border-b border-zinc-800">
        <button
          onClick={handleBack}
          className="flex items-center gap-1.5 text-zinc-400 active:text-zinc-200 min-h-[44px] pr-3"
          aria-label="Back"
        >
          <ChevronLeft />
          <span className="text-sm">Captures</span>
        </button>

        <button
          onClick={toggleStatus}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
            isDraft
              ? 'bg-zinc-700 text-zinc-300 active:bg-zinc-600'
              : 'bg-emerald-800 text-emerald-200 active:bg-emerald-700'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${isDraft ? 'bg-zinc-400' : 'bg-emerald-400'}`} />
          {isDraft ? 'Draft' : 'Ready'}
        </button>
      </header>

      {/* Form */}
      <div className="flex-1 px-4 pt-5 pb-10 space-y-5">
        {/* Stakeholder name */}
        <Field label="Stakeholder name">
          <TextInput
            value={form.rawStakeholderName}
            onChange={(v) => update('rawStakeholderName', v)}
            placeholder="Full name"
            autoFocus={isNew}
          />
        </Field>

        {/* Organization */}
        <Field label="Organization">
          <TextInput
            value={form.rawOrganization}
            onChange={(v) => update('rawOrganization', v)}
            placeholder="Team or company"
          />
        </Field>

        {/* Project */}
        <Field label="Project">
          <TextInput
            value={form.rawProjectName}
            onChange={(v) => update('rawProjectName', v)}
            placeholder="Project name"
          />
        </Field>

        {/* Type */}
        <Field label="Type">
          <div className="grid grid-cols-4 gap-1.5">
            {INTERACTION_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => update('interactionType', t as InteractionType)}
                className={`py-2 px-1 rounded-lg text-xs font-medium leading-tight text-center transition-colors ${
                  form.interactionType === t
                    ? 'bg-blue-600 text-white'
                    : 'bg-zinc-800 text-zinc-400 border border-zinc-700 active:bg-zinc-700'
                }`}
              >
                {INTERACTION_TYPE_LABELS[t]}
              </button>
            ))}
          </div>
        </Field>

        {/* When */}
        <Field label="When">
          <input
            type="datetime-local"
            value={toDatetimeLocal(form.occurredAt)}
            onChange={(e) =>
              e.target.value && update('occurredAt', fromDatetimeLocal(e.target.value))
            }
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-zinc-100 text-base focus:outline-none focus:border-blue-500 min-h-[44px] appearance-none"
          />
        </Field>

        {/* Notes */}
        <Field label="Notes">
          <textarea
            value={form.notes}
            onChange={(e) => update('notes', e.target.value)}
            placeholder="What happened? What did you learn?"
            rows={4}
            className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-zinc-100 text-base placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 resize-none"
          />
        </Field>

        {/* Fold toggle */}
        <button
          onClick={() => setExpanded((v) => !v)}
          className="flex items-center gap-2 text-sm text-zinc-400 active:text-zinc-200 py-1 -mt-1"
        >
          <ChevronIcon expanded={expanded} />
          {expanded ? 'Fewer fields' : 'More fields'}
        </button>

        {/* Below-fold fields */}
        {expanded && (
          <div className="space-y-5 pt-1 border-t border-zinc-800">
            <Field label="Stance change">
              <TextInput
                value={form.stanceChange}
                onChange={(v) => update('stanceChange', v)}
                placeholder="Any observed shift…"
              />
            </Field>

            <Field label="Next action">
              <TextInput
                value={form.nextAction}
                onChange={(v) => update('nextAction', v)}
                placeholder="What to do next…"
              />
            </Field>

            <Field label="Summary">
              <TextInput
                value={form.summary}
                onChange={(v) => update('summary', v)}
                placeholder="One-line summary…"
              />
            </Field>
          </div>
        )}

        {/* Save + Delete */}
        <div className="pt-4 border-t border-zinc-800 space-y-3">
          <button
            onClick={handleBack}
            className="w-full py-3 rounded-xl text-white bg-blue-600 active:bg-blue-500 text-sm font-semibold min-h-[44px]"
          >
            Save
          </button>
          <button
            onClick={handleDelete}
            className="w-full py-3 rounded-xl text-red-400 border border-red-900/50 bg-red-950/30 text-sm font-medium active:bg-red-950/60 min-h-[44px]"
          >
            Delete capture
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider px-1">
        {label}
      </label>
      {children}
    </div>
  )
}

function TextInput({
  value,
  onChange,
  placeholder,
  autoFocus,
}: {
  value: string
  onChange: (v: string) => void
  placeholder?: string
  autoFocus?: boolean
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      autoFocus={autoFocus}
      className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-zinc-100 text-base placeholder:text-zinc-600 focus:outline-none focus:border-blue-500 min-h-[44px]"
    />
  )
}

function ChevronLeft() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
}

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}
