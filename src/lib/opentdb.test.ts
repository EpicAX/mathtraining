import { describe, expect, it, vi } from 'vitest'
import {
  decodeHtmlEntities,
  fetchOnlineProblems,
  OpenTdbError,
  type OpenTdbResponse,
} from './opentdb'

const responsePayload: OpenTdbResponse = {
  response_code: 0,
  results: [
    {
      category: 'Science: Mathematics',
      type: 'multiple',
      difficulty: 'easy',
      question: 'What is &quot;2 + 2&quot;?',
      correct_answer: '4',
      incorrect_answers: ['3', '5', '&#039;seven&#039;'],
    },
  ],
}

describe('Open Trivia DB client', () => {
  it('decodes named and numeric HTML entities', () => {
    expect(decodeHtmlEntities('&quot;A &amp; B&#039;s&quot; &#x3C; C')).toBe('"A & B\'s" < C')
  })

  it('shuffles four choices with exactly one correct answer', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(responsePayload), { status: 200 }),
    )
    const problems = await fetchOnlineProblems({ fetcher, rng: () => 0.2 })
    expect(problems[0].choices).toHaveLength(4)
    expect(problems[0].choices.filter((choice) => choice === problems[0].correctAnswer)).toHaveLength(1)
    expect(problems[0].question).toBe('What is "2 + 2"?')
    expect(problems[0].choices).toContain("'seven'")
  })

  it('throws a typed error for a non-zero response code', async () => {
    const fetcher = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ response_code: 4, results: [] }), { status: 200 }),
    )
    await expect(fetchOnlineProblems({ fetcher })).rejects.toMatchObject({
      code: 'response_code',
      responseCode: 4,
    })
    await expect(fetchOnlineProblems({ fetcher })).rejects.toBeInstanceOf(OpenTdbError)
  })

  it('retries one rate-limited request after a short backoff', async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(new Response('', { status: 429 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(responsePayload), { status: 200 }))
    const sleep = vi.fn().mockResolvedValue(undefined)
    const problems = await fetchOnlineProblems({ fetcher, sleep, backoffMilliseconds: 10 })
    expect(fetcher).toHaveBeenCalledTimes(2)
    expect(sleep).toHaveBeenCalledWith(10)
    expect(problems).toHaveLength(1)
  })

  it('throws a rate limit error when the retry is also limited', async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('', { status: 429 }))
    const sleep = vi.fn().mockResolvedValue(undefined)
    await expect(fetchOnlineProblems({ fetcher, sleep })).rejects.toMatchObject({ code: 'rate_limit' })
    expect(fetcher).toHaveBeenCalledTimes(2)
  })
})
