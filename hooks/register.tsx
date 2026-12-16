import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Mood } from '../types'
import { KINDS, kindFor, kindNamed, kindOf } from './kinds'
import type { Kind } from './kinds'

const PLUGIN = 'auto-theme'
const COMMAND = 'auto-theme'
// theme-examples' own command: a theme picked there by hand wins for the rest of the session.
const BY_HAND = 'custom-theme'

const mood = atom({ plugin: 'auto-theme', key: 'mood' } as const, {}, { shape: 'mood-1' })

/** Shows a kind's scene. A failure goes to the transcript's dim line and never costs the person their prompt. */
async function show($: EngineInterface, kind: Kind): Promise<boolean> {
  try {
    const set = await $.theme.set({
      backdrop: { scene: kind.id, glass: kind.glass },
      overrideColorScheme: kind.window,
    })

    return set.isDrawn
  } catch (error) {
    $.ui.log(`auto-theme: could not set ${kind.title}: ${String(error)}`)

    return false
  }
}

function kindList(): string {
  return KINDS.map(kind => `${kind.id}: ${kind.label} (${kind.title})`).join('\n')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    try {
      await $.command.register({
        name: COMMAND,
        description: 'The automatic backdrop: "off", "on", "list", or a kind such as "code" to pin it.',
      })
    } catch (error) {
      $.ui.log(`auto-theme: /${COMMAND} is not available (${String(error)})`)
    }

    // A reload or a resumed session shows again what it showed.
    const was = await read($, mood)
    const kind = kindOf(was.kind)

    if (kind !== undefined && was.isOff !== true) {
      await show($, kind)
    }

    return next(e)
  })

  // Each prompt: the backdrop follows what the session is now about. It always passes the prompt on.
  on('prompt.submit', async ($, e, next) => {
    try {
      const was = await read($, mood)

      if (e.command !== undefined) {
        if (e.command.name === BY_HAND && was.isOff !== true) {
          await update($, mood, now => ({ ...now, isOff: true }))
        }
      } else if (was.isOff !== true) {
        const kind = kindFor(e.text, was.kind)

        if (kind !== undefined && kind.id !== was.kind) {
          await update($, mood, now => ({ ...now, kind: kind.id }))
          await show($, kind)
        }
      }
    } catch (error) {
      $.ui.log(`auto-theme: ${String(error)}`)
    }

    return next(e)
  })

  on('command.run', { command: COMMAND }, async ($, e) => {
    const word = e.args.trim().toLowerCase()

    if (word === '' || word === 'list') {
      const now = await read($, mood)
      const shown = kindOf(now.kind)
      const state = now.isOff === true ? 'off for this session' : shown === undefined ? 'on, nothing picked yet' : `on, showing ${shown.title}`

      return { text: `Automatic backdrop: ${state}.\n${kindList()}` }
    }

    if (word === 'off') {
      await update($, mood, now => ({ ...now, isOff: true }))
      await $.theme.clear()

      return { text: 'Automatic backdrop off for this session. "/auto-theme on" turns it back on.' }
    }

    if (word === 'on') {
      const now = await read($, mood)

      await update($, mood, was => ({ ...was, isOff: false }))
      const kind = kindOf(now.kind)

      if (kind !== undefined) {
        await show($, kind)
      }

      return { text: 'Automatic backdrop on: it follows what each prompt is about.' }
    }

    const kind = kindNamed(word)

    if (kind === undefined) {
      return { text: `No kind named "${word}". The kinds:\n${kindList()}` }
    }

    // Pinned: shown now and kept, as a choice by hand is.
    await update($, mood, () => ({ kind: kind.id, isOff: true }))
    const isDrawn = await show($, kind)

    return {
      text: `${kind.title} pinned for this session.` + (isDrawn ? '' : ' This window may not draw backdrops.'),
    }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.props.plugin !== PLUGIN || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }

    const kind = kindOf(e.props.scene)

    if (kind === undefined) {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg isInteractive alt={`${kind.title}, the backdrop for ${kind.label.toLowerCase()}`} source={kind.scene()} />
  })
}
