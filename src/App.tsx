import { useEffect, useRef, useState } from 'react'
import type { ButtonHTMLAttributes, FormEvent, ReactNode } from 'react'

const paths = {
  cross: 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
  queue: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
  calendar: 'M8 3v4m8-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1z',
  timer: 'M10 2h4m-2 7v4l2 2m6-9 1-1m-1 8a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',
  chart: 'M4 4v16h16M8 15v-3m4 3V8m4 7v-5',
  settings: 'M10 3h4l.6 2.3 2 .9 2.1-1.1 2 3.5-1.7 1.6v2.5l1.7 1.6-2 3.5-2.1-1.1-2 .9L14 20h-4l-.6-2.4-2-.9-2.1 1.1-2-3.5L5 12.7v-2.5L3.3 8.6l2-3.5 2.1 1.1 2-.9z M14.7 11.5a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0z',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m12-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m11-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm9 14v-2a4 4 0 0 0-3-4m-2-12a4 4 0 0 1 0 8',
  arrived: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m11-14a4 4 0 1 1-8 0 4 4 0 0 1 8 0zm4 4 2 2 3-4',
  clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  check: 'm5 12 4 4L19 6',
  done: 'm8 12 3 3 5-6m5 3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  absent: 'm9 9 6 6m0-6-6 6m12-3a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  ticket: 'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM14 6v2m0 3v2m0 3v2',
  plus: 'M12 5v14M5 12h14',
  bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  skip: 'm5 5 11 7-11 7zM19 5v14',
  search: 'm20 20-4-4m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
  chevron: 'm9 6 6 6-6 6',
  sort: 'm8 9 4-4 4 4m-8 6 4 4 4-4',
  close: 'm6 6 12 12M18 6 6 18',
  globe: 'M3 12h18m0 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0zm-5 0a4 9 0 1 1-8 0 4 9 0 0 1 8 0z',
  building: 'M3 21h18M5 21V5h14v16M9 9h6m-3-3v6m-2 9v-5h4v5',
  phone: 'M7 3H4a1 1 0 0 0-1 1c0 9 8 17 17 17a1 1 0 0 0 1-1v-3l-5-2-2 2a14 14 0 0 1-7-7l2-2z',
  info: 'M12 11v5m0-8h.01m9 4a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  alert: 'm12 3 10 17H2L12 3zm0 6v4m0 3h.01',
  logout: 'M10 4H4v16h6m-1-8h12m-4-4 4 4-4 4',
  pulse: 'M3 12h4l3-6 4 12 3-6h4',
  undo: 'M8 5l-5 5 5 5m-5-5h11a5 5 0 0 1 0 10',
} as const
type Glyph = keyof typeof paths
function Icon({ name, className = 'size-5' }: { name: Glyph; className?: string }) {
  return <svg aria-hidden="true" className={`shrink-0 ${className}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>
}

type Lang = 'bn' | 'en'
type State = 'booked' | 'confirmed' | 'arrived' | 'serving' | 'done' | 'absent' | 'cancelled'
type Source = 'self' | 'family' | 'walkin'
type Patient = { id: number; bn: string; en: string; age: number; phone: string; source: Source; status: State; confirmed: boolean; wait?: number; note?: string }
type Page = 'queue' | 'schedule' | 'release' | 'summary' | 'settings'
type Overlay = 'walkin' | 'delay' | 'detail' | 'release' | 'off' | 'cancel' | null
type Day = { start: string; end: string; capacity: number; state: 'open' | 'closed' | 'off' }
type Filter = 'all' | 'waiting' | 'arrived' | 'done' | 'absent'
const sources: Record<Source, [string, string]> = { self: ['নিজে', 'Self'], family: ['পরিবার', 'Family'], walkin: ['সরাসরি', 'Walk-in'] }
const tones = {
  blue: 'bg-tint text-pressed',
  green: 'bg-good-bg text-good',
  amber: 'bg-warn-bg text-warn',
  red: 'bg-bad-bg text-bad',
  gray: 'bg-inactive text-muted',
}
const statuses: Record<State, [string, string, Glyph, keyof typeof tones]> = {
  booked: ['বুক করা', 'Booked', 'clock', 'amber'],
  confirmed: ['নিশ্চিত', 'Confirmed', 'check', 'blue'],
  arrived: ['উপস্থিত', 'Arrived', 'arrived', 'green'],
  serving: ['ডাক্তার দেখছেন', 'In consultation', 'pulse', 'blue'],
  done: ['শেষ', 'Done', 'done', 'green'],
  absent: ['অনুপস্থিত', 'Absent', 'absent', 'red'],
  cancelled: ['বাতিল', 'Cancelled', 'close', 'gray'],
}
const nav: [Page, Glyph, string, string][] = [
  ['queue', 'queue', 'আজকের সিরিয়াল', "Today's Queue"],
  ['schedule', 'calendar', 'সময়সূচি', 'Schedule'],
  ['release', 'timer', 'অনিশ্চিত সিরিয়াল', 'Unconfirmed'],
  ['summary', 'chart', 'দৈনিক সারাংশ', 'Daily Summary'],
  ['settings', 'settings', 'সেটিংস', 'Settings'],
]
const names = [
  ['আব্দুল করিম', 'Abdul Karim'], ['সাবিনা আক্তার', 'Sabina Akter'], ['ইমরান হোসেন', 'Imran Hossain'],
  ['নাসিমা বেগম', 'Nasima Begum'], ['আমিনুল ইসলাম', 'Aminul Islam'], ['হালিমা খাতুন', 'Halima Khatun'],
  ['মো. আব্দুর রহমান', 'Md. Abdur Rahman'], ['ফাতেমা বেগম', 'Fatema Begum'], ['মো. সাইফুল ইসলাম', 'Md. Saiful Islam'],
  ['রোকেয়া খাতুন', 'Rokeya Khatun'], ['জাহিদ হাসান', 'Zahid Hasan'], ['শারমিন আক্তার', 'Sharmin Akter'],
  ['মোস্তাফিজুর রহমান', 'Mostafizur Rahman'], ['লায়লা বেগম', 'Laila Begum'], ['রহিম উদ্দিন', 'Rahim Uddin'],
  ['তানিয়া সুলতানা', 'Tania Sultana'], ['সুমন মিয়া', 'Sumon Mia'], ['মাসুদ রানা', 'Masud Rana'],
  ['আফরোজা পারভীন', 'Afroza Parvin'], ['সোহেল রানা', 'Sohel Rana'], ['আসমা আক্তার', 'Asma Akter'],
  ['জুলেখা বেগম', 'Julekha Begum'], ['নূর ইসলাম', 'Nur Islam'], ['নাহিদ হাসান', 'Nahid Hasan'],
]
const ages = [54, 29, 32, 57, 43, 66, 52, 45, 38, 62, 28, 35]
const seed: Patient[] = names.map(([bn, en], i) => {
  const status: State = i < 6 ? 'done' : i === 6 ? 'serving' : [7, 10, 12, 15, 16].includes(i) ? 'arrived' : [9, 13, 18].includes(i) ? 'booked' : i > 20 ? 'absent' : 'confirmed'
  return { id: i + 1, bn, en, age: ages[i % ages.length], phone: `01${[7, 8, 9, 6][i % 4]}00${String(410012 + i * 143).padStart(6, '0')}`, source: [10, 15].includes(i) ? 'walkin' : i % 3 === 0 ? 'family' : 'self', status, confirmed: status !== 'booked' && ![10, 15].includes(i), wait: i < 6 ? 12 + i * 3 : undefined }
})
const dayDefaults = (): Day[] => Array.from({ length: 7 }, () => ({ start: '16:00', end: '20:00', capacity: 32, state: 'open' }))
const digits = (v: string) => v.replace(/[০-৯]/g, d => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
const card = 'rounded-2xl bg-white border border-line shadow-card'
const inputClass = 'h-14 w-full rounded-xl border border-line bg-white px-4 text-lg text-ink placeholder:text-muted focus:border-brand focus:outline-brand disabled:bg-inactive'
const btnBase = 'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border font-semibold leading-6 whitespace-nowrap transition-colors duration-200 disabled:cursor-not-allowed disabled:border-inactive disabled:bg-inactive disabled:text-muted'

function Button({ children, icon, variant = 'secondary', size = 'regular', className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: Glyph; variant?: 'primary' | 'secondary' | 'neutral' | 'danger' | 'text'; size?: 'small' | 'regular' | 'large' }) {
  const variants = { primary: 'border-brand bg-brand text-white hover:bg-pressed active:bg-pressed', secondary: 'border-brand bg-white text-pressed hover:bg-tint active:bg-selected', neutral: 'border-line bg-white text-ink hover:bg-canvas active:bg-selected', danger: 'border-bad bg-white text-bad hover:bg-bad-bg', text: 'border-transparent text-pressed hover:bg-selected' }
  return <button type="button" className={`${btnBase} ${variants[variant]} ${size === 'small' ? 'min-h-12 min-w-12 px-3 text-base' : size === 'large' ? 'min-h-16 px-5 text-xl' : 'min-h-14 px-4 text-xl'} ${className}`} {...props}>{icon && <Icon name={icon} className={size === 'small' ? 'size-5' : 'size-6'} />}{children}</button>
}

function Badge({ label, icon, tone }: { label: string; icon: Glyph; tone: keyof typeof tones }) {
  return <span className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-0.5 text-base font-medium whitespace-nowrap ${tones[tone]}`}><Icon name={icon} className="size-4" />{label}</span>
}

