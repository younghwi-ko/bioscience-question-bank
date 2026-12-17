import type { CSSProperties } from 'react'

const paths: Record<string, React.ReactNode> = {
  bank: <><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
  quiz: <><path d="m13 2-9 12h7l-1 8 10-13h-7z"/></>,
  wrong: <><path d="M4 7v5h5"/><path d="M5 12a8 8 0 1 1 2 6"/></>,
  bookmark: <path d="M6 4h12v16l-6-4-6 4z"/>,
  chart: <><path d="M4 20h16M7 16v-5M12 16V5M17 16V8"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  chevron: <path d="m9 18 6-6-6-6"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  check: <path d="m4 12 5 5L20 6"/>,
  shuffle: <><path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 4-3 5-5m2-3c2-3 3-4 5-4h3m-4-4 4 4-4 4"/></>,
  leaf: <><path d="M20 4c-9 0-16 3-16 11a5 5 0 0 0 5 5c8 0 11-7 11-16z"/><path d="M3 21 15 9"/></>,
  layers: <><path d="m12 3 9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/></>,
}

export function Icon({name, size=20, filled=false, style}: {name:string; size?:number; filled?:boolean; style?:CSSProperties}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" style={style}>{paths[name]}</svg>
}

export function Mark() {
  return <svg aria-hidden="true" viewBox="0 0 44 44" width="42" height="42" fill="none">
    <path d="M22 2 39 12v20L22 42 5 32V12z" fill="#bce4a8" stroke="#bce4a8" strokeWidth="2"/>
    <path d="M14 13c12 0 5 18 17 18M30 13c-12 0-5 18-17 18M17 16h10m-8 6h6m-8 6h10" stroke="#173d32" strokeWidth="2.2" strokeLinecap="round"/>
  </svg>
}

export function CellIllustration() {
  return <svg className="cell-art" viewBox="0 0 400 250" role="img" aria-label="세포 구조를 표현한 도식">
    <defs>
      <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#a3bca2" strokeWidth=".7" opacity=".48"/></pattern>
      <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#759a78" opacity=".65"/></pattern>
    </defs>
    <rect width="400" height="250" fill="url(#grid)" opacity=".65"/>
    <g transform="translate(28 1)">
      <path d="M78 66C103 25 164 16 218 34c47 15 75 52 76 94 1 47-32 82-79 94-49 13-104 1-135-29-35-34-31-88-2-127z" fill="#d3e7bc" stroke="#476f50" strokeWidth="2.4"/>
      <path d="M84 71c26-37 81-46 132-29 43 14 69 48 70 87 0 43-30 73-74 86-44 12-97 0-126-28-31-30-29-78-2-116z" fill="url(#dots)" stroke="#789a70" strokeWidth="1.3"/>
      <path d="M133 92c18-22 53-26 76-8 21 16 25 44 10 66-17 25-49 32-74 16-24-15-31-48-12-74z" fill="#8eb58a" stroke="#476f50" strokeWidth="2.2"/>
      <path d="M143 99c16-19 44-22 62-7 18 14 21 36 8 54-14 20-41 26-61 13-19-13-25-39-9-60z" fill="#b0cda0" stroke="#628566" strokeWidth="1.4"/>
      <circle cx="180" cy="125" r="16" fill="#6e9974" stroke="#476f50" strokeWidth="1.5"/>
      <g fill="none" stroke="#557d58" strokeWidth="2" strokeLinecap="round">
        <path d="M111 74c-15 5-24 16-27 28m32-22c-14 6-21 14-24 26m27-18c-10 6-16 13-18 23"/>
        <path d="M125 165c12 17 35 24 51 24m-56-17c13 18 34 26 53 26m-56-18c12 17 27 25 43 28"/>
        <path d="M226 155c16-4 30-15 35-30m-30 37c18-5 32-17 38-32"/>
      </g>
      <g fill="#a6c599" stroke="#527756" strokeWidth="1.7">
        <path d="M222 65c5-10 27-5 32 8 5 13-7 17-17 11s-19-10-15-19z"/>
        <path d="M89 128c-8 7-5 25 6 33 10 7 18 1 14-10-5-12-12-30-20-23z"/>
        <path d="M222 185c7-11 28-14 35-6 8 8-7 20-22 20-12 0-19-5-13-14z"/>
      </g>
      <g fill="none" stroke="#527756" strokeWidth="1.5">
        <path d="m228 67 8 1-3 6 9 1-2 6 9 1M92 134l7 5-4 5 9 7-3 5m124 32 9 3 3-7 8 3 5-6"/>
      </g>
      <g fill="#688f68"><circle cx="105" cy="116" r="3"/><circle cx="249" cy="103" r="3"/><circle cx="204" cy="191" r="3.5"/><circle cx="194" cy="61" r="3"/></g>
    </g>
    <g stroke="#527756" strokeWidth="1" fill="none"><path d="M201 123 319 91h38"/><path d="M285 53 320 30h37"/><path d="m111 178-32 36H31"/></g>
    <g fill="#416348" fontSize="10" fontFamily="Arial, sans-serif" letterSpacing=".5"><text x="320" y="85">NUCLEUS</text><text x="321" y="24">MEMBRANE</text><text x="31" y="226">CYTOPLASM</text></g>
  </svg>
}
