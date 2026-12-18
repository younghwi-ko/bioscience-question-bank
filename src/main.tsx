import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import rawBank from './bank.json'
import { CellIllustration, Icon, Mark } from './Icons'
import { latestAttempts, parseStudy, parseFullCheckpoint, shuffle, sourceLabel, type FullCheckpoint, type Attempt, type Question, type StudyData } from './study'
import { installAnalytics } from './analytics'
import './style.css'

installAnalytics()

const bank: Question[] = rawBank
const topics = ['세포', '유전', '암', '면역', '신경', '바이러스', '줄기세포', '식물', '미생물', '의학']
const storageKey = 'bioscience-bank-study-v1'
const fullSessionKey = 'bioscience-bank-full-session-v1'
type View = 'bank' | 'quiz' | 'wrong' | 'saved' | 'stats'
const nav: {id:View; label:string; icon:string}[] = [
  {id:'bank',label:'문제은행',icon:'bank'},
  {id:'quiz',label:'랜덤 퀴즈',icon:'quiz'},
  {id:'wrong',label:'오답노트',icon:'wrong'},
  {id:'saved',label:'북마크',icon:'bookmark'},
  {id:'stats',label:'학습 현황',icon:'chart'},
]
type Session = { questions: Question[]; options: string[][]; index: number; selected: string | null; answers: Attempt[]; single: boolean; done: boolean; full: boolean }

function loadStudy(): StudyData {
  try { return parseStudy(localStorage.getItem(storageKey)) } catch { return parseStudy(null) }
}

function loadFullSession(): FullCheckpoint | null {
  try { return parseFullCheckpoint(localStorage.getItem(fullSessionKey), bank) } catch { return null }
}

