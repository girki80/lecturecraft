'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
  BookOpen, Sparkles, ChevronRight, ChevronLeft, Download,
  Clock, Users, BookMarked, Layers, CheckSquare, Target,
  History, X, Copy, Check, Loader2, RotateCcw, GraduationCap,
  FileText, Brain, Zap
} from 'lucide-react'
import clsx from 'clsx'

// ── Types ──────────────────────────────────────────────────────────────────
interface LessonConfig {
  topic: string
  level: string
  subject: string
  duration: string
  includeQuiz: boolean
  differentiation: string
  standards: string
}

interface HistoryEntry {
  id: string
  topic: string
  level: string
  subject: string
  content: string
  timestamp: number
}

// ── Constants ──────────────────────────────────────────────────────────────
const LEVELS = [
  { value: 'Primary (Years 1–3)', label: 'Primary', sub: 'Years 1–3', icon: '🌱' },
  { value: 'Primary (Years 4–6)', label: 'Primary', sub: 'Years 4–6', icon: '🌿' },
  { value: 'Junior Secondary', label: 'Junior Secondary', sub: 'JSS 1–3', icon: '📗' },
  { value: 'Senior Secondary', label: 'Senior Secondary', sub: 'SSS 1–3', icon: '📘' },
  { value: 'Undergraduate', label: 'Undergraduate', sub: '100–400 Level', icon: '🎓' },
  { value: 'Postgraduate', label: 'Postgraduate', sub: "Master's / PhD", icon: '🔬' },
]

const SUBJECTS = [
  'Mathematics', 'English Language', 'Biology', 'Chemistry', 'Physics',
  'History', 'Geography', 'Literature', 'Computer Science', 'Economics',
  'Civic Education', 'Further Mathematics', 'Agricultural Science',
  'Technical Drawing', 'Business Studies', 'Music', 'Fine Art', 'French', 'Other',
]

const DURATIONS = ['30', '45', '60', '75', '90', '120']

const DIFFERENTIATIONS = [
  'Mixed ability class',
  'High-achieving students',
  'Students needing extra support',
  'English Language Learners (ELL)',
  'Special Educational Needs (SEN)',
  'Gifted & talented focus',
]

// ── Sub-components ─────────────────────────────────────────────────────────
function StepIndicator({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className="flex items-center gap-2">
          <div
            className={clsx(
              'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300',
              i < step ? 'bg-[var(--amber)] text-white' :
              i === step ? 'bg-[var(--amber)] text-white ring-4 ring-[var(--amber-light)] ring-opacity-30' :
              'bg-[var(--border)] text-[var(--muted)]'
            )}
          >
            {i < step ? <Check size={14} /> : i + 1}
          </div>
          {i < total - 1 && (
            <div className={clsx('h-0.5 w-8 transition-all duration-500', i < step ? 'bg-[var(--amber)]' : 'bg-[var(--border)]')} />
          )}
        </div>
      ))}
    </div>
  )
}

