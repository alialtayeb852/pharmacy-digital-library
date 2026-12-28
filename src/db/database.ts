import Dexie, { type EntityTable } from 'dexie'
import type { AcademicFile, Course, Department } from '../types/library'

class PharmacyLibraryDatabase extends Dexie {
  academicFiles!: EntityTable<AcademicFile, 'id'>
  departments!: EntityTable<Department, 'id'>
  courses!: EntityTable<Course, 'id'>

  constructor() {
    super('PharmacyDigitalLibrary')
    this.version(1).stores({
      academicFiles: 'id, semesterId, courseName, category, title, checksum, createdAt',
    })
    this.version(2).stores({
      academicFiles: 'id, semesterId, courseName, category, title, checksum, createdAt',
      departments: 'id, nameAr, nameEn, createdAt',
      courses: 'id, semesterId, departmentId, code, nameAr, nameEn, createdAt, updatedAt, [semesterId+departmentId]',
    })
    this.version(3).stores({
      academicFiles: 'id, courseId, semesterId, courseName, category, title, checksum, createdAt, [courseId+checksum]',
      departments: 'id, nameAr, nameEn, createdAt',
      courses: 'id, semesterId, departmentId, code, nameAr, nameEn, createdAt, updatedAt, [semesterId+departmentId]',
    })
  }
}
export const db = new PharmacyLibraryDatabase()
