import type { GradeInput, GradeResult } from './types'

export interface TargetMarksResult {
  // Minimum marks (in hundredths) that reach the target. Missing when the
  // target cannot be reached even with 100 marks.
  marks?: number
  result?: GradeResult
  // Result at 100 marks, returned only when the target is unreachable.
  maximum?: GradeResult
}

export function findTargetMarks(
  predict: (input: GradeInput) => GradeResult,
  input: GradeInput,
  assessment: 'final' | 'quiz2',
  targetPoints: number
): TargetMarksResult
