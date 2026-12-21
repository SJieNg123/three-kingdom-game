// The menu screens drawn by React. One React tree renders each screen into its
// section of the menu page, so screens move to React one at a time while the
// rest of the menu keeps its HTML from src/ui/menu.html.
import { createRoot } from 'react-dom/client';
import { createPortal, flushSync } from 'react-dom';
import { redrawWith } from '../state/menu.js';
import { Armory } from './Armory.jsx';
import { Heroes } from './Heroes.jsx';
import { Home } from './Home.jsx';
import { Difficulty, Loading, Select } from './Missions.jsx';
import { Settings } from './Settings.jsx';
import { Shop } from './Shop.jsx';
import { Stable } from './Stable.jsx';

const section = (id) => document.getElementById(id);

function Screens() {
  return (
    <>
      {createPortal(<Home />, section('home'))}
      {createPortal(<Settings />, section('settings'))}
      {createPortal(<Heroes />, section('heroes'))}
      {createPortal(<Stable />, section('stable21'))}
      {createPortal(<Armory />, section('arm19'))}
      {createPortal(<Shop />, section('shop20'))}
      {createPortal(<Select />, section('select'))}
      {createPortal(<Difficulty />, section('difficulty'))}
      {createPortal(<Loading />, section('loading'))}
    </>
  );
}

// Renders synchronously, so the screens exist as soon as the menu has loaded.
export function mountScreens() {
  const root = createRoot(document.createElement('div'));
  flushSync(() => root.render(<Screens />));
  redrawWith(flushSync);
}
