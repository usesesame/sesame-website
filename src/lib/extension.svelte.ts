import { chromeExtensionState, type ChromeExtensionState } from './extension-parse'
import { productState } from './product-state.svelte'

export const chromeExtensionNeeds = 'Desktop 0.8.0 needs extension 0.5.0 or 0.5.1.'

export function extensionState(): ChromeExtensionState {
  return chromeExtensionState(productState.extensions)
}

export function extensionSentence(state: ChromeExtensionState): string {
  if (state.status === 'published') return 'The Chrome extension is in the Chrome Web Store.'
  if (state.status === 'approved') return 'The Chrome Web Store has accepted the browser extension, and the listing goes live soon.'
  return 'The browser extension is not in a browser store yet.'
}
