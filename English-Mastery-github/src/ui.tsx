import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowRight,
  AudioLines,
  Bookmark,
  BookOpen,
  BookOpenText,
  BookMarked,
  ChartNoAxesCombined,
  Check,
  ChevronRight,
  Clock3,
  Compass,
  GalleryVerticalEnd,
  GraduationCap,
  Headphones,
  Languages,
  LayoutDashboard,
  LibraryBig,
  Mic,
  NotebookPen,
  PenLine,
  Settings2,
  Sparkles,
  SpellCheck,
  SquareCheckBig,
  Volume2,
  X,
  Search,
  Plus,
  BookA,
  Target,
  Layers,
  ArrowLeft,
  Lightbulb,
  History,
} from 'lucide-react'
import {
  s,
  change,
  level,
  findCard,
  known,
  favorite,
  log,
  toast,
  add,
  newCard,
  allStories,
  lookup,
} from './store'
import { levels } from './reading'
import { audio, grammar } from './lessons'
import { search, example, meaning, rec, forms, lemma, en, spotlight } from './lexicon'
import { say } from './speech'
export const photos = import.meta.glob('./data/*.jpg', {
  eager: true,
  query: '?inline',
  import: 'default',
}) as Record<string, string>
export const photo = (i: number) => photos['./data/' + i + '.jpg']
export const pages: [string, string, typeof Search, string][] = [
  ['home', 'Главная', LayoutDashboard, ''],
  ['dict', 'Словарь', BookA, ''],
  ['translate', 'Переводчик', Languages, ''],
  ['words', 'Мои слова', Layers, ''],
  ['read', 'Чтение', BookOpen, 'Практика'],
  ['grammar', 'Грамматика', GraduationCap, ''],
  ['listen', 'Аудирование', Headphones, ''],
  ['speak', 'Разговор', Mic, ''],
  ['write', 'Письмо', PenLine, ''],
  ['tests', 'Тесты', SquareCheckBig, ''],
  ['library', 'Библиотека', LibraryBig, 'Личное'],
  ['guide', 'Рекомендации', Lightbulb, ''],
  ['progress', 'Прогресс', ChartNoAxesCombined, ''],
  ['settings', 'Настройки', Settings2, ''],
]
export function Button({ children, icon: Icon, kind = '', href, ...props }: any) {
  const el = (
    <>
      {Icon && <Icon size={18} />}
      {children}
    </>
  )
  return href ? (
    <a className={'btn ' + kind} href={'#' + href} {...props}>
      {el}
    </a>
  ) : (
    <button className={'btn ' + kind} {...props}>
      {el}
    </button>
  )
}
export function IconBtn({ title, icon: Icon, ...p }: any) {
  return (
    <button className="icon" aria-label={title} title={title} {...p}>
      <Icon size={20} />
    </button>
  )
}
export function Play({ text, voice = s.voice, speed = s.speed }: any) {
  return <IconBtn icon={Volume2} title="Прослушать" onClick={() => say(text, voice, speed)} />
}
export function Fav({ item }: { item: string }) {
  const on = s.favs.includes(item)
  return (
    <button
      className={'icon fav ' + (on ? 'on' : '')}
      aria-label={on ? 'Убрать из избранного' : 'В избранное'}
      title={on ? 'Убрать из избранного' : 'В избранное'}
      onClick={() => favorite(item)}
    >
      <Bookmark size={19} fill={on ? 'currentColor' : 'none'} />
    </button>
  )
}
export function Header({ title, sub, children }: any) {
  return (
    <div className="split head">
      <div>
        <h1>{title}</h1>
        {sub && <p className="sub">{sub}</p>}
      </div>
      {children}
    </div>
  )
}
export function Back({ href, text }: any) {
  return (
    <a className="back" href={'#' + href}>
      <ArrowLeft size={16} /> {text}
    </a>
  )
}
export function Filter({ value, set, options = ['Все', ...levels] }: any) {
  return (
    <div className="pills">
      {options.map((x) => (
        <button key={x} className={value === x ? 'active' : ''} onClick={() => set(x)}>
          {x}
        </button>
      ))}
    </div>
  )
}
export const badge = (l: string) => <span className="badge">{l}</span>
export function Line({
  icon: Icon = BookOpen,
  color = 'blue',
  title,
  sub,
  to,
  onClick,
  trailing,
  children,
}: any) {
  const Wrapper = to ? 'a' : onClick ? 'button' : ('div' as any)
  return (
    <Wrapper className="line" href={to ? '#' + to : undefined} onClick={onClick}>
      <div className={'tile ' + color}>
        <Icon size={21} />
      </div>
      <div className="grow">
        <b>{title}</b>
        {sub && <small>{sub}</small>}
      </div>
      {children || trailing || ((to || onClick) && <ChevronRight size={18} />)}
    </Wrapper>
  )
}
export function Empty({ children }: any) {
  return <div className="empty">{children}</div>
}
export function Modal({ close, children, title }: any) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    const fn = () => close()
    window.addEventListener('hashchange', fn)
    return () => {
      el.close()
      window.removeEventListener('hashchange', fn)
    }
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="pad stack">
        <div className="split">
          <h2>{title}</h2>
          <IconBtn icon={X} title="Закрыть" onClick={close} />
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function SearchBox({ value, set, placeholder = 'Поиск', focus = false }: any) {
  return (
    <label className="searchbox">
      <Search size={19} />
      <input
        autoFocus={focus}
        type="search"
        placeholder={placeholder}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </label>
  )
}
export function GlobalSearch({ close }: any) {
  const [q, set] = useState('')
  const entries = [
    ...pages.map(([to, title, icon]) => ({ title, to, icon, sub: 'Раздел' })),
    ...allStories().map((a) => ({ title: a.title, to: 'read/' + a.id, icon: BookOpen, sub: a.category })),
    ...grammar.map((a) => ({ title: a.title, to: 'grammar/' + a.id, icon: GraduationCap, sub: a.formula })),
    ...audio.map((a) => ({ title: a.title, to: 'listen/' + a.id, icon: Headphones, sub: a.category })),
  ]
  const results = entries
    .filter((a) => (a.title + ' ' + a.sub).toLowerCase().includes(q.trim().toLowerCase()))
    .slice(0, 6)
  const list = search(q, 6)
  return (
    <Modal title="Поиск по приложению" close={close}>
      <SearchBox focus value={q} set={set} placeholder="Слово, перевод, статья или урок" />
      <div
        onClick={(e) => {
          if ((e.target as Element).closest('a')) close()
        }}
      >
        {results.map((a) => (
          <Line key={a.to} {...a} />
        ))}
        {list.map((k) => (
          <Line
            key={k}
            title={k}
            sub={meaning(k).slice(0, 80)}
            to={'dict/' + encodeURIComponent(k)}
            icon={BookA}
          />
        ))}
        {!results.length && !list.length && <Empty>Совпадений нет. Попробуйте часть слова.</Empty>}
      </div>
    </Modal>
  )
}
export function AddButton({ word, ctx = '', source = '', l = '', translation = '' }: any) {
  const key = lemma(word),
    card = findCard(key),
    ru = translation || meaning(key, ctx),
    [manual, set] = useState('')
  if (card)
    return (
      <Button href="words" kind="soft" icon={Check}>
        В моих словах
      </Button>
    )
  return (
    <>
      {!ru && <input placeholder="Ваш перевод" value={manual} onChange={(e) => set(e.target.value)} />}
      <Button
        icon={Plus}
        disabled={!ru && !manual.trim()}
        onClick={() => {
          const ex = example(key)
          add(
            newCard(key, ru || manual, {
              example: ctx || ex[0] || '',
              tr: ctx ? '' : ex[1] || '',
              ipa: en[key]?.[1] || en[key]?.[2] || '',
              level: l || rec(key)?.[6] || '',
              source,
            }),
          )
        }}
      >
        В мои слова
      </Button>
    </>
  )
}
const posNames = { n: 'сущ.', v: 'гл.', adj: 'прил.', adv: 'нареч.', pn: 'имя собств.', prep: 'предлог' }
export function WordInfo({ word, ctx = '', source = '', l = '', compact = false }: any) {
  const w = lemma(word),
    d = en[w],
    featured = rec(w),
    ex = example(w),
    [context, set] = useState(ctx)
  let senses = d?.[3] || [],
    p = senses[0]?.[0] || '',
    form = forms(w, p)
  let trans = meaning(w, context)
  const [more, setMore] = useState(!compact)
  return (
    <div className="stack word">
      <div className="split">
        <div>
          <h2 className="lex">{d?.[0] || w}</h2>
          {word.toLowerCase() !== w && <small>В тексте — {word}</small>}
        </div>
        <div className="row">
          {(featured?.[6] || l) && badge(featured?.[6] || l)}
          <Fav item={'dict/' + encodeURIComponent(w)} />
        </div>
      </div>
      <div className="row">
        {(['rp', 'us'] as const).map((v, i) => (
          <span key={v} className="row phon">
            <Play text={w} voice={v} />
            {i ? 'US' : 'UK'} {d?.[i + 1] as string}
          </span>
        ))}
      </div>
      {trans ? <h3>{trans}</h3> : <p>В локальном словаре нет перевода. Можно добавить свой.</p>}
      {ctx && <p className="quote">{ctx}</p>}
      {ex[0] && (
        <div className="inset">
          <b>
            {ex[0]} <Play text={ex[0]} />
          </b>
          <p>{ex[1]}</p>
          {ex[2] && <small>Tatoeba · {ex[2]}</small>}
        </div>
      )}
      <div className="row">
        <AddButton word={w} ctx={ctx} source={source} l={l} translation={trans} />
        {!more && (
          <Button kind="ghost" onClick={() => setMore(true)}>
            Все значения
          </Button>
        )}
      </div>
      {more && (
        <>
          {senses.length > 0 && (
            <div>
              <h3>Значения</h3>
              {senses.map(([pos, ru, def], i) => (
                <div className="sense" key={i}>
                  <small>
                    {i + 1}. {posNames[pos] || pos}
                  </small>{' '}
                  {ru}
                  {def && <small>{def}</small>}
                </div>
              ))}
            </div>
          )}
          {form && (
            <div>
              <small>Формы слова · подсказка</small>
              {form}
            </div>
          )}
          {featured && (
            <>
              <div className="inset">
                <b>{featured[5]}</b>
                <p>{featured[7]}</p>
              </div>
              <p>
                Близкие слова — {featured[4]}
                {featured[8] && ' · Антонимы — ' + featured[8]}
                {featured[9] && ' · Однокоренные — ' + featured[9]}
              </p>
            </>
          )}
          {!compact && (
            <label>
              Слово в контексте
              <input
                placeholder="Введите предложение с этим словом"
                value={context}
                onChange={(e) => set(e.target.value)}
              />
              <small>
                {context && meaning(w) !== trans
                  ? 'По контексту — ' + trans
                  : 'Для отдельных слов выбор значения уточняется по соседним словам.'}
              </small>
            </label>
          )}
        </>
      )}
    </div>
  )
}
export function Interactive({ text, source = '', level = '', article = false }: any) {
  const [pick, set] = useState<{ word: string; ctx: string } | null>(null)
  const parts = text.split(/(?<=[.!?])\s+/)
  return (
    <>
      {parts.map((sent, i) => (
        <React.Fragment key={i}>
          {sent.split(/([A-Za-z]+(?:['’][A-Za-z]+)?)/g).map((w, j) => {
            if (j % 2 === 0) return w
            let c = findCard(lemma(w))
            return (
              <button
                key={j}
                className={'token ' + (s.color && c ? (known(c) ? 'known' : 'learn') : '')}
                onClick={() => set({ word: w, ctx: sent })}
              >
                {w}
              </button>
            )
          })}{' '}
        </React.Fragment>
      ))}
      {pick && (
        <Modal close={() => set(null)} title="Словарь">
          <WordInfo compact word={pick.word} ctx={pick.ctx} source={source} l={level} />
        </Modal>
      )}
    </>
  )
}
export function Tiles({ list }: any) {
  return (
    <div className="tiles">
      {list.map((a) => (
        <div key={a.id} className="panel storyTile">
          <a href={'#read/' + a.id}>
            <img src={photo(a.img)} alt="" />
            <div className="pad">
              <div className="row">
                {badge(a.level)}
                <small>{a.category}</small>
              </div>
              <h3>{a.title}</h3>
              <small>
                {s.done.includes('read/' + a.id) ? 'Прочитано' : a.body.split(/\s+/).length + ' слов'}
              </small>
            </div>
          </a>
          <Fav item={'read/' + a.id} />
        </div>
      ))}
    </div>
  )
}
export function LevelChoice({ value, set }: any) {
  return (
    <select aria-label="Уровень" value={value} onChange={(e) => set(e.target.value)}>
      {levels.map((l) => (
        <option key={l}>{l}</option>
      ))}
    </select>
  )
}
