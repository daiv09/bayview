import { useEffect } from 'react';
import { startOffice } from '../engine/main.js';

/** Only blame the browser when it really is the browser. */
const hasWebGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };

/** Starts the Three.js engine once the overlay is in the DOM, and tears it down on unmount. */
export default function Office() {
  useEffect(() => {
    const controller = new AbortController();
    let dispose = null;
    startOffice({ signal: controller.signal })
      .then((stop) => { if (controller.signal.aborted) stop(); else dispose = stop; })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error(error);
        const loading = document.getElementById('loading');
        if (!loading) return;
        loading.hidden = false;
        loading.textContent = hasWebGL()
          ? `The tower could not start because of an error in the app: ${error?.message ?? error}. Reload the page to try again.`
          : 'The tower needs WebGL 2, and this browser does not have it turned on. Turn on hardware acceleration or try another browser.';
      });
    return () => { controller.abort(); dispose?.(); };
  }, []);
  return null;
}
