import type { GradeInput, GradeResult } from './types'

export interface ManagementGrade {
  minimum: number
  letter: string
  points: number
}

export interface ManagementCourse {
  id: string
  name: string
  level: string
  formula: string
}

export const managementGrades: ManagementGrade[]

export const managementCourses: ManagementCourse[]

export const managementFormulas: Record<string, string>

export function predictManagementGrade(
  course: ManagementCourse,
  input: GradeInput
): GradeResult
