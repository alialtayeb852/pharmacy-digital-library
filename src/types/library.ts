export type Language = 'ar' | 'en'
export interface Semester { id:number; number:number; titleAr:string; titleEn:string; descriptionAr:string; descriptionEn:string; courseCount:number }
export interface Department { id:string; nameAr:string; nameEn:string; createdAt:number }
export interface Course { id:string; semesterId:number; departmentId:string; code:string; nameAr:string; nameEn:string; descriptionAr:string; descriptionEn:string; createdAt:number; updatedAt:number }
export type AcademicFileCategory = 'lecture' | 'practical' | 'book' | 'reference'
export interface AcademicFile { id:string; courseId:string; title:string; semesterId:number; courseName:string; category:AcademicFileCategory; blob:Blob; fileName:string; fileSize:number; mimeType:string; createdAt:number; checksum:string; archived?:boolean; replacedAt?:number }
