// How a tenant is described. theme fills the palette slots every furniture builder reads; see themeMaterials.
import { SWATCH } from '../../core/materials.js';

const hex = (name) => `#${SWATCH[name].toString(16).padStart(6, '0')}`;
/** back and hue are swatch names for the sign; the rest sets finishes and defaults for the office's own pieces. */
export function tenant(id, name, line, mark, [back, hue, ink = 'white'], theme, { floor = 'concrete', wall = 'wall', shell, facade = 'tall', metal = 'black', entry, defaults = {} } = {}) {
  return { id, name, line, mark, brand: { back: hex(back), hue: hex(hue), ink: hex(ink) }, theme: { accent: back, ...theme }, floor, wall, shell, facade, metal, entry, defaults };
}
