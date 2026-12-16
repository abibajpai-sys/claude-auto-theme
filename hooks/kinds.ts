import type { ThemeBackdropGlass } from 'claude-code'

import { blueprintSvg } from './scenes/blueprint'
import { brailleStarsSvg } from './scenes/braille-stars'
import { departureBoardSvg } from './scenes/departure-board'
import { paperGardenSvg } from './scenes/paper-garden'
import { plotterTideNightSvg } from './scenes/plotter-tide'
import { vectorRangeSvg } from './scenes/vector-range'

/** One kind of work, the scene that fits it, and the words that give it away. Scenes and glass from theme-examples. */
export type Kind = {
  id: string
  label: string
  title: string
  window: 'light' | 'dark'
  glass: ThemeBackdropGlass
  scene: () => string
  words: RegExp
}

// Each list is whole words (a trailing * takes any ending), matched without regard to case.
function wordsOf(list: string): RegExp {
  const parts = list
    .split('|')
    .map(word => word.trim().replace(/[.+?^${}()[\]\\]/g, '\\$&').replace(/ /g, '\\s+').replace(/\*$/, '\\w*'))

  return new RegExp(`\\b(?:${parts.join('|')})\\b`, 'gi')
}

export const KINDS: readonly Kind[] = [
  {
    id: 'code',
    label: 'Code',
    title: 'Blueprint',
    window: 'dark',
    glass: { blur: 14, tint: '#0c2444', opacity: 0.42 },
    scene: blueprintSvg,
    words: wordsOf(
      'code|coding|bug*|debug*|function*|class|method*|repo*|git|github|commit*|branch*|pull request|merge|test*|' +
        'deploy*|build*|compil*|error*|exception*|stack trace|api|endpoint*|python|javascript|typescript|react|node|' +
        'rust|golang|java|swift|kotlin|refactor*|script*|cli|npm|pip|docker|kubernetes|server*|backend|frontend|' +
        'install*|config*|lint*|regex|plugin*|hook*|mcp|app',
    ),
  },
  {
    id: 'research',
    label: 'Research',
    title: 'Braille Stars',
    window: 'dark',
    glass: { blur: 20, tint: '#0a1430', opacity: 0.3 },
    scene: brailleStarsSvg,
    words: wordsOf(
      'research*|find|search*|compare|comparison|explain*|learn*|study|studies|paper*|source*|history|why|' +
        'how does|what is|what are|summar*|investigat*|look up|look into|evidence|science|scientific|theory|' +
        'question*|recommend*|best|options|alternatives|repos',
    ),
  },
  {
    id: 'make',
    label: 'Design and writing',
    title: 'Paper Garden',
    window: 'light',
    glass: { blur: 16, tint: '#fbf6ec', opacity: 0.5 },
    scene: paperGardenSvg,
    words: wordsOf(
      'design*|ui|ux|layout*|css|color*|colour*|font*|typograph*|logo*|brand*|mockup*|figma|wireframe*|illustrat*|' +
        'write|writing|rewrite|essay*|blog*|story|stories|poem*|copy|copywriting|draft*|article*|letter*|resume|' +
        'cv|slide*|deck*|presentation*|image*|art|artwork|theme*|style*|website|landing page',
    ),
  },
  {
    id: 'money',
    label: 'Money and planning',
    title: 'Departure Board',
    window: 'dark',
    glass: { blur: 14, tint: '#1a120b', opacity: 0.34 },
    scene: departureBoardSvg,
    words: wordsOf(
      'budget*|financ*|invoice*|price*|pricing|cost*|sales|sell*|revenue|profit*|tax*|account*|plan|planning|' +
        'schedul*|calendar|roadmap*|meeting*|deadline*|project plan|legal|contract*|business*|marketing|' +
        'customer*|hiring|hire|interview*|travel*|trip*|flight*|order*|shop*|buy*|payroll|forecast*|strateg*',
    ),
  },
  {
    id: 'data',
    label: 'Data',
    title: 'Plotter Tide, Night',
    window: 'dark',
    glass: { blur: 0, tint: '#141a27', opacity: 0.32 },
    scene: plotterTideNightSvg,
    words: wordsOf(
      'data|dataset*|chart*|graph*|plot*|csv|spreadsheet*|excel|xlsx|sheet*|analys*|analyz*|dashboard*|metric*|' +
        'statistic*|stats|query|queries|database*|sql|table*|column*|rows|average|trend*|visualis*|visualiz*|kpi*',
    ),
  },
  {
    id: 'play',
    label: 'Games and play',
    title: 'Vector Range',
    window: 'dark',
    glass: { blur: 22, tint: '#0e2f27', opacity: 0.42 },
    scene: vectorRangeSvg,
    words: wordsOf(
      'game*|gaming|play*|level*|sprite*|pixel*|3d|animat*|music|song*|fun|puzzle*|quest*|character*|boss|' +
        'shader*|arcade|retro|mod|mods|build advisor',
    ),
  },
]

export function kindOf(id: string | undefined): Kind | undefined {
  return KINDS.find(kind => kind.id === id)
}

/** Finds a kind by its id or label, as the person types it. */
export function kindNamed(name: string): Kind | undefined {
  const key = name.trim().toLowerCase()

  return KINDS.find(kind => kind.id === key || kind.label.toLowerCase() === key || kind.title.toLowerCase() === key)
}

/**
 * The kind a prompt is about: the one whose words it uses most. Absent when it uses none, so a short reply such as
 * "thanks" keeps what the session shows. A tie keeps the kind shown now when it is among the tied, else the first.
 */
export function kindFor(text: string, shown?: string): Kind | undefined {
  let best: Kind | undefined
  let bestCount = 0
  let tied: Kind[] = []

  for (const kind of KINDS) {
    const count = text.match(kind.words)?.length ?? 0

    if (count > bestCount) {
      best = kind
      bestCount = count
      tied = [kind]
    } else if (count > 0 && count === bestCount) {
      tied.push(kind)
    }
  }

  if (best === undefined) {
    return undefined
  }

  return tied.find(kind => kind.id === shown) ?? best
}
