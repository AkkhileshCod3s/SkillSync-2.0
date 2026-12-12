import '@testing-library/jest-dom/vitest'

// jsdom (the fake browser used by tests) has no IntersectionObserver,
// but the <Reveal> animation needs it. A do-nothing version is enough for tests.
globalThis.IntersectionObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}

// jsdom also has no matchMedia, which <Doodle> and useScrollReveal read.
if (!window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {},
    dispatchEvent: () => false,
  })
}
