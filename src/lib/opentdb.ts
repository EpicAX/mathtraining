import type { RandomSource } from './generator'

const OPEN_TRIVIA_URL =
  'https://opentdb.com/api.php?amount=10&category=19&type=multiple'

const namedEntities: Record<string, string> = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  quot: '"',
  '#039': "'",
}

export interface OpenTdbQuestion {
  category: string
  type: 'multiple'
  difficulty: string
  question: string
  correct_answer: string
  incorrect_answers: string[]
}

export interface OpenTdbResponse {
  response_code: number
  results: OpenTdbQuestion[]
}

export interface OnlineProblem {
  id: string
  question: string
  choices: string[]
  correctAnswer: string
}

export type OpenTdbErrorCode =
  | 'http'
  | 'rate_limit'
  | 'response_code'
  | 'invalid_response'

export class OpenTdbError extends Error {
  readonly code: OpenTdbErrorCode
  readonly status?: number
  readonly responseCode?: number

  constructor(
    message: string,
    code: OpenTdbErrorCode,
    details: { status?: number; responseCode?: number } = {},
  ) {
    super(message)
    this.name = 'OpenTdbError'
    this.code = code
    this.status = details.status
    this.responseCode = details.responseCode
  }
}

export function decodeHtmlEntities(value: string): string {
  return value.replace(
    /&(#x[\da-f]+|#\d+|[a-z][a-z\d]+);/gi,
    (entity, key: string) => {
      const normalizedKey = key.toLowerCase()
      if (normalizedKey in namedEntities) {
        return namedEntities[normalizedKey]
      }
      if (normalizedKey.startsWith('#x')) {
        return String.fromCodePoint(Number.parseInt(normalizedKey.slice(2), 16))
      }
      if (normalizedKey.startsWith('#')) {
        return String.fromCodePoint(Number.parseInt(normalizedKey.slice(1), 10))
      }
      return entity
    },
  )
}

function shuffle<T>(values: T[], rng: RandomSource): T[] {
  const shuffled = [...values]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(rng() * (index + 1))
    ;[shuffled[index], shuffled[swapIndex]] = [
      shuffled[swapIndex],
      shuffled[index],
    ]
  }
  return shuffled
}

function toProblems(response: OpenTdbResponse, rng: RandomSource): OnlineProblem[] {
  return response.results.map((item, index) => {
    const correctAnswer = decodeHtmlEntities(item.correct_answer)
    return {
      id: `online-${index}-${correctAnswer}`,
      question: decodeHtmlEntities(item.question),
      choices: shuffle(
        [correctAnswer, ...item.incorrect_answers.map(decodeHtmlEntities)],
        rng,
      ),
      correctAnswer,
    }
  })
}

export interface OpenTdbOptions {
  fetcher?: typeof fetch
  rng?: RandomSource
  sleep?: (milliseconds: number) => Promise<void>
  backoffMilliseconds?: number
}

export async function fetchOnlineProblems(
  options: OpenTdbOptions = {},
): Promise<OnlineProblem[]> {
  const fetcher = options.fetcher ?? fetch
  const sleep = options.sleep ?? ((milliseconds) => new Promise((resolve) => {
    window.setTimeout(resolve, milliseconds)
  }))
  const rng = options.rng ?? Math.random
  const backoffMilliseconds = options.backoffMilliseconds ?? 1000
  let retriedRateLimit = false

  while (true) {
    const response = await fetcher(OPEN_TRIVIA_URL)
    if (response.status === 429) {
      if (retriedRateLimit) {
        throw new OpenTdbError(
          'Open Trivia DB is still rate-limiting requests. Please try again shortly.',
          'rate_limit',
          { status: 429 },
        )
      }
      retriedRateLimit = true
      await sleep(backoffMilliseconds)
      continue
    }
    if (!response.ok) {
      throw new OpenTdbError(
        `Open Trivia DB returned HTTP ${response.status}.`,
        'http',
        { status: response.status },
      )
    }

    let payload: OpenTdbResponse
    try {
      payload = (await response.json()) as OpenTdbResponse
    } catch {
      throw new OpenTdbError(
        'Open Trivia DB returned an unreadable response.',
        'invalid_response',
      )
    }
    if (
      typeof payload.response_code !== 'number' ||
      !Array.isArray(payload.results)
    ) {
      throw new OpenTdbError(
        'Open Trivia DB returned an unexpected response.',
        'invalid_response',
      )
    }
    if (payload.response_code !== 0) {
      throw new OpenTdbError(
        `Open Trivia DB returned response code ${payload.response_code}.`,
        'response_code',
        { responseCode: payload.response_code },
      )
    }
    return toProblems(payload, rng)
  }
}
