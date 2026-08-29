interface StatsBarProps {
  score: number
  streak: number
  accuracy: number
  bestStreak: number
}

export function StatsBar({ score, streak, accuracy, bestStreak }: StatsBarProps) {
  const stats = [
    { label: 'Score', value: score.toString(), accent: 'text-cyan-200' },
    { label: 'Streak', value: `${streak} 🔥`, accent: 'text-amber-200' },
    { label: 'Accuracy', value: `${accuracy}%`, accent: 'text-emerald-200' },
    { label: 'Best streak', value: bestStreak.toString(), accent: 'text-violet-200' },
  ]

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-slate-950/70 px-4 py-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">{stat.label}</p>
          <p className={`mt-1 font-display text-xl font-bold ${stat.accent}`}>{stat.value}</p>
        </div>
      ))}
    </div>
  )
}
