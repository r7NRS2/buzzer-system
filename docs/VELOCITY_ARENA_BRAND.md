# VELOCITY ARENA — Official Brand Implementation

Source of truth: **Developer Handoff v1.0** supplied for Buzzer Arena.

## Official design tokens

| Role | Token | Value |
|---|---|---|
| Primary / armed | `--ba-volt` | `#B8FF00` |
| First buzz / winner | `--ba-gold` | `#FFB800` |
| Team A | `--ba-team-a` | `#1D6DF2` |
| Team B | `--ba-team-b` | `#E11D48` |
| Dark canvas | `--ba-canvas` | `#070B14` |
| Main surface | `--ba-surface` | `#0F1626` |
| Card surface | `--ba-card` | `#151E33` |
| Success | `--ba-success` | `#10B981` |
| Warning / cooldown | `--ba-warning` | `#F59E0B` |
| Error / lock | `--ba-danger` | `#EF4444` |

## Typography and layout
- Arabic headings: Cairo / Changa, bold to extra-bold.
- UI text: IBM Plex Sans Arabic.
- Room codes, scores, and timing: JetBrains Mono with isolated LTR direction and tabular numerals.
- RTL layout; buttons minimum 44px high, inputs 46px, 12px button radius, 18px card radius.
- Default theme is dark. Light palette is provided through `data-theme="light"`.
- QR presentation reserves a pure-white 16px quiet zone for scan contrast.

## Scope and integrity
The shared stylesheet is applied to player, judge, admin, authentication, and account pages. This change is presentation-only: no room lifecycle, socket events, score handling, judge decisions, permissions, authentication, persistence, or server-authoritative buzzer timing are modified.

The handoff's keyboard shortcuts and state-transition descriptions are requirements for behavior, not visual skin. They are intentionally not introduced as part of this visual-only change. The existing QR generation and underlying buzzer state machine remain authoritative.

## Brand assets
The PDF specifies a custom bell-and-lightning hexagonal mark and several lockups. No vector logo asset was included in the supplied PDF; the existing mark is retained rather than inventing a replacement. A production-ready SVG/PNG logo pack can replace it once supplied.

## Validation
`npm run check` includes checks for official tokens, light theme, QR quiet-zone styling, RTL/LTR typography requirements, all page links, and core player/judge controls. Visual review on real desktop and mobile devices remains necessary before merge/deployment.
