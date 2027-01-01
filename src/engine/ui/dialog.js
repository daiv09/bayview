// Shared behaviour for full-window layers: everything behind is inert and focus comes back afterwards.
export function openLayer(layer, focus) {
  const back = document.activeElement, rest = [...document.body.children].filter((n) => n !== layer && n.id !== 'live' && n.tagName !== 'SCRIPT' && !n.inert);
  for (const n of rest) n.inert = true;
  layer.hidden = false; (focus ?? layer).focus({ preventScroll: true });
  return () => { layer.hidden = true; for (const n of rest) n.inert = false; (back?.isConnected && back !== document.body && back.offsetParent !== null ? back : document.getElementById('scene')).focus({ preventScroll: true }); };
}
