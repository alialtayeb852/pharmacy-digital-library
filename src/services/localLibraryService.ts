import { db } from '../db/database'
import type { AcademicFile, Course, Department } from '../types/library'

/**
 * Local data adapter.
 * UI components use these functions instead of importing Dexie directly.
 * A future cloud adapter can implement the same operations with Supabase and R2.
 */
const makeArchiveId = () => globalThis.crypto?.randomUUID?.() ?? `archive-${Date.now()}-${Math.random().toString(16).slice(2)}`

export const localLibraryService = {
  departments: {
    list: () => db.departments.orderBy('createdAt').toArray(),
    get: (id: string) => db.departments.get(id),
    save: (department: Department) => db.departments.put(department),
    add: (department: Department) => db.departments.add(department),
    remove: (id: string) => db.departments.delete(id),
  },

  courses: {
    list: () => db.courses.orderBy('createdAt').toArray(),
    get: (id: string) => db.courses.get(id),
    save: (course: Course) => db.courses.put(course),
    remove: (id: string) => db.courses.delete(id),
    countByDepartment: (departmentId: string) =>
      db.courses.where('departmentId').equals(departmentId).count(),
  },

  files: {
    list: () => db.academicFiles.orderBy('createdAt').reverse().toArray(),
    get: (id: string) => db.academicFiles.get(id),
    add: (file: AcademicFile) => db.academicFiles.add(file),
    update: (id: string, changes: Partial<AcademicFile>) =>
      db.academicFiles.update(id, changes),
    remove: (id: string) => db.academicFiles.delete(id),
    findDuplicate: (courseId: string, checksum: string) =>
      db.academicFiles.where('[courseId+checksum]').equals([courseId, checksum]).first(),
    findActiveDuplicate: (courseId: string, checksum: string, exceptId: string) =>
      db.academicFiles.where('[courseId+checksum]')
        .equals([courseId, checksum])
        .filter(file => file.id !== exceptId && !file.archived)
        .first(),
    replace: async (previous: AcademicFile, next: AcademicFile) => {
      await db.transaction('rw', db.academicFiles, async () => {
        await db.academicFiles.add({
          ...previous,
          id: makeArchiveId(),
          archived: true,
          replacedAt: next.createdAt,
          createdAt: next.createdAt,
        })
        await db.academicFiles.put(next)
      })
    },
  },
}
