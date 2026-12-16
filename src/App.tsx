import { useEffect, useRef, useState } from 'react'
import Circuit3D from './Circuit3D'

const circuit = 'M 540 449 H 737 C 816 449 873 406 873 342 L 873 292 C 873 240 823 232 782 214 C 748 199 742 173 759 146 C 787 101 743 73 692 77 L 607 85 C 568 89 555 126 517 126 H 425 C 374 126 361 76 300 76 H 227 C 151 76 103 116 103 179 C 103 216 133 238 169 242 L 228 248 C 265 252 274 276 248 304 L 192 361 C 153 403 188 449 251 449 Z'
const MAX_SPEED = 272
const LAPS = 3
const accent = '#d9fa58'
type Mode = 'ready' | 'countdown' | 'running' | 'paused' | 'finished'
type Point = { x: number; y: number }
type Race = { x: number; y: number; angle: number; speed: number; steer: number; slip: number; brakeHold: number; time: number; lapTime: number; lap: number; best: number | null; splits: number[]; progress: number; last: number; countdown: number; off: boolean }
const freshRace = (): Race => ({ x: 540, y: 449, angle: 0, speed: 0, steer: 0, slip: 0, brakeHold: 0, time: 0, lapTime: 0, lap: 1, best: null, splits: [], progress: 0, last: 0, countdown: 3, off: false })
const timeText = (v: number) => {
  const ms = Math.floor(v * 1000)
  return `${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`
}