function Brand() {
  return <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand text-white"><svg viewBox="0 0 32 32" className="size-7" fill="none" aria-hidden="true"><path d="M12 6h8v6h6v8h-6v6h-8v-6H6v-8h6z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/><path d="M12.5 16h7m-7 3h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg></span>
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-1.5 text-lg font-medium">{label}{children}</label>
}

function Modal({ title, subtitle, close, closeLabel, panel, children }: { title: string; subtitle?: string; close: () => void; closeLabel: string; panel?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    const previous = document.activeElement
    dialog?.showModal()
    return () => { dialog?.close(); if (previous instanceof HTMLElement) previous.focus() }
  }, [])
  return <dialog ref={ref} aria-labelledby="dialog-title" onCancel={e => { e.preventDefault(); close() }} onClick={e => { if (e.target === e.currentTarget) close() }} className={`fixed max-h-dvh max-w-[calc(100%-24px)] bg-transparent text-ink backdrop:bg-ink/45 ${panel ? 'inset-y-0 right-0 left-auto my-0 h-dvh w-100 max-w-full animate-[panel-in_200ms_ease-out]' : 'm-auto w-125 animate-[fade-in_200ms_ease-out]'}`}>
    <section className={`bg-white shadow-panel ${panel ? 'min-h-full' : 'rounded-2xl'}`}>
      <header className="flex items-start justify-between gap-3 border-b border-line p-6">
        <div><h2 id="dialog-title" className="text-[28px] leading-9 font-bold">{title}</h2>{subtitle && <p className="mt-1 text-base text-muted">{subtitle}</p>}</div>
        <Button variant="neutral" size="small" icon="close" aria-label={closeLabel} onClick={close} />
      </header>
      <div className="p-6">{children}</div>
    </section>
  </dialog>
}

