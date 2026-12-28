# VELOCITY ARENA — Brand Implementation

The approved visual direction is based on the supplied VELOCITY ARENA design reference.

## Visual tokens
- Obsidian background: `#06070B`
- Elevated surfaces: `#0D1017`, `#141923`, `#1C2333`
- Signature volt accent: `#C6FF00`
- Team A cyan: `#00D4FF`
- Team B crimson: `#FF2E5B`
- Arabic display: Changa
- English display: Chakra Petch
- Body: IBM Plex Sans Arabic
- Numeric/technical: JetBrains Mono

## Scope
This change is presentation-only. It applies one shared stylesheet to the player, judge, admin, authentication, and account pages. It does not change room lifecycle, socket events, scoring, buzzer timing, judge decisions, authentication, authorization, or database behavior.

The stylesheet is served from `/velocity-arena.css`. The automated branding check verifies that all target pages load it and that the core player/judge controls remain present.

## Notes
- The selected direction uses the dark Obsidian Arena palette. A light-theme token set can be introduced later if a user-facing theme switch is approved.
- Fonts are loaded from Google Fonts; system fallbacks remain available if the font service cannot be reached.
- This is a first implementation pass; visual review across real desktop and mobile browsers is still required before merge/deployment.
