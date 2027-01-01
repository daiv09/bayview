// Every listener the engine adds goes through here, so one call removes them all on teardown.
let scope = [];
export function beginScope() { scope = []; return scope; }
export function listen(target, type, fn, opts) { target.addEventListener(type, fn, opts); scope.push([target, type, fn, opts]); }
export function disposeScope(list) { for (const [t, ty, fn, o] of list.splice(0)) t.removeEventListener(ty, fn, o); }
