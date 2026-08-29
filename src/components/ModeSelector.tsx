import type { Difficulty } from '../lib/generator'

export type PracticeMode = 'online' | 'local'

interface ModeSelectorProps {
  mode: PracticeMode
  difficulty: Difficulty
  onModeChange: (mode: PracticeMode) => void
  onDifficultyChange: (difficulty: Difficulty) => void
}

const modes: { value: PracticeMode; label: string; detail: string }[] = [
  { value: 'online', label: 'Online problems', detail: 'Fresh questions from Open Trivia DB' },
  { value: 'local', label: 'Arithmetic drill', detail: 'Quick practice generated in your browser' },
]

export function ModeSelector({
  mode,
  difficulty,
  onModeChange,
  onDifficultyChange,
}: ModeSelectorProps) {
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Practice mode">
        {modes.map((item) => (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={mode === item.value}
            onClick={() => onModeChange(item.value)}
            className={`rounded-2xl border px-4 py-4 text-left transition ${
              mode === item.value
                ? 'border-cyan-300/80 bg-cyan-300/10 text-white shadow-[0_0_24px_rgba(103,232,249,0.1)]'
                : 'border-white/10 bg-white/[0.03] text-slate-400 hover:border-white/25 hover:bg-white/[0.06]'
            }`}
          >
            <span className="block font-display text-sm font-bold">{item.label}</span>
            <span className="mt-1 block text-xs text-slate-500">{item.detail}</span>
          </button>
        ))}
      </div>
      {mode === 'local' && (
        <label className="flex items-center gap-3 text-sm text-slate-400">
          <span>Difficulty</span>
          <select
            value={difficulty}
            onChange={(event) => onDifficultyChange(event.target.value as Difficulty)}
            className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm text-white outline-none ring-cyan-300 focus:ring-2"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </label>
      )}
    </div>
  )
}
