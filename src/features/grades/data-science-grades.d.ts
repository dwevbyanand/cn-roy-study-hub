import type { GradeInput, GradeResult } from './types'
import type { ManagementCourse } from './management-grades'

export interface DataScienceCourse extends ManagementCourse {
  credits: number
}

export const PYTHON_SCT_BONUS_MAX: number

export const dataScienceCourses: DataScienceCourse[]

export const dataScienceFormulas: Record<string, string>

export function predictDataScienceGrade(
  course: DataScienceCourse,
  input: GradeInput
): GradeResult
