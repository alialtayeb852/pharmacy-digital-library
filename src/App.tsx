import { useEffect, useMemo, useState } from 'react'
import { BookOpen, Search, Sun, Moon, Languages, GraduationCap, LibraryBig, FlaskConical, BookMarked, ArrowLeft, Settings, ArrowRight } from 'lucide-react'
import { semesters } from './data/semesters'
import { db } from './db/database'
import AdminPanel from './components/AdminPanel'
import type { Course, Department, Language } from './types/library'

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
  const [departments, setDepartments] = useState<Department[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const isArabic = language === 'ar'

  const refreshAcademicData = async () => {
    const [d, c] = await Promise.all([db.departments.toArray(), db.courses.toArray()])
    setDepartments(d)
    setCourses(c)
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
                return <button className="semester-card" key={semester.id} onClick={() => setSelectedSemester(semester.id)}>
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
            <div className="academic-back"><button className="back-button" onClick={() => setSelectedSemester(null)}><ArrowRight size={17}/>{isArabic ? 'كل السمسترات' : 'All semesters'}</button></div>
            <section className="section-heading academic-title"><div><span className="section-kicker">{isArabic ? 'المحتوى الأكاديمي' : 'ACADEMIC CONTENT'}</span><h2>{isArabic ? `مقررات ${semesters.find(s => s.id === selectedSemester)?.titleAr}` : `Courses · Semester ${selectedSemester}`}</h2><p>{isArabic ? 'المقررات مصنفة حسب الأقسام الأكاديمية.' : 'Courses organized by academic departments.'}</p></div></section>
            {departments.length === 0 ? <div className="empty-state">{isArabic ? 'لم تتم إضافة أقسام أو مقررات بعد. ستظهر المواد هنا عند إضافتها من الإدارة.' : 'No departments or courses have been added yet. They will appear here once created by the administrator.'}</div> :
              departments.map(department => {
                const items = selectedCourses.filter(course => course.departmentId === department.id)
                if (!items.length) return null
                return <section className="department-group" key={department.id}><h3>{isArabic ? department.nameAr : department.nameEn}</h3><div className="course-grid">{items.map(course => <article className="course-card" key={course.id}><span className="course-code">{course.code || (isArabic ? 'مقرر دراسي' : 'COURSE')}</span><strong>{isArabic ? course.nameAr : course.nameEn}</strong>{(isArabic ? course.descriptionAr : course.descriptionEn) && <p>{isArabic ? course.descriptionAr : course.descriptionEn}</p>}<small>{departmentName(course.departmentId)}</small></article>)}</div></section>
              })}
            {selectedCourses.length === 0 && departments.length > 0 && <div className="empty-state">{isArabic ? 'لا توجد مقررات مضافة لهذا السمستر حتى الآن.' : 'No courses have been added for this semester yet.'}</div>}
          </>}
        </main>
      )}
      <footer><span>© {new Date().getFullYear()} {isArabic ? 'المكتبة الرقمية · كلية الصيدلة' : 'Digital Library · Faculty of Pharmacy'}</span><span>{isArabic ? 'جامعة الجزيرة' : 'University of Gezira'}</span></footer>
    </div>
  )
}
