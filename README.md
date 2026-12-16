# auto-theme

A Claude Code mod that gives each session a backdrop that fits what it is doing. Each prompt is read for its topic, and the desktop app's backdrop follows it:

| Kind of work | Backdrop |
| --- | --- |
| Code | Blueprint |
| Research | Braille Stars |
| Design and writing | Paper Garden |
| Money and planning | Departure Board |
| Data | Plotter Tide, Night |
| Games and play | Vector Range |

A prompt with no clear topic, such as "thanks", keeps the backdrop the session already shows. The words are matched in the session itself and are never sent anywhere.

## Commands

- `/auto-theme` or `/auto-theme list`: what the session shows, and the kinds.
- `/auto-theme off`: stop it for this session and clear the backdrop. `/auto-theme on` turns it back on.
- `/auto-theme code` (or any kind): pin that backdrop for this session.
- Picking a theme by hand with `/custom-theme` (from Anthropic's theme-examples plugin) stops the automatic one for that session.

Backdrops draw in the Claude desktop and mobile apps only; the terminal shows none.

## Install

```bash
claude plugin marketplace add abibajpai-sys/claude-auto-theme
claude plugin install auto-theme@auto-theme
```

## Credits

The six scenes in `hooks/scenes/` and their glass settings are copied unchanged from Anthropic's
[theme-examples](https://github.com/anthropics/claude-plugins-official/tree/main/plugins/theme-examples) plugin,
under the Apache License 2.0 (see `LICENSE`). The rest of this mod is new.
