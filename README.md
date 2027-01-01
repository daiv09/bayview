# Bayview Office (React)

A React app that hosts an interactive Three.js office floor. React owns the page, the overlay and the layers. The 3D engine in `src/engine/` is plain JavaScript, started and torn down by one React component.

## Run it

```powershell
npm install
npm run dev        # development server, http://localhost:5173
```

For the production build and the local apple-os relay:

```powershell
npm run build      # writes dist/
npm run serve      # serves dist/ on http://localhost:5178 and the apple-os relay on 5179
```

## Layout

| Path | Role |
| --- | --- |
| `src/App.jsx` | Composes the overlay, the two layers and the engine |
| `src/components/Office.jsx` | Starts the engine on mount, stops it on unmount (AbortController + teardown) |
| `src/components/Overlay.jsx`, `Layers.jsx` | Markup for the HUD, computer screen and notepad |
| `src/engine/main.js` | `startOffice()`: renderer, loop, input; returns a teardown |
| `src/engine/listen.js` | Every engine listener is registered here and removed on teardown |
| `src/engine/rooms/floorPlan.js` | Room sizes, walls, windows and doors |
| `src/engine/furniture/`, `interactions/`, `ui/`, `core/` | As before: furniture, behaviours, panels, camera and rendering |

## Controls

See the hint text in the app. Summary: drag to orbit, `WASD` to walk, `Enter` to use an object, `N`/`P` to step through nearby objects, `Space` to drink, `X` to put a cup down, `Esc` to go back.

## Notes

- Every room and piece of furniture is a named, selectable object. The Objects panel lists them all.
- Static furniture is merged into one mesh per room and material; moving parts (doors, drawers, chairs, cups) are marked with `userData.moves`.
- Screens open the live apple-os site through the relay. If it cannot be reached, a built-in desktop opens instead.