function App() {
  const [view,setView] = useState<View>('bank')
  const [study,setStudy] = useState<StudyData>(loadStudy)
  const [topic,setTopic] = useState('전체')
  const [source,setSource] = useState('전체')
  const [search,setSearch] = useState('')
  const [page,setPage] = useState(1)
  const [session,setSession] = useState<Session | null>(null)
  const [checkpoint,setCheckpoint] = useState<FullCheckpoint | null>(loadFullSession)
  const [quizTopic,setQuizTopic] = useState('전체')
  const [quizCount,setQuizCount] = useState(10)
  const [storageError,setStorageError] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const latest = useMemo(()=>latestAttempts(study.attempts),[study.attempts])
  const wrong = useMemo(()=>bank.filter(q=>latest.get(q.id)?.correct === false),[latest])
  const saved = useMemo(()=>new Set(study.saved),[study.saved])
  const correct = bank.filter(q=>latest.get(q.id)?.correct === true).length
  const studied = bank.filter(q=>latest.has(q.id)).length
  const percent = Math.round(studied / bank.length * 100)
  useEffect(()=>{
    try { localStorage.setItem(storageKey,JSON.stringify(study)); setStorageError(false) }
    catch { setStorageError(true) }
  },[study])
  useEffect(()=>{
    if (session && !dialog.current?.open) dialog.current?.showModal()
    if (!session && dialog.current?.open) dialog.current.close()
  },[session])
  useEffect(()=>{
    if (!session?.full) return
    try {
      if (session.done) {
        const remaining=session.questions.findIndex(q=>!session.answers.some(a=>a.id===q.id))
        if (remaining<0) {
          localStorage.removeItem(fullSessionKey)
          setCheckpoint(null)
        } else {
          const next: FullCheckpoint={ids:session.questions.map(q=>q.id),index:remaining,selected:null,answers:session.answers}
          localStorage.setItem(fullSessionKey,JSON.stringify(next))
          setCheckpoint(next)
        }
      } else {
        const next: FullCheckpoint = { ids:session.questions.map(q=>q.id), index:session.index,
          selected:session.selected, answers:session.answers }
        localStorage.setItem(fullSessionKey,JSON.stringify(next))
        setCheckpoint(next)
      }
    } catch { setStorageError(true) }
  },[session])
  useEffect(()=>{ if (dialog.current) dialog.current.scrollTop=0 },[session?.index])
  useEffect(()=>{setPage(1)},[view,topic,source,search])

  const filtered = useMemo(()=>{
    const base = view==='wrong' ? wrong : view==='saved' ? bank.filter(q=>saved.has(q.id)) : bank
    const term=search.trim().toLocaleLowerCase()
    return base.filter(q=>(topic==='전체'||q.topic===topic) &&
      (source==='전체'||q.sources.some(s=>sourceLabel(s)===source)) &&
      (!term || (q.question+' '+q.topic+' '+q.source).toLocaleLowerCase().includes(term)))
  },[view,wrong,saved,topic,source,search])
  const pageSize=10
  const pageCount=Math.max(1,Math.ceil(filtered.length/pageSize))
  const currentPage=Math.min(page,pageCount)
  const visible=filtered.slice((currentPage-1)*pageSize,currentPage*pageSize)
  const sources=['족보모음','24-1 기출','24-2 기출','25-1 기출','25-2 기출','개념서 복원','추가자료','3주차 퀴즈','4주차 퀴즈','5주차 퀴즈','7주차 퀴즈','TalkFile 퀴즈','생과세 족보 PDF']
  const quizPool=bank.filter(q=>quizTopic==='전체'||q.topic===quizTopic)

  function navigate(next:View) {
    setView(next); setTopic('전체'); setSource('전체'); setSearch(''); setPage(1)
    window.scrollTo({top:0,behavior:'auto'})
  }
  function start(questions:Question[],single=false,full=false) {
    if (!questions.length) return
    setSession({questions,options:questions.map(q=>shuffle(q.options)),index:0,selected:null,answers:[],single,full,done:false})
  }
  function randomQuiz(pool:Question[]=bank,count=10) { start(shuffle(pool).slice(0,count)) }
  function fullQuiz() {
    if (!checkpoint) { start(bank,false,true); return }
    const byId=new Map(bank.map(q=>[q.id,q]))
    const questions=checkpoint.ids.map(id=>byId.get(id)!)
    setSession({questions,options:questions.map(q=>shuffle(q.options)),index:checkpoint.index,
      selected:checkpoint.selected,answers:checkpoint.answers,single:false,full:true,done:false})
  }
  function restartFullQuiz() {
    if (window.confirm('전체 풀이를 처음부터 다시 시작할까요? 기존 이어하기 위치가 바뀝니다. 풀이 기록은 유지됩니다.')) {
      start(bank,false,true)
    }
  }
  function toggleSave(id:string) {
    setStudy(s=>({...s,saved:s.saved.includes(id)?s.saved.filter(x=>x!==id):[...s.saved,id]}))
  }
  function selectAnswer(option:string) {
    if (!session || session.selected!==null || session.done) return
    const q=session.questions[session.index]
    const attempt:Attempt={id:q.id,correct:option===q.answer,selected:option,at:Date.now()}
    setStudy(s=>({...s,attempts:[...s.attempts,attempt]}))
    setSession({...session,selected:option,answers:[...session.answers,attempt]})
  }
  function nextQuestion() {
    if (!session) return
    if (session.single) { setSession(null); return }
    if (session.index+1===session.questions.length) setSession({...session,done:true})
    else moveToQuestion(session.index+1)
  }
  function moveToQuestion(index:number) {
    if (!session || index<0 || index>=session.questions.length) return
    const answer=session.answers.find(a=>a.id===session.questions[index].id)
    setSession({...session,index,selected:answer?.selected ?? null})
  }
  function resumeUnanswered() {
    if (!session) return
    if (!session.full) { start(unanswered); return }
    const index=session.questions.findIndex(q=>!session.answers.some(a=>a.id===q.id))
    if (index>=0) setSession({...session,index,selected:null,done:false})
  }
  const activeQuestion=session?.questions[session.index]
  const answeredIds=new Set(session?.answers.map(a=>a.id) ?? [])
  const unanswered=session?.questions.filter(q=>!answeredIds.has(q.id)) ?? []
  const wrongInSession=session?.answers.filter(a=>!a.correct).map(a=>bank.find(q=>q.id===a.id)).filter((q):q is Question=>!!q) ?? []
  const title=nav.find(n=>n.id===view)?.label ?? ''

  return <div className="app-shell">
    <aside className="sidebar">
      <button className="brand" onClick={()=>navigate('bank')} aria-label="생명과학의 세계 홈">
        <Mark/><span><strong>생명과학의 세계</strong><small>학습실</small></span>
      </button>
      <nav className="navigation" aria-label="학습 메뉴">
        {nav.map(n=><button key={n.id} className={'nav-item '+(view===n.id?'active':'')} aria-current={view===n.id?'page':undefined} onClick={()=>navigate(n.id)}>
          <Icon name={n.icon}/><span>{n.label}</span>{n.id==='wrong'&&wrong.length>0&&<b className="nav-count">{wrong.length}</b>}
        </button>)}
      </nav>
      <div className="sidebar-progress">
        <div className="side-progress-title"><Icon name="leaf" size={18}/> 나의 학습 진행률</div>
        <div className="side-progress-num">{percent}<span>%</span></div>
        <div className="progress-track"><span style={{width:percent+'%'}}/></div>
        <p>{studied} / {bank.length}문제 풀이</p>
      </div>
    </aside>
    <main className="main">
      <header className="topbar">
        <div className="breadcrumb"><span>학습실</span><Icon name="chevron" size={14}/><strong>{title}</strong></div>
        <span className="local-status"><i/> 이 기기에 기록 저장</span>
      </header>
      {storageError&&<p className="warning" role="alert">브라우저 저장소를 사용할 수 없어 이번 기록이 유지되지 않을 수 있습니다.</p>}
      <div className="content">
      {view==='bank'&&<>
        <section className="hero">
          <div className="hero-copy">
            <div className="hero-kicker"><Icon name="layers" size={16}/> 생명과학 기말 대비</div>
            <h1>생명과학 문제은행</h1>
            <p>기출과 복원 문제를 단원별로 풀고<br className="desktop-break"/> 헷갈린 개념을 다시 확인하세요.</p>
            <div className="hero-actions">
            <button className="primary" onClick={()=>randomQuiz()}><Icon name="shuffle" size={18}/> 10문제 랜덤 풀이</button>
            <button className="secondary" onClick={fullQuiz}>{checkpoint?`전체 풀이 이어하기 · ${checkpoint.index+1}/${bank.length}`:`전체 ${bank.length}문제 풀기`}</button>
            </div>
          </div>
          <div className="hero-art"><CellIllustration/></div>
        </section>
      </>}
      {(view==='bank'||view==='wrong'||view==='saved')&&<>
        <section className="section-head">
          <div><h2>{view==='bank'?'전체 문제':title}</h2><p>{view==='bank'?'문제를 선택해 바로 풀어보세요.':view==='wrong'?'최근 풀이에서 틀린 문제를 모았습니다.':'저장한 문제를 다시 풀어보세요.'}</p></div>
          <span className="count-badge">{filtered.length}문제</span>
        </section>
        <div className="filters">
          <label className="search"><Icon name="search" size={19}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="문제 내용 검색" aria-label="문제 내용 검색"/></label>
          <label className="select-wrap"><span className="sr-only">출처 필터</span><select value={source} onChange={e=>setSource(e.target.value)}><option>전체</option>{sources.map(s=><option key={s}>{s}</option>)}</select><Icon name="down" size={16}/></label>
        </div>
        <div className="topic-tabs" aria-label="단원 필터">
          {['전체',...topics].map(t=><button key={t} className={topic===t?'selected':''} aria-pressed={topic===t} onClick={()=>setTopic(t)}>{t}</button>)}
        </div>
        <div className="question-list">
          {visible.map((q,i)=><article className="question-row" key={q.id}>
            <button className="row-main" onClick={()=>start([q],true)}>
              <span className="row-number">{String((currentPage-1)*pageSize+i+1).padStart(2,'0')}</span>
              <span className="row-text"><span className="row-meta"><b>{q.topic}</b><span>{source==='전체'?sourceLabel(q.source):source}</span>{latest.has(q.id)&&<span className={latest.get(q.id)?.correct?'right-tag':'wrong-tag'}>{latest.get(q.id)?.correct?'정답':'오답'}</span>}</span><strong>{q.question}</strong></span>
            </button>
            <button className={'save-button '+(saved.has(q.id)?'is-saved':'')} onClick={()=>toggleSave(q.id)} aria-label={saved.has(q.id)?'북마크 해제':'북마크 저장'} aria-pressed={saved.has(q.id)}><Icon name="bookmark" size={19} filled={saved.has(q.id)}/></button>
            <button className="open-button" onClick={()=>start([q],true)} aria-label="문제 풀기"><Icon name="chevron" size={18}/></button>
          </article>)}
          {!visible.length&&<div className="empty"><Icon name="search" size={26}/><strong>표시할 문제가 없습니다</strong><p>{view==='wrong'&&!wrong.length?'틀린 문제가 생기면 이곳에 표시됩니다.':view==='saved'&&!saved.size?'문제 옆 북마크를 눌러 저장하세요.':'검색어나 필터를 바꿔보세요.'}</p><button className="secondary" onClick={()=>{setTopic('전체');setSource('전체');setSearch('')}}>필터 초기화</button></div>}
        </div>
        <div className="pagination"><button className="secondary" disabled={currentPage===1} onClick={()=>setPage(currentPage-1)}>이전</button><span>{currentPage} / {pageCount}</span><button className="secondary" disabled={currentPage===pageCount} onClick={()=>setPage(currentPage+1)}>다음</button></div>
      </>}
      {view==='quiz'&&<section className="panel">
        <div className="panel-icon"><Icon name="quiz" size={25}/></div><h1>랜덤 퀴즈</h1>
        <p>단원과 문항 수를 선택하면 무작위로 출제합니다.</p>
        <label className="field">단원<select value={quizTopic} onChange={e=>setQuizTopic(e.target.value)}><option>전체</option>{topics.map(t=><option key={t}>{t}</option>)}</select></label>
        <label className="field">문항 수<select value={quizCount} onChange={e=>setQuizCount(Number(e.target.value))}>{[5,10,20,30].map(n=><option value={n} key={n}>{n}문제</option>)}<option value={0}>선택 범위 전체 ({quizPool.length}문제)</option></select></label>
        <p className="muted">선택 범위에 {quizPool.length}문제가 있습니다.</p>
        <button className="primary" onClick={()=>quizCount===0 && quizTopic==='전체'?fullQuiz():randomQuiz(quizPool,quizCount || quizPool.length)}>{quizCount===0 && quizTopic==='전체' && checkpoint?'전체 풀이 이어하기':'퀴즈 시작'}</button>
        {checkpoint && <button className="secondary restart-full" onClick={restartFullQuiz}>전체 풀이 처음부터</button>}
      </section>}
      {view==='stats'&&<section className="panel stats-panel">
        <div className="panel-icon"><Icon name="chart" size={25}/></div><h1>학습 현황</h1><p>이 브라우저에 저장된 풀이 기록입니다.</p>
        <div className="stat-grid"><div><span>풀이한 문제</span><strong>{studied}<small> / {bank.length}</small></strong></div><div><span>최근 정답</span><strong>{correct}</strong></div><div><span>오답노트</span><strong>{wrong.length}</strong></div></div>
        <h2>단원별 진행률</h2>
        {topics.map(t=>{const all=bank.filter(q=>q.topic===t);const n=all.filter(q=>latest.has(q.id)).length;return <div className="topic-progress" key={t}><span>{t}</span><div className="progress-track"><span style={{width:(n/all.length*100)+'%'}}/></div><small>{n}/{all.length}</small></div>})}
      </section>}
      </div>
    </main>
    <dialog ref={dialog} className="quiz-dialog" onCancel={()=>setSession(null)} onClose={()=>setSession(null)}>
      {session&&activeQuestion&&<div className="dialog-content">
        <div className="dialog-top"><span>{session.single?'문제 풀이':session.done?'풀이 결과':'퀴즈 '+(session.index+1)+' / '+session.questions.length}</span><button className="icon-button" onClick={()=>setSession(null)} aria-label="닫기"><Icon name="close"/></button></div>
        {!session.done?<>
          {!session.single&&<div className="progress-track dialog-progress"><span style={{width:((session.index+1)/session.questions.length*100)+'%'}}/></div>}
          {!session.single&&<form className="question-jump" onSubmit={e=>{e.preventDefault(); const value=Number(new FormData(e.currentTarget).get('number')); if(Number.isInteger(value)) moveToQuestion(value-1)}}>
            <button type="button" className="secondary" disabled={session.index===0} onClick={()=>moveToQuestion(session.index-1)}>이전</button>
            <label>문제 번호 <input key={session.index} name="number" type="number" min={1} max={session.questions.length} defaultValue={session.index+1} required/></label>
            <button className="secondary" type="submit">이동</button>
          </form>}
          <div className="row-meta"><b>{activeQuestion.topic}</b><span>{sourceLabel(activeQuestion.source)}</span></div>
          <h2>{activeQuestion.question}</h2>
          <div className="options">{session.options[session.index].map((o,i)=><button key={o} disabled={session.selected!==null} className={(session.selected!==null&&o===activeQuestion.answer?'correct ': '')+(session.selected===o&&o!==activeQuestion.answer?'incorrect':'')} onClick={()=>selectAnswer(o)}><span>{i+1}</span>{o}</button>)}</div>
          {session.selected!==null&&<div className="feedback" role="status"><strong>{session.selected===activeQuestion.answer?'정답입니다':'오답입니다'}</strong><p>정답 · {activeQuestion.answer}</p><div className="explanation"><b>해설</b><p>{activeQuestion.explanation}</p></div></div>}
          {session.selected!==null&&<p className="source-detail">출처 {activeQuestion.sources.join(' · ')}</p>}
          <div className="dialog-actions"><button className="secondary" onClick={()=>toggleSave(activeQuestion.id)}><Icon name="bookmark" size={17} filled={saved.has(activeQuestion.id)}/>{saved.has(activeQuestion.id)?'저장됨':'북마크'}</button>
            {(session.selected!==null || !session.single)&&<button className="primary" onClick={nextQuestion}>{session.single?'완료':session.selected===null?(session.index+1===session.questions.length?'결과 보기':'건너뛰기'):session.index+1===session.questions.length?'결과 보기':'다음 문제'}</button>}</div>
        </>:<>
          <h2>퀴즈를 마쳤습니다</h2><p className="result-score">{session.answers.filter(a=>a.correct).length} / {session.questions.length} 정답</p>
          {unanswered.length>0&&<p className="muted">미풀이 {unanswered.length}문제</p>}
          <div className="dialog-actions"><button className="secondary" onClick={()=>setSession(null)}>닫기</button>{unanswered.length>0&&<button className="primary" onClick={resumeUnanswered}>미풀이 문제 풀기</button>}{wrongInSession.length>0&&<button className="primary" onClick={()=>start(shuffle(wrongInSession))}>틀린 문제 다시 풀기</button>}</div>
        </>}
      </div>}
    </dialog>
  </div>
}

createRoot(document.getElementById('root')!).render(<App/>)
