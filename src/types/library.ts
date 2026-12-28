export type Language = 'ar' | 'en'

export interface Semester {
  id: number
  number: number
  titleAr: string
  titleEn: string
  descriptionAr: string
  descriptionEn: string
  courseCount: number
}

export interface AcademicFile {
  id: string
  title: string
  semesterId: number
  courseName: string
  category: 'lecture' | 'practical' | 'book' | 'reference'
  blob: Blob
  fileName: string
  fileSize: number
  createdAt: number
  checksum: string
}
