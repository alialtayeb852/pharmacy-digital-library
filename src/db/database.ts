import Dexie, { type EntityTable } from 'dexie'
import type { AcademicFile } from '../types/library'

class PharmacyLibraryDatabase extends Dexie {
  academicFiles!: EntityTable<AcademicFile, 'id'>

  constructor() {
    super('PharmacyDigitalLibrary')
    this.version(1).stores({
      academicFiles: 'id, semesterId, courseName, category, title, checksum, createdAt',
    })
  }
}

export const db = new PharmacyLibraryDatabase()
