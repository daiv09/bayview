import { useEffect } from 'react';
import { startOffice } from '../engine/main.js';

/** Starts the Three.js engine once the overlay is in the DOM, and tears it down on unmount. */
export default function Office() {
  useEffect(() => {
    const controller = new AbortController();
    let dispose = null;
    startOffice({ signal: controller.signal })
      .then((stop) => { if (controller.signal.aborted) stop(); else dispose = stop; })
      .catch((error) => {
        console.error(error);
        const loading = document.getElementById('loading');
        if (loading) { loading.hidden = false; loading.textContent = 'The 3D office could not start. It needs a browser with WebGL 2 turned on; reload the page or try another browser.'; }
      });
    return () => { controller.abort(); dispose?.(); };
  }, []);
  return null;
}
