import { resetWindowIdSequence, useWindowStore } from '../os/windowStore';

/**
 * Resets window store state and sequence counter to ensure test isolation.
 */
export function resetTestStore(): void {
  resetWindowIdSequence();
  useWindowStore.setState({
    windows: [],
    focusedWindowId: null,
    viewport: { width: 1280, height: 800 },
  });
}
