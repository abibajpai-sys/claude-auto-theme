/** What this session's backdrop is following. */
export type Mood = {
  /** The kind of work the session's backdrop now shows, by its id in ./hooks/kinds; absent, none chosen yet. */
  kind?: string
  /** Set when the person turned the automatic backdrop off for this session, or picked a theme by hand. */
  isOff?: boolean
}

declare module 'claude-code' {
  interface PluginState {
    'auto-theme': { mood: Shaped<Mood> }
  }
}
