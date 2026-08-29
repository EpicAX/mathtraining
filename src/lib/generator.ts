export type Difficulty = 'easy' | 'medium' | 'hard'
export type ArithmeticOperation = '+' | '-' | '×' | '÷'
export type RandomSource = () => number

export interface ArithmeticProblem {
  id: string
  expression: string
  answer: number
  operation: ArithmeticOperation
  difficulty: Difficulty
}

export interface DifficultyRange {
  additionMax: number
  multiplicationMax: number
  subtractionMax: number
  divisionMax: number
}

export const difficultyRanges: Record<Difficulty, DifficultyRange> = {
  easy: {
    additionMax: 10,
    multiplicationMax: 10,
    subtractionMax: 10,
    divisionMax: 10,
  },
  medium: {
    additionMax: 50,
    multiplicationMax: 12,
    subtractionMax: 50,
    divisionMax: 12,
  },
  hard: {
    additionMax: 100,
    multiplicationMax: 20,
    subtractionMax: 200,
    divisionMax: 20,
  },
}

const operations: ArithmeticOperation[] = ['+', '-', '×', '÷']

function integerBetween(min: number, max: number, rng: RandomSource): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

export function generateArithmeticProblem(
  difficulty: Difficulty = 'easy',
  rng: RandomSource = Math.random,
): ArithmeticProblem {
  const operation = operations[integerBetween(0, operations.length - 1, rng)]
  const range = difficultyRanges[difficulty]
  let left: number
  let right: number
  let answer: number

  if (operation === '+') {
    left = integerBetween(1, range.additionMax, rng)
    right = integerBetween(1, range.additionMax, rng)
    answer = left + right
  } else if (operation === '-') {
    left = integerBetween(1, range.subtractionMax, rng)
    right = integerBetween(1, range.subtractionMax, rng)
    if (difficulty !== 'hard' && right > left) {
      ;[left, right] = [right, left]
    }
    answer = left - right
  } else if (operation === '×') {
    left = integerBetween(1, range.multiplicationMax, rng)
    right = integerBetween(1, range.multiplicationMax, rng)
    answer = left * right
  } else {
    right = integerBetween(1, range.divisionMax, rng)
    const quotient = integerBetween(1, Math.max(1, Math.floor(range.divisionMax / right)), rng)
    left = right * quotient
    answer = quotient
  }

  return {
    id: `${difficulty}-${operation}-${left}-${right}-${answer}`,
    expression: `${left} ${operation} ${right}`,
    answer,
    operation,
    difficulty,
  }
}
