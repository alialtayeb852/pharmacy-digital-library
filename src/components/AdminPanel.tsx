import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, BookOpen, Building2, GraduationCap, Pencil, Plus, Save, Trash2, X, Upload, Download, Eye, FileText } from 'lucide-react'
import { db } from '../db/database'
import type { AcademicFile, AcademicFileCategory, Course, Department } from '../types/library'
import { semesters } from '../data/semesters'

interface AdminPanelProps {
  language: 'ar' | 'en'
  onBack: () => void
}

const makeId = () => globalThis.crypto?.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`

export default function AdminPanel({ language, onBack }: AdminPanelProps) {
  const ar = language === 'ar'
  const [departments, setDepartments] = useState<Department[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [selectedSemester, setSelectedSemester] = useState(1)
  const [departmentId, setDepartmentId] = useState('')
  const [departmentAr, setDepartmentAr] = useState('')
  const [departmentEn, setDepartmentEn] = useState('')
  const [editingDepartment, setEditingDepartment] = useState<string | null>(null)
  const [courseDepartment, setCourseDepartment] = useState('')
  const [courseCode, setCourseCode] = useState('')
  const [courseAr, setCourseAr] = useState('')
  const [courseEn, setCourseEn] = useState('')
  const [courseDescriptionAr, setCourseDescriptionAr] = useState('')
  const [courseDescriptionEn, setCourseDescriptionEn] = useState('')
  const [editingCourse, setEditingCourse] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [fileCourseId, setFileCourseId] = useState('')
  const [fileCategory, setFileCategory] = useState<AcademicFileCategory>('lecture')
  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [academicFiles, setAcademicFiles] = useState<AcademicFile[]>([])
  const [uploading, setUploading] = useState(false)
  const [editingFileId, setEditingFileId] = useState<string | null>(null)
  const [editFileTitle, setEditFileTitle] = useState('')
  const [editFileCategory, setEditFileCategory] = useState<AcademicFileCategory>('lecture')
  const [editFileCourseId, setEditFileCourseId] = useState('')
  const [replacementFile, setReplacementFile] = useState<File | null>(null)

  const refresh = async () => {
    const [nextDepartments, nextCourses, nextFiles] = await Promise.all([
      db.departments.orderBy('createdAt').toArray(),
      db.courses.orderBy('createdAt').toArray(),
      db.academicFiles.orderBy('createdAt').reverse().toArray(),
    ])
    setDepartments(nextDepartments)
    setCourses(nextCourses)
    setAcademicFiles(nextFiles)
    if (!fileCourseId && nextCourses[0]) setFileCourseId(nextCourses[0].id)
    if (!departmentId && nextDepartments[0]) setDepartmentId(nextDepartments[0].id)
    if (!courseDepartment && nextDepartments[0]) setCourseDepartment(nextDepartments[0].id)
  }

  useEffect(() => { void refresh() }, [])

  const resetDepartment = () => {
    setDepartmentAr('')
    setDepartmentEn('')
    setEditingDepartment(null)
  }

  const saveDepartment = async (event: FormEvent) => {
    event.preventDefault()
    if (!departmentAr.trim() || !departmentEn.trim()) return
    if (editingDepartment) {
      const current = await db.departments.get(editingDepartment)
      if (current) await db.departments.put({ ...current, nameAr: departmentAr.trim(), nameEn: departmentEn.trim() })
      setMessage(ar ? 'تم تحديث القسم.' : 'Department updated.')
    } else {
      const id = makeId()
      await db.departments.add({ id, nameAr: departmentAr.trim(), nameEn: departmentEn.trim(), createdAt: Date.now() })
      setDepartmentId(id)
      setCourseDepartment(id)
      setMessage(ar ? 'تمت إضافة القسم.' : 'Department added.')
    }
    resetDepartment()
    await refresh()
  }

  const editDepartment = (item: Department) => {
    setEditingDepartment(item.id)
    setDepartmentAr(item.nameAr)
    setDepartmentEn(item.nameEn)
  }

  const deleteDepartment = async (item: Department) => {
    const linked = await db.courses.where('departmentId').equals(item.id).count()
    const prompt = linked
      ? (ar ? `القسم يحتوي على ${linked} مقرر. احذف المقررات أولاً قبل حذف القسم.` : `This department has ${linked} course(s). Delete its courses first.`)
      : (ar ? `هل تريد حذف قسم "${item.nameAr}"؟` : `Delete department "${item.nameEn}"?`)
    if (linked) { window.alert(prompt); return }
    if (!window.confirm(prompt)) return
    await db.departments.delete(item.id)
    if (departmentId === item.id) setDepartmentId('')
    if (courseDepartment === item.id) setCourseDepartment('')
    setMessage(ar ? 'تم حذف القسم.' : 'Department deleted.')
    await refresh()
  }

  const resetCourse = () => {
    setCourseCode('')
    setCourseAr('')
    setCourseEn('')
    setCourseDescriptionAr('')
    setCourseDescriptionEn('')
    setEditingCourse(null)
  }

  const saveCourse = async (event: FormEvent) => {
    event.preventDefault()
    if (!courseDepartment || !courseAr.trim() || !courseEn.trim()) return
    const now = Date.now()
    const existing = editingCourse ? await db.courses.get(editingCourse) : undefined
    const record: Course = {
      id: editingCourse ?? makeId(),
      semesterId: selectedSemester,
      departmentId: courseDepartment,
      code: courseCode.trim(),
      nameAr: courseAr.trim(),
      nameEn: courseEn.trim(),
      descriptionAr: courseDescriptionAr.trim(),
      descriptionEn: courseDescriptionEn.trim(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    }
    await db.courses.put(record)
    setMessage(ar ? (editingCourse ? 'تم تحديث المقرر.' : 'تمت إضافة المقرر.') : (editingCourse ? 'Course updated.' : 'Course added.'))
    resetCourse()
    await refresh()
  }

  const editCourse = (item: Course) => {
    setEditingCourse(item.id)
    setSelectedSemester(item.semesterId)
    setCourseDepartment(item.departmentId)
    setCourseCode(item.code)
    setCourseAr(item.nameAr)
    setCourseEn(item.nameEn)
    setCourseDescriptionAr(item.descriptionAr)
    setCourseDescriptionEn(item.descriptionEn)
  }

  const deleteCourse = async (item: Course) => {
    if (!window.confirm(ar ? `هل تريد حذف المقرر "${item.nameAr}"؟` : `Delete course "${item.nameEn}"?`)) return
    await db.courses.delete(item.id)
    setMessage(ar ? 'تم حذف المقرر.' : 'Course deleted.')
    await refresh()
  }


  const formatSize = (bytes: number) => bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(2)} MB`

  const digestFile = async (file: File) => {
    const bytes = await file.arrayBuffer()
    if (globalThis.crypto?.subtle) {
      const hash = await globalThis.crypto.subtle.digest('SHA-256', bytes)
      return Array.from(new Uint8Array(hash)).map(value => value.toString(16).padStart(2, '0')).join('')
    }
    return `${file.name}-${file.size}-${file.lastModified}`
  }

  const uploadSelectedFiles = async () => {
    const course = courses.find(item => item.id === fileCourseId)
    if (!course || pendingFiles.length === 0) return
    setUploading(true)
    let added = 0
    let duplicates = 0
    try {
      for (const file of pendingFiles) {
        const checksum = await digestFile(file)
        const duplicate = await db.academicFiles.where('[courseId+checksum]').equals([course.id, checksum]).first()
        if (duplicate) { duplicates++; continue }
        await db.academicFiles.add({
          id: makeId(),
          courseId: course.id,
          title: file.name.replace(/\\.[^.]+$/, ''),
          semesterId: course.semesterId,
          courseName: ar ? course.nameAr : course.nameEn,
          category: fileCategory,
          blob: file,
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type || 'application/octet-stream',
          createdAt: Date.now(),
          checksum,
        })
        added++
      }
      setMessage(ar
        ? `تم رفع ${added} ملف. ${duplicates ? `تم تجاوز ${duplicates} ملف مكرر.` : ''}`
        : `${added} file(s) uploaded. ${duplicates ? `${duplicates} duplicate(s) skipped.` : ''}`)
      setPendingFiles([])
      const input = document.getElementById('academic-file-input') as HTMLInputElement | null
      if (input) input.value = ''
      await refresh()
    } catch (error) {
      setMessage(ar ? 'تعذر حفظ الملفات. تحقق من مساحة التخزين وحاول مرة أخرى.' : 'Could not save files. Check available storage and try again.')
    } finally {
      setUploading(false)
    }
  }

  const openStoredFile = (item: AcademicFile, download = false) => {
    const url = URL.createObjectURL(item.blob)
    if (download) {
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = item.fileName
      anchor.click()
    } else {
      window.open(url, '_blank', 'noopener,noreferrer')
    }
    window.setTimeout(() => URL.revokeObjectURL(url), 60000)
  }

  const startEditingFile = (item: AcademicFile) => {
    setEditingFileId(item.id)
    setEditFileTitle(item.title)
    setEditFileCategory(item.category)
    setEditFileCourseId(item.courseId)
    setReplacementFile(null)
  }

  const cancelEditingFile = () => {
    setEditingFileId(null)
    setReplacementFile(null)
  }

  const saveFileDetails = async () => {
    if (!editingFileId || !editFileTitle.trim()) return
    const current = await db.academicFiles.get(editingFileId)
    const targetCourse = courses.find(course => course.id === editFileCourseId)
    if (!current || !targetCourse) return
    const duplicate = await db.academicFiles.where('[courseId+checksum]')
      .equals([targetCourse.id, current.checksum])
      .filter(file => file.id !== current.id && !file.archived)
      .first()
    if (duplicate) {
      setMessage(ar ? 'يوجد ملف مطابق بالفعل في المقرر المحدد. لم يتم النقل.' : 'An identical file already exists in the selected course. The file was not moved.')
      return
    }
    await db.academicFiles.update(current.id, {
      title: editFileTitle.trim(),
      category: editFileCategory,
      courseId: targetCourse.id,
      semesterId: targetCourse.semesterId,
      courseName: ar ? targetCourse.nameAr : targetCourse.nameEn,
    })
    setMessage(ar ? 'تم تحديث بيانات الملف.' : 'File details updated.')
    cancelEditingFile()
    await refresh()
  }

  const replaceStoredFile = async () => {
    if (!editingFileId || !replacementFile) return
    const current = await db.academicFiles.get(editingFileId)
    const targetCourse = courses.find(course => course.id === editFileCourseId)
    if (!current || !targetCourse || current.archived) return
    try {
      const checksum = await digestFile(replacementFile)
      const duplicate = await db.academicFiles.where('[courseId+checksum]')
        .equals([targetCourse.id, checksum])
        .filter(file => file.id !== current.id && !file.archived)
        .first()
      if (duplicate) {
        setMessage(ar ? 'النسخة الجديدة موجودة بالفعل في هذا المقرر.' : 'The replacement file already exists in this course.')
        return
      }
      const now = Date.now()
      await db.transaction('rw', db.academicFiles, async () => {
        await db.academicFiles.add({
          ...current,
          id: makeId(),
          archived: true,
          replacedAt: now,
          createdAt: now,
        })
        await db.academicFiles.update(current.id, {
          title: editFileTitle.trim() || current.title,
          category: editFileCategory,
          courseId: targetCourse.id,
          semesterId: targetCourse.semesterId,
          courseName: ar ? targetCourse.nameAr : targetCourse.nameEn,
          blob: replacementFile,
          fileName: replacementFile.name,
          fileSize: replacementFile.size,
          mimeType: replacementFile.type || 'application/octet-stream',
          checksum,
          createdAt: now,
          archived: false,
          replacedAt: undefined,
        })
      })
      setMessage(ar ? 'تم استبدال الملف، والاحتفاظ بالنسخة السابقة في سجل الإدارة.' : 'File replaced. The previous version was kept in the administration archive.')
      cancelEditingFile()
      await refresh()
    } catch {
      setMessage(ar ? 'تعذر استبدال الملف. تحقق من مساحة التخزين.' : 'Could not replace the file. Check available storage.')
    }
  }

  const deleteStoredFile = async (item: AcademicFile) => {
    if (!window.confirm(ar ? `هل تريد حذف الملف "${item.fileName}"؟` : `Delete "${item.fileName}"?`)) return
    await db.academicFiles.delete(item.id)
    if (editingFileId === item.id) cancelEditingFile()
    setMessage(ar ? 'تم حذف الملف.' : 'File deleted.')
    await refresh()
  }

  const categoryLabel = (category: AcademicFileCategory) => ({
    lecture: ar ? 'محاضرة نظرية' : 'Lecture',
    practical: ar ? 'محاضرة عملية' : 'Practical',
    book: ar ? 'كتاب' : 'Book',
    reference: ar ? 'مرجع / مصدر إضافي' : 'Reference / extra resource',
  })[category]

  const semesterCourses = courses.filter(course => course.semesterId === selectedSemester)
  const label = (item: Department) => ar ? item.nameAr : item.nameEn

  return (
    <main className="admin-page">
      <div className="admin-heading">
        <button className="back-button" onClick={onBack}><ArrowRight size={17}/>{ar ? 'العودة للمكتبة' : 'Back to library'}</button>
        <span className="admin-kicker"><GraduationCap size={16}/>{ar ? 'إدارة المحتوى الأكاديمي' : 'ACADEMIC CONTENT MANAGEMENT'}</span>
        <h1>{ar ? 'لوحة تحكم الإدارة' : 'Administration dashboard'}</h1>
        <p>{ar ? 'إدارة الأقسام الأكاديمية والمقررات الدراسية.' : 'Manage academic departments and courses.'}</p>
      </div>

      <div className="admin-notice">
        <strong>{ar ? 'وضع تجريبي محلي' : 'Local prototype'}</strong>
        <span>{ar ? 'التغييرات تُحفظ في هذا المتصفح فقط، ولا تتم مزامنتها مع أجهزة الطلاب.' : 'Changes are saved in this browser only and are not synced to student devices.'}</span>
      </div>
      {message && <div className="admin-message" role="status">{message}<button onClick={() => setMessage('')} aria-label="Dismiss"><X size={15}/></button></div>}

      <section className="admin-section">
        <div className="admin-section-title"><Building2 size={20}/><div><h2>{ar ? 'إدارة الأقسام' : 'Department management'}</h2><p>{ar ? 'أضف الأقسام الأكاديمية التي تتبع لها المقررات.' : 'Create the academic departments that own courses.'}</p></div></div>
        <div className="admin-columns">
          <form className="admin-form" onSubmit={saveDepartment}>
            <h3>{editingDepartment ? (ar ? 'تعديل قسم' : 'Edit department') : (ar ? 'إضافة قسم جديد' : 'Add a department')}</h3>
            <label>{ar ? 'اسم القسم بالعربية' : 'Department name (Arabic)'}</label>
            <input value={departmentAr} onChange={e => setDepartmentAr(e.target.value)} placeholder="مثال: الصيدلانيات" required />
            <label>{ar ? 'اسم القسم بالإنجليزية' : 'Department name (English)'}</label>
            <input value={departmentEn} onChange={e => setDepartmentEn(e.target.value)} placeholder="e.g. Pharmaceutics" required />
            <div className="form-actions"><button className="primary-button" type="submit"><Save size={16}/>{ar ? 'حفظ القسم' : 'Save department'}</button>{editingDepartment && <button className="secondary-button" type="button" onClick={resetDepartment}>{ar ? 'إلغاء' : 'Cancel'}</button>}</div>
          </form>
          <div className="admin-list">
            <h3>{ar ? `الأقسام المسجلة (${departments.length})` : `Departments (${departments.length})`}</h3>
            {departments.length === 0 && <p className="admin-empty">{ar ? 'لم تتم إضافة أقسام بعد.' : 'No departments added yet.'}</p>}
            {departments.map(item => <div className="admin-list-row" key={item.id}><span><strong>{label(item)}</strong><small>{ar ? item.nameEn : item.nameAr}</small></span><div><button onClick={() => editDepartment(item)} aria-label="Edit"><Pencil size={16}/></button><button className="danger-icon" onClick={() => void deleteDepartment(item)} aria-label="Delete"><Trash2 size={16}/></button></div></div>)}
          </div>
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-title"><BookOpen size={20}/><div><h2>{ar ? 'إدارة المقررات' : 'Course management'}</h2><p>{ar ? 'اربط كل مقرر بسمستر وقسم أكاديمي.' : 'Assign every course to a semester and department.'}</p></div></div>
        <div className="admin-columns">
          <form className="admin-form" onSubmit={saveCourse}>
            <h3>{editingCourse ? (ar ? 'تعديل مقرر' : 'Edit course') : (ar ? 'إضافة مقرر جديد' : 'Add a course')}</h3>
            <label>{ar ? 'السمستر' : 'Semester'}</label>
            <select value={selectedSemester} onChange={e => setSelectedSemester(Number(e.target.value))}>{semesters.map(s => <option key={s.id} value={s.id}>{ar ? s.titleAr : s.titleEn}</option>)}</select>
            <label>{ar ? 'القسم الأكاديمي' : 'Department'}</label>
            <select value={courseDepartment} onChange={e => setCourseDepartment(e.target.value)} required><option value="">{ar ? 'اختر القسم' : 'Select department'}</option>{departments.map(d => <option key={d.id} value={d.id}>{label(d)}</option>)}</select>
            <label>{ar ? 'رمز المقرر (اختياري)' : 'Course code (optional)'}</label>
            <input value={courseCode} onChange={e => setCourseCode(e.target.value)} placeholder="PHR 201" />
            <label>{ar ? 'اسم المقرر بالعربية' : 'Course name (Arabic)'}</label>
            <input value={courseAr} onChange={e => setCourseAr(e.target.value)} required />
            <label>{ar ? 'اسم المقرر بالإنجليزية' : 'Course name (English)'}</label>
            <input value={courseEn} onChange={e => setCourseEn(e.target.value)} required />
            <label>{ar ? 'وصف المقرر بالعربية (اختياري)' : 'Arabic description (optional)'}</label>
            <textarea value={courseDescriptionAr} onChange={e => setCourseDescriptionAr(e.target.value)} rows={2}/>
            <label>{ar ? 'وصف المقرر بالإنجليزية (اختياري)' : 'English description (optional)'}</label>
            <textarea value={courseDescriptionEn} onChange={e => setCourseDescriptionEn(e.target.value)} rows={2}/>
            <div className="form-actions"><button className="primary-button" type="submit" disabled={!departments.length}><Plus size={16}/>{ar ? 'حفظ المقرر' : 'Save course'}</button>{editingCourse && <button className="secondary-button" type="button" onClick={resetCourse}>{ar ? 'إلغاء' : 'Cancel'}</button>}</div>
          </form>
          <div className="admin-list">
            <div className="course-list-header"><h3>{ar ? 'المقررات المسجلة' : 'Courses'}</h3><span>{semesterCourses.length}</span></div>
            {semesterCourses.length === 0 && <p className="admin-empty">{ar ? 'لا توجد مقررات في هذا السمستر بعد.' : 'No courses in this semester yet.'}</p>}
            {semesterCourses.map(item => <div className="admin-list-row" key={item.id}><span><strong>{ar ? item.nameAr : item.nameEn}</strong><small>{item.code || (ar ? 'بدون رمز' : 'No code')} · {departments.find(d => d.id === item.departmentId) ? label(departments.find(d => d.id === item.departmentId)!) : ''}</small></span><div><button onClick={() => editCourse(item)} aria-label="Edit"><Pencil size={16}/></button><button className="danger-icon" onClick={() => void deleteCourse(item)} aria-label="Delete"><Trash2 size={16}/></button></div></div>)}
          </div>
        </div>
      </section>

      <section className="admin-section">
        <div className="admin-section-title"><Upload size={20}/><div><h2>{ar ? 'رفع الملفات للمقررات' : 'Upload course files'}</h2><p>{ar ? 'ارفع المحاضرات النظرية والعملية والكتب والمراجع واربطها بالمقرر مباشرة.' : 'Upload lectures, practicals, books and references directly to a course.'}</p></div></div>
        <div className="admin-columns">
          <div className="admin-form">
            <h3>{ar ? 'إضافة ملفات جديدة' : 'Add new files'}</h3>
            <label>{ar ? 'اختر المقرر' : 'Choose course'}</label>
            <select value={fileCourseId} onChange={e => setFileCourseId(e.target.value)}><option value="">{ar ? 'اختر المقرر' : 'Select a course'}</option>{courses.map(course => <option key={course.id} value={course.id}>{ar ? course.nameAr : course.nameEn} — {ar ? semesters.find(s => s.id === course.semesterId)?.titleAr : `Semester ${course.semesterId}`}</option>)}</select>
            <label>{ar ? 'نوع المحتوى' : 'Content type'}</label>
            <select value={fileCategory} onChange={e => setFileCategory(e.target.value as AcademicFileCategory)}>
              <option value="lecture">{ar ? 'محاضرة نظرية' : 'Lecture'}</option><option value="practical">{ar ? 'محاضرة عملية' : 'Practical'}</option><option value="book">{ar ? 'كتاب' : 'Book'}</option><option value="reference">{ar ? 'مرجع / مصدر إضافي' : 'Reference / extra resource'}</option>
            </select>
            <label>{ar ? 'اختر ملفاً أو عدة ملفات' : 'Select one or more files'}</label>
            <input id="academic-file-input" type="file" multiple accept=".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.zip,.rar,.txt,.jpg,.jpeg,.png" onChange={e => setPendingFiles(Array.from(e.target.files ?? []))}/>
            {pendingFiles.length > 0 && <div className="pending-file-list"><strong>{ar ? `الملفات المختارة (${pendingFiles.length})` : `Selected files (${pendingFiles.length})`}</strong>{pendingFiles.map((file,index) => <div key={`${file.name}-${index}`}><span>{file.name}</span><small>{formatSize(file.size)}</small></div>)}<b>{ar ? 'الحجم الإجمالي: ' : 'Total size: '}{formatSize(pendingFiles.reduce((sum,file) => sum + file.size,0))}</b></div>}
            <div className="form-actions"><button className="primary-button" type="button" disabled={!fileCourseId || !pendingFiles.length || uploading} onClick={() => void uploadSelectedFiles()}><Upload size={16}/>{uploading ? (ar ? 'جارٍ الرفع...' : 'Uploading...') : (ar ? 'رفع الملفات' : 'Upload files')}</button></div>
            <p className="upload-hint">{ar ? 'تُحفظ الملفات داخل مساحة IndexedDB في هذا المتصفح. لا تغلق الصفحة أثناء الحفظ.' : 'Files are stored in this browser IndexedDB. Keep this page open while saving.'}</p>
          </div>
          <div className="admin-list">
            <div className="course-list-header"><h3>{ar ? 'الملفات المرفوعة' : 'Uploaded files'}</h3><span>{academicFiles.length}</span></div>
            {academicFiles.length === 0 && <p className="admin-empty">{ar ? 'لا توجد ملفات مرفوعة بعد.' : 'No files uploaded yet.'}</p>}
            {academicFiles.map(item => (
              <div className="admin-file-entry" key={item.id}>
                <div className="admin-file-row">
                  <span className="admin-file-icon"><FileText size={18}/></span>
                  <span className="admin-file-info">
                    <strong>{item.title || item.fileName}</strong>
                    <small>{item.fileName} · {item.courseName} · {categoryLabel(item.category)} · {formatSize(item.fileSize)}</small>
                    {item.archived && <small className="archived-file-label">{ar ? 'نسخة سابقة محفوظة' : 'Archived previous version'}</small>}
                  </span>
                  <div>
                    <button onClick={() => openStoredFile(item)} aria-label="Preview"><Eye size={15}/></button>
                    <button onClick={() => openStoredFile(item,true)} aria-label="Download"><Download size={15}/></button>
                    {!item.archived && <button onClick={() => startEditingFile(item)} aria-label="Edit file details"><Pencil size={15}/></button>}
                    <button className="danger-icon" onClick={() => void deleteStoredFile(item)} aria-label="Delete"><Trash2 size={15}/></button>
                  </div>
                </div>
                {editingFileId === item.id && !item.archived && (
                  <div className="admin-file-editor">
                    <label>{ar ? 'عنوان الملف' : 'File title'}</label>
                    <input value={editFileTitle} onChange={event => setEditFileTitle(event.target.value)} />
                    <label>{ar ? 'نوع المحتوى' : 'Content type'}</label>
                    <select value={editFileCategory} onChange={event => setEditFileCategory(event.target.value as AcademicFileCategory)}>
                      <option value="lecture">{ar ? 'محاضرة نظرية' : 'Lecture'}</option>
                      <option value="practical">{ar ? 'محاضرة عملية' : 'Practical'}</option>
                      <option value="book">{ar ? 'كتاب' : 'Book'}</option>
                      <option value="reference">{ar ? 'مرجع / مصدر إضافي' : 'Reference / extra resource'}</option>
                    </select>
                    <label>{ar ? 'نقل إلى مقرر آخر (اختياري)' : 'Move to another course (optional)'}</label>
                    <select value={editFileCourseId} onChange={event => setEditFileCourseId(event.target.value)}>
                      {courses.map(course => <option key={course.id} value={course.id}>{ar ? course.nameAr : course.nameEn} — {ar ? semesters.find(s => s.id === course.semesterId)?.titleAr : `Semester ${course.semesterId}`}</option>)}
                    </select>
                    <div className="form-actions">
                      <button className="primary-button" type="button" onClick={() => void saveFileDetails()}><Save size={15}/>{ar ? 'حفظ التعديلات' : 'Save changes'}</button>
                      <button className="secondary-button" type="button" onClick={cancelEditingFile}>{ar ? 'إلغاء' : 'Cancel'}</button>
                    </div>
                    <div className="file-replacement">
                      <label>{ar ? 'استبدال الملف بنسخة أحدث (اختياري)' : 'Replace with a newer version (optional)'}</label>
                      <input type="file" accept=".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.zip,.rar,.txt,.jpg,.jpeg,.png" onChange={event => setReplacementFile(event.target.files?.[0] ?? null)}/>
                      {replacementFile && <small>{replacementFile.name} · {formatSize(replacementFile.size)}</small>}
                      <button className="secondary-button" type="button" disabled={!replacementFile} onClick={() => void replaceStoredFile()}><Upload size={15}/>{ar ? 'استبدال مع حفظ النسخة السابقة' : 'Replace and archive previous version'}</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
