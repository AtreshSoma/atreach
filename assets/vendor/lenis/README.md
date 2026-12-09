# Lenis (vendored)

`lenis.min.js` is the unmodified `dist/lenis.min.js` of the npm package
`lenis` 1.3.11. It is loaded only by Explore JobAgent
(`assets/explore/index.html`), and used only in the wide, held layout of its
Overview with a mouse or trackpad: there it eases a stepped mouse wheel into a
glide, so the held chapter sheets move smoothly. It moves the page's own
scroll position, so the scrollbar, the keyboard, find-in-page and touch keep
their native behaviour. Nothing else in the dashboard depends on it, and
without it the Explore page scrolls natively and plays the same scenes.

It is copied here, not fetched from a CDN, because the dashboard's Content
Security Policy allows scripts from its own origin only.

Lenis is MIT licensed, Copyright (c) 2024 darkroom.engineering. The license
text is in `LICENSE` beside this file.

To update: `npm pack lenis@<version>`, copy `dist/lenis.min.js` and `LICENSE`
over these, update the version here, in `THIRD_PARTY_NOTICES.md` and in
`docs/licenses/LICENSE_REVIEW.md`, and run `npx vitest run tests/node/explorePage.test.js`.
