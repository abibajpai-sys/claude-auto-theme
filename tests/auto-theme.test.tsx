import { expect, test } from 'claude-code/testing'

import { kindFor } from '../hooks/kinds'

test('each kind of prompt finds its scene', async () => {
  expect(kindFor('fix the failing test in my python repo')?.id).toBe('code')
  expect(kindFor('can you find me free repos and compare the options')?.id).toBe('research')
  expect(kindFor('design a logo and write the landing page copy')?.id).toBe('make')
  expect(kindFor('plan my budget and the travel schedule for march')?.id).toBe('money')
  expect(kindFor('make a chart from this csv and analyze the trend')?.id).toBe('data')
  expect(kindFor('build a pixel art game with a boss level')?.id).toBe('play')
  expect(kindFor('thanks!')).toBe(undefined)
})

test('a prompt sets the backdrop that fits, and a reply with no topic keeps it', async ($, on) => {
  const sets: unknown[] = []

  on('theme.set', (_, e) => {
    sets.push(e)

    return { value: { isDrawn: true, requestId: 'test' } }
  })
  on('command.register', () => ({ value: { command: 'auto-theme' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('prompt.submit', (_, e) => ({ text: e.text }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.prompt.submit({ text: 'debug this typescript function', wait: true, origin: { kind: 'composer' } })
  await $.prompt.submit({ text: 'thanks', wait: true, origin: { kind: 'composer' } })

  expect(sets.length).toBe(1)
  expect(JSON.stringify(sets[0])).toContain('"scene":"code"')
})
