export const YOUTUBE_CHANNEL = 'https://www.youtube.com/@cn-roy/videos'

// NOTE: this playlist id looks truncated (YouTube playlist ids are normally 34
// characters long). Replace it with the full id from the playlist URL.
export const GA_PLAYLIST_ID = 'PLKcYWlrDGteE'
export const GA_PLAYLIST_URL = `https://www.youtube.com/playlist?list=${GA_PLAYLIST_ID}`

export type DegreeKey = 'ds' | 'mg'
export type Level = 'Foundation' | 'Diploma' | 'Degree'

export const degrees: Record<DegreeKey, string> = {
  ds: 'Data Science and Applications',
  mg: 'Management and Data Science',
}

export const noteDegrees: Record<string, string> = {
  ...degrees,
  both: 'Both degrees',
}

export const levels: Level[] = ['Foundation', 'Diploma', 'Degree']

export const paperExams = {
  quiz1: 'Quiz 1',
  quiz2: 'Quiz 2',
  'end-term': 'End Term',
} as const

export const STORAGE_BUCKET = 'study-resources'

export function degreeLabel(degree: string | null | undefined) {
  return (degree && noteDegrees[degree]) || degree || ''
}
