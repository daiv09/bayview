import Office from './components/Office.jsx';
import Overlay from './components/Overlay.jsx';
import { ComputerLayer, NotepadLayer } from './components/Layers.jsx';

export default function App() {
  return (
    <>
      <Overlay />
      <ComputerLayer />
      <NotepadLayer />
      <Office />
    </>
  );
}
