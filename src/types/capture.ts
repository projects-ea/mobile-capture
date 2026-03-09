export type InteractionType =
  | 'chat'
  | 'lunch'
  | 'coffee'
  | 'informal_meeting'
  | 'formal_meeting'
  | 'email'
  | 'phone_im'
  | 'other'

export type CaptureStatus = 'draft' | 'ready'

export interface Capture {
  id: string                   // crypto.randomUUID()
  source: 'iphone_capture'
  status: CaptureStatus

  // Core fields (above fold)
  rawStakeholderName: string
  rawOrganization: string
  rawProjectName: string
  interactionType: InteractionType
  occurredAt: string           // ISO 8601
  notes: string

  // Extended fields (below fold)
  stanceChange: string
  nextAction: string
  summary: string

  createdAt: string            // ISO 8601, set once on creation
  updatedAt: string            // ISO 8601, updated on every save
}

/** The shape written to the exported JSON file */
export interface ExportEnvelope {
  captures: ExportedCapture[]
}

export interface ExportedCapture {
  id: string
  source: 'iphone_capture'
  rawStakeholderName: string
  rawOrganization: string
  rawProjectName: string
  interactionType: InteractionType
  notes: string
  stanceChange: string
  nextAction: string
  summary: string
  occurredAt: string
  createdAt: string
}

/** Display labels for the type selector */
export const INTERACTION_TYPE_LABELS: Record<InteractionType, string> = {
  chat: 'Chat',
  lunch: 'Lunch',
  coffee: 'Coffee',
  informal_meeting: 'Informal',
  formal_meeting: 'Formal',
  email: 'Email',
  phone_im: 'Phone/IM',
  other: 'Other',
}

export const INTERACTION_TYPES = Object.keys(
  INTERACTION_TYPE_LABELS,
) as InteractionType[]
