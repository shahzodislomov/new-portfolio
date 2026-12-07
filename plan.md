# Shahzod Islomov Portfolio — implementation plan

## Product direction

Convert the copied Corvid M1 cinematic product-launch starter into a personal portfolio for Shahzod Islomov. The page should feel like a dark editorial keynote for a developer who moves between frontend craft, full-stack delivery, DevOps, and authorized security research.

## Implementation

- Reuse the existing React 19 + TypeScript + Vite static stack and the copied project's dark stage foundation.
- Replace the product-launch section composition in `client/src/pages/Home.tsx` with a single portfolio experience containing: fixed navigation, cinematic hero, capability statement, featured GitHub projects, experience timeline, skill matrix, and contact CTA.
- Keep the existing `/404` fallback and add no backend, auth, database, or real form submission.
- Use verified public project links from `github-research.md`; do not invent production metrics or unsupported employment claims.
- Add small client-side interactions only: active section tracking, copy-email control, and smooth anchor navigation.
- Keep `client/public/manus-routes.json` accurate for the static route.

## Design

### Design movement

Cinematic developer editorial: a dark keynote stage with brutalist type, technical data labels, and an orange signal color. Chosen probability: 0.97.

### Core principles

- Make the work feel authored, not templated: oversized type and confident negative space.
- Surface technical range through clear systems, not a wall of buzzwords.
- Use orange as a precise signal for actions and status, not decoration.
- Let the content breathe on small screens with stacked panels and native scrolling.

### Color philosophy

Near-black surfaces create the feeling of a focused workbench. Warm bone text keeps the page human and readable. Signal orange is the owned accent: it marks intent, live status, and the next action.

### Layout paradigm

A left-anchored editorial rail controls the page while the main content moves through offset panels, timeline lines, and wide project cards. Avoid centered marketing grids; use asymmetry and measured alignment.

### Signature elements

- A vertical signal rail with tiny mono labels and section numbers.
- Blueprint-style project cards with oversized index numbers and technical metadata.
- A hero orbital graphic built from CSS rings, code fragments, and an orange core.

### Interaction philosophy

Interactions should feel like a professional instrument: restrained, quick, and legible. Anchor links scroll into place, the active rail updates as the reader moves, and copy feedback is explicit. No fake loading, signup, or purchase behavior.

### Animation

Use CSS entrance transitions and subtle orbital motion. Respect `prefers-reduced-motion`; in reduced-motion mode, freeze orbitals and remove transforms while preserving visibility and focus states.

### Typography system

Use Geist Variable for the sans voice and Geist Mono Variable for metadata. Display headings are tight and oversized with negative tracking. Body copy stays at a relaxed reading width. Mono labels use uppercase, letter spacing, and orange accents.

### Brand essence

A builder who makes digital products sharper, more resilient, and safer. Personality: exacting, curious, composed.

### Brand voice

Headlines are direct and own the craft. CTAs are specific and low-pressure. Example lines: “Build boldly. Secure deeply.” and “Let’s ship something worth keeping.”

### Wordmark & logo

Use a two-character monogram, `SH`, inside a thin square bracket motif. It reads as a personal mark and also as a compact terminal prompt.

### Signature brand color

Signal orange `#ff5a1f`.

## Structure

- `client/src/pages/Home.tsx`: complete portfolio page and local interaction state.
- `client/src/index.css`: portfolio tokens, layout primitives, responsive rules, animations, and accessibility behavior.
- `client/public/manus-routes.json`: static route metadata.
- `github-research.md`: source notes for verified public GitHub details.
