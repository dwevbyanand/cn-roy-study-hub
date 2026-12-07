// Shared types for the grade calculation modules.

export interface GradeInput {
  eligibilityAverage: number
  // null means the quiz was missed / not attempted.
  quizzes: (number | null)[]
  // null means the end term was missed.
  final: number | null
  finalAbsent?: boolean
  gaa?: number | null
  bonus?: number
  programmingWeeks?: number[]
  // null means the OPPE was missed.
  oppe?: (number | null)[]
  sct?: boolean
  carriedEligibility?: boolean
  repeatRequiresEligibility?: boolean
}

export interface GradeResult {
  total?: number
  base?: number
  letter?: string
  points?: number
  status?: string
  credits?: number
  appliedBonus?: number
  needsGaa?: boolean
  [key: string]: unknown
}
