interface FeedbackPanelProps {
  isCorrect: boolean
  correctAnswer: string
  onNext: () => void
}

export function FeedbackPanel({ isCorrect, correctAnswer, onNext }: FeedbackPanelProps) {
  return (
    <div
      role="status"
      className={`mt-4 flex flex-col gap-4 rounded-2xl border p-5 sm:flex-row sm:items-center sm:justify-between ${
        isCorrect ? 'border-emerald-300/30 bg-emerald-300/10' : 'border-rose-300/30 bg-rose-300/10'
      }`}
    >
      <div>
        <p className={`font-display text-lg font-bold ${isCorrect ? 'text-emerald-200' : 'text-rose-200'}`}>
          {isCorrect ? 'Correct! Nice work.' : 'Not quite this time.'}
        </p>
        <p className="mt-1 text-sm text-slate-300">
          The right answer is <strong className="text-white">{correctAnswer}</strong>
        </p>
      </div>
      <button
        type="button"
        onClick={onNext}
        className="rounded-xl bg-white px-5 py-3 font-display text-sm font-bold text-slate-950 transition hover:bg-cyan-100"
      >
        Next question <span className="ml-1 opacity-50">↵</span>
      </button>
    </div>
  )
}
