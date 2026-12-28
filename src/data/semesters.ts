import type { Semester } from '../types/library'

export const semesters: Semester[] = Array.from({ length: 10 }, (_, index) => {
  const number = index + 1
  return {
    id: number,
    number,
    titleAr: `السمستر ${number}`,
    titleEn: `Semester ${number}`,
    descriptionAr: 'المقررات والمحاضرات والمواد الدراسية',
    descriptionEn: 'Courses, lectures and study materials',
    courseCount: 0,
  }
})
