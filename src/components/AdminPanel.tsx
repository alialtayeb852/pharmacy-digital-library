import { useEffect, useState, type FormEvent } from 'react'
import { ArrowRight, BookOpen, Building2, GraduationCap, Pencil, Plus, Save, Trash2, X } from 'lucide-react'
import { db } from '../db/database'
import type { Course, Department } from '../types/library'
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

  const refresh = async () => {
    const [nextDepartments, nextCourses] = await Promise.all([
      db.departments.orderBy('createdAt').toArray(),
      db.courses.orderBy('createdAt').toArray(),
    ])
    setDepartments(nextDepartments)
    setCourses(nextCourses)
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
    </main>
  )
}
