const Close = () => (
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 3.5l9 9m0-9l-9 9" /></svg>
);
const Arrow = ({ d }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
);
const Zoom = ({ d }) => (
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d={d} /></svg>
);

/** Everything on top of the canvas. Its contents are updated by the engine, so React renders it once. */
export default function Overlay() {
  return (
    <>
      <canvas id="scene" tabIndex={0} role="application" aria-label="3D view of the tower and its offices. Arrow keys turn the view or walk, Enter uses the object at the centre, N and P step through nearby objects. Every object is also listed under Objects." />
      <div id="dot" aria-hidden="true" />
      <div id="prompt" hidden aria-hidden="true" />
      <div id="tip" hidden aria-hidden="true" />

      <header>
        <div className="panel name">
          <div><h1 id="level">Bayview Tower</h1><p id="where" /></div>
          <div className="steps" role="group" aria-label="Change floor">
            <button type="button" data-step="1" aria-label="Up one floor"><Zoom d="M3.5 10L8 5.5l4.5 4.5" /></button>
            <button type="button" data-step="-1" aria-label="Down one floor"><Zoom d="M3.5 6L8 10.5 12.5 6" /></button>
          </div>
        </div>
        <div className="tools">
          <button id="directory-toggle" type="button" aria-expanded="false" aria-controls="directory">Directory</button>
          <button id="objects-toggle" type="button" aria-label="Browse all objects on this floor" aria-expanded="false" aria-controls="objects">Objects</button>
        </div>
      </header>

      <section id="directory" className="panel" aria-labelledby="directory-title" hidden>
        <div className="bar"><h2 id="directory-title">Directory</h2><button id="directory-close" className="close" type="button" aria-label="Close the directory"><Close /></button></div>
        <input id="directory-find" type="search" placeholder="Find an office or floor" aria-label="Find an office or floor" autoComplete="off" />
        <ul id="directory-list" />
        <p id="directory-none" hidden>No office by that name. Try a floor number.</p>
      </section>

      <section id="objects" className="panel" aria-label="Objects on this floor" hidden>
        <div className="bar"><h2>Objects</h2><button id="objects-close" className="close" type="button" aria-label="Close object list"><Close /></button></div>
        <div id="objects-list" />
      </section>

      <section id="card" className="panel" aria-labelledby="card-title" hidden>
        <div className="bar">
          <div><h2 id="card-title" /><p id="card-kind" /></div>
          <button id="card-close" className="close" type="button" aria-label="Close and return to the previous view"><Close /></button>
        </div>
        <p id="card-status" />
        <p id="card-note" />
        <dl id="card-facts" />
        <div id="card-actions" />
      </section>

      <footer>
        <div id="pad" role="group" aria-label="Walk controls">
          <button type="button" data-move="turnLeft" aria-label="Turn left"><Arrow d="M14.5 6l-6 6 6 6" /></button>
          <button type="button" data-move="forward" aria-label="Walk forward"><Arrow d="M6 14.5l6-6 6 6" /></button>
          <button type="button" data-move="back" aria-label="Walk backward"><Arrow d="M6 9.5l6 6 6-6" /></button>
          <button type="button" data-move="turnRight" aria-label="Turn right"><Arrow d="M9.5 6l6 6-6 6" /></button>
        </div>
        <p id="toast" hidden />
        <div className="now">
          <div id="seat" className="panel" role="group" aria-label="Seat" hidden>
            <button id="seat-use" type="button" data-do="computer" aria-label="Use the computer in front of you">Use computer</button>
            <button type="button" data-do="stand" aria-label="Stand up">Stand up</button>
          </div>
          <div id="hand" className="panel" role="group" aria-label="Cup in your hand" hidden>
            <span id="hand-text" />
            <button type="button" data-do="drink" aria-label="Drink from the cup">Drink</button>
            <button type="button" data-do="putDown" aria-label="Put the cup down">Put down</button>
          </div>
        </div>
        <p id="hint">Drag to orbit, scroll to zoom, click an object. Esc resets the view.</p>
        <nav className="panel" aria-label="Rooms and camera views">
          <div id="rooms" role="group" aria-label="Rooms" />
          <div id="views" role="group" aria-label="Camera views">
            <button type="button" data-view="tower" aria-pressed="false" aria-label="The whole tower from outside">Tower</button>
            <button type="button" data-view="overview" aria-pressed="true" aria-label="Overview of this floor">Overview</button>
            <button type="button" data-view="spread" aria-pressed="false" aria-label="Spread the floors apart">Spread floors</button>
            <span id="presets" />
            <button type="button" data-view="walk" aria-pressed="false" aria-label="Walk mode, first-person">Walk</button>
            <span className="zoom">
              <button type="button" data-zoom="1.3" aria-label="Zoom out"><Zoom d="M3 8h10" /></button>
              <button type="button" data-zoom="0.77" aria-label="Zoom in"><Zoom d="M3 8h10M8 3v10" /></button>
            </span>
          </div>
        </nav>
      </footer>

      <div id="veil" aria-hidden="true" />
      <div id="live" className="sr" role="status" aria-live="polite" />
      <div id="loading" role="status">Building the tower…</div>
    </>
  );
}
