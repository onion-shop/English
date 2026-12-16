import { audio, grammar } from './lessons'
import { levels, stories, Story } from './reading'
import { s, change, log, complete, shuffle, Q, percent, level, toHash, Quiz } from './store'
import { meaning, spotlight, words } from './lexicon'
export const rules: [RegExp, string, string][] = [
  [/\bi\b/g, 'I', 'Местоимение I всегда пишется с заглавной буквы.'],
  [/\benglish\b/g, 'English', 'Названия языков пишутся с заглавной буквы.'],
  [/\bI (?:is|are)\b/g, 'I am', 'С I нужна форма am.'],
  [/\b(He|She|It) (?:are|am)\b/gi, '$1 is', 'С третьим лицом единственного числа нужна форма is.'],
  [/\b(you|they|we) is\b/gi, '$1 are', 'Здесь нужна форма are.'],
  [/\b(he|she|it) (?:don't|don’t)\b/gi, '$1 doesn’t', 'Отрицание в третьем лице строится с does.'],
  [/\b(I|they|we|you) doesn['’]t\b/gi, '$1 don’t', 'Для этой формы подлежащего используйте do.'],
  [/\b(he|she|it) have\b/gi, '$1 has', 'В утвердительной форме используйте has.'],
  [/\b(he|she|it) go\b/gi, '$1 goes', 'В третьем лице go принимает окончание -es.'],
  [
    /\b(he|she|it) (work|like|want|live|play|need|know|speak|walk|love|read|eat|run|look|think|take|make)\b/gi,
    '$1 $2s',
    'В Present Simple после he, she или it добавьте -s.',
  ],
  [
    /\b(does|doesn['’]t|did|didn['’]t) (works|likes|wants|plays|lives|needs|runs|speaks)\b/gi,
    '$1 $2',
    'После вспомогательного глагола нужен инфинитив без -s.',
  ],
  [
    /\b(did|didn['’]t|doesn['’]t|does) (went|goes)\b/gi,
    '$1 go',
    'Время и лицо уже выражены вспомогательным глаголом.',
  ],
  [/\b(have|has|had) went\b/gi, '$1 gone', 'После have в Perfect нужна третья форма go.'],
  [/\b(have|has|had) saw\b/gi, '$1 seen', 'Третья форма see — seen.'],
  [
    /\b(can|must|should|could|will|would|might) to\b/gi,
    '$1',
    'После модального глагола частица to не нужна.',
  ],
  [/\b(he|she|it) is agree\b/gi, '$1 agrees', 'Agree сам является глаголом.'],
  [/\b(am|are) agree\b/gi, 'agree', 'Agree сам является глаголом.'],
  [
    /\bI am (?:study|learn|go|work|play)\b(?!ing)/g,
    'I am $&',
    'В Present Continuous к глаголу добавляется -ing.',
  ],
  [
    /\bI (?:very like|like very much) (?!it\b)([^.!?,\n]+)/gi,
    'I really like $1',
    'Усиливайте глагол при помощи really.',
  ],
  [
    /\bI want (learn|go|see|buy|try|study|read|visit|work|speak|improve)\b/gi,
    'I want to $1',
    'После want перед глаголом требуется to.',
  ],
  [
    /\b(enjoy|enjoyed) to (read|travel|walk|play|work|learn)\b/gi,
    '$1 $2ing',
    'После enjoy используется герундий.',
  ],
  [/\b(look forward to) (see|meet|hear)\b/gi, '$1 $2ing', 'Здесь to является предлогом.'],
  [/\bdepend of\b/gi, 'depend on', 'Устойчивое сочетание depend on.'],
  [/\binterested (?:on|at)\b/gi, 'interested in', 'После interested нужен предлог in.'],
  [/\bdiscuss about\b/gi, 'discuss', 'После discuss предмет обсуждения ставят без about.'],
  [/\blisten music\b/gi, 'listen to music', 'Перед объектом после listen нужен предлог to.'],
  [/\bgo to home\b/gi, 'go home', 'Home в данном случае наречие направления.'],
  [/\bdo a mistake\b/gi, 'make a mistake', 'Устойчивое выражение make a mistake.'],
  [/\bdid a mistake\b/gi, 'made a mistake', 'В прошедшем времени говорим made a mistake.'],
  [
    /\badvi[cs]es\b(?= (?:are|were))/gi,
    'pieces of advice',
    'Advice неисчисляемое, порции считаются через pieces.',
  ],
  [/\binformations\b/gi, 'information', 'Information не имеет формы множественного числа.'],
  [/\bmore better\b/gi, 'better', 'В better уже выражена сравнительная степень.'],
  [
    /\ba (apple|hour|idea|orange|umbrella|interesting|important|exam|example)\b/gi,
    'an $1',
    'Перед гласным звуком употребляется an.',
  ],
  [/\ban (university|user|European)\b/gi, 'a $1', 'Здесь слово начинается с согласного звука /j/.'],
  [/\b(very|the|to|is|a|and|my|in) \1\b/gi, '$1', 'Проверьте повтор слова.'],
  [/\brecieve\b/gi, 'receive', 'Проверьте порядок букв после c.'],
  [/\bteh\b/gi, 'the', 'Переставлены буквы.'],
  [/\byestarday\b/gi, 'yesterday', 'Проверьте написание yesterday.'],
]
export function check(input: string) {
  let output = input.trim(),
    issues: string[] = []
  for (const [re, sub, note] of rules) {
    const next = output.replace(re, (...a) => {
      if (note.startsWith('В третьем лице') || note.startsWith('В утвердительной форме')) {
        const prefix = output.slice(0, a.at(-2))
        if (/\b(do|does|did|can|will|would|must|should|could|may|might)\s+$/i.test(prefix)) return a[0]
      }
      if (note.startsWith('В Present Continuous')) return a[0] + 'ing'
      if (note.startsWith('После вспомогательного')) return a[0].slice(0, -1)
      return sub.replace(/\$(\d)/g, (_, n) => a[+n] || '')
    })
    if (next !== output) issues.push(note)
    output = next
  }
  let cap = output.replace(/(^|[.!?]\s+)([a-z])/g, (_, p, x) => p + x.toUpperCase())
  if (cap !== output) issues.push('Начинайте предложение с заглавной буквы.')
  if (/[a-z]$/i.test(cap)) {
    issues.push('В конце предложения нужен знак препинания.')
    cap += /^(do|does|can|are|what|when|where|why|how|would|is|did)\b/i.test(cap) ? '?' : '.'
  }
  const natural = cap
    .replace(/\bI am\b/g, 'I’m')
    .replace(/\bI would like to\b/g, 'I’d like to')
    .replace(/\bdo not\b/g, 'don’t')
    .replace(/\bI want to ask\b/g, 'I’d like to ask')
    .replace(/\bvery tired\b/gi, 'exhausted')
    .replace(/\bvery big\b/gi, 'huge')
  const formal = cap
    .replace(/\bI think\b/g, 'In my view,')
    .replace(/\bI want to\b/g, 'I would like to')
    .replace(/\bCan you\b/g, 'Could you please')
    .replace(/\bget in touch with\b/g, 'contact')
    .replace(/\bI’m\b/g, 'I am')
    .replace(/\bdon’t\b/g, 'do not')
  return { output: cap, issues, natural, formal }
}
export const kinds = [
  'Смешанный',
  'Словарный запас',
  'Грамматика',
  'Чтение',
  'Аудирование',
  'Порядок слов',
  'Перевод',
]
function make(a: string[], kind: string, l: string, note: string, extra: Partial<Q> = {}): Q {
  return {
    prompt: a[0],
    choices: shuffle([...new Set(a.slice(1))]),
    answer: a[1],
    kind,
    level: l,
    note,
    ...extra,
  }
}
export function gQuestions(g: (typeof grammar)[number]) {
  return g.items.map((a) => make(a, kinds[2], g.level, g.ru, { ref: 'grammar/' + g.id }))
}
export function readQuestions(a: Story) {
  return a.quiz.map((q) => {
    const evidence = a.body
      .split(/(?<=[.!?])\s+/)
      .map(
        (t) =>
          [
            t,
            words(q[1] + ' ' + q[0]).filter(
              (w) => w.length > 3 && t.toLowerCase().includes(w.toLowerCase()),
            ).length,
          ] as const,
      )
      .sort((a, b) => b[1] - a[1])[0]
    return make(q, kinds[3], a.level, a.summary + ' ' + (evidence?.[1] ? evidence[0] : ''), {
      passage: a.body,
      ref: 'read/' + a.id,
    })
  })
}
export function listenQuestions(a: (typeof audio)[number]) {
  const sound = a.en.join(' ')
  return [
    make(a.quiz, kinds[4], a.level, a.ru.join(' '), { sound, ref: 'listen/' + a.id }),
    ...a.en.map((line, i) =>
      make(
        ['Какой перевод соответствует фразе?', a.ru[i], ...a.ru.filter((_, j) => i !== j)],
        kinds[4],
        a.level,
        line,
        { sound: line, ref: 'listen/' + a.id },
      ),
    ),
  ]
}
export function wordQuestions(list: string[], rev = false) {
  const rows = list.map((w) => [w, meaning(w).split(',').slice(0, 2).join(',')]).filter((a) => a[1])
  const opts = [...rows, ...spotlight]
  return rows.map((a) =>
    make(
      [
        a[+rev],
        a[+!rev],
        ...shuffle(
          opts.filter((b) => b[0] !== a[0] && !b[1].split(',').some((t) => a[1].includes(t.trim()))),
        )
          .slice(0, 3)
          .map((b) => b[+!rev]),
      ],
      kinds[rev ? 6 : 1],
      spotlight.find((b) => b[0] === a[0])?.[6] ||
        stories.find((x) => x.keys.includes(a[0]))?.level ||
        'B1',
      a[0] + ' — ' + a[1],
      { ref: 'dict/' + encodeURIComponent(a[0]) },
    ),
  )
}
function gap(text: string, l: string, ref: string, listen = false): Q {
  const pool = words(text).filter((w) => w.length > 3)
  const word = pool.sort((a, b) => b.length - a.length)[0] || words(text)[0] || text
  return make(
    [
      (listen ? 'Какое слово вы слышите вместо пропуска? ' : '') + text.replace(word, '___'),
      word,
      ...new Set(
        shuffle(
          pool
            .filter((w) => w !== word)
            .concat(['little', 'long', 'certain', 'before'].filter((w) => w !== word)),
        ).slice(0, 3),
      ),
    ],
    kinds[listen ? 4 : 3],
    l,
    text,
    { ref, sound: listen ? text : undefined },
  )
}
function order(t: string, l: string, ref: string) {
  let a = t.split(' '),
    alts = new Set<string>()
  for (let i = 1; i < Math.min(5, a.length); i++) {
    let b = [...a]
    ;[b[i - 1], b[i]] = [b[i], b[i - 1]]
    alts.add(b.join(' '))
  }
  return make(
    ['Выберите порядок слов для нейтрального предложения.', t, ...[...alts].slice(0, 2)],
    kinds[5],
    l,
    t,
    { ref },
  )
}
export function buildTest(kind: string, n: number, diagnostic = false) {
  const g = grammar.flatMap(gQuestions),
    r = stories.flatMap(readQuestions),
    a = audio.flatMap(listenQuestions)
  const sentences = stories.flatMap((x) =>
    x.body
      .split(/(?<=[.!?])\s+/)
      .filter((t) => words(t).length > 6 && !/[“”]/.test(t))
      .map((t) => ({ t, x })),
  )
  const o = sentences.map(({ t, x }) => order(t, x.level, 'read/' + x.id))
  const ws = [...new Set([...spotlight.map((a) => a[0]), ...stories.flatMap((x) => x.keys)])]
  const v = wordQuestions(ws),
    tr = wordQuestions(ws, true)
  if (diagnostic)
    return levels.flatMap((l) =>
      [g, r, a, o].map((group) => shuffle(group.filter((x) => x.level === l))[0]),
    )
  const sets = [
    [],
    v,
    g,
    r.concat(sentences.map(({ t, x }) => ({ ...gap(t, x.level, 'read/' + x.id), passage: x.body }))),
    a.concat(audio.flatMap((x) => x.en.map((t) => gap(t, x.level, 'listen/' + x.id, true)))),
    o,
    tr,
  ]
  if (kind === kinds[0]) {
    const groups = sets.slice(1).map((l) => shuffle(l))
    return shuffle(Array.from({ length: n }, (_, i) => groups[i % groups.length].pop()!))
  }
  return shuffle(sets[kinds.indexOf(kind)]).slice(0, n)
}
export function startQuiz(title: string, items: Q[], ref = '', placement = false) {
  if (!items.length) return
  if (
    s.quiz &&
    !s.quiz.completed &&
    s.quiz.answers.length &&
    !confirm('Заменить незавершённый тест новым?')
  )
    return
  change(() => {
    s.quiz = {
      title,
      items,
      answers: [],
      ref,
      placement,
      completed: false,
      back: location.hash.slice(1) || 'home',
    }
    s.last = 'quiz'
  })
  toHash('quiz')
}
export const correct = (q: Quiz) => q.items.filter((x, i) => x.answer === q.answers[i]).length
export function finish(q: Quiz) {
  const score = percent(correct(q), q.items.length)
  change(() => {
    q.completed = true
    if (q.placement) {
      let passed = 0
      for (let l of levels) {
        const idx = q.items.map((x, i) => (x.level === l ? i : -1)).filter((i) => i >= 0)
        if (idx.filter((i) => q.items[i].answer === q.answers[i]).length < 3) break
        passed++
      }
      s.level = levels[Math.max(0, passed - 1)] as typeof s.level
    }
    if (q.ref && score >= 80) complete(q.ref)
    const detail = q.items
      .map(
        (x, i) =>
          (q.answers[i] === x.answer ? '✓ ' : '✗ ') +
          x.kind +
          ' · ' +
          x.prompt +
          '\n' +
          q.answers[i] +
          ' → ' +
          x.answer +
          '\n' +
          x.note,
      )
      .join('\n\n')
    log('Тест', q.title, q.ref || 'tests', { score, detail, level: q.placement ? s.level : undefined })
    for (const kind of new Set(q.items.map((x) => x.kind))) {
      const ids = q.items.map((x, i) => (x.kind === kind ? i : -1)).filter((i) => i >= 0)
      log('Навык', kind, q.ref || 'tests', {
        skill: kind,
        score: percent(ids.filter((i) => q.items[i].answer === q.answers[i]).length, ids.length),
      })
    }
    s.last = q.ref || 'tests'
  })
}
export const scenarios = [
  [
    'Знакомство',
    'What do you do in your free time?',
    'How did you get into it?',
    'Who would you recommend it to?',
    'I’m really into … • I got into it because …',
  ],
  [
    'Деловая встреча',
    'What should our next project focus on?',
    'What resources will we need?',
    'How will we measure success?',
    'I suggest we … • We’ll need …',
  ],
  [
    'Путешествие',
    'Welcome to the hotel. How can I help?',
    'How many nights would you like to stay?',
    'Do you have any special requests?',
    'I’d like to book … • Would it be possible to …?',
  ],
  [
    'Собеседование',
    'Could you introduce yourself?',
    'What is a problem you solved recently?',
    'What would you like to learn in this role?',
    'I was responsible for … • As a result …',
  ],
  [
    'Дискуссия',
    'Should city centres be car-free?',
    'What is the strongest argument against your view?',
    'What compromise might work?',
    'On balance … • I take your point, but …',
  ],
  [
    'В кафе',
    'What would you like today?',
    'Would you like anything to drink?',
    'Is that for here or to go?',
    'Could I have …? • To go, please.',
  ],
  [
    'Свободная тема',
    'What would you like to talk about?',
    'What makes this topic interesting to you?',
    'Which question is still open?',
    'What interests me most is … • I wonder whether …',
  ],
]
export const prompts = [
  'История|You miss the last bus. What happens next?',
  'Эссе|Should people have a shorter working week? Give two reasons.',
  'Письмо|Invite a friend to visit your town for a weekend.',
  'Деловое письмо|Ask a supplier to confirm a new delivery date.',
  'Отчёт|Explain what changed during a one-week experiment.',
  'Резюме текста|Summarise the last article you read in three sentences.',
  'Мнение|Is it better to live near the sea or in a city?',
  'Описание|Describe your favourite room without naming it.',
  'Новость|Report the opening of a fictional city park.',
  'Творчество|Write a letter from your future self.',
]
