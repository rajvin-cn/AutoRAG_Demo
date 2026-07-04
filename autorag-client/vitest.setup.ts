import "@testing-library/jest-dom/vitest";

import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// React Testing Library does not auto-clean without globals; register it here.
afterEach(() => {
  cleanup();
});

// jsdom does not implement ResizeObserver; recharts' ResponsiveContainer
// requires it to mount. Stub it so chart components can render in tests.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver;