function HistoryPanel({ history, onLoad, onClose }: {
  history: HistoryEntry[]
  onLoad: (entry: HistoryEntry) => void
  onClose: () => void
}) {
  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="w-[380px] bg-[var(--card)] border-l border-[var(--border)] flex flex-col animate-slide-in">
        <div className="flex items-center justify-between p-4 border-b border-[var(--border)]">
          <h2 className="font-display text-lg">Lesson History</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-[var(--cream)] rounded-lg transition-colors">
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {history.length === 0 ? (
            <p className="text-[var(--muted)] text-sm text-center py-8">No saved lessons yet. Generate one to see it here.</p>
          ) : history.map(entry => (
            <button
              key={entry.id}
              onClick={() => { onLoad(entry); onClose() }}
              className="w-full text-left p-3 rounded-xl border border-[var(--border)] hover:border-[var(--amber)] hover:bg-[var(--cream)] transition-all duration-200 group"
            >
              <div className="font-medium text-sm group-hover:text-[var(--amber-dark)] transition-colors">{entry.topic}</div>
              <div className="text-xs text-[var(--muted)] mt-1">{entry.subject} · {entry.level}</div>
              <div className="text-xs text-[var(--muted)] mt-0.5">{new Date(entry.timestamp).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

// ── Main Component ─────────────────────────────────────────────────────────
export default function Home() {
  const [step, setStep] = useState(0)
  const [config, setConfig] = useState<LessonConfig>({
    topic: '', level: '', subject: '', duration: '60',
    includeQuiz: false, differentiation: 'Mixed ability class', standards: '',
  })
  const [generating, setGenerating] = useState(false)
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [showHistory, setShowHistory] = useState(false)
  const outputRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('lecturecraft_history')
      if (saved) setHistory(JSON.parse(saved))
    } catch {}
  }, [])

  const saveToHistory = useCallback((c: LessonConfig, text: string) => {
    const entry: HistoryEntry = {
      id: Date.now().toString(),
      topic: c.topic, level: c.level, subject: c.subject,
      content: text, timestamp: Date.now(),
    }
    setHistory(prev => {
      const next = [entry, ...prev].slice(0, 20)
      try { localStorage.setItem('lecturecraft_history', JSON.stringify(next)) } catch {}
      return next
    })
  }, [])

  const generate = useCallback(async () => {
    setGenerating(true)
    setContent('')
    setError('')
    setStep(3)

    abortRef.current = new AbortController()

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
        signal: abortRef.current.signal,
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || 'Generation failed')
      }

      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let full = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        full += chunk
        setContent(full)
        if (outputRef.current) {
          outputRef.current.scrollTop = outputRef.current.scrollHeight
        }
      }

      saveToHistory(config, full)
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setError(err.message)
      }
    } finally {
      setGenerating(false)
    }
  }, [config, saveToHistory])

  const copyContent = () => {
    navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const downloadMd = () => {
    const blob = new Blob([content], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${config.topic.toLowerCase().replace(/\s+/g, '-')}-lesson.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const reset = () => {
    abortRef.current?.abort()
    setStep(0)
    setContent('')
    setError('')
    setConfig({ topic: '', level: '', subject: '', duration: '60', includeQuiz: false, differentiation: 'Mixed ability class', standards: '' })
  }

  const canProceed = () => {
    if (step === 0) return config.topic.trim().length >= 3
    if (step === 1) return config.level !== ''
    if (step === 2) return config.subject !== ''
    return true
  }

  return (
    <div className="min-h-screen" style={{ background: 'var(--parchment)' }}>
      {/* ── Header ── */}
      <header className="border-b border-[var(--border)] bg-[var(--card)] sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[var(--amber)] flex items-center justify-center">
              <GraduationCap size={16} className="text-white" />
            </div>
            <span className="font-display text-lg text-[var(--ink)]">LectureCraft</span>
            <span className="text-xs px-1.5 py-0.5 rounded bg-[var(--amber)] text-white font-medium">AI</span>
          </div>
          <div className="flex items-center gap-2">
            {content && (
              <button onClick={reset} className="flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--amber)] transition-colors px-3 py-1.5 rounded-lg hover:bg-[var(--cream)]">
                <RotateCcw size={14} /> New Lesson
              </button>
            )}
            <button
              onClick={() => setShowHistory(true)}
              className="flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--amber)] transition-colors px-3 py-1.5 rounded-lg hover:bg-[var(--cream)]"
            >
              <History size={14} /> History {history.length > 0 && <span className="text-xs bg-[var(--amber)] text-white rounded-full w-4 h-4 flex items-center justify-center">{history.length > 9 ? '9+' : history.length}</span>}
            </button>
          </div>
        </div>
      </header>

      {showHistory && (
        <HistoryPanel history={history} onLoad={(e) => { setContent(e.content); setConfig(c => ({ ...c, topic: e.topic, level: e.level, subject: e.subject })); setStep(3) }} onClose={() => setShowHistory(false)} />
      )}

      <main className="max-w-5xl mx-auto px-4 py-8">
        {/* ── Hero (step < 3 only) ── */}
        {step < 3 && content === '' && (
          <div className="text-center mb-10 animate-fade-up">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--amber-dark)] bg-[var(--cream)] border border-[var(--border)] px-3 py-1.5 rounded-full mb-4">
              <Sparkles size={12} /> Powered by Claude AI
            </div>
            <h1 className="font-display text-4xl md:text-5xl text-[var(--ink)] mb-3 leading-tight">
              Lesson plans that actually<br />
              <span style={{ color: 'var(--amber)' }}>teach.</span>
            </h1>
            <p className="text-[var(--muted)] text-lg max-w-xl mx-auto">
              Generate complete, curriculum-aligned lesson plans with learning objectives, structured activities, differentiation strategies, and assessments — in under a minute.
            </p>
          </div>
        )}

        {/* ── Wizard / Output ── */}
        {step < 3 ? (
          <div className="max-w-2xl mx-auto animate-fade-up">
            {/* Step indicator */}
            <div className="flex items-center justify-between mb-6">
              <StepIndicator step={step} total={3} />
              <span className="text-sm text-[var(--muted)]">Step {step + 1} of 3</span>
            </div>

            <div className="bg-[var(--card)] rounded-2xl border border-[var(--border)] shadow-sm overflow-hidden">
              {/* ── Step 0: Topic ── */}
              {step === 0 && (
                <div className="p-6 animate-fade-up">
                  <div className="flex items-center gap-2 mb-1">
                    <BookOpen size={18} style={{ color: 'var(--amber)' }} />
                    <h2 className="font-display text-xl">What will you teach?</h2>
                  </div>
                  <p className="text-sm text-[var(--muted)] mb-5">Be as specific as possible for the best results.</p>

                  <textarea
                    value={config.topic}
                    onChange={e => setConfig(c => ({ ...c, topic: e.target.value }))}
                    placeholder="e.g. Photosynthesis and the light-dependent reactions, The causes of World War I, Quadratic equations and their applications..."
                    className="w-full border border-[var(--border)] rounded-xl p-4 text-sm resize-none focus:outline-none focus:border-[var(--amber)] transition-colors bg-[var(--parchment)]"
                    rows={4}
                    style={{ fontFamily: 'var(--font-body)', color: 'var(--ink)' }}
                    autoFocus
                  />

                  <div className="mt-4">
                    <p className="text-xs text-[var(--muted)] mb-2 font-medium">Quick picks</p>
                    <div className="flex flex-wrap gap-2">
                      {['Cell Division & Mitosis', 'The Water Cycle', 'Linear Equations', 'Supply & Demand', 'The French Revolution', 'HTML & CSS Basics'].map(t => (
                        <button key={t} onClick={() => setConfig(c => ({ ...c, topic: t }))}
                          className="text-xs px-3 py-1.5 rounded-lg border border-[var(--border)] hover:border-[var(--amber)] hover:bg-[var(--cream)] transition-all"
                        >{t}</button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* ── Step 1: Level ── */}
              {step === 1 && (
                <div className="p-6 animate-fade-up">
                  <div className="flex items-center gap-2 mb-1">
                    <Users size={18} style={{ color: 'var(--amber)' }} />
                    <h2 className="font-display text-xl">Student level</h2>
                  </div>
                  <p className="text-sm text-[var(--muted)] mb-5">This shapes language complexity, examples, and assessment depth.</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {LEVELS.map(l => (
                      <button
                        key={l.value}
                        onClick={() => setConfig(c => ({ ...c, level: l.value }))}
                        className={clsx(
                          'p-4 rounded-xl border text-left transition-all duration-200',
                          config.level === l.value
                            ? 'border-[var(--amber)] bg-[var(--cream)] ring-2 ring-[var(--amber)] ring-opacity-20'
                            : 'border-[var(--border)] hover:border-[var(--amber)] hover:bg-[var(--cream)]'
                        )}
                      >
                        <div className="text-2xl mb-1">{l.icon}</div>
                        <div className="font-medium text-sm">{l.label}</div>
                        <div className="text-xs text-[var(--muted)]">{l.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Step 2: Subject + Options ── */}
              {step === 2 && (
                <div className="p-6 animate-fade-up space-y-5">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <BookMarked size={18} style={{ color: 'var(--amber)' }} />
                      <h2 className="font-display text-xl">Subject & options</h2>
                    </div>
                    <p className="text-sm text-[var(--muted)] mb-4">Fine-tune what gets generated.</p>

                    {/* Subject */}
                    <label className="block text-xs font-medium text-[var(--muted)] mb-2 uppercase tracking-wide">Subject Area</label>
                    <div className="flex flex-wrap gap-2 mb-5">
                      {SUBJECTS.map(s => (
                        <button
                          key={s}
                          onClick={() => setConfig(c => ({ ...c, subject: s }))}
                          className={clsx(
                            'px-3 py-1.5 rounded-lg text-sm border transition-all duration-200',
                            config.subject === s
                              ? 'border-[var(--amber)] bg-[var(--amber)] text-white'
                              : 'border-[var(--border)] hover:border-[var(--amber)] hover:bg-[var(--cream)]'
                          )}
                        >{s}</button>
                      ))}
                    </div>

                    {/* Duration */}
                    <label className="block text-xs font-medium text-[var(--muted)] mb-2 uppercase tracking-wide">Lesson Duration (minutes)</label>
                    <div className="flex gap-2 flex-wrap mb-5">
                      {DURATIONS.map(d => (
                        <button
                          key={d}
                          onClick={() => setConfig(c => ({ ...c, duration: d }))}
                          className={clsx(
                            'px-4 py-2 rounded-lg text-sm border font-medium transition-all',
                            config.duration === d ? 'border-[var(--amber)] bg-[var(--amber)] text-white' : 'border-[var(--border)] hover:border-[var(--amber)]'
                          )}
                        >{d} min</button>
                      ))}
                    </div>

                    {/* Differentiation */}
                    <label className="block text-xs font-medium text-[var(--muted)] mb-2 uppercase tracking-wide">Class Profile</label>
                    <select
                      value={config.differentiation}
                      onChange={e => setConfig(c => ({ ...c, differentiation: e.target.value }))}
                      className="w-full border border-[var(--border)] rounded-xl p-3 text-sm focus:outline-none focus:border-[var(--amber)] bg-[var(--parchment)] mb-5"
                      style={{ color: 'var(--ink)', fontFamily: 'var(--font-body)' }}
                    >
                      {DIFFERENTIATIONS.map(d => <option key={d}>{d}</option>)}
                    </select>

                    {/* Standards */}
                    <label className="block text-xs font-medium text-[var(--muted)] mb-2 uppercase tracking-wide">Curriculum / Standards (optional)</label>
                    <input
                      type="text"
                      value={config.standards}
                      onChange={e => setConfig(c => ({ ...c, standards: e.target.value }))}
                      placeholder="e.g. WAEC, Cambridge IGCSE, Common Core, NGSS..."
                      className="w-full border border-[var(--border)] rounded-xl p-3 text-sm focus:outline-none focus:border-[var(--amber)] bg-[var(--parchment)] mb-5"
                      style={{ color: 'var(--ink)', fontFamily: 'var(--font-body)' }}
                    />

                    {/* Quiz toggle */}
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div
                        onClick={() => setConfig(c => ({ ...c, includeQuiz: !c.includeQuiz }))}
                        className={clsx(
                          'w-11 h-6 rounded-full transition-all duration-200 relative cursor-pointer',
                          config.includeQuiz ? 'bg-[var(--amber)]' : 'bg-[var(--border)]'
                        )}
                      >
                        <div className={clsx('absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-200', config.includeQuiz ? 'left-6' : 'left-1')} />
                      </div>
                      <div>
                        <div className="text-sm font-medium">Include Quiz & Answer Key</div>
                        <div className="text-xs text-[var(--muted)]">10 questions with full answer key appended</div>
                      </div>
                    </label>
                  </div>
                </div>
              )}

              {/* ── Nav buttons ── */}
              <div className="px-6 pb-6 flex items-center justify-between">
                <button
                  onClick={() => setStep(s => s - 1)}
                  disabled={step === 0}
                  className="flex items-center gap-1.5 text-sm text-[var(--muted)] hover:text-[var(--ink)] transition-colors disabled:opacity-30 disabled:cursor-not-allowed px-3 py-2 rounded-lg hover:bg-[var(--cream)]"
                >
                  <ChevronLeft size={16} /> Back
                </button>

                {step < 2 ? (
                  <button
                    onClick={() => setStep(s => s + 1)}
                    disabled={!canProceed()}
                    className={clsx(
                      'flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                      canProceed()
                        ? 'bg-[var(--amber)] text-white hover:bg-[var(--amber-dark)] shadow-sm'
                        : 'bg-[var(--border)] text-[var(--muted)] cursor-not-allowed'
                    )}
                  >
                    Continue <ChevronRight size={16} />
                  </button>
                ) : (
                  <button
                    onClick={generate}
                    disabled={!canProceed()}
                    className={clsx(
                      'flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-medium transition-all duration-200',
                      canProceed()
                        ? 'bg-[var(--amber)] text-white hover:bg-[var(--amber-dark)] shadow-sm'
                        : 'bg-[var(--border)] text-[var(--muted)] cursor-not-allowed'
                    )}
                  >
                    <Sparkles size={15} /> Generate Lesson Plan
                  </button>
                )}
              </div>
            </div>

            {/* Features strip */}
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { icon: Target, label: 'Learning Objectives', desc: 'Bloom\'s aligned' },
                { icon: Layers, label: 'Full Lesson Structure', desc: '5-phase lesson arc' },
                { icon: Brain, label: 'Differentiation', desc: 'All learner types' },
                { icon: CheckSquare, label: 'Quiz & Assessment', desc: 'With answer key' },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-3 text-center">
                  <Icon size={18} className="mx-auto mb-1.5" style={{ color: 'var(--amber)' }} />
                  <div className="text-xs font-medium">{label}</div>
                  <div className="text-xs text-[var(--muted)]">{desc}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* ── Output view ── */
          <div className="animate-fade-up">
            {/* Summary bar */}
            <div className="flex flex-wrap items-center gap-3 mb-5">
              <div className="flex items-center gap-2 bg-[var(--card)] border border-[var(--border)] rounded-xl px-4 py-2 shadow-sm">
                <BookOpen size={14} style={{ color: 'var(--amber)' }} />
                <span className="text-sm font-medium">{config.topic}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-[var(--muted)]">
                <Users size={13} /> {config.level}
              </div>
              <div className="flex items-center gap-1.5 text-sm text-[var(--muted)]">
                <BookMarked size={13} /> {config.subject}
              </div>
              <div className="flex items-center gap-1.5 text-sm text-[var(--muted)]">
                <Clock size={13} /> {config.duration} min
              </div>
              {generating && (
                <div className="flex items-center gap-1.5 text-sm text-[var(--amber)]">
                  <Loader2 size={13} className="animate-spin" /> Generating…
                </div>
              )}
            </div>

            {/* Action buttons */}
            {content && !generating && (
              <div className="flex flex-wrap gap-2 mb-5">
                <button onClick={copyContent} className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-xl border border-[var(--border)] hover:border-[var(--amber)] hover:bg-[var(--cream)] transition-all">
                  {copied ? <><Check size={14} className="text-green-600" /> Copied!</> : <><Copy size={14} /> Copy Markdown</>}
                </button>
                <button onClick={downloadMd} className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-xl border border-[var(--border)] hover:border-[var(--amber)] hover:bg-[var(--cream)] transition-all">
                  <Download size={14} /> Download .md
                </button>
                <button onClick={generate} className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-xl bg-[var(--cream)] border border-[var(--border)] hover:border-[var(--amber)] transition-all">
                  <Zap size={14} /> Regenerate
                </button>
                <button onClick={reset} className="flex items-center gap-1.5 text-sm px-4 py-2 rounded-xl border border-[var(--border)] hover:border-[var(--amber)] hover:bg-[var(--cream)] transition-all ml-auto">
                  <FileText size={14} /> New Lesson
                </button>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 mb-4 text-sm">
                <strong>Error:</strong> {error}
                <br /><span className="text-xs">Make sure <code>ANTHROPIC_API_KEY</code> is set in your Vercel environment variables.</span>
              </div>
            )}

            {/* Content area */}
            <div
              ref={outputRef}
              className="bg-[var(--card)] border border-[var(--border)] rounded-2xl shadow-sm overflow-hidden"
            >
              {!content && generating && (
                <div className="p-8 space-y-4">
                  {[80, 60, 90, 50, 70, 40].map((w, i) => (
                    <div key={i} className="skeleton h-4" style={{ width: `${w}%`, animationDelay: `${i * 0.1}s` }} />
                  ))}
                  <div className="pt-2 text-sm text-[var(--muted)] text-center">Building your lesson plan…</div>
                </div>
              )}
              {content && (
                <div className="p-6 md:p-8 prose-lecture max-h-[75vh] overflow-y-auto" ref={outputRef}>
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
                  {generating && <span className="inline-block w-2 h-4 bg-[var(--amber)] animate-pulse ml-1 rounded-sm" />}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] mt-16 py-6 text-center text-sm text-[var(--muted)]">
        <span className="font-display">LectureCraft</span> — AI-powered lesson planning for educators · Built for Vercel
      </footer>
    </div>
  )
}
