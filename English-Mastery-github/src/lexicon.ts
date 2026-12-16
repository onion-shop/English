import { pattern } from './patterns'
import dictFile from './data/dict.gz?inline'
import pairsFile from './data/examples.gz?inline'
import { findCard, s } from './store'
import { stories } from './reading'
import { audio, grammar } from './lessons'
export type Sense = [string, string, string]
export type Entry = [string, string, string, Sense[]]
type Pair = [string, string, string]
export let en: Record<string, Entry> = Object.create(null),
  ru: Record<string, string[]> = Object.create(null),
  names: string[] = [],
  pairs: Pair[] = []
async function unpack(url: string) {
  const b64 = url.slice(url.indexOf(',') + 1)
  const native = (Uint8Array as any).fromBase64
  const buf: Uint8Array<ArrayBuffer> = native
    ? native(b64)
    : Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
  return JSON.parse(
    await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).text(),
  )
}
export const common: Record<string, string> = Object.fromEntries(
  `the|определённый артикль
a|неопределённый артикль
an|неопределённый артикль
i|я
you|ты, вы
they|они
she|она
he|он
we|мы
it|это, оно
my|мой
her|её
his|его
its|его, её
their|их
your|твой, ваш
our|наш
me|мне, меня
us|нам, нас
them|им, их
him|ему, его
this|этот, это
that|тот, что
is|есть, является
are|есть, являетесь
am|есть, являюсь
was|был, была, было
were|были
be|быть
have|иметь
has|имеет
do|делать
did|делал
can|мочь
will|буду, будет
and|и
or|или
but|но
of|из, родительный падеж
for|для, за
in|в
on|на
at|у, в
as|как
to|к, чтобы
from|из, от
with|с
like|нравиться, как
about|о, около
by|у, посредством
so|так, поэтому
not|не
no|нет
yes|да
there|там
what|что
when|когда
where|где
how|как
why|почему
who|кто
now|сейчас
here|здесь
very|очень
new|новый
one|один
just|просто, только
out|наружу
only|только
some|несколько, немного
want|хотеть
know|знать
go|идти, ехать
get|получать, становиться
work|работать, работа
good|хороший
time|время
see|видеть
take|брать
make|делать, создавать
say|сказать
read|читать
come|приходить
look|смотреть
use|использовать
before|до, перед
back|назад, спина
learn|учить, узнавать
english|английский язык, английский
hello|привет, здравствуйте
world|мир
apple|яблоко
book|книга, бронировать
run|бежать, управлять
study|изучать, исследование
love|любить, любовь
water|вода
light|свет, лёгкий
bank|банк, берег
lake|озеро
boat|лодка
wander|бродить, странствовать
quiet|тихий, спокойный
sound|звук, звучать
look forward to|ждать с нетерпением
break the ice|растопить лёд, снять напряжение
give up|сдаваться, бросать
take off|взлетать, снимать
make up one's mind|принять решение
a piece of cake|проще простого
get along with|ладить с
would like|хотел бы
used to|раньше, бывало
have to|приходится
good morning|доброе утро
thank you|спасибо
good night|спокойной ночи
how are you|как дела
i love you|я люблю тебя
i don't know|я не знаю
see you later|увидимся позже
by the way|кстати
at the end|в конце
as soon as|как только
of course|конечно
in front of|перед`
    .split('\n')
    .map((l) => l.split('|')),
)
export const spotlight =
  `wander|бродить, странствовать|We often wander through the old town.|Мы часто бродим по старому городу.|roam, stroll|wander around • wander through|B1|Не путайте с wonder — интересоваться, задаваться вопросом.|stay|wanderer
curious|любопытный|I was curious about the sound.|Мне стало любопытно, что это за звук.|inquisitive|curious about • genuinely curious|A2|О предмете интереса говорят с about.|indifferent|curiosity
glimpse|мимолётный взгляд|I caught a glimpse of the sea.|Я мельком увидел море.|brief look|catch a glimpse of|B2|В этом обороте сохраняется артикль a.||
delight|восторг, радость|To my delight, the sun came out.|К моей радости, вышло солнце.|joy|to my delight • take delight in|B1|После take delight in нужна форма -ing.|disappointment|delightful
serene|безмятежный|The lake looked serene at dawn.|На рассвете озеро казалось безмятежным.|calm, peaceful|serene beauty • serene smile|C1|После look в значении «выглядеть» нужно прилагательное.|restless|serenity
journey|путешествие, поездка|The journey took two hours.|Поездка заняла два часа.|trip|a long journey • a return journey|A2|Journey обозначает отдельную поездку, travel — путешествия в целом.||
notice|замечать|Did you notice the sign?|Ты заметил знак?|spot, observe|notice a change • notice a difference|B1|В вопросе с did используйте notice без -d.|overlook|noticeable
reliable|надёжный|We need a reliable source.|Нам нужен надёжный источник.|dependable|reliable information|B1|Надёжность предмета или человека — reliability.|unreliable|rely
achieve|достигать|We achieved our goal.|Мы достигли цели.|attain|achieve a goal • achieve success|B1|После achieve предлог не нужен.|fail|achievement
improve|улучшать|Reading helps me improve my English.|Чтение помогает мне улучшить английский.|enhance|improve your skills|A2|Дополнение ставится без предлога.|worsen|improvement
opportunity|возможность|It was a great opportunity to learn.|Это была прекрасная возможность чему-то научиться.|chance|take an opportunity|B1|После opportunity часто ставят to с инфинитивом.||
borrow|брать взаймы|Can I borrow your pen?|Можно одолжить твою ручку?|take on loan|borrow from a friend|A2|Borrow означает брать, lend — давать.|lend|borrower
make|делать, создавать|I made a mistake.|Я допустил ошибку.|create|make a mistake • make a decision|A1|Говорят make a mistake, не do a mistake.|destroy|maker
take|брать|Let’s take a break.|Давай сделаем перерыв.|pick up|take a break • take a photo|A1|В устойчивых сочетаниях перевод зависит от существительного.|give|taker
run|бежать, управлять|They run a small company.|Они управляют небольшой компанией.|manage, jog|run a business • run fast|A1|Для компании run значит «управлять».|walk|runner
bank|банк, берег|We sat on the river bank.|Мы сидели на берегу реки.|shore|river bank • bank account|A2|Берег моря обычно называют coast или shore.||banker
light|свет, лёгкий|I travel with a light bag.|Я путешествую с лёгкой сумкой.|bright, lightweight|light luggage • turn on the light|A2|Учитывайте, относится ли слово к весу или освещению.|heavy, dark|lightly
book|книга, бронировать|I’d like to book a room.|Я хотел бы забронировать номер.|reserve|book a flight • read a book|A1|После to в примере book — глагол.||booking
look forward to|ждать с нетерпением|I look forward to seeing you.|С нетерпением жду встречи с вами.|anticipate|look forward to hearing from you|B1|Здесь to — предлог, поэтому далее ставим -ing.||
break the ice|снять напряжение|A joke helped break the ice.|Шутка помогла снять напряжение.|start a conversation|help break the ice|B2|Переносный смысл — помочь людям разговориться.||`
    .split('\n')
    .map((l) => l.split('|'))