export default function App() {
  const [lang, setLang] = useState<Lang>('bn')
  const [page, setPage] = useState<Page>('queue')
  const [patients, setPatients] = useState(seed)
  const [days, setDays] = useState(dayDefaults)
  const [dayIndex, setDayIndex] = useState(0)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<'queue' | 'asc' | 'desc'>('queue')
  const [overlay, setOverlay] = useState<Overlay>(null)
  const [selected, setSelected] = useState(0)
  const [delay, setDelay] = useState(0)
  const [delayChoice, setDelayChoice] = useState('30')
  const [customDelay, setCustomDelay] = useState('')
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null)
  const [clock, setClock] = useState(Date.now)
  const [releaseAt] = useState(() => Date.now() + 18 * 60000 + 42 * 1000)
  const [online, setOnline] = useState(() => navigator.onLine)
  const [demoOffline, setDemoOffline] = useState(false)
  const [loading, setLoading] = useState(false)
  const [login, setLogin] = useState<'phone' | 'otp' | null>(null)
  const [loginPhone, setLoginPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [formError, setFormError] = useState('')
  const [chamber, setChamber] = useState({ bn: 'সিটি মেডিকেল চেম্বার', en: 'City Medical Chamber', location: 'বগুড়া সদর', reminder: '60' })

  useEffect(() => {
    const tick = window.setInterval(() => setClock(Date.now()), 1000)
    const update = () => setOnline(navigator.onLine)
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => { clearInterval(tick); window.removeEventListener('online', update); window.removeEventListener('offline', update) }
  }, [])
  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 5000)
    return () => clearTimeout(timer)
  }, [toast])
  useEffect(() => { document.documentElement.lang = lang; document.title = lang === 'bn' ? 'Serial — চেম্বার সহকারী' : 'Serial — Chamber Assistant' }, [lang])

  const t = (bn: string, en: string) => lang === 'bn' ? bn : en
  const locale = t('bn-BD', 'en-GB')
  const n = (value: number | string) => t(String(value).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[Number(d)]), String(value))
  const serial = (id: number) => `#${n(String(id).padStart(2, '0'))}`
  const name = (p: Patient) => p[lang]
  const day = days[dayIndex]
  const today = days[0]
  const current = patients.find(p => p.status === 'serving')
  const detail = patients.find(p => p.id === selected)
  const waiting = patients.filter(p => p.status === 'booked' || p.status === 'confirmed')
  const arrived = patients.filter(p => p.status === 'arrived')
  const done = patients.filter(p => p.status === 'done')
  const absent = patients.filter(p => p.status === 'absent')
  const unconfirmed = waiting.filter(p => !p.confirmed)
  const activeTotal = patients.filter(p => p.status !== 'cancelled').length
  const remaining = Math.max(0, today.capacity - activeTotal)
  const connected = online && !demoOffline
  const bangladeshDate = new Date(new Date(clock).toLocaleDateString('sv-SE', { timeZone: 'Asia/Dhaka' }) + 'T12:00:00Z')
  const dateLabel = (offset = 0, short = false) => new Intl.DateTimeFormat(locale, { weekday: short ? 'short' : 'long', day: 'numeric', month: short ? 'short' : 'long', ...(short ? {} : { year: 'numeric' }), timeZone: 'Asia/Dhaka' }).format(new Date(bangladeshDate.getTime() + offset * 86400000))
  const remainingSeconds = Math.max(0, Math.ceil((releaseAt - clock) / 1000))
  const countdown = n(`${String(Math.floor(remainingSeconds / 60)).padStart(2, '0')}:${String(remainingSeconds % 60).padStart(2, '0')}`)
  const toggleLanguage = () => setLang(lang === 'bn' ? 'en' : 'bn')
  const open = (type: Overlay, id?: number) => { setFormError(''); if (id !== undefined) setSelected(id); setOverlay(type) }
  const close = () => setOverlay(null)
  const announce = (text: string, undo?: () => void) => setToast({ text, undo })
  const updateQueue = (next: Patient[], text: string) => { const before = patients; setPatients(next); announce(text, () => setPatients(before)) }
  const changeStatus = (id: number, status: State) => {
    updateQueue(patients.map(p => p.id === id ? { ...p, status, ...(status === 'done' ? { wait: p.wait ?? 15 } : {}) } : p), `${serial(id)} · ${statuses[status][lang === 'bn' ? 0 : 1]}`)
  }
  const call = (p: Patient) => {
    if (current || today.state === 'off') return
    changeStatus(p.id, 'serving')
  }
  const next = [...arrived].sort((a, b) => a.id - b.id)[0]
  const filtered = patients.filter(p => {
    const matchFilter = filter === 'all' || (filter === 'waiting' ? p.status === 'booked' || p.status === 'confirmed' : p.status === filter)
    const search = digits(query.trim().toLowerCase())
    return matchFilter && (!search || `${p.bn} ${p.en.toLowerCase()} ${p.phone} #${String(p.id).padStart(2, '0')}`.includes(search))
  }).sort((a, b) => {
    const inactive = (p: Patient) => ['done', 'absent', 'cancelled'].includes(p.status) ? 1 : p.status === 'serving' ? 2 : 0
    return sort === 'asc' ? a.id - b.id : sort === 'desc' ? b.id - a.id : inactive(a) - inactive(b) || a.id - b.id
  })
  const metricData: [string, Glyph, keyof typeof tones, number][] = [
    [t('মোট সিরিয়াল', 'Total serials'), 'users', 'blue', activeTotal],
    [t('উপস্থিত', 'Arrived'), 'arrived', 'green', arrived.length],
    [t('অপেক্ষায়', 'Waiting'), 'clock', 'amber', waiting.length],
    [t('শেষ হয়েছে', 'Done'), 'done', 'green', done.length],
    [t('অনুপস্থিত', 'No-shows'), 'absent', 'red', absent.length],
    [t('খালি সিরিয়াল', 'Available'), 'ticket', 'blue', remaining],
  ]
  const filters: [Filter, string][] = [['all', t('সব', 'All')], ['waiting', t('অপেক্ষায়', 'Waiting')], ['arrived', t('উপস্থিত', 'Arrived')], ['done', t('শেষ', 'Done')], ['absent', t('অনুপস্থিত', 'Absent')]]
  const statusBadge = (p: Patient) => {
    const [bn, en, icon, tone] = statuses[p.status]
    return <Badge label={t(bn, en)} icon={icon} tone={tone} />
  }
  const saveDay = (newDay: Day, text: string) => {
    const before = days
    setDays(days.map((d, i) => i === dayIndex ? newDay : d))
    announce(text, () => setDays(before))
  }
  const release = (ids: number[]) => {
    updateQueue(patients.map(p => ids.includes(p.id) ? { ...p, status: 'cancelled' } : p), t(`${n(ids.length)}টি সিরিয়াল খালি হয়েছে`, `${ids.length} serials released`))
    close()
  }
  const minutes = Number(delayChoice === 'custom' ? digits(customDelay) : delayChoice)
  const notify = () => {
    const before = delay
    setDelay(minutes); close()
    announce(t('ডেমো: দেরির বার্তা তৈরি হয়েছে', 'Demo: delay notice recorded'), () => setDelay(before))
  }
  const addWalkin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const fullName = String(data.get('name')).trim()
    const age = Number(digits(String(data.get('age'))))
    const phone = digits(String(data.get('phone'))).replace(/[\s-]/g, '').replace(/^\+?880/, '0').replace(/^(1\d{9})$/, '0$1')
    if (!fullName || !age || age > 130 || age < 1) return setFormError(t('নাম ও সঠিক বয়স দিন।', 'Enter a name and a valid age.'))
    if (phone && !/^01\d{9}$/.test(phone)) return setFormError(t('সঠিক মোবাইল নম্বর দিন।', 'Enter a valid mobile number.'))
    if (phone && patients.some(p => p.phone === phone && p.status !== 'cancelled')) return setFormError(t('এই নম্বরে একটি সিরিয়াল আছে। নম্বর যাচাই করুন অথবা নম্বর ছাড়া যোগ করুন।', 'This phone already has a serial. Check it or add the patient without a phone.'))
    const id = patients.filter(p => p.status === 'cancelled').sort((a, b) => a.id - b.id)[0]?.id ?? (Math.max(0, ...patients.map(p => p.id)) + 1)
    updateQueue([...patients.filter(p => p.id !== id), { id, bn: fullName, en: fullName, age, phone, source: 'walkin', status: 'arrived', confirmed: false }], t(`${serial(id)} সিরিয়াল যোগ হয়েছে`, `${serial(id)} walk-in added`))
    setPage('queue'); setFilter('all'); setQuery(''); close()
  }
  const queueEmpty = !activeTotal
  const completed = !queueEmpty && !current && !waiting.length && !arrived.length
  const panelClose = t('বন্ধ করুন', 'Close')
  const releaseText = t('সিরিয়াল ছেড়ে দিন', 'Release serial')

  if (login) return <main className="grid min-h-dvh place-items-center bg-canvas p-6">
    <section className={`${card} w-full max-w-md p-8`}>
      <div className="mb-6 flex items-center justify-between"><span className="flex items-center gap-3 text-[28px] font-bold"><Brand />Serial</span><Button size="small" icon="globe" onClick={toggleLanguage}>{t('English', 'বাংলা')}</Button></div>
      <h1 className="text-[28px] font-bold">{t('চেম্বার কর্মী', 'Chamber Staff')}</h1>
      <p className="mb-5 text-lg text-muted">{login === 'phone' ? t('মোবাইল নম্বর দিয়ে প্রবেশ করুন।', 'Sign in with your mobile number.') : t('ডেমো কোড: ১২৩৪৫৬', 'Demo code: 123456')}</p>
      <form className="grid gap-4" onSubmit={e => { e.preventDefault(); if (login === 'phone') { if (!/^0?1\d{9}$/.test(digits(loginPhone.trim()))) return setFormError(t('সঠিক মোবাইল নম্বর দিন।', 'Enter a valid mobile number.')); setFormError(''); setLogin('otp') } else if (digits(otp) === '123456') { setFormError(''); setLogin(null); setPage('queue') } else setFormError(t('ডেমো কোডটি আবার দেখুন।', 'Check the demo code and try again.')) }}>
        {login === 'phone' ? <Field label={t('মোবাইল নম্বর', 'Mobile number')}><span className="flex items-center gap-3"><span className="rounded-xl bg-tint px-3 py-3 text-pressed">+880</span><input required inputMode="tel" className={inputClass} value={loginPhone} onChange={e => setLoginPhone(e.target.value)} /></span></Field> : <fieldset><legend className="mb-2 text-lg">{t('৬ সংখ্যার কোড', 'Six-digit code')}</legend><div className="grid grid-cols-6 gap-2">{Array.from({ length: 6 }, (_, i) => <input key={i} aria-label={t(`কোডের সংখ্যা ${n(i + 1)}`, `Code digit ${i + 1}`)} inputMode="numeric" maxLength={1} className={`${inputClass} min-w-0 px-0 text-center`} value={otp[i] ?? ''} onPaste={e => { const code = digits(e.clipboardData.getData('text')).replace(/\D/g, '').slice(0, 6); if (code) { e.preventDefault(); setOtp(code); (e.currentTarget.parentElement?.lastElementChild as HTMLElement | null)?.focus() } }} onChange={e => { const value = digits(e.target.value).replace(/\D/g, ''); const arr = otp.padEnd(6, ' ').split(''); arr[i] = value || ' '; setOtp(arr.join('')); if (value) (e.target.nextElementSibling as HTMLElement | null)?.focus() }} />)}</div></fieldset>}
        {formError && <p role="alert" className="text-bad">{formError}</p>}
        <Button type="submit" variant="primary" icon="arrow">{login === 'phone' ? t('কোড নিন', 'Get code') : t('প্রবেশ করুন', 'Sign in')}</Button>
        {login === 'otp' && <Button variant="text" onClick={() => { setLogin('phone'); setOtp(''); setFormError('') }}>{t('নম্বর বদলান', 'Change number')}</Button>}
      </form>
      <p className="mt-4 text-base text-muted">{t('শুধু ডেমো · কোনো এসএমএস পাঠানো হয় না।', 'Demo only · No SMS is sent.')}</p>
    </section>
  </main>

  return <div className="grid min-h-dvh grid-cols-[72px_minmax(0,1fr)] min-[1000px]:grid-cols-[240px_minmax(0,1fr)]">
    <aside className="sticky top-0 z-20 flex h-dvh flex-col bg-ink text-white">
      <div className="flex h-[72px] shrink-0 items-center justify-center gap-3 border-b border-white/15 min-[1000px]:justify-start min-[1000px]:px-6">
        <Brand /><div className="hidden min-[1000px]:block"><div className="text-[28px] leading-7 font-bold tracking-tight">Serial<span className="text-selected">.</span></div><div className="text-base leading-5 text-rail-text">{t('চেম্বার সহকারী', 'Chamber Assistant')}</div></div>
      </div>
      <nav aria-label={t('মূল মেনু', 'Main navigation')} className="grid gap-3 px-3 pt-6 min-[1000px]:px-4">
        <p className="mb-0.5 hidden px-3 text-base text-rail-text min-[1000px]:block">{t('কর্মক্ষেত্র', 'Workspace')}</p>
        {nav.map(([key, icon, bn, en]) => <button key={key} title={t(bn, en)} aria-label={t(bn, en)} aria-current={page === key ? 'page' : undefined} onClick={() => setPage(key)} className={`flex h-12 cursor-pointer items-center justify-center gap-2.5 rounded-xl px-2 text-left text-lg leading-6 font-medium transition-colors duration-200 min-[1000px]:justify-start min-[1000px]:px-3 ${page === key ? 'bg-brand text-white' : 'text-rail-text hover:bg-white/10 hover:text-white'}`}>
          <Icon name={icon} className="size-6" /><span className="hidden whitespace-nowrap min-[1000px]:block">{t(bn, en)}</span>
          {key === 'release' && unconfirmed.length > 0 && <span className={`ml-auto hidden min-w-6 shrink-0 rounded-full px-1 text-center text-base leading-6 min-[1000px]:block ${page === key ? 'bg-white text-pressed' : 'bg-white/15 text-white'}`}>{n(unconfirmed.length)}</span>}
        </button>)}
      </nav>
      <div className="mt-auto p-3 min-[1000px]:p-4">
        <div className="flex items-center justify-center gap-2.5 rounded-xl border border-white/20 bg-white/5 p-2 min-[1000px]:justify-start min-[1000px]:p-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/10 text-selected"><Icon name="building" /></span><div className="hidden min-w-0 min-[1000px]:block"><p className="truncate text-base font-semibold">{chamber[lang]}</p><p className="truncate text-base leading-5 text-rail-text">{chamber.location === 'বগুড়া সদর' ? t(chamber.location, 'Bogura Sadar') : chamber.location}</p></div>
        </div>
      </div>
    </aside>
    <div className={`flex min-w-0 flex-col ${page === 'queue' ? 'min-[700px]:h-dvh min-[700px]:min-h-[720px]' : 'min-h-dvh'}`}>
      <header className="relative z-10 flex h-[72px] shrink-0 items-center justify-between gap-3 border-b border-line bg-white px-6">
        <div className="flex min-w-0 items-center gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-full bg-tint text-pressed"><Icon name="user" className="size-5" /></span><div className="min-w-0"><p className="truncate text-xl leading-6 font-semibold">{t('ডা. মাহবুবুর রহমান', 'Dr. Mahbubur Rahman')}</p><p className="text-base leading-5 text-muted">{t('মেডিসিন বিশেষজ্ঞ', 'Medicine specialist')}</p></div></div>
        <div className="flex shrink-0 items-center gap-3 xl:gap-4">
          <div className="hidden items-center gap-2 text-base text-muted min-[768px]:flex"><Icon name="calendar" /><span className="min-[880px]:hidden">{dateLabel(0, true)}</span><span className="hidden min-[880px]:inline">{dateLabel()}</span></div>
          <Button size="small" variant="neutral" icon="globe" onClick={toggleLanguage}>{t('English', 'বাংলা')}</Button>
          <span className={`flex items-center gap-2 rounded-full px-3 py-1 text-base font-medium ${connected ? tones.green : tones.amber}`}><span className={`size-2 rounded-full ${connected ? 'bg-good-icon' : 'bg-warn-icon'}`} />{connected ? t('অনলাইন', 'Online') : t('অফলাইন', 'Offline')}</span>
        </div>
      </header>
      <main className={`mx-auto flex w-full max-w-[1600px] min-w-0 flex-1 flex-col gap-4 p-6 ${page === 'queue' ? 'min-h-0' : ''}`}>
        {!connected && <div className="flex shrink-0 items-center gap-2 rounded-xl bg-warn-bg px-4 py-2 text-base text-warn" role="status"><Icon name="alert" />{t('অফলাইন · এই ডেমোতে পরিবর্তন শুধু এই সেশনেই থাকবে।', 'Offline · In this demo, changes stay in this session.')}</div>}
        {page === 'queue' && <>
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
            <div><div className="mb-0.5 flex items-center gap-2 text-base font-medium text-pressed"><span className="size-1.5 rounded-full bg-brand" />{t('চেম্বার ডেস্ক', 'Chamber desk')}{today.state === 'closed' && <Badge icon="ticket" tone="amber" label={t('বুকিং বন্ধ', 'Bookings closed')} />}</div><h1 className="text-[28px] leading-9 font-bold">{t('আজকের সিরিয়াল', "Today's Queue")}</h1><p className="text-base leading-6 text-muted">{t('এক জায়গা থেকে আজকের রোগী ও সিরিয়াল সামলান।', 'Manage today’s patients and serials in one place.')}</p></div>
            {today.state !== 'off' && <div className="flex flex-wrap gap-3"><Button icon="clock" onClick={() => open('delay')}>{t('ডাক্তার দেরি', 'Doctor delay')}</Button><Button variant="primary" icon="plus" onClick={() => open('walkin')}>{t('সরাসরি রোগী যোগ', 'Add walk-in')}</Button></div>}
          </div>
          {today.state === 'off' ? <section className={`${card} grid flex-1 place-items-center p-8 text-center`}><div className="grid justify-items-center gap-4"><span className="grid size-16 place-items-center rounded-2xl bg-warn-bg text-warn"><Icon name="calendar" className="size-8" /></span><h2 className="text-[28px] font-bold">{t('ডাক্তার আজ বসবেন না', 'Doctor is off today')}</h2><p className="text-lg text-muted">{t('নতুন বুকিং বন্ধ আছে। বুক করা রোগীদের জানাতে পারেন।', 'New bookings are closed. You can notify patients who already booked.')}</p><div className="flex flex-wrap justify-center gap-3"><Button variant="primary" icon="bell" onClick={() => announce(t('ডেমো: ছুটির বার্তা তৈরি হয়েছে', 'Demo: day-off notice recorded'))}>{t('বুক করা রোগীদের জানান', 'Notify booked patients')}</Button><Button onClick={() => setPage('schedule')}>{t('সময়সূচি দেখুন', 'View schedule')}</Button></div></div></section> : <>
            {delay > 0 && <div role="status" className="flex shrink-0 items-center gap-2 rounded-xl bg-warn-bg px-4 py-2 text-base text-warn"><Icon name="clock" /><span className="flex-1">{t(`ডাক্তার ${n(delay)} মিনিট দেরি করবেন।`, `The doctor is running ${delay} minutes late.`)}</span><Button variant="text" size="small" onClick={() => { setDelay(0); announce(t('দেরির বার্তা সরানো হয়েছে', 'Delay banner cleared'), () => setDelay(delay)) }}>{t('সরান', 'Clear')}</Button></div>}
            <section aria-label={t('সিরিয়ালের হিসাব', 'Queue totals')} className="grid shrink-0 grid-cols-3 gap-3 min-[750px]:grid-cols-6 xl:gap-4">
              {metricData.map(([label, icon, tone, value], i) => <div key={icon} className={`${card} grid min-w-0 grid-cols-[auto_1fr] items-center gap-x-1.5 gap-y-1 px-2 py-2.5 xl:grid-cols-1 xl:px-4 xl:py-3`}>
                <span className={`grid size-8 place-items-center rounded-lg ${tones[tone]}`}><Icon name={icon} className="size-[18px]" /></span>
                <strong className="text-[28px] leading-8 font-bold tabular-nums">{n(value)}</strong>
                <span className={`col-span-full text-base leading-5 ${i === 5 && !remaining ? 'font-semibold text-bad' : 'text-muted'}`}>{i === 5 && !remaining ? t('সব সিরিয়াল পূর্ণ', 'At capacity') : label}</span>
              </div>)}
            </section>
            <section className="flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-selected bg-tint px-4 py-3 min-[700px]:flex-nowrap xl:px-5" aria-label={t('এখন চলছে', 'Now serving')}>
              <div className="flex min-w-0 items-center gap-3 xl:gap-4">
                <div className="flex h-20 min-w-24 items-center justify-center rounded-xl border border-selected bg-white px-2 text-[56px] leading-16 font-bold text-pressed tabular-nums xl:min-w-27">{current ? serial(current.id) : '—'}</div>
                <div className="min-w-0"><div className="flex items-center gap-1.5 text-base leading-5 font-semibold text-pressed"><Icon name="pulse" className="size-4" />{t('এখন চলছে', 'Now serving')}</div><h2 className="text-[22px] leading-7 font-semibold [overflow-wrap:anywhere]">{current ? name(current) : completed ? t('সব সিরিয়াল শেষ', 'All serials complete') : t('কেউ ডাক্তার দেখাচ্ছেন না', 'No consultation in progress')}</h2><p className="text-base leading-5 text-muted">{current ? <>{t(`${n(current.age)} বছর`, `Age ${current.age}`)}<span className="hidden xl:inline">{t(' · ডাক্তার দেখছেন', ' · In consultation')}</span></> : next ? t(`পরের সিরিয়াল ${serial(next.id)}`, `Next serial ${serial(next.id)}`) : t('উপস্থিত রোগীর জন্য অপেক্ষা করুন', 'Waiting for an arrived patient')}</p></div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                {current && <><Button variant="neutral" size="small" className="max-xl:px-2" icon="skip" onClick={() => changeStatus(current.id, 'absent')}>{t('বাদ দিন', 'Skip')}</Button><Button variant="neutral" size="small" className="max-xl:px-2" icon="check" onClick={() => changeStatus(current.id, 'done')}>{t('শেষ করুন', 'Mark done')}</Button></>}
                <Button variant="primary" size="large" className="max-xl:px-3" icon="arrow" onClick={() => {
                  if (!next) return
                  if (current) updateQueue(patients.map(p => p.id === current.id ? { ...p, status: 'done', wait: p.wait ?? 15 } : p.id === next.id ? { ...p, status: 'serving' } : p), t(`${serial(next.id)} ডাকা হয়েছে`, `${serial(next.id)} called`))
                  else call(next)
                }} disabled={!next} title={current ? t('বর্তমান সিরিয়াল শেষ করে পরের রোগীকে ডাকুন', 'Finish the current serial and call the next patient') : undefined}>{t('পরের রোগী ডাকুন', 'Call next')}</Button>
              </div>
            </section>
            <section className={`${card} flex min-h-0 flex-1 flex-col overflow-hidden`} aria-label={t('রোগীর তালিকা', 'Patient list')}>
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 px-4 pt-3 pb-2">
                <div className="flex items-center gap-2.5"><h2 className="text-[22px] leading-7 font-semibold">{t('রোগীর তালিকা', 'Patient list')}</h2><span className="rounded-full bg-tint px-2.5 text-base text-pressed">{n(filtered.length)} {t('জন', 'patients')}</span></div>
                <label className="relative block max-w-full shrink-0 text-muted"><span className="sr-only">{t('নাম, ফোন বা সিরিয়াল খুঁজুন', 'Search name, phone, or serial')}</span><Icon name="search" className="pointer-events-none absolute top-3.5 left-3 size-5" /><input type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t('নাম, ফোন বা সিরিয়াল …', 'Name, phone or serial …')} className="h-12 w-60 max-w-full rounded-xl border border-line bg-white pr-3 pl-10 text-base text-ink placeholder:text-muted" /></label>
              </div>
              <div className="flex shrink-0 flex-wrap gap-3 border-b border-line px-4 pb-3" aria-label={t('তালিকার ফিল্টার', 'Queue filters')}>{filters.map(([key, label]) => <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)} className={`h-12 min-w-12 cursor-pointer rounded-full border px-3 text-base font-semibold ${filter === key ? 'border-selected bg-selected text-pressed' : 'border-line bg-white text-muted hover:bg-canvas'}`}>{label}</button>)}</div>
              <div className="min-h-0 flex-1 overflow-auto" tabIndex={0} aria-label={t('স্ক্রল করে সব রোগী দেখুন', 'Scroll to see all patients')}>
                {loading ? <div className="grid gap-4 p-4" role="status" aria-label={t('লোড হচ্ছে', 'Loading')} >{[1, 2, 3].map(i => <div key={i} className="h-12 animate-pulse rounded-xl bg-inactive" />)}</div> : filtered.length === 0 ? <div className="grid justify-items-center gap-2 p-4 text-center"><Icon name={queueEmpty ? 'ticket' : 'search'} className="size-7 text-pressed" /><h3 className="text-[22px] font-semibold">{queueEmpty ? t('এখনও কোনো সিরিয়াল নেই', 'No serials yet') : t('কোনো রোগী পাওয়া যায়নি', 'No matching patients')}</h3><Button size="small" icon={queueEmpty ? 'plus' : undefined} onClick={() => queueEmpty ? open('walkin') : (setFilter('all'), setQuery(''))}>{queueEmpty ? t('সরাসরি রোগী যোগ', 'Add walk-in') : t('ফিল্টার সরান', 'Clear filters')}</Button></div> : <table className="w-full text-left text-base">
                  <thead className="sticky top-0 z-10 bg-canvas text-muted">
                    <tr className="border-b border-line">
                      <th scope="col" aria-sort={sort === 'asc' ? 'ascending' : sort === 'desc' ? 'descending' : 'none'} className="pl-4"><button type="button" className="flex h-12 cursor-pointer items-center gap-1 font-semibold" onClick={() => setSort(sort === 'asc' ? 'desc' : 'asc')}>{t('সিরিয়াল', 'Serial')}<Icon name="sort" className="size-3.5" /></button></th>
                      <th scope="col" className="px-2 font-semibold">{t('রোগীর নাম', 'Patient name')}</th><th scope="col" className="hidden px-2 font-semibold min-[1180px]:table-cell">{t('বুক করেছেন', 'Booked by')}</th><th scope="col" className="px-2 font-semibold">{t('অবস্থা', 'Status')}</th><th scope="col" className="pr-4 text-right font-semibold">{t('দ্রুত কাজ', 'Quick actions')}</th>
                    </tr>
                  </thead>
                  <tbody>{filtered.map(p => <tr key={p.id} className={`h-[72px] border-b border-line last:border-b-0 hover:bg-tint/60 ${p.status === 'cancelled' ? 'bg-canvas text-muted' : ''}`}>
                    <td className="pl-4 text-[28px] leading-9 font-bold text-pressed tabular-nums">{serial(p.id)}</td>
                    <td className="px-2"><button type="button" className="flex min-h-12 cursor-pointer flex-col justify-center py-1 text-left leading-5 hover:text-pressed" onClick={() => open('detail', p.id)}><span className="text-lg leading-6 font-semibold">{name(p)}</span><span className="text-base text-muted">{t(`${n(p.age)} বছর`, `Age ${p.age}`)}{p.phone ? ` · ${n(p.phone)}` : ''}<span className="min-[1180px]:hidden"> · {t(...sources[p.source])}</span></span></button></td>
                    <td className="hidden px-2 min-[1180px]:table-cell"><span className="rounded-full bg-canvas px-2.5 py-0.5 text-muted">{t(...sources[p.source])}</span></td>
                    <td className="px-2">{statusBadge(p)}{p.status !== 'confirmed' && <span className="block text-base leading-5 text-muted">{p.source === 'walkin' ? t('সরাসরি', 'Walk-in') : p.confirmed ? t('আসব বলেছেন', 'Confirmed coming') : t('নিশ্চিত করেননি', 'Not confirmed')}</span>}</td>
                    <td className="pr-4"><div className="flex items-center justify-end gap-3">
                      {(p.status === 'booked' || p.status === 'confirmed') && <Button size="small" icon="arrived" onClick={() => changeStatus(p.id, 'arrived')}>{t('উপস্থিত', 'Arrived')}</Button>}
                      {p.status === 'arrived' && <Button size="small" variant="primary" icon="bell" disabled={!!current} title={current ? t('আগে বর্তমান সিরিয়াল শেষ করুন', 'Finish the current serial first') : undefined} onClick={() => call(p)}>{t('ডাকুন', 'Call')}</Button>}
                      {['booked', 'confirmed', 'arrived'].includes(p.status) && <Button size="small" variant="danger" icon="absent" aria-label={t(`${name(p)} — অনুপস্থিত`, `${name(p)} — mark absent`)} onClick={() => changeStatus(p.id, 'absent')}><span className="hidden min-[1200px]:inline">{t('অনুপস্থিত', 'Absent')}</span></Button>}
                      <Button size="small" variant="text" icon="chevron" aria-label={t(`${name(p)} — বিস্তারিত`, `${name(p)} — details`)} onClick={() => open('detail', p.id)} />
                    </div></td>
                  </tr>)}</tbody>
                </table>}
              </div>
            </section>
          </>}
        </>}
        {page !== 'queue' && <header className="mb-1"><div className="mb-0.5 text-base font-semibold text-pressed">{t('চেম্বার ডেস্ক', 'Chamber desk')}</div><h1 className="text-[28px] leading-9 font-bold">{nav.filter(item => item[0] === page).map(item => t(item[2], item[3]))}</h1></header>}
        {page === 'release' && <>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-warn-bg p-4 text-warn"><div className="flex items-center gap-3"><Icon name="timer" className="size-7" /><div><h2 className="text-[22px] font-semibold">{unconfirmed.length ? remainingSeconds ? t(`নিশ্চিত করার আর ${countdown} মিনিট`, `Confirmation closes in ${countdown}`) : t('নিশ্চিত করার সময় শেষ', 'Confirmation window ended') : t('ছেড়ে দেওয়ার মতো সিরিয়াল নেই', 'No serials to release')}</h2><p className="text-lg">{t('ছেড়ে দিলে সিরিয়ালটি অন্য রোগীর জন্য খালি হবে।', 'Released serials become available for other patients.')}</p></div></div><Button size="small" variant="danger" icon="ticket" disabled={!unconfirmed.length} onClick={() => open('release')}>{t('সব ছেড়ে দিন', 'Release all')}</Button></div>
          <section className={`${card} divide-y divide-line`}>
            {unconfirmed.length ? unconfirmed.map(p => <article key={p.id} className="flex flex-wrap items-center gap-3 p-4"><strong className="min-w-16 text-[28px] text-pressed">{serial(p.id)}</strong><div className="min-w-36 flex-1"><h2 className="text-[22px] font-semibold">{name(p)}</h2><p className="text-base text-muted">{t(`${n(p.age)} বছর`, `Age ${p.age}`)} · {n(p.phone)}</p></div><Badge label={t('নিশ্চিত করেননি', 'Not confirmed')} tone="amber" icon="clock" /><Button size="small" icon="ticket" onClick={() => release([p.id])}>{releaseText}</Button></article>) : <div className="grid justify-items-center gap-2 p-8 text-center"><Icon name="done" className="size-8 text-good" /><p className="text-lg">{t('এখন কোনো অনিশ্চিত সিরিয়াল নেই।', 'There are no unconfirmed serials right now.')}</p></div>}
          </section>
        </>}
        {page === 'schedule' && <>
          <p className="text-lg text-muted">{t('পরবর্তী ৭ দিনের চেম্বারের সময় ও সিরিয়াল ঠিক করুন।', 'Set chamber hours and serial availability for the next seven days.')}</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">{days.map((item, i) => <button key={i} type="button" aria-pressed={dayIndex === i} onClick={() => setDayIndex(i)} className={`min-h-20 cursor-pointer rounded-2xl border p-3 text-left ${dayIndex === i ? 'border-brand bg-tint text-pressed' : 'border-line bg-white hover:bg-tint'}`}><strong className="block text-lg font-semibold">{i === 0 ? t('আজ', 'Today') : dateLabel(i, true)}</strong><span className="text-base text-muted">{item.state === 'off' ? t('ছুটি', 'Day off') : item.state === 'closed' ? t('বুকিং বন্ধ', 'Bookings closed') : t(`${n(item.capacity)}টি সিরিয়াল`, `${item.capacity} serials`)}</span></button>)}</div>
          <section className={`${card} p-6`}><h2 className="text-[22px] font-semibold">{dateLabel(dayIndex)}</h2>
            <form key={`${dayIndex}-${day.start}-${day.end}-${day.capacity}`} className="mt-4 grid gap-4" onSubmit={e => { e.preventDefault(); const form = new FormData(e.currentTarget); const start = String(form.get('start')); const end = String(form.get('end')); const capacity = Number(form.get('capacity')); if (start >= end || capacity < 1) return announce(t('সময় ও সিরিয়ালের সংখ্যা যাচাই করুন', 'Check the times and serial capacity')); saveDay({ ...day, start, end, capacity }, t('সময়সূচি সংরক্ষিত', 'Schedule saved')) }}>
              <div className="grid gap-4 sm:grid-cols-3"><Field label={t('শুরুর সময়', 'Start time')}><input name="start" type="time" required defaultValue={day.start} className={inputClass} /></Field><Field label={t('শেষের সময়', 'End time')}><input name="end" type="time" required defaultValue={day.end} className={inputClass} /></Field><Field label={t('মোট সিরিয়াল', 'Total serials')}><input name="capacity" type="number" min="1" max="500" required defaultValue={day.capacity} className={inputClass} /></Field></div>
              <div className="flex flex-wrap gap-3"><Button type="submit" variant="primary" icon="check">{t('সংরক্ষণ করুন', 'Save schedule')}</Button><Button icon="ticket" onClick={() => saveDay({ ...day, state: day.state === 'open' ? 'closed' : 'open' }, t('বুকিং অবস্থা বদলেছে', 'Booking availability changed'))}>{day.state === 'open' ? t('বুকিং বন্ধ করুন', 'Close serials') : t('বুকিং খুলুন', 'Open serials')}</Button><Button variant="danger" icon="calendar" disabled={day.state === 'off'} onClick={() => open('off')}>{dayIndex ? t('ডাক্তার ছুটিতে', 'Mark doctor off') : t('ডাক্তার আজ ছুটিতে', 'Doctor off today')}</Button></div>
            </form>
          </section>
        </>}
        {page === 'summary' && <><p className="text-lg text-muted">{dateLabel()}</p><div className="grid grid-cols-2 gap-4 xl:grid-cols-4">{[
          [t('রোগী দেখেছেন', 'Total served'), n(done.length), 'done', 'green'],
          [t('অনুপস্থিত', 'No-shows'), n(absent.length), 'absent', 'red'],
          [t('সরাসরি রোগী', 'Walk-ins'), n(patients.filter(p => p.source === 'walkin' && p.status !== 'cancelled').length), 'users', 'blue'],
          [t('গড় অপেক্ষা', 'Average wait'), done.length ? `${n(Math.round(done.reduce((s, p) => s + (p.wait ?? 0), 0) / done.length))} ${t('মিনিট', 'min')}` : '—', 'clock', 'amber'],
        ].map(([label, value, icon, tone]) => <div key={label} className={`${card} p-5`}><span className={`grid size-10 place-items-center rounded-xl ${tones[tone as keyof typeof tones]}`}><Icon name={icon as Glyph} /></span><p className="mt-3 text-[28px] font-bold">{value}</p><p className="text-lg text-muted">{label}</p></div>)}</div><p className="text-base text-muted">{t('অপেক্ষার সময় ডেমোর নমুনা।', 'Wait times are sample data in this prototype.')}</p></>}
        {page === 'settings' && <>
          <section className={`${card} p-6`}><h2 className="mb-4 text-[22px] font-semibold">{t('চেম্বারের তথ্য', 'Chamber details')}</h2><form className="grid max-w-2xl gap-4" onSubmit={e => { e.preventDefault(); const f = new FormData(e.currentTarget); const before = chamber; setChamber({ bn: String(f.get('bn')), en: String(f.get('en')), location: String(f.get('location')), reminder: String(f.get('reminder')) }); announce(t('সেটিংস সংরক্ষিত', 'Settings saved'), () => setChamber(before)) }}>
            <div className="grid gap-4 sm:grid-cols-2"><Field label={t('চেম্বারের নাম (বাংলা)', 'Chamber name (Bangla)')}><input key={chamber.bn} name="bn" className={inputClass} required defaultValue={chamber.bn} /></Field><Field label={t('চেম্বারের নাম (English)', 'Chamber name (English)')}><input key={chamber.en} name="en" className={inputClass} required defaultValue={chamber.en} /></Field></div>
            <Field label={t('ঠিকানা', 'Location')}><input key={chamber.location} name="location" className={inputClass} required defaultValue={chamber.location} /></Field>
            <Field label={t('মনে করানোর সময়', 'Reminder timing')}><select key={chamber.reminder} name="reminder" className={inputClass} defaultValue={chamber.reminder}>{[30, 60, 120].map(m => <option key={m} value={m}>{n(m)} {t('মিনিট আগে', 'minutes before')}</option>)}</select></Field>
            <div className="flex flex-wrap gap-3"><Button type="submit" variant="primary" icon="check">{t('সংরক্ষণ করুন', 'Save settings')}</Button><Button icon="globe" onClick={toggleLanguage}>{t('English', 'বাংলা')}</Button></div>
          </form></section>
          <section className={`${card} p-6`}><h2 className="text-[22px] font-semibold">{t('ডেমো নিয়ন্ত্রণ', 'Prototype controls')}</h2><p className="mb-4 text-lg text-muted">{t('নমুনা তথ্য এই সেশনেই থাকে। কোনো বার্তা পাঠানো হয় না।', 'Sample changes stay in this session. No messages are sent.')}</p><div className="flex flex-wrap gap-3">
            <Button size="small" icon="logout" onClick={() => { setLogin('phone'); setLoginPhone(''); setOtp(''); setFormError('') }}>{t('লগইন দেখুন', 'Try login')}</Button>
            <Button size="small" aria-pressed={demoOffline} onClick={() => { setDemoOffline(!demoOffline); setPage('queue') }}>{demoOffline ? t('অনলাইন দেখুন', 'Preview online') : t('অফলাইন দেখুন', 'Preview offline')}</Button>
            <Button size="small" onClick={() => { setLoading(true); setPage('queue'); window.setTimeout(() => setLoading(false), 2400) }}>{t('লোডিং দেখুন', 'Preview loading')}</Button>
            <Button size="small" onClick={() => { updateQueue([], t('খালি তালিকার ডেমো', 'Empty queue preview')); setFilter('all'); setQuery(''); setPage('queue') }}>{t('খালি তালিকা দেখুন', 'Preview empty queue')}</Button>
            <Button size="small" onClick={() => { const before = days; setDays(days.map((d, i) => i === 0 ? { ...d, capacity: activeTotal || 1, state: 'open' } : d)); setPage('queue'); announce(t('পূর্ণ সিরিয়ালের ডেমো', 'Capacity preview'), () => setDays(before)) }}>{t('পূর্ণ সিরিয়াল দেখুন', 'Preview full capacity')}</Button>
            <Button size="small" onClick={() => { updateQueue(seed.map(p => ({ ...p, status: p.status === 'absent' ? 'absent' : 'done', wait: p.wait ?? 15 })), t('শেষ হওয়া তালিকার ডেমো', 'Completed queue preview')); setFilter('all'); setQuery(''); setPage('queue') }}>{t('শেষ হওয়া তালিকা দেখুন', 'Preview completed queue')}</Button>
            <Button size="small" onClick={() => { updateQueue(seed.map(p => p.id === 9 ? { ...p, status: 'cancelled' } : p), t('রোগী #০৯ সিরিয়াল বাতিল করেছেন', 'Patient #09 cancelled their serial')); setFilter('all'); setQuery(''); setSort('asc'); setPage('queue') }}>{t('রোগীর বাতিল দেখুন', 'Preview patient cancellation')}</Button>
            <Button size="small" onClick={() => { setDays(dayDefaults()); setDelay(0); setDemoOffline(false); setFilter('all'); setQuery(''); setSort('queue'); setPatients(seed); setPage('queue'); announce(t('নমুনা তালিকা ফিরে এসেছে', 'Sample queue restored')) }}>{t('নমুনা ফেরান', 'Restore sample')}</Button>
          </div></section>
        </>}
      </main>
    </div>
    {overlay === 'walkin' && <Modal panel title={t('সরাসরি রোগী যোগ', 'Add walk-in patient')} subtitle={t('বুকিং ছাড়াই নতুন সিরিয়াল দিন।', 'Give a serial to a patient without a booking.')} close={close} closeLabel={panelClose}>
      {!remaining && <p className="mb-4 flex items-center gap-2 rounded-xl bg-warn-bg p-3 text-base text-warn"><Icon name="alert" />{t('সিরিয়াল পূর্ণ। অতিরিক্ত রোগী হিসেবে যোগ করতে পারেন।', 'At capacity. You can still add an extra walk-in.')}</p>}
      <form className="grid gap-4" onSubmit={addWalkin}>
        <Field label={t('রোগীর নাম', 'Patient name')}><input name="name" required className={inputClass} placeholder={t('পুরো নাম লিখুন', 'Enter full name')} /></Field>
        <Field label={t('বয়স', 'Age')}><input name="age" required inputMode="numeric" className={inputClass} placeholder={t('বছর', 'Years')} /></Field>
        <Field label={t('মোবাইল (না দিলেও চলবে)', 'Mobile number (optional)')}><input name="phone" type="tel" className={inputClass} placeholder="+880" aria-invalid={!!formError || undefined} /></Field>
        {formError && <p className="rounded-xl bg-bad-bg p-3 text-base text-bad" role="alert">{formError}</p>}
        <Button type="submit" variant="primary" icon="plus">{t('সিরিয়াল যোগ করুন', 'Add serial')}</Button>
      </form>
    </Modal>}
    {overlay === 'delay' && <Modal title={t('ডাক্তার দেরি করবেন', 'Doctor is running late')} subtitle={t('রোগীদের নতুন সময় জানাতে একটি বার্তা তৈরি করুন।', 'Prepare a message so patients can arrive later.')} close={close} closeLabel={panelClose}>
      <div className="grid gap-4">
        <fieldset><legend className="mb-2 text-lg font-semibold">{t('কত মিনিট দেরি?', 'How long is the delay?')}</legend><div className="flex flex-wrap gap-3">{['15', '30', '60', 'custom'].map(v => <button type="button" key={v} aria-pressed={delayChoice === v} onClick={() => setDelayChoice(v)} className={`min-h-12 cursor-pointer rounded-full border px-4 text-lg font-semibold ${delayChoice === v ? 'border-brand bg-selected text-pressed' : 'border-line bg-white'}`}>{v === 'custom' ? t('অন্য সময়', 'Custom') : n(v)}</button>)}</div></fieldset>
        {delayChoice === 'custom' && <Field label={t('মিনিট লিখুন', 'Enter minutes')}><input className={inputClass} inputMode="numeric" value={customDelay} onChange={e => setCustomDelay(e.target.value)} /></Field>}
        <div className="rounded-xl border border-selected bg-tint p-4"><h3 className="mb-1 flex items-center gap-2 text-lg font-semibold text-pressed"><Icon name="bell" />{t('বার্তাটি এমন হবে', 'Message preview')}</h3><p className="text-lg text-ink">{t(`আজ ডাক্তার ${minutes > 0 ? n(minutes) : '—'} মিনিট দেরি করবেন। অনুগ্রহ করে সেই অনুযায়ী চেম্বারে আসুন।`, `The doctor will be ${minutes > 0 ? minutes : '—'} minutes late today. Please plan your arrival accordingly.`)}</p></div>
        <p className="text-base text-muted">{t('ডেমোতে কোনো বার্তা পাঠানো হবে না।', 'This prototype does not send messages.')}</p>
        <Button variant="primary" icon="bell" disabled={!Number.isInteger(minutes) || minutes < 1 || minutes > 600} onClick={notify}>{t('রোগীদের জানান', 'Notify patients')}</Button>
      </div>
    </Modal>}
    {overlay === 'detail' && detail && <Modal panel title={`${serial(detail.id)} · ${name(detail)}`} subtitle={t('সিরিয়ালের বিস্তারিত', 'Serial details')} close={close} closeLabel={panelClose}>
      <div className="grid gap-4">{statusBadge(detail)}
        <dl className="grid grid-cols-2 gap-4 rounded-xl bg-canvas p-4 text-lg">
          <div><dt className="text-base text-muted">{t('বয়স', 'Age')}</dt><dd>{n(detail.age)} {t('বছর', 'years')}</dd></div>
          <div><dt className="text-base text-muted">{t('মোবাইল', 'Mobile')}</dt><dd>{detail.phone ? n(detail.phone) : '—'}</dd></div>
          <div><dt className="text-base text-muted">{t('বুক করেছেন', 'Booked by')}</dt><dd>{t(...sources[detail.source])}</dd></div>
          <div><dt className="text-base text-muted">{t('নিশ্চিতকরণ', 'Confirmation')}</dt><dd>{detail.source === 'walkin' ? t('প্রযোজ্য নয়', 'Not applicable') : detail.confirmed ? t('আসব বলেছেন', 'Confirmed coming') : t('নিশ্চিত করেননি', 'Not confirmed')}</dd></div>
        </dl>
        <form className="grid gap-3" onSubmit={e => { e.preventDefault(); const note = String(new FormData(e.currentTarget).get('note')); updateQueue(patients.map(p => p.id === detail.id ? { ...p, note } : p), t('নোট সংরক্ষিত', 'Note saved')); close() }}>
          <Field label={t('সিরিয়াল সংক্রান্ত নোট', 'Queue notes')}><textarea name="note" defaultValue={detail.note} className={`${inputClass} h-24 py-3`} placeholder={t('নোট লিখুন', 'Add a note')} /></Field><Button type="submit" size="small" variant="secondary" icon="check">{t('নোট রাখুন', 'Save note')}</Button>
        </form>
        {detail.phone && <a href={`tel:+88${detail.phone}`} className={`${btnBase} min-h-14 border-brand bg-white px-4 text-xl text-pressed hover:bg-tint`}><Icon name="phone" />{t('রোগীকে ফোন করুন', 'Call patient')}</a>}
        <Button variant="danger" icon="close" disabled={['cancelled', 'done'].includes(detail.status)} onClick={() => open('cancel')}>{t('সিরিয়াল বাতিল', 'Cancel serial')}</Button>
      </div>
    </Modal>}
    {(overlay === 'release' || overlay === 'off' || overlay === 'cancel') && <Modal key={overlay} title={overlay === 'release' ? t('সব অনিশ্চিত সিরিয়াল ছেড়ে দেবেন?', 'Release all unconfirmed serials?') : overlay === 'off' ? t('ডাক্তার ছুটিতে থাকবেন?', 'Mark the doctor off?') : t('সিরিয়াল বাতিল করবেন?', 'Cancel this serial?')} close={close} closeLabel={panelClose}>
      <p className="mb-5 text-lg text-muted">{overlay === 'off' ? t('এই দিনের জন্য নতুন বুকিং বন্ধ হবে।', 'New bookings will close for this day.') : t('খালি সিরিয়াল অন্য রোগীকে দেওয়া যাবে।', 'The freed serials can be given to other patients.')}</p>
      <div className="flex flex-wrap justify-end gap-3"><Button variant="neutral" onClick={close}>{t('ফিরে যান', 'Go back')}</Button><Button variant="primary" onClick={() => { if (overlay === 'release') release(unconfirmed.map(p => p.id)); if (overlay === 'off') { saveDay({ ...day, state: 'off' }, t('ডাক্তারের ছুটি দেওয়া হয়েছে', 'Doctor marked off')); if (!dayIndex) setPage('queue'); close() } if (overlay === 'cancel' && detail) { changeStatus(detail.id, 'cancelled'); close() } }}>{t('নিশ্চিত করুন', 'Confirm')}</Button></div>
    </Modal>}
    {toast && <div className="fixed right-6 bottom-6 z-30 flex max-w-[calc(100%-48px)] animate-[fade-in_200ms_ease-out] items-center gap-3 rounded-2xl bg-ink px-4 py-2 text-white shadow-panel"><Icon name="done" className="size-6 text-selected" /><span role="status" className="text-lg">{toast.text}</span>{toast.undo && <button type="button" onClick={() => { toast.undo?.(); setToast(null) }} className="flex h-12 cursor-pointer items-center gap-2 rounded-xl px-2 text-lg font-semibold text-selected hover:bg-white/10"><Icon name="undo" />{t('আগের অবস্থায় ফেরান', 'Undo')}</button>}</div>}
  </div>
}
