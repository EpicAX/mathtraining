interface QuestionCardProps {
  question: string
  choices?: string[]
  selectedAnswer: string
  answerInput: string
  disabled: boolean
  onChoiceSelect: (choice: string) => void
  onAnswerInput: (value: string) => void
  onSubmit: () => void
}

export function QuestionCard({
  question,
  choices,
  selectedAnswer,
  answerInput,
  disabled,
  onChoiceSelect,
  onAnswerInput,
  onSubmit,
}: QuestionCardProps) {
  const isMultipleChoice = choices !== undefined

  return (
    <section className="rounded-3xl border border-white/10 bg-slate-900/80 p-5 shadow-2xl shadow-black/20 sm:p-8">
      <div className="mb-8 flex items-center justify-between text-xs font-bold uppercase tracking-[0.2em] text-cyan-300/70">
        <span>Question</span>
        <span>{isMultipleChoice ? 'Choose 1–4' : 'Type your answer'}</span>
      </div>
      <h2 className="min-h-24 text-2xl font-bold leading-tight text-white sm:text-4xl">{question}</h2>
      {isMultipleChoice ? (
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {choices.map((choice, index) => (
            <button
              key={`${choice}-${index}`}
              type="button"
              disabled={disabled}
              onClick={() => onChoiceSelect(choice)}
              className={`group flex min-h-16 items-center gap-4 rounded-2xl border px-4 text-left transition ${
                selectedAnswer === choice
                  ? 'border-cyan-300 bg-cyan-300/15 text-white'
                  : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-cyan-300/50 hover:bg-cyan-300/[0.06]'
              } ${disabled ? 'cursor-default opacity-80' : ''}`}
            >
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 font-display text-sm font-bold text-cyan-200">
                {index + 1}
              </span>
              <span className="text-sm font-medium sm:text-base">{choice}</span>
            </button>
          ))}
        </div>
      ) : (
        <form
          className="mt-8 flex flex-col gap-3 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault()
            onSubmit()
          }}
        >
          <input
            autoFocus
            inputMode="numeric"
            type="number"
            value={answerInput}
            disabled={disabled}
            onChange={(event) => onAnswerInput(event.target.value)}
            placeholder="Your answer"
            aria-label="Your numeric answer"
            className="min-h-16 flex-1 rounded-2xl border border-white/10 bg-slate-950 px-5 text-xl text-white outline-none placeholder:text-slate-600 focus:border-cyan-300 focus:ring-2 focus:ring-cyan-300/20"
          />
          <button
            type="submit"
            disabled={disabled || answerInput.trim() === ''}
            className="min-h-16 rounded-2xl bg-cyan-300 px-6 font-display font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Check answer
          </button>
        </form>
      )}
      {isMultipleChoice && (
        <button
          type="button"
          disabled={disabled || selectedAnswer === ''}
          onClick={onSubmit}
          className="mt-6 w-full rounded-2xl bg-cyan-300 py-4 font-display font-bold text-slate-950 transition hover:bg-cyan-200 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Check answer <span className="ml-1 text-xs opacity-60">↵ Enter</span>
        </button>
      )}
    </section>
  )
}
