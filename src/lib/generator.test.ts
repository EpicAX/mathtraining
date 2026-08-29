import { describe, expect, it } from 'vitest'
import {
  difficultyRanges,
  generateArithmeticProblem,
  type ArithmeticOperation,
  type Difficulty,
} from './generator'

function expressionParts(expression: string): [number, string, number] {
  const [left, operation, right] = expression.split(' ')
  return [Number(left), operation, Number(right)]
}

describe('generateArithmeticProblem', () => {
  it('creates answers that match the displayed expression', () => {
    const difficulties: Difficulty[] = ['easy', 'medium', 'hard']
    for (const difficulty of difficulties) {
      for (let index = 0; index < 100; index += 1) {
        const problem = generateArithmeticProblem(difficulty)
        const [left, operation, right] = expressionParts(problem.expression)
        const expected =
          operation === '+'
            ? left + right
            : operation === '-'
              ? left - right
              : operation === '×'
                ? left * right
                : left / right
        expect(problem.answer).toBe(expected)
      }
    }
  })

  it('respects operand ranges for each difficulty', () => {
    const maxForOperation = (difficulty: Difficulty, operation: string): number => {
      const range = difficultyRanges[difficulty]
      const limits: Record<ArithmeticOperation, number> = {
        '+': range.additionMax,
        '-': range.subtractionMax,
        '×': range.multiplicationMax,
        '÷': range.divisionMax,
      }
      return limits[operation as ArithmeticOperation]
    }

    for (const difficulty of Object.keys(difficultyRanges) as Difficulty[]) {
      for (let index = 0; index < 100; index += 1) {
        const [left, operation, right] = expressionParts(
          generateArithmeticProblem(difficulty).expression,
        )
        const maximum = maxForOperation(difficulty, operation)
        expect(left).toBeGreaterThanOrEqual(1)
        expect(right).toBeGreaterThanOrEqual(1)
        expect(left).toBeLessThanOrEqual(maximum)
        expect(right).toBeLessThanOrEqual(maximum)
      }
    }
  })

  it('supports an injectable deterministic random source', () => {
    const rng = () => 0
    const first = generateArithmeticProblem('easy', rng)
    const second = generateArithmeticProblem('easy', rng)
    expect(first).toEqual(second)
    expect(first.expression).toBe('1 + 1')
    expect(first.answer).toBe(2)
  })

  it('always generates exact integer division', () => {
    for (let index = 0; index < 200; index += 1) {
      const problem = generateArithmeticProblem('hard')
      const [left, operation, right] = expressionParts(problem.expression)
      if (operation === '÷') {
        expect(left % right).toBe(0)
        expect(Number.isInteger(problem.answer)).toBe(true)
      }
    }
  })

  it('keeps easy and medium subtraction non-negative', () => {
    for (const difficulty of ['easy', 'medium'] as Difficulty[]) {
      for (let index = 0; index < 100; index += 1) {
        const problem = generateArithmeticProblem(difficulty)
        if (problem.operation === '-') expect(problem.answer).toBeGreaterThanOrEqual(0)
      }
    }
  })
})
