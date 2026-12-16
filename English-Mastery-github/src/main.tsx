import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Search,
  Bookmark,
  Sun,
  Moon,
  PanelLeft,
  Menu,
  BookOpen,
  GraduationCap,
  X,
  ChevronRight,
  UserRound,
  ArrowRight,
} from 'lucide-react'
import { s, change, init, useStore, problem, message, lookup, toast } from './store'
import { loadLex, loadExamples } from './lexicon'
import { stop } from './speech'
import { pages, GlobalSearch, IconBtn } from './ui'
import { Home, Guide } from './Home'
import { Dictionary, Words, Translator, Review } from './Words'
import { Catalogue, Grammar, Listening, Reader, Quiz, Tests } from './Learn'
import { Writing, Speaking } from './Skills'
import { Library, Progress, Settings } from './Personal'
import '@fontsource-variable/inter'
import '@fontsource-variable/manrope'
import './app.css'
function Router({ path }: { path: string }) {
  const [page, key] = path.split('/'),
    a: any = lookup(path)
  switch (page) {
    case 'dict':
      return <Dictionary initial={key ? decodeURIComponent(key) : ''} />
    case 'translate':
      return <Translator />
    case 'words':
      return <Words />
    case 'review':
      return <Review />
    case 'read':
      return a ? <Reader a={a} /> : <Catalogue page={page} />
    case 'grammar':
      return a ? <Grammar a={a} /> : <Catalogue page={page} />
    case 'listen':
      return a ? <Listening a={a} /> : <Catalogue page={page} />
    case 'speak':
      return <Speaking />
    case 'write':
      return <Writing />
    case 'quiz':
      return <Quiz />
    case 'tests':
      return <Tests />
    case 'guide':
      return <Guide />
    case 'library':
      return <Library tab={key} />
    case 'progress':
      return <Progress />
    case 'settings':
      return <Settings />
    default:
      return <Home />
  }
}
const readPath = () => {
  const p = location.hash.slice(1)
  try {
    decodeURIComponent(p)
    return p || 'home'
  } catch {
    return 'home'
  }
}
function App() {
  const [path, setPath] = useState(readPath),
    [menu, open] = useState(false),
    [search, show] = useState(false)
  useStore()
  const page = path.split('/')[0]
  useEffect(() => {
    const route = () => {
      stop()
      setPath(readPath())
      open(false)
      show(false)
      window.scrollTo(0, 0)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') open(false)
      if (e.ctrlKey || e.metaKey) {
        if (e.code === 'KeyK') {
          e.preventDefault()
          show(true)
        }
        return
      }
      if (
        document.querySelector('dialog') ||
        (e.target as Element).closest('input,textarea,select,button,[contenteditable]')
      )
        return
      if (e.key === '/') {
        e.preventDefault()
        show(true)
      }
      if (e.code === 'KeyD') location.hash = 'dict'
      if (e.code === 'KeyV') location.hash = 'words'
      if (e.code === 'KeyH') location.hash = 'home'
    }
    window.addEventListener('keydown', key)
    window.addEventListener('hashchange', route)
    return () => {
      window.removeEventListener('hashchange', route)
      window.removeEventListener('keydown', key)
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = s.dark ? 'dark' : 'light'
    document.documentElement.style.fontSize = 14 + (s.font - 17) * 0.55 + 'px'
  }, [s.dark, s.font])
  return (
    <>
      {menu && <button className="shade" aria-label="Закрыть меню" onClick={() => open(false)} />}
      <aside className={menu ? 'open' : ''}>
        <a className="brand" href="#home" onClick={() => open(false)}>
          <div className="logo">
            <BookOpen size={23} strokeWidth={2.2} />
          </div>
          English Mastery
        </a>
        <nav onClick={() => open(false)}>
          {pages.map(([to, title, Icon, label]) => (
            <React.Fragment key={to}>
              {label && <div className="navLabel">{label}</div>}
              <a
                className={
                  ([page, page === 'quiz' ? 'tests' : page === 'review' ? 'words' : ''].includes(to)
                    ? 'active '
                    : '') + (to === 'settings' ? 'settings' : '')
                }
                href={'#' + to}
              >
                <Icon size={19} />
                {title}
                {to === 'words' && s.words.length > 0 && <small>{s.words.length}</small>}
              </a>
            </React.Fragment>
          ))}
        </nav>
      </aside>
      <div className="workspace">
        <header>
          <div className="bar">
            <button className="icon mobile" aria-label="Меню" onClick={() => open(true)}>
              <Menu />
            </button>
            <button className="searchButton" onClick={() => show(true)}>
              <Search size={18} />
              <span>Поиск по приложению</span>
              <kbd>Ctrl K</kbd>
            </button>
            <div className="row tools">
              <a className="icon" title="Избранное" aria-label="Избранное" href="#library/favs">
                <Bookmark size={20} />
              </a>
              <IconBtn
                title={s.dark ? 'Светлая тема' : 'Тёмная тема'}
                icon={s.dark ? Sun : Moon}
                onClick={() => change(() => (s.dark = !s.dark))}
              />
              <div className="divider" />
              <a className="account" href="#settings" title="Профиль">
                <div className="avatar">{s.name ? s.name[0].toUpperCase() : <UserRound size={20} />}</div>
                {s.name && <b>{s.name}</b>}
                {s.level && <span className="badge">{s.level}</span>}
              </a>
            </div>
          </div>
        </header>
        <main>
          {problem && <div className="warning">{problem}</div>}
          <Router key={path} path={path} />
        </main>
      </div>
      {search && <GlobalSearch close={() => show(false)} />}
      {message && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </>
  )
}
async function boot() {
  await Promise.all([init(), loadLex()])
  const root = createRoot(document.getElementById('root')!)
  await loadExamples()
  root.render(<App />)
}
boot().catch((e) => {
  document.getElementById('root')!.textContent =
    'Ошибка запуска. Откройте файл в современной версии браузера. ' + e.message
  console.error(e)
})
