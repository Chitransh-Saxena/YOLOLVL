import { Platform } from 'react-native';

/**
 * Web-only global CSS.
 *
 * react-native-web leaves the browser's default focus ring on text inputs, which
 * paints a blue halo that has nothing to do with this design. The app draws its
 * own focus states, so the native one is suppressed — but only for pointer users:
 * `:focus-visible` keeps a violet ring so keyboard navigation is still legible.
 */
const CSS = `
  input:focus, textarea:focus, [contenteditable]:focus {
    outline: none;
  }
  input:focus-visible, textarea:focus-visible {
    outline: 2px solid rgba(179, 65, 255, 0.6);
    outline-offset: 1px;
  }
  ::selection {
    background: rgba(179, 65, 255, 0.35);
  }
  /* The mockups hide scrollbars; RNW leaves them on. */
  ::-webkit-scrollbar { display: none; }
  * { scrollbar-width: none; }
`;

let injected = false;

export function injectWebStyles(): void {
  if (injected || Platform.OS !== 'web' || typeof document === 'undefined') return;
  injected = true;

  const style = document.createElement('style');
  style.id = 'yololvl-web-overrides';
  style.textContent = CSS;
  document.head.appendChild(style);
}
