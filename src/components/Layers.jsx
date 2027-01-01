/** Full-window layers for a computer screen and a notepad. The engine fills them when opened. */
export function ComputerLayer() {
  return (
    <div id="mac" role="dialog" aria-modal="true" aria-label="Computer" tabIndex={-1} hidden>
      <div id="mac-screen"><div id="mac-stage" /><div id="mac-boot"><i /></div></div>
      <div className="mac-bar panel">
        <p id="mac-note" role="status" />
        <button id="mac-exit" type="button" aria-label="Exit the computer and return to the room">Exit</button>
      </div>
    </div>
  );
}

export function NotepadLayer() {
  return (
    <div id="pad-layer" role="dialog" aria-modal="true" aria-label="Notepad" tabIndex={-1} hidden>
      <div className="pad-tools panel" role="group" aria-label="Drawing tools">
        <div id="pad-pens" role="group" aria-label="Pen colour" />
        <div role="group" aria-label="Pen size" className="sizes">
          <button type="button" data-size="4" aria-label="Fine"><i style={{ '--s': '4px' }} /></button>
          <button type="button" data-size="9" aria-label="Medium"><i style={{ '--s': '9px' }} /></button>
          <button type="button" data-size="18" aria-label="Broad"><i style={{ '--s': '16px' }} /></button>
        </div>
        <button id="pad-eraser" type="button" aria-pressed="false">Eraser</button>
        <button id="pad-undo" type="button">Undo</button>
        <button id="pad-clear" type="button">Clear</button>
        <button id="pad-tear" type="button" className="main">Tear Page</button>
        <button id="pad-done" type="button" aria-label="Close the notepad">Done</button>
      </div>
      <div className="pad-work">
        <div className="pad-book">
          <div className="binding" />
          <div id="pad-page"><canvas id="pad-sheet" aria-label="Page to draw on with a mouse, pen or finger" /></div>
        </div>
        <aside>
          <div id="torn" className="panel" hidden>
            <div id="torn-preview" />
            <div>
              <button id="torn-save" type="button">Save PNG</button>
              <button id="torn-pin" type="button">Pin nearby</button>
              <button id="torn-bin" type="button">Throw away</button>
            </div>
          </div>
          <p id="torn-note" role="status" />
        </aside>
      </div>
    </div>
  );
}