const irregular =
  `be was been being is|go went gone going goes|have had had having has|do did done doing does|get got got getting gets|make made made making makes|see saw seen seeing sees|write wrote written writing writes|read read read reading reads|buy bought bought buying buys|break broke broken breaking breaks|think thought thought thinking thinks|come came come coming comes|run ran run running runs|bring brought brought bringing brings|know knew known knowing knows|take took taken taking takes|find found found finding finds|feel felt felt feeling feels|leave left left leaving leaves|sit sat sat sitting sits|say said said saying says|tell told told telling tells|give gave given giving gives|hear heard heard hearing hears|meet met met meeting meets|put put put putting puts|catch caught caught catching catches|can could|start started|wear wore worn wearing wears|eat ate eaten eating eats|drink drank drunk drinking drinks|speak spoke spoken speaking speaks|stand stood stood standing stands|win won won winning wins|choose chose chosen choosing chooses|lead led led leading leads|sleep slept slept sleeping sleeps|teach taught taught teaching teaches|hold held held holding holds|draw drew drawn drawing draws|keep kept kept keeping keeps|forget forgot forgotten forgetting forgets|lose lost lost losing loses|spend spent spent spending spends|grow grew grown growing grows|send sent sent sending sends|pay paid paid paying pays|build built built building builds|ride rode ridden riding rides|drive drove driven driving drives|fall fell fallen falling falls|fly flew flown flying flies|cut cut cut cutting cuts|understand understood understood understanding understands|sell sold sold selling sells|become became become becoming becomes|mean meant meant meaning means|swim swam swum swimming swims|begin began begun beginning begins|stop stopped stopped stopping stops|plan planned planned planning plans|travel travelled travelled travelling travels|child children|man men|woman women|person people|foot feet|tooth teeth|mouse mice|good better best|bad worse worst`
    .split('|')
    .map((x) => x.split(' '))
const roots = new Map<string, string>()
irregular.forEach((a) => a.slice(1).forEach((w) => roots.set(w, a[0])))
export const norm = (x: string) =>
  x
    .toLowerCase()
    .trim()
    .replace(/’/g, "'")
    .replace(/ё/g, 'е')
    .replace(/[\s.?!,;:]+$/, '')
