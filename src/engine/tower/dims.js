// Measurements every floor of the tower shares. Metres; north is -z; each floor's own slab is y = 0.
export const HEIGHT = 2.9, STOREY = 3.4;
/** Clear inside of a typical floor. */
export const PLATE = { x0: -19.5, x1: 19.5, z0: -13, z1: 13 };
/** Core centre lines: x is its half width, z its south face, where the lifts open onto the lobby. */
export const CORE = { x: 3.71, z: 3.09 };
export const LIFTS = [{ id: 'a', name: 'Lift A', x: 0.26 }, { id: 'b', name: 'Lift B', x: 2.56 }];
/** Two enclosed fire stairs; `one` and `two` are the z of their south ends. */
export const STAIR = { x: -2.3, length: 5.3, one: 3.0, two: -7.7 };
/** Straight feature stair inside a multi-floor office: run along its length, and the opening it needs above. */
export const FLIGHT = { run: 4.68, steps: 18, width: 1.3 };
