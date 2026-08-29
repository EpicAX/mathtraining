import { useCallback, useEffect, useRef, useState } from 'react'
import { FeedbackPanel } from './components/FeedbackPanel'
import { ModeSelector, type PracticeMode } from './components/ModeSelector'
import { QuestionCard } from './components/QuestionCard'
import { StatsBar } from './components/StatsBar'
import { generateArithmeticProblem, type ArithmeticProblem, type Difficulty } from './lib/generator'
import { fetchOnlineProblems, OpenTdbError, type OnlineProblem } from './lib/opentdb'

type Problem = ArithmeticProblem | OnlineProblem
type Feedback = { isCorrect: boolean; correctAnswer: string }
const BEST_STREAK_KEY = 'math-training-best-streak'

function readBestStreak(): number {
  const saved = window.localStorage.getItem(BEST_STREAK_KEY)
  const value = saved === null ? 0 : Number.parseInt(saved, 10)
  return Number.isNaN(value) ? 0 : value
}

function App() {
  const [mode, setMode] = useState<PracticeMode>('online')
  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [problem, setProblem] = useState<Problem | null>(null)
  const [onlineQueue, setOnlineQueue] = useState<OnlineProblem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [answerInput, setAnswerInput] = useState('')
  const [feedback, setFeedback] = useState<Feedback | null>(null)
  const [score, setScore] = useState(0)
  const [attempted, setAttempted] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(readBestStreak)
  const requestId = useRef(0)

  const showLocalProblem = useCallback(() => {
    setProblem(generateArithmeticProblem(difficulty))
    setSelectedAnswer('')
    setAnswerInput('')
    setFeedback(null)
    setError('')
    setIsLoading(false)
  }, [difficulty])

  const loadOnlineProblems = useCallback(async () => {
    const currentRequest = requestId.current + 1
    requestId.current = currentRequest
    setIsLoading(true)
    setError('')
    try {
      const problems = await fetchOnlineProblems()
      if (requestId.current !== currentRequest) return
      const [nextProblem, ...remaining] = problems
      setOnlineQueue(remaining)
      setProblem(nextProblem ?? null)
      setSelectedAnswer('')
      setAnswerInput('')
      setFeedback(null)
    } catch (caught) {
      if (requestId.current !== currentRequest) return
      setProblem(null)
      setError(caught instanceof OpenTdbError ? caught.message : 'Online problems could not be loaded right now.')
    } finally {
      if (requestId.current === currentRequest) setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const initialLoad = window.setTimeout(() => {
      void loadOnlineProblems()
    }, 0)
    return () => window.clearTimeout(initialLoad)
  }, [loadOnlineProblems])

  const handleNext = useCallback(() => {
    if (mode === 'local') {
      showLocalProblem()
      return
    }
    const [nextProblem, ...remaining] = onlineQueue
    if (nextProblem) {
      setProblem(nextProblem)
      setOnlineQueue(remaining)
      setSelectedAnswer('')
      setAnswerInput('')
      setFeedback(null)
    } else {
      void loadOnlineProblems()
    }
  }, [loadOnlineProblems, mode, onlineQueue, showLocalProblem])

  const handleSubmit = useCallback(() => {
    if (!problem || feedback) return
    const answer = 'choices' in problem ? selectedAnswer : answerInput.trim()
    if (!answer) return
    const correctAnswer = 'choices' in problem ? problem.correctAnswer : problem.answer.toString()
    const isCorrect = 'choices' in problem ? answer === correctAnswer : Number(answer) === problem.answer
    const nextStreak = isCorrect ? streak + 1 : 0
    setFeedback({ isCorrect, correctAnswer })
    setAttempted((value) => value + 1)
    setScore((value) => value + (isCorrect ? 1 : 0))
    setStreak(nextStreak)
    if (nextStreak > bestStreak) {
      setBestStreak(nextStreak)
      window.localStorage.setItem(BEST_STREAK_KEY, nextStreak.toString())
    }
  }, [answerInput, bestStreak, feedback, problem, selectedAnswer, streak])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (feedback && event.key === 'Enter') {
        event.preventDefault()
        handleNext()
      } else if (
        mode === 'online' &&
        !feedback &&
        problem &&
        'choices' in problem &&
        ['1', '2', '3', '4'].includes(event.key)
      ) {
        setSelectedAnswer(problem.choices[Number(event.key) - 1])
      } else if (event.key === 'Enter' && mode === 'online' && !feedback) {
        event.preventDefault()
        handleSubmit()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [feedback, handleNext, handleSubmit, mode, problem])

  const handleModeChange = (nextMode: PracticeMode) => {
    requestId.current += 1
    setMode(nextMode)
    setOnlineQueue([])
    if (nextMode === 'local') showLocalProblem()
    else void loadOnlineProblems()
  }
  const handleDifficultyChange = (nextDifficulty: Difficulty) => {
    setDifficulty(nextDifficulty)
    if (mode === 'local') {
      setProblem(generateArithmeticProblem(nextDifficulty))
      setSelectedAnswer('')
      setAnswerInput('')
      setFeedback(null)
    }
  }
  const accuracy = attempted === 0 ? 0 : Math.round((score / attempted) * 100)
  const choices = problem && 'choices' in problem ? problem.choices : undefined

  return (
    <main className="min-h-screen overflow-hidden bg-[#080d18] text-slate-300">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_15%_5%,rgba(34,211,238,0.12),transparent_30%),radial-gradient(circle_at_85%_15%,rgba(139,92,246,0.12),transparent_28%)]" />
      <div className="relative mx-auto max-w-5xl px-4 py-6 sm:px-8 sm:py-10">
        <header className="mb-8 flex items-start justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
              <span className="h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_12px_#67e8f9]" />
              Practice lab
            </div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-6xl">
              Train your <span className="text-cyan-300">math mind.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400 sm:text-base">
              Build momentum one question at a time. Switch between live trivia and focused arithmetic drills.
            </p>
          </div>
          <div className="hidden rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-right sm:block">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">Best streak</p>
            <p className="mt-1 font-display text-2xl font-bold text-violet-200">{bestStreak}</p>
          </div>
        </header>
        <div className="mb-5">
          <StatsBar score={score} streak={streak} accuracy={accuracy} bestStreak={bestStreak} />
        </div>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="order-2 lg:order-1">
            {error ? (
              <div className="rounded-3xl border border-rose-300/30 bg-rose-300/10 p-6">
                <p className="font-display text-lg font-bold text-rose-200">Could not load online problems</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{error}</p>
                <button
                  type="button"
                  onClick={() => handleModeChange('local')}
                  className="mt-5 rounded-xl bg-rose-100 px-4 py-3 font-display text-sm font-bold text-slate-950 transition hover:bg-white"
                >
                  Switch to arithmetic drill
                </button>
              </div>
            ) : isLoading ? (
              <div className="grid min-h-[360px] place-items-center rounded-3xl border border-white/10 bg-slate-900/70 p-8">
                <div className="text-center">
                  <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-cyan-300/20 border-t-cyan-300" />
                  <p className="font-display font-bold text-white">Finding your next challenge…</p>
                  <p className="mt-1 text-sm text-slate-500">Fetching fresh math questions</p>
                </div>
              </div>
            ) : problem ? (
              <>
                <QuestionCard
                  question={'question' in problem ? problem.question : `${problem.expression} = ?`}
                  choices={choices}
                  selectedAnswer={selectedAnswer}
                  answerInput={answerInput}
                  disabled={feedback !== null}
                  onChoiceSelect={setSelectedAnswer}
                  onAnswerInput={setAnswerInput}
                  onSubmit={handleSubmit}
                />
                {feedback && (
                  <FeedbackPanel
                    isCorrect={feedback.isCorrect}
                    correctAnswer={feedback.correctAnswer}
                    onNext={handleNext}
                  />
                )}
              </>
            ) : null}
          </div>
          <aside className="order-1 rounded-3xl border border-white/10 bg-slate-900/60 p-5 lg:order-2">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Choose a workout</p>
            <ModeSelector
              mode={mode}
              difficulty={difficulty}
              onModeChange={handleModeChange}
              onDifficultyChange={handleDifficultyChange}
            />
            <div className="mt-7 border-t border-white/10 pt-5">
              <p className="font-display text-sm font-bold text-white">How it works</p>
              <ul className="mt-3 space-y-3 text-xs leading-5 text-slate-500">
                <li><span className="mr-2 text-cyan-300">01</span>Answer at your own pace.</li>
                <li><span className="mr-2 text-cyan-300">02</span>Keep a streak for bonus motivation.</li>
                <li><span className="mr-2 text-cyan-300">03</span>Your best streak stays on this device.</li>
              </ul>
            </div>
          </aside>
        </div>
        <footer className="mt-8 text-center text-xs text-slate-600">
          Online questions from Open Trivia DB · Local drills run entirely in your browser
        </footer>
      </div>
    </main>
  )
}

export default App