const icons = {
  flag: 'M4 22V3m0 1c6-5 10 5 16 0v11c-6 5-10-5-16 0',
  sound: 'M11 5 6 9H3v6h3l5 4V5Zm4 4a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  mute: 'M11 5 6 9H3v6h3l5 4V5Zm5 4 6 6m0-6-6 6',
  reset: 'M3 12a9 9 0 1 1 2.6 6.4M3 12V5m0 7h7',
  timer: 'M9 2h6m-3 7v4l2 2m5-9 2 2M20 13a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  gauge: 'M4 18a9 9 0 1 1 16 0H4Zm8-4 4-4',
  trophy: 'M8 21h8m-4-4v4M7 3h10v8a5 5 0 0 1-10 0V3Zm0 2H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4',
  route: 'M6 18h10a4 4 0 0 0 0-8H8a3 3 0 0 1 0-6h10M6 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM22 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  keys: 'M3 6h18v12H3zM6 10h1m3 0h1m3 0h1m3 0h1M6 14h1m3 0h7',
  pause: 'M9 5v14m6-14v14',
  play: 'm8 5 12 7-12 7V5Z',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
}
function Icon({ name, size = 18 }: { name: keyof typeof icons; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>
}

const trees = Array.from({ length: 110 }, (_, i) => ({
  x: (i * 173.31 + 23) % 1000, y: (i * 127.73 + 38) % 535, r: 4 + (i * 19.17) % 10,
}))
const lights = [[60,124], [350,27], [831,48], [945,311], [688,505], [119,472]]

function Track({ race }: { race: Race }) {
  return <svg viewBox="0 0 1000 535" className="block h-full w-full" role="img" aria-label="Overhead view of the illuminated Night Circuit with your kart on track">
    <defs>
      <pattern id="grass" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#18251f"/><path d="M0 0h14M0 7h14" stroke="#26372b" strokeWidth="7" opacity=".32"/><circle cx="3" cy="4" r=".65" fill="#5b6853" opacity=".32"/><circle cx="10" cy="11" r=".6" fill="#657963" opacity=".25"/></pattern>
      <pattern id="asphalt" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="#34393c"/><path d="M0 1h2m4 3h1m-4 4h2" stroke="#697071" opacity=".24"/></pattern>
      <pattern id="checker" width="12" height="12" patternUnits="userSpaceOnUse"><path fill="#1d2223" d="M0 0h12v12H0z"/><path fill="#e0e4d9" d="M0 0h6v6H0zm6 6h6v6H6z"/></pattern>
      <pattern id="stands" width="13" height="7" patternUnits="userSpaceOnUse"><path fill="#343c3e" d="M0 0h13v7H0z"/><path stroke="#737c78" opacity=".6" d="M0 1h11M0 3h11"/></pattern>
      <radialGradient id="light"><stop stopColor="#e9f2b2" stopOpacity=".22"/><stop offset=".35" stopColor="#ccd9a3" stopOpacity=".08"/><stop offset="1" stopColor="#c9dea5" stopOpacity="0"/></radialGradient>
      <radialGradient id="vignette"><stop offset=".55" stopColor="#0d1312" stopOpacity="0"/><stop offset="1" stopColor="#080b0a" stopOpacity=".57"/></radialGradient>
      <linearGradient id="kart"><stop stopColor="#a0bc35"/><stop offset="1" stopColor="#efff83"/></linearGradient>
    </defs>
    <path fill="url(#grass)" d="M0 0h1000v535H0z"/>
    <g fill="none" stroke="#59705b" strokeWidth="1" opacity=".31">
      <path d="M-50 88C56 29 74 18 180 10S393 15 437 41s104 23 147 0 132-35 236-23 132 82 220 64"/>
      <path d="M-50 97C56 38 74 27 180 19S393 24 437 50s104 23 147 0 132-35 236-23 132 82 220 64"/>
      <path d="M-44 491c89-26 114-63 132-110s78-72 91-47-36 67-8 111 101 58 224 58h343c118 0 186-72 186-159s-34-139-78-152-27-93 16-88 98 49 177 27"/>
      <path d="M-44 500c89-26 123-63 141-110s60-76 73-51-36 67-8 111 110 62 233 62h343c118 0 195-76 195-163s-34-151-78-164-27-75 16-70 89 49 168 27"/>
      <path d="M340 335c54-69 205-112 331-112s164 49 152 99-71 66-169 61-184 14-248 9-93-21-66-57Z"/>
      <path d="M354 341c54-60 193-103 315-103s150 42 138 85-66 52-164 47-170 15-234 10-78-14-55-39Z"/>
    </g>
    {trees.map(({ x, y, r }, i) => <g key={i} opacity=".83"><circle cx={x + 3} cy={y + 4} r={r + 1} fill="#0d1713"/><circle cx={x} cy={y} r={r} fill={i % 3 === 0 ? '#344a32' : '#273d2d'}/><circle cx={x - r * .27} cy={y - r * .2} r={r * .62} fill={i % 3 === 0 ? '#415439' : '#324835'}/><circle cx={x - r * .45} cy={y - r * .38} r={r * .28} fill="#516047" opacity=".52"/></g>)}
    <g opacity=".86">
      <path d="M278 454v37h466l43-25-12-18-38 23H295v-17Z" fill="#424949" stroke="#151b19" strokeWidth="4"/>
      <path d="M298 480h433l48-24" stroke="#c9cbb2" strokeWidth="1.6" strokeDasharray="9 6" fill="none"/>
      <rect x="380" y="489" width="217" height="28" rx="2" fill="#111817"/>
      <rect x="385" y="486" width="207" height="24" rx="2" fill="url(#stands)" stroke="#616b63"/>
      <path d="M411 486v24m51-24v24m51-24v24m51-24v24" stroke="#adb4a6" strokeWidth="2" opacity=".5"/>
      <rect x="907" y="230" width="32" height="103" rx="2" fill="url(#stands)" stroke="#616b63" transform="rotate(-8 923 282)"/>
    </g>
    <g fill="none" strokeLinejoin="round">
      <path d={circuit} stroke="#0b1010" strokeWidth="108" opacity=".66" transform="translate(2 5)"/>
      <path d={circuit} stroke="#606956" strokeWidth="99"/>
      <path d={circuit} stroke="#222a27" strokeWidth="95"/>
      <path d={circuit} stroke="#cbd0c5" strokeWidth="86"/>
      <path d={circuit} stroke="#b94440" strokeWidth="86" strokeDasharray="11 11"/>
      <path d={circuit} stroke="#ced2c4" strokeWidth="74"/>
      <path d={circuit} stroke="url(#asphalt)" strokeWidth="70"/>
      <path d={circuit} stroke="#111719" strokeWidth="15" opacity=".13" transform="translate(0 11)"/>
      <path d={circuit} stroke="#aab4ae" strokeWidth="1" strokeDasharray="10 13" opacity=".28"/>
    </g>
    <rect x="535" y="414" width="12" height="70" fill="url(#checker)"/>
    <g fill="none" stroke="#a3aba1" strokeWidth="1.4" opacity=".65">
      <path d="M520 434h-12v11m-19 9h-12v11m-19-31h-12v11m-19 9h-12v11m-19-31h-12v11m-19 9h-12v11"/>
      <path d="m307 444 6 5-6 5m12-10 6 5-6 5m343-10 6 5-6 5m12-10 6 5-6 5"/>
    </g>
    <g fontFamily="IBM Plex Mono, monospace" fontSize="10" letterSpacing="2" fill="#aeb7a6" opacity=".75">
      <text x="549" y="405">START / FINISH</text><text x="604" y="508">PIT LANE</text>
      <text x="37" y="286">01</text><text x="803" y="153">04</text><text x="936" y="402">06</text>
    </g>
    {lights.map(([x,y]) => <g key={x}><circle cx={x} cy={y} r="106" fill="url(#light)"/><path d={`M${x-5} ${y+6}l9-10`} stroke="#242a24" strokeWidth="3"/><path d={`M${x-4} ${y-3}h8`} stroke="#e4e9bb" strokeWidth="3" strokeLinecap="round"/></g>)}
    <path fill="url(#vignette)" d="M0 0h1000v535H0z" pointerEvents="none"/>
    <g transform={`translate(${race.x} ${race.y}) rotate(${race.angle * 180 / Math.PI})`}>
      <ellipse cx="1" cy="3" rx="17" ry="12" fill="#0a100a" opacity=".8"/>
      <ellipse rx="24" ry="20" fill={accent} opacity=".13"/>
      {[-9, 8].flatMap(x => [-9, 5].map(y => <rect key={`${x}-${y}`} x={x - 4} y={y} width="8" height="5" rx="1.4" fill="#0c1010" stroke="#676e59" strokeWidth=".6"/>))}
      <path d="M-13-6H5q9 0 11 6-2 6-11 6h-18Z" fill="url(#kart)" stroke="#151c13" strokeWidth="1.5"/>
      <path d="M-14-7v14M1-7v14" stroke="#d7f968" strokeWidth="2.3"/>
      <circle cx="-3" cy="0" r="4.5" fill="#202521"/><circle cx="-2" cy="-1" r="2.6" fill="#e8ece1"/>
      <path d="M8-2h5m-5 4h5" stroke="#ffffcb" strokeWidth="1.3"/>
    </g>
  </svg>
}

const utility = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#343938] bg-[#1b1f1e] px-3 text-sm font-medium text-[#d1d7d3] transition-colors hover:border-[#778169] hover:text-white'
const primary = 'inline-flex min-h-12 items-center justify-center gap-3 rounded-md bg-[#d9fa58] px-6 text-sm font-bold tracking-[.09em] text-[#151a0c] transition-colors hover:bg-[#edff9c]'
const mono = 'font-mono text-sm tracking-[.1em]'

export default function App() {
  const [mode, setMode] = useState<Mode>('ready')
  const [race, setRace] = useState(freshRace)
  const [muted, setMuted] = useState(true)
  const [chase, setChase] = useState(true)
  const geometry = useRef<SVGPathElement>(null)
  const live = useRef(freshRace())
  const status = useRef<Mode>('ready')
  const keys = useRef(new Set<string>())
  const wasCounting = useRef(false)
  const audio = useRef<{ context: AudioContext; oscillator: OscillatorNode; gain: GainNode } | null>(null)
  const changeMode = (next: Mode) => { status.current = next; setMode(next) }

  function reset(start = false) {
    live.current = freshRace()
    setRace(live.current)
    keys.current.clear()
    changeMode(start ? 'countdown' : 'ready')
  }
  function pause() {
    if (status.current === 'paused') changeMode(wasCounting.current ? 'countdown' : 'running')
    else if (status.current === 'countdown' || status.current === 'running') {
      wasCounting.current = status.current === 'countdown'
      keys.current.clear()
      audio.current?.gain.gain.setTargetAtTime(0, audio.current.context.currentTime, .03)
      changeMode('paused')
    }
  }

  function toggleSound() {
    if (!muted) {
      if (audio.current) void audio.current.context.suspend().catch(() => {})
      setMuted(true)
      return
    }
    try {
      if (!audio.current) {
        const context = new AudioContext()
        const oscillator = context.createOscillator(), gain = context.createGain()
        oscillator.type = 'triangle'; oscillator.frequency.value = 52; gain.gain.value = 0
        oscillator.connect(gain); gain.connect(context.destination); oscillator.start()
        audio.current = { context, oscillator, gain }
      }
      const context = audio.current.context
      void context.resume().then(() => setMuted(false)).catch(() => {})
    } catch { /* Audio is optional. */ }
  }

  useEffect(() => {
    const aliases: Record<string, string> = { arrowup:'up', w:'up', arrowdown:'down', s:'down', arrowleft:'left', a:'left', arrowright:'right', d:'right' }
    function down(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement)?.tagName)) return
      const k = e.key.toLowerCase()
      if (aliases[k]) {
        e.preventDefault()
        if (status.current === 'running' || status.current === 'countdown') keys.current.add(aliases[k])
      }
      if (e.repeat) return
      if (k === 'r') reset()
      if (k === 'p' || k === 'escape') pause()
      if (k === 'enter' && !(e.target instanceof HTMLElement && e.target.closest('button'))) {
        if (status.current === 'ready' || status.current === 'finished') reset(true)
        else if (status.current === 'paused') pause()
      }
    }
    function up(e: KeyboardEvent) { keys.current.delete(aliases[e.key.toLowerCase()]) }
    function blur() { keys.current.clear(); if (status.current === 'running' || status.current === 'countdown') pause() }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', blur)
    }
  }, [])

  useEffect(() => {
    const path = geometry.current
    if (!path) return
    const count = 540
    const length = path.getTotalLength()
    const points: Point[] = Array.from({ length: count }, (_, i) => path.getPointAtLength(i / count * length))
    let frame = 0, prev = 0
    function tick(now: number) {
      const dt = prev ? Math.min(.035, (now - prev) / 1000) : 0
      prev = now
      const r = live.current
      if (status.current === 'countdown') {
        r.countdown = Math.max(0, r.countdown - dt)
        if (!r.countdown) changeMode('running')
        setRace({ ...r })
      } else if (status.current === 'running') {
        const pressed = keys.current
        const forward = pressed.has('up'), brake = pressed.has('down')
        const steer = Number(pressed.has('right')) - Number(pressed.has('left'))
        r.steer += (steer - r.steer) * (1 - Math.exp(-dt * (steer ? 13 : 18)))
        const speed = Math.abs(r.speed)
        const resistance = (r.off ? 22 + speed * .53 : 6 + speed * .085) + speed ** 2 * .00072
        const coast = () => Math.sign(r.speed) * Math.max(0, speed - resistance * dt)
        r.brakeHold = brake && r.speed <= 0 ? r.brakeHold + dt : 0
        if (brake && r.speed > 0) r.speed = Math.max(0, r.speed - dt * (r.off ? 185 : 320))
        else if (r.brakeHold > .22) r.speed = Math.max(-38, r.speed - dt * 76)
        else if (forward && !brake) r.speed = Math.min(MAX_SPEED, coast() + dt * (r.off ? 73 : 146) * (1 - Math.max(0,r.speed) / (MAX_SPEED * 1.8)))
        else r.speed = coast()

        // A steering rack and a tire grip limit keep high-speed turns wider.
        const lock = (r.off ? .48 : .62) / (1 + (speed / 155) ** 1.4)
        const targetYaw = r.speed * Math.tan(r.steer * lock) / 16
        const grip = r.off ? 213 : brake ? 355 : 535
        const yawLimit = grip / Math.max(28, speed)
        const yaw = Math.max(-yawLimit, Math.min(yawLimit, targetYaw))
        r.angle += yaw * dt
        r.slip = (r.slip - yaw * r.speed * dt) * Math.exp(-dt * (r.off ? 5 : 14))
        r.slip = Math.max(-46, Math.min(46, r.slip))
        const fx = Math.cos(r.angle), fy = Math.sin(r.angle)
        let x = r.x + (fx * r.speed - fy * r.slip) * dt
        let y = r.y + (fy * r.speed + fx * r.slip) * dt
        let nearest = 0, distance = Infinity
        for (let i = 0; i < count; i++) {
          const p = points[i], d = (x - p.x) ** 2 + (y - p.y) ** 2
          if (d < distance) { nearest = i; distance = d }
        }
        r.off = distance > 34 ** 2
        if (distance > 52 ** 2) {
          const center = points[nearest], radius = Math.sqrt(distance)
          const nx = (x - center.x) / radius, ny = (y - center.y) / radius
          const impact = (fx * r.speed - fy * r.slip) * nx + (fy * r.speed + fx * r.slip) * ny
          x = center.x + nx * 52; y = center.y + ny * 52
          if (impact > 0) {
            r.speed -= impact * (nx * fx + ny * fy) * 1.12
            r.slip -= impact * (ny * fx - nx * fy) * 1.12
          }
        }
        r.x = x; r.y = y
        r.time += dt; r.lapTime += dt
        const step = ((nearest - r.last + count * 1.5) % count) - count / 2
        if (Math.abs(step) < count / 12) r.progress = Math.max(-count / 4, r.progress + step)
        if (r.last > count * .93 && nearest < count * .07 && r.progress >= count * .86 && distance < 42 ** 2) {
          r.best = r.best === null ? r.lapTime : Math.min(r.best, r.lapTime)
          r.splits = [...r.splits, r.lapTime]
          r.progress = 0
          if (r.lap === LAPS) { r.speed = 0; r.slip = 0; keys.current.clear(); changeMode('finished') }
          else { r.lap++; r.lapTime = 0 }
        }
        r.last = nearest
        setRace({ ...r })
      }
      const a = audio.current
      if (a?.context.state === 'running') {
        const t = a.context.currentTime
        a.oscillator.frequency.setTargetAtTime(48 + Math.abs(r.speed) * .55, t, .06)
        a.gain.gain.setTargetAtTime(status.current === 'running' ? .025 + Math.abs(r.speed) / MAX_SPEED * .055 : 0, t, .05)
      }
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [])

  const speed = Math.round(Math.abs(race.speed) / MAX_SPEED * 96)
  const controls = [
    { id: 'up', key: '↑', alt: 'W', label: 'Accelerate' },
    { id: 'down', key: '↓', alt: 'S', label: 'Brake / reverse' },
    { id: 'steer', key: '← →', alt: 'A D', label: 'Steer' },
    { id: 'reset', key: 'R', alt: '', label: 'Restart' },
  ]
  const metrics = [
    { label: 'SPEED', icon: 'gauge', value: String(speed).padStart(2, '0'), unit: 'KM/H' },
    { label: 'LAP TIME', icon: 'timer', value: timeText(race.lapTime), unit: '' },
    { label: 'BEST LAP', icon: 'trophy', value: race.best === null ? '--:--.---' : timeText(race.best), unit: '' },
  ] as const

  return <div className="min-h-screen bg-[#101312] text-[#f1f3ec]">
    <header className="border-b border-[#2b312d] bg-[#151817]">
      <div className="mx-auto flex min-h-[67px] max-w-[1512px] items-center justify-between gap-3 px-4 sm:px-7 lg:px-10">
        <div className="flex items-center gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-md bg-[#d9fa58] text-[#171d10]"><svg width="23" height="23" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 5h6l-1.3 4h4L13 5h7l-1.3 4h-4l-1.3 4h4L16 17h-4l-1 3H6l1-3H3l1.3-4h4L9.7 9h-4L4.3 13H1z"/></svg></div>
          <span className="font-display text-[26px] leading-none font-bold italic tracking-[.025em]">APEX<span className="text-[#d9fa58]">.</span> KART</span>
        </div>
        <button type="button" className={utility} onClick={toggleSound} aria-label="Engine sound" aria-pressed={!muted}><Icon name={muted ? 'mute' : 'sound'} /><span>Sound {muted ? 'off' : 'on'}</span></button>
      </div>
    </header>

    <main className="mx-auto max-w-[1512px] px-4 pt-7 pb-6 sm:px-7 lg:px-10 lg:pt-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className={`${mono} flex items-center gap-2 font-medium text-[#d9fa58]`}><span className="h-px w-5 bg-current" /> CIRCUIT 01</p>
          <h1 className="font-display mt-1 text-[clamp(3rem,6vw,5.25rem)] leading-[.88] font-bold italic tracking-[.008em]">NIGHT CIRCUIT</h1>
        </div>
        <div className="mb-0.5 flex min-h-9 items-center gap-2 rounded-full border border-[#3a4430] bg-[#222a1b] px-3 font-mono text-sm font-medium tracking-[.06em] text-[#d9fa58]"><Icon name="timer" size={16} /> TIME TRIAL</div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_260px] xl:grid-cols-[minmax(0,1fr)_290px]">
        <div className="min-w-0">
          <section aria-label="Race track" className="overflow-hidden rounded-xl border border-[#363e38] bg-[#181d1a]">
            <div className="flex min-h-12 items-center justify-between gap-1 border-b border-[#363e38] px-2 sm:gap-3 sm:px-4">
              <div className={`${mono} flex items-center gap-1.5 font-medium tracking-normal text-[#edf0e6] sm:gap-2 sm:tracking-[.1em]`}><span className={`size-2 shrink-0 rounded-full ${mode === 'running' ? 'bg-[#d9fa58]' : 'bg-[#a0ae98]'}`} /> {mode === 'running' ? (race.off ? 'OFF TRACK' : 'ON TRACK') : mode === 'paused' ? 'PAUSED' : mode === 'finished' ? 'FINISHED' : chase ? 'CHASE CAM' : 'TRACK VIEW'}</div>
              <div className="flex items-center sm:gap-2">
                <button type="button" className="min-h-11 min-w-11 rounded-md px-2 font-mono text-sm font-semibold whitespace-nowrap text-[#d9fa58] hover:bg-[#343c2e]" aria-label="3D chase camera" aria-pressed={chase} onClick={() => setChase(v => !v)}>{chase ? '3D' : '2D'}</button>
                <span className={`${mono} whitespace-nowrap tracking-normal text-[#c8d0c6] sm:tracking-[.1em]`}>LAP <span className="font-semibold text-[#d9fa58]">{String(race.lap).padStart(2, '0')}</span> / 03</span>
                {(mode === 'running' || mode === 'countdown' || mode === 'paused') && <button className="grid size-11 place-items-center rounded-md text-[#d9fa58] hover:bg-[#343c2e]" aria-label={mode === 'paused' ? 'Resume race' : 'Pause race'} onClick={pause}><Icon name={mode === 'paused' ? 'play' : 'pause'} /></button>}
              </div>
            </div>
            <div className={`relative isolate bg-[#19251d] ${chase ? 'aspect-[1000/535] min-h-[240px] sm:min-h-0' : ''}`}>
              <svg className="pointer-events-none invisible absolute size-px" aria-hidden="true" viewBox="0 0 1000 535"><path ref={geometry} d={circuit}/></svg>
              {chase ? <div className="absolute inset-0"><Circuit3D pose={race} startLights={mode === 'countdown' ? Math.ceil(race.countdown) : race.time > 0 && race.time < 1.2 ? 0 : -1} geometry={geometry} onUnavailable={() => setChase(false)} /></div> : <Track race={race} />}
              {(mode === 'ready' || mode === 'paused' || mode === 'finished') && (
                <div className={`pointer-events-none absolute inset-0 grid p-2 ${chase && mode === 'ready' ? 'place-items-center sm:place-items-end sm:justify-items-start sm:p-4' : 'place-items-center'}`}>
                  <div className="w-full max-w-[326px] rounded-xl border border-[#566046] bg-[#141915]/[.97] px-3 py-3 text-center shadow-[0_12px_50px_#060906a8] sm:px-6 sm:py-6">
                    <div className="mx-auto mb-2 hidden size-9 place-items-center rounded-full border border-[#4b5a34] bg-[#2b361e] text-[#d9fa58] sm:grid"><Icon name={mode === 'finished' ? 'trophy' : mode === 'paused' ? 'pause' : 'flag'} size={18} /></div>
                    <h2 className="font-display text-[clamp(1.7rem,4.5vw,2.7rem)] leading-none font-bold italic">{mode === 'ready' ? 'READY TO RACE?' : mode === 'paused' ? 'RACE PAUSED' : 'RACE COMPLETE'}</h2>
                    <p className="mt-1 mb-2 text-sm text-[#c4cec0] sm:mt-2 sm:mb-4">{mode === 'ready' ? '3 laps. Just you and the clock.' : mode === 'paused' ? 'Your lap timer is on hold.' : `Total time: ${timeText(race.time)}`}</p>
                    <button className={`${primary} pointer-events-auto w-full sm:w-auto`} onClick={() => mode === 'paused' ? pause() : reset(true)}><Icon name={mode === 'finished' ? 'reset' : 'play'} size={16} /> {mode === 'ready' ? 'START RACE' : mode === 'paused' ? 'RESUME RACE' : 'RACE AGAIN'}</button>
                  </div>
                </div>
              )}
              {mode === 'countdown' && <div className={`pointer-events-none absolute inset-0 grid ${chase ? 'justify-items-center content-start pt-3' : 'place-items-center'}`}><div role="status" className="font-display grid size-14 place-items-center rounded-lg border border-[#626e44] bg-[#151b15] text-4xl font-bold italic text-[#d9fa58] shadow-xl">{Math.ceil(race.countdown)}</div></div>}
            </div>
          </section>
          <section aria-label="Game controls" className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-[#303632] bg-[#181c1a] px-3 py-2 sm:px-4">
            <span className="flex min-h-11 items-center gap-2 text-sm font-semibold text-[#e0e5da]"><Icon name="keys" /> Controls</span>
            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {controls.map(c => <div key={c.id} className="flex min-h-9 items-center gap-2 text-sm text-[#c6cec5]"><kbd className="rounded border border-[#424b43] bg-[#222924] px-1.5 py-0.5 font-mono text-sm whitespace-nowrap text-[#eff3eb]" title={c.alt ? `Also ${c.alt}` : undefined}>{c.key}</kbd>{c.label}</div>)}
            </div>
          </section>
          <div className="mt-3 grid grid-cols-4 gap-2 [@media(pointer:fine)]:hidden" aria-label="Touch steering">
            {[['left','←','Steer left'],['right','→','Steer right'],['down','↓','Brake'],['up','↑','Accelerate']].map(([key, label, name]) => <button key={key} type="button" className={`${utility} touch-none select-none active:bg-[#3b4c27]`} aria-label={name}
              onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); keys.current.add(key) }}
              onPointerUp={() => keys.current.delete(key)} onPointerCancel={() => keys.current.delete(key)} onLostPointerCapture={() => keys.current.delete(key)}
              onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); keys.current.add(key) } }}
              onKeyUp={e => { if (e.key === ' ' || e.key === 'Enter') keys.current.delete(key) }} onBlur={() => keys.current.delete(key)}>{label}</button>)}
          </div>
        </div>

        <aside aria-label="Race telemetry" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <section className="rounded-xl border border-[#353b35] bg-[#181c1a]">
            <h2 className={`${mono} flex min-h-12 items-center gap-2.5 border-b border-[#343b35] px-4 font-semibold`}><span className="text-[#d9fa58]"><Icon name="gauge" /></span> TELEMETRY</h2>
            <div className="divide-y divide-[#303730] px-4">
              {metrics.map((metric, i) => <div key={metric.label} className="py-3.5">
                <div className={`${mono} flex items-center gap-2 text-[#c0cbbd]`}><Icon name={metric.icon} size={15} /> {metric.label}</div>
                <div className={`mt-1 flex items-baseline gap-2 font-mono leading-none font-semibold tabular-nums ${i === 0 ? 'text-[2.65rem] text-[#d9fa58]' : 'text-[1.7rem] text-[#f0f3eb]'}`}>{metric.value}{metric.unit && <span className="text-sm font-medium tracking-wider text-[#c0cbbd]">{metric.unit}</span>}</div>
                {i === 0 && <div className="mt-3 grid grid-cols-12 gap-1" aria-hidden="true">{Array.from({ length: 12 }, (_, j) => <span key={j} className={`h-1.5 rounded-[2px] ${speed > j * 8 ? 'bg-[#d9fa58]' : 'bg-[#384239]'}`} />)}</div>}
              </div>)}
            </div>
          </section>
          <section className="rounded-xl border border-[#353b35] bg-[#181c1a]">
            <h2 className={`${mono} flex min-h-12 items-center gap-2.5 border-b border-[#343b35] px-4 font-semibold`}><span className="text-[#d9fa58]"><Icon name="route" /></span> CIRCUIT MAP</h2>
            <div className="px-4 pt-2 pb-3">
              <svg viewBox="52 36 870 460" className="mx-auto h-[101px] w-full" role="img" aria-label="Circuit minimap with live kart position">
                <path d={circuit} fill="none" stroke="#303a31" strokeWidth="38"/>
                <path d={circuit} fill="none" stroke="#83907d" strokeWidth="14"/>
                <path d="M540 425v48" stroke="#e6ead9" strokeWidth="8"/>
                <circle cx={race.x} cy={race.y} r="21" fill={accent} stroke="#252d1c" strokeWidth="7"/>
              </svg>
              <div className="flex items-center justify-between gap-2 border-t border-[#303730] pt-2.5 text-sm"><span className="text-[#c0cbbd]">Race distance</span><span className="font-mono text-[#edf1e8]">03 LAPS</span></div>
            </div>
          </section>
          <button type="button" className={`${utility} w-full`} onClick={() => reset()}><Icon name="reset" size={16} /> Reset race</button>
        </aside>
      </div>
    </main>
  </div>
}
