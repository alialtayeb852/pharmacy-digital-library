import { useEffect, useMemo, useState } from 'react'
import { BookOpen, Search, Sun, Moon, Languages, GraduationCap, LibraryBig, FlaskConical, BookMarked, ArrowLeft, Settings, ArrowRight, Download, Eye, FileText } from 'lucide-react'
import { semesters } from './data/semesters'
import { localLibraryService } from './services/localLibraryService'
import AdminPanel from './components/AdminPanel'
import type { AcademicFile, Course, Department, Language } from './types/library'

export default function App() {
  useEffect(() => {
    document.documentElement.classList.add('app-ready')
    return () => document.documentElement.classList.remove('app-ready')
  }, [])
  const [language, setLanguage] = useState<Language>('ar')
  const [dark, setDark] = useState(false)
  const [search, setSearch] = useState('')
  const [admin, setAdmin] = useState(false)
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null)
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null)
  const [academicFiles, setAcademicFiles] = useState<AcademicFile[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const isArabic = language === 'ar'

  const refreshAcademicData = async () => {
    const [d, c, files] = await Promise.all([localLibraryService.departments.list(), localLibraryService.courses.list(), localLibraryService.files.list()])
    setDepartments(d)
    setCourses(c)
    setAcademicFiles(files)
  }

  useEffect(() => { void refreshAcademicData() }, [admin])

  const visibleSemesters = useMemo(() => semesters.filter((semester) => {
    const query = search.trim().toLowerCase()
    if (!query) return true
    return semester.titleAr.includes(query) || semester.titleEn.toLowerCase().includes(query)
  }), [search])

  const toggleLanguage = () => {
    const next = language === 'ar' ? 'en' : 'ar'
    setLanguage(next)
    document.documentElement.lang = next
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr'
  }

  const selectedCourses = courses.filter(course => course.semesterId === selectedSemester)
  const selectedCourse = courses.find(course => course.id === selectedCourseId)
  const courseFiles = academicFiles.filter(file => file.courseId === selectedCourseId && !file.archived)
  const categoryTitle = (category: AcademicFile['category']) => ({ lecture: isArabic ? 'محاضرات نظرية' : 'Lectures', practical: isArabic ? 'محاضرات عملية' : 'Practical lectures', book: isArabic ? 'الكتب' : 'Books', reference: isArabic ? 'المراجع والمصادر الإضافية' : 'References and extra resources' })[category]
  const openAcademicFile = (file: AcademicFile, download = false) => {
    const url = URL.createObjectURL(file.blob)
    if (download) { const a = document.createElement('a'); a.href = url; a.download = file.fileName; a.click() }
    else window.open(url, '_blank', 'noopener,noreferrer')
    window.setTimeout(() => URL.revokeObjectURL(url), 60000)
  }
  const departmentName = (id: string) => {
    const department = departments.find(item => item.id === id)
    return department ? (isArabic ? department.nameAr : department.nameEn) : ''
  }

  return (
    <div className={dark ? 'app dark' : 'app'}>
      <header className="topbar">
        <a className="brand" href="#" onClick={() => { setAdmin(false); setSelectedSemester(null) }} aria-label="Pharmacy Digital Library">
          <span className="brand-mark"><BookOpen size={25} /></span>
          <span><strong>{isArabic ? 'المكتبة الرقمية' : 'Digital Library'}</strong><small>{isArabic ? 'كلية الصيدلة · جامعة الجزيرة' : 'Faculty of Pharmacy · University of Gezira'}</small></span>
        </a>
        <div className="top-actions">
          <button className="icon-button" onClick={toggleLanguage} aria-label="Change language"><Languages size={19}/><span>{isArabic ? 'EN' : 'عربي'}</span></button>
          <button className="icon-button" onClick={() => setDark(!dark)} aria-label="Toggle theme">{dark ? <Sun size={19}/> : <Moon size={19}/>}</button>
          <button className="icon-button admin-entry" onClick={() => { setAdmin(true); setSelectedSemester(null) }}><Settings size={17}/><span>{isArabic ? 'الإدارة' : 'Admin'}</span></button>
        </div>
      </header>

      {admin ? <AdminPanel language={language} onBack={() => { setAdmin(false); void refreshAcademicData() }} /> : (
        <main>
          {selectedSemester === null ? <>
            <section className="hero">
              <div className="hero-copy">
                <span className="eyebrow"><GraduationCap size={16}/>{isArabic ? 'بوابتك الأكاديمية' : 'Your academic gateway'}</span>
                <h1>{isArabic ? 'معرفتك.. في مكان واحد' : 'Your knowledge, all in one place'}</h1>
                <p>{isArabic ? 'منصة تعليمية تجمع محاضرات ومراجع كلية الصيدلة، لتصل إلى موادك الدراسية بسهولة.' : 'A central place for Faculty of Pharmacy lectures, books and learning resources.'}</p>
                <div className="hero-points"><span><BookMarked size={16}/>{isArabic ? 'مصادر أكاديمية منظمة' : 'Organized resources'}</span><span><FlaskConical size={16}/>{isArabic ? 'لطلاب الصيدلة' : 'For pharmacy students'}</span></div>
              </div>
              <div className="hero-art" aria-hidden="true"><div className="art-circle circle-one"></div><div className="art-circle circle-two"></div><div className="book-illustration"><BookOpen size={82} strokeWidth={1.15}/><span>Rx</span></div><div className="floating-pill pill-one"></div><div className="floating-pill pill-two"></div></div>
            </section>
            <section className="section-heading">
              <div><span className="section-kicker">{isArabic ? 'المحتوى الأكاديمي' : 'ACADEMIC CONTENT'}</span><h2>{isArabic ? 'اختر السمستر' : 'Choose a semester'}</h2><p>{isArabic ? 'ابدأ رحلتك بالوصول إلى مقرراتك الدراسية.' : 'Browse your courses and study materials by semester.'}</p></div>
              <div className="search-box"><Search size={18}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={isArabic ? 'ابحث عن سمستر...' : 'Search semesters...'} /></div>
            </section>
            <section className="semester-grid">
              {visibleSemesters.map((semester) => {
                const count = courses.filter(course => course.semesterId === semester.id).length
                return <button className="semester-card" key={semester.id} onClick={() => { setSelectedSemester(semester.id); setSelectedCourseId(null) }}>
                  <span className="semester-icon"><LibraryBig size={23}/></span>
                  <span className="semester-number">{isArabic ? 'السمستر' : 'SEMESTER'} {semester.number.toString().padStart(2, '0')}</span>
                  <strong>{isArabic ? semester.titleAr : semester.titleEn}</strong>
                  <small>{isArabic ? `${count} مقرر دراسي` : `${count} courses`}</small>
                  <span className="card-arrow"><ArrowLeft size={17}/></span>
                </button>
              })}
            </section>
            {visibleSemesters.length === 0 && <div className="empty-state">{isArabic ? 'ما لقينا سمستر مطابق للبحث.' : 'No matching semester found.'}</div>}
            <section className="info-strip"><div className="info-icon"><BookOpen size={22}/></div><div><strong>{isArabic ? 'مكتبتك الأكاديمية تتطور معك' : 'A library that grows with you'}</strong><p>{isArabic ? 'نعمل على تجهيز تجربة بسيطة وسريعة للوصول إلى المحتوى الدراسي.' : 'We are building a simple, fast experience for accessing your study resources.'}</p></div></section>
          </> : <>
            <div className="academic-back"><button className="back-button" onClick={() => { if (selectedCourseId) setSelectedCourseId(null); else setSelectedSemester(null) }}><ArrowRight size={17}/>{selectedCourseId ? (isArabic ? 'كل مقررات السمستر' : 'All semester courses') : (isArabic ? 'كل السمسترات' : 'All semesters')}</button></div>
            <section className="section-heading academic-title"><div><span className="section-kicker">{isArabic ? 'المحتوى الأكاديمي' : 'ACADEMIC CONTENT'}</span><h2>{selectedCourse ? (isArabic ? selectedCourse.nameAr : selectedCourse.nameEn) : (isArabic ? `مقررات ${semesters.find(s => s.id === selectedSemester)?.titleAr}` : `Courses · Semester ${selectedSemester}`)}</h2><p>{isArabic ? 'المقررات مصنفة حسب الأقسام الأكاديمية.' : 'Courses organized by academic departments.'}</p></div></section>
            {selectedCourse ? (
              <section className="course-resources">
                <p>{isArabic ? selectedCourse.descriptionAr : selectedCourse.descriptionEn}</p>
                {(['lecture','practical','book','reference'] as const).map(category => {
                  const items = courseFiles.filter(file => file.category === category)
                  if (!items.length) return null
                  return <div className="resource-group" key={category}><h3>{categoryTitle(category)}</h3>{items.map(file => <div className="student-file-row" key={file.id}><FileText size={19}/><span><strong>{file.title}</strong><small>{file.fileName} · {(file.fileSize / (1024 * 1024)).toFixed(2)} MB</small></span><button onClick={() => openAcademicFile(file)} title={isArabic ? 'معاينة' : 'Preview'}><Eye size={17}/></button><button onClick={() => openAcademicFile(file,true)} title={isArabic ? 'تنزيل' : 'Download'}><Download size={17}/></button></div>)}</div>
                })}
                {courseFiles.length === 0 && <div className="empty-state">{isArabic ? 'لا توجد ملفات مضافة لهذا المقرر حتى الآن.' : 'No files have been added to this course yet.'}</div>}
              </section>
            ) : departments.length === 0 ? <div className="empty-state">{isArabic ? 'لم تتم إضافة أقسام أو مقررات بعد. ستظهر المواد هنا عند إضافتها من الإدارة.' : 'No departments or courses have been added yet. They will appear here once created by the administrator.'}</div> :
              departments.map(department => {
                const items = selectedCourses.filter(course => course.departmentId === department.id)
                if (!items.length) return null
                return <section className="department-group" key={department.id}><h3>{isArabic ? department.nameAr : department.nameEn}</h3><div className="course-grid">{items.map(course => <article className="course-card course-card-clickable" key={course.id} role="button" tabIndex={0} onClick={() => setSelectedCourseId(course.id)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') setSelectedCourseId(course.id) }}><span className="course-code">{course.code || (isArabic ? 'مقرر دراسي' : 'COURSE')}</span><strong>{isArabic ? course.nameAr : course.nameEn}</strong>{(isArabic ? course.descriptionAr : course.descriptionEn) && <p>{isArabic ? course.descriptionAr : course.descriptionEn}</p>}<small>{departmentName(course.departmentId)} · {isArabic ? 'اضغط لعرض الملفات' : 'Open course files'}</small></article>)}</div></section>
              })}
            {!selectedCourse && selectedCourses.length === 0 && departments.length > 0 && <div className="empty-state">{isArabic ? 'لا توجد مقررات مضافة لهذا السمستر حتى الآن.' : 'No courses have been added for this semester yet.'}</div>}
          </>}
        </main>
      )}
      <footer><span>© {new Date().getFullYear()} {isArabic ? 'المكتبة الرقمية · كلية الصيدلة' : 'Digital Library · Faculty of Pharmacy'}</span><span>{isArabic ? 'جامعة الجزيرة' : 'University of Gezira'}</span></footer>
    </div>
  )
}
