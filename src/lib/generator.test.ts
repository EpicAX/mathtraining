import { describe, expect, it } from 'vitest'
import { generateArithmeticProblem, type Difficulty } from './generator'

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
    const limits: Record<Difficulty, number> = { easy: 10, medium: 50, hard: 200 }
    for (const difficulty of Object.keys(limits) as Difficulty[]) {
      for (let index = 0; index < 100; index += 1) {
        const [left, , right] = expressionParts(generateArithmeticProblem(difficulty).expression)
        expect(left).toBeGreaterThanOrEqual(1)
        expect(right).toBeGreaterThanOrEqual(1)
        expect(left).toBeLessThanOrEqual(limits[difficulty] * (difficulty === 'hard' ? 1 : 1))
        expect(right).toBeLessThanOrEqual(limits[difficulty])
      }
    }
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