export const words = (t: string) => t.match(/[A-Za-z]+(?:['’][a-z]+)?/g) || []
export function lemma(input: string) {
  let w = norm(input)
  if (Object.hasOwn(common, w) || findCard(w)) return w
  if (roots.has(w)) return roots.get(w)!
  if (en[w]) return w
  for (const [suffix, add] of [
    ['ies', 'y'],
    ['ied', 'y'],
    ['es', ''],
    ['s', ''],
    ['ed', 'e'],
    ['ed', ''],
    ['ing', 'e'],
    ['ing', ''],
    ["'s", ''],
    ['er', ''],
    ['est', ''],
  ]) {
    if (w.endsWith(suffix)) {
      const t = w.slice(0, -suffix.length) + add
      if (en[t]) return t
      if (/(.)\1$/.test(t) && en[t.slice(0, -1)]) return t.slice(0, -1)
    }
  }
  return w
}
export function forms(w: string, pos: string) {
  if (w === 'be') return 'be · was/were · been · being · is'
  if (w === 'can' || (w === 'start' && pos === 'n')) return ''
  if (w === 'wander') return 'wander · wandered · wandered · wandering · wanders'
  const ir = irregular.find((a) => a[0] === w)
  if (ir && ir.length >= 2 && w !== 'start') return ir.join(' · ')
  if (!/^[a-z]{3,}$/.test(w)) return ''
  const y = /[^aeiou]y$/.test(w),
    pl = y ? w.slice(0, -1) + 'ies' : w + (/(ch|sh|s|x|z)$/.test(w) ? 'es' : 's')
  if (
    pos === 'adj' &&
    [
      'small',
      'great',
      'cheap',
      'long',
      'short',
      'old',
      'new',
      'high',
      'slow',
      'quiet',
      'fast',
      'light',
      'dark',
      'young',
      'bright',
      'cold',
      'warm',
      'weak',
      'strong',
      'tall',
    ].includes(w)
  )
    return w + ' · ' + w + 'er · ' + w + 'est'
  if (
    pos === 'n' &&
    !/(ness|ing|ics|tion|ment|ity|s)$/.test(w) &&
    !'water bread advice information money music work tea milk rice coffee news furniture equipment food time air traffic weather'
      .split(' ')
      .includes(w)
  )
    return pl
  if (pos !== 'v' || /[^aeiou][aeiou][bdfglmnprst]$/.test(w) || /ie$/.test(w)) return ''
  const past = y ? w.slice(0, -1) + 'ied' : w + (/e$/.test(w) ? 'd' : 'ed')
  return [w, past, past, w.replace(/([^e])e$/, '$1') + 'ing', pl].join(' · ')
}
export async function loadLex() {
  const [e, r] = await unpack(dictFile)
  en = Object.assign(Object.create(null), e)
  for (let [k, v] of Object.entries(r)) ru[norm(k)] = v as string[]
  for (let [k, v] of Object.entries(common)) if (!en[k]) en[k] = [k, '', '', [['', v, '']]]
  for (const [a, values] of Object.entries(ru))
    for (const word of values) {
      const k = norm(word)
      if (!k || en[k] || !/^[a-z][a-z '-]+$/.test(k)) continue
      en[k] = [word, '', '', [['', a, '']]]
    }
  names = Object.keys(en)
  for (const w of names)
    for (const sense of en[w][3])
      for (const x of sense[1].split(', ')) {
        let k = norm(x)
        if (!ru[k]) ru[k] = []
        if (ru[k].length < 25 && !ru[k].includes(w)) ru[k].push(w)
      }
}
export async function loadExamples() {
  pairs = await unpack(pairsFile)
}
export const rec = (w: string) => spotlight.find((a) => a[0] === w)
export function meaning(w: string, ctx = '') {
  const key = lemma(w),
    text = ctx.toLowerCase()
  if (ctx) {
    const hints = {
      bank: [/river|shore|water|lake|stream|opposite/, 'берег', 'банк'],
      book: [/room|flight|ticket|table|hotel|reserve/, 'бронировать', 'книга'],
      run: [/company|business|shop|team|studio/, 'управлять', 'бежать'],
      light: [/bag|weight|luggage|box/, 'лёгкий', 'свет'],
      take: [/take[s]?\s+(the|a)\s+(bus|train|boat)/, 'ехать на транспорте', 'брать'],
      right: [/turn|left|side/, 'правый, направо', 'правильный'],
      watch: [/wrist|time/, 'часы', 'наблюдать'],
      can: [/can of/, 'банка', 'мочь'],
    }[key] as [RegExp, string, string] | undefined
    if (Array.isArray(hints)) return hints[0].test(text) ? hints[1] : hints[2]
  }
  return (
    findCard(key)?.ru ||
    (Object.hasOwn(common, key) ? common[key] : '') ||
    rec(key)?.[1] ||
    en[key]?.[3][0]?.[1] ||
    ''
  )
}
export function example(w: string) {
  const card = findCard(w),
    f = rec(w)
  if (card?.example) return [card.example, card.tr, '']
  if (f) return [f[2], f[3], '']
  if (!/^[a-z '-]+$/i.test(w)) return []
  const m = new RegExp('\\b' + w + '\\b', 'i')
  let first: Pair | undefined
  for (let row of pairs) {
    if (m.test(row[0])) {
      first ??= row
      if (row[0].length > 23) return row
    }
  }
  return first || []
}
export function search(q: string, n = 15) {
  let k = norm(q)
  if (!k) return []
  const rus = /[а-я]/i.test(k),
    r = new Set<string>()
  const add = (x: string) => {
    if (x && r.size < n) r.add(x.toLowerCase())
  }
  if (rus) ru[k]?.forEach(add)
  else {
    if (en[lemma(k)]) add(lemma(k))
    if (en[k]) add(k)
  }
  s.words.filter((a) => norm(a.word + ' ' + a.ru).includes(k)).forEach((a) => add(a.word))
  let list = rus ? Object.keys(ru) : names
  for (const test of [(v: string) => v.startsWith(k), (v: string) => v.includes(k)]) {
    for (let word of list) {
      if (r.size >= n) break
      if (test(word)) rus ? ru[word].forEach(add) : add(word)
    }
  }
  return [...r]
}
export const phrasePairs = [
  ...audio.flatMap((a) => a.en.map((t, i) => [t, a.ru[i], 'Урок'])),
  ...spotlight.map((a) => [a[2], a[3], 'Практикум']),
  ...stories.map((a) => [a.summary, a.ru, 'Чтение']),
  ...Object.entries(common)
    .filter(([a]) => a.includes(' '))
    .map(([k, v]) => [k, v, 'Разговорник']),
  ['Hello, how are you?', 'Привет, как дела?', 'Разговорник'],
  ['I am learning English.', 'Я учу английский.', 'Разговорник'],
  ['Hello world!', 'Привет, мир!', 'Разговорник'],
  ['I want to learn English.', 'Я хочу выучить английский.', 'Разговорник'],
  ['I love learning English.', 'Я люблю учить английский.', 'Разговорник'],
  ['I like reading books.', 'Мне нравится читать книги.', 'Разговорник'],
  ['Thank you very much.', 'Большое спасибо.', 'Разговорник'],
  ['I go to work every day.', 'Я хожу на работу каждый день.', 'Разговорник'],
  ['Nice to meet you.', 'Приятно познакомиться.', 'Разговорник'],
]
export function translate(input: string, reverse: boolean) {
  const i = +reverse,
    k = 1 - i
  const sentences =
    input
      .match(/[^.!?\n]+[.!?]*/g)
      ?.map((x) => x.trim())
      .filter(Boolean) || []
  const found = new Map<string, string[]>(),
    wanted = new Set(sentences.map(norm))
  for (const list of [phrasePairs, pairs]) {
    for (const row of list) {
      if (!wanted.size) break
      const key = norm(row[i])
      if (wanted.delete(key)) found.set(key, row)
    }
  }
  return sentences.map((line) => {
    const match = found.get(norm(line)),
      model = pattern(line, reverse)
    const parts = line.match(/[a-zA-Zа-яА-ЯёЁ]+(?:['’][a-z]+)?|[^\s]/g) || []
    const fragments: { a: string; b: string }[] = []
    for (let j = 0; j < parts.length; j++) {
      let a = parts[j],
        b = ''
      for (let size = Math.min(parts.length - j, 5); size >= 1; size--) {
        let chunk = parts.slice(j, j + size).join(' ')
        if (/[.,!?;:]/.test(chunk)) continue
        if (reverse)
          b =
            ru[norm(chunk)]?.slice(0, 3).join(', ') ||
            s.words.find((t) => norm(t.ru) === norm(chunk))?.word ||
            ''
        else b = meaning(chunk, line)
        if (b) {
          a = chunk
          j += size - 1
          break
        }
      }
      fragments.push({ a, b })
    }
    return {
      line,
      full: match?.[k] || model?.result,
      credit: match?.[2] || (model ? 'Грамматический шаблон' : ''),
      reason: model?.reason,
      options: model?.options || [],
      fragments,
    }
  })
}
