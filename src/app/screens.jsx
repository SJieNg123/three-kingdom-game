// The whole menu, drawn by one React tree inside #front. Each screen is a
// <section> shown only on its page; #front's data-page and data-hero attributes,
// which the styles use, are still set by show() and chooseWarrior(). The same
// tree draws the battle's result screen and relic dialog into their elements.
import { useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal, flushSync } from 'react-dom';
import { redrawWith } from '../state/menu.js';
import { redrawOverlayWith } from '../state/overlay.js';
import { useMenu } from './store.js';
import { Heroes } from './Heroes.jsx';
import { Home } from './Home.jsx';
import { Overlay, Relic } from './Overlay.jsx';
import { Difficulty, Loading, Select } from './Missions.jsx';
import { School } from './School.jsx';
import { Settings } from './Settings.jsx';
import { Stable } from './Stable.jsx';
import {
  music,
  page,
  pickHouse,
  realm,
  realms,
  settings,
  stepHouse,
  stepWarrior,
} from '../menu/index.js';

// Icons that the screens draw through <use href="#name">.
function Symbols() {
  return (
    <svg style={{ display: 'none' }}>
      <defs>
        <symbol id="tune" viewBox="0 0 40 40">
          <path
            fill="currentColor"
            stroke="none"
            d="M14 10L34 5v21c0 6-12 9-12 3 0-4 6-6 9-5V16l-14 3.5V30c0 6-12 9-12 3 0-4 6-6 9-5z"
          />
        </symbol>
        <symbol id="swords" viewBox="0 0 48 48">
          <path
            strokeWidth="2"
            d="M6 4l8 3 24 26-5 5L7 12zM25 16l9-9 8-3-1 8-10 10M22 30l-7 8-5-5 7-8M6 29l13 13M42 29L29 42M35 35l7 7M13 35l-7 7M10 9l24 25"
          />
          <path d="M5 28l15 15M43 28L28 43" strokeWidth="3" />
        </symbol>
        <symbol id="cog" viewBox="0 0 48 48">
          <path
            strokeWidth="2.6"
            d="M20 5h8l1 5 4 2 5-2 5 7-4 4v6l4 4-5 7-5-2-4 2-1 5h-8l-1-5-4-2-5 2-5-7 4-4v-6l-4-4 5-7 5 2 4-2Z"
          />
          <circle cx="24" cy="24" r="7.8" strokeWidth="2.6" />
        </symbol>
        <symbol id="right" viewBox="0 0 40 40">
          <path d="M11 4l18 16-18 16 10-16z" fill="currentColor" stroke="none" />
        </symbol>
        <symbol id="day" viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="8" />
          <path
            d="M20 3v5m0 24v5M3 20h5m24 0h5M8 8l4 4m16 16 4 4M8 32l4-4m16-16 4-4"
            strokeWidth="2.6"
          />
        </symbol>
      </defs>
    </svg>
  );
}

// Embers rising over the cover, each with its own place, size and timing.
function Sparks() {
  const dots = useMemo(
    () =>
      Array.from({ length: 83 }, () => ({
        left: Math.random() * 99 + '%',
        bottom: -23 + Math.random() * 82 + '%',
        width: 1 + Math.random() * 3 + 'px',
        height: 2 + Math.random() * 7 + 'px',
        animationDelay: '-' + Math.random() * 14 + 's',
        animationDuration: 5 + Math.random() * 9 + 's',
      })),
    [],
  );
  return (
    <div id="sparks">
      {dots.map((style, i) => (
        <i key={i} style={style}></i>
      ))}
    </div>
  );
}

function Screen({ id, children, ...props }) {
  return (
    <section id={id} hidden={page !== id} {...props}>
      {children}
    </section>
  );
}

// The officer screen: a vertical swipe changes faction, a horizontal one officer.
function HeroScreen() {
  const start = useRef(null);
  return (
    <Screen
      id="heroes"
      style={{ '--house': realms[realm].tint }}
      data-step={pickHouse ? 'house' : 'hero'}
      onPointerDown={(e) =>
        (start.current = e.target.closest('button') ? null : [e.clientX, e.clientY])
      }
      onPointerUp={(e) => {
        if (!start.current) return;
        const x = start.current[0] - e.clientX,
          y = start.current[1] - e.clientY;
        start.current = null;
        if (Math.abs(y) > Math.abs(x) && Math.abs(y) > 42) stepHouse(Math.sign(y));
        else if (!pickHouse && Math.abs(x) > 42) stepWarrior(Math.sign(x));
      }}
    >
      <Heroes />
    </Screen>
  );
}

function Menu() {
  useMenu();
  const on = settings.music;
  return (
    <>
      <div id="cover"></div>
      <div id="mist"></div>
      <Sparks />
      <Symbols />
      <div id="brand" role="img" aria-label="赤霞關・破城之戰">
        <div id="script">
          <span>赤</span>
          <span>霞</span>
          <span>關</span>
          <b>三國</b>
        </div>
        <div id="legend">
          <i></i>破城之戰<i></i>
        </div>
      </div>
      <button
        id="music"
        aria-pressed={on}
        aria-label="音樂"
        title={(on ? '關閉' : '開啟') + '音樂（M）'}
        onClick={music}
      >
        <svg viewBox="0 0 40 40">
          <use href="#tune" />
          <path id="cross" d="M5 5l30 30" strokeWidth="3.6" />
        </svg>
      </button>
      <div id="edition">
        <small>V25.2</small>曠野奇襲
      </div>
      <Screen id="home">
        <Home />
      </Screen>
      <Screen id="settings">
        <Settings />
      </Screen>
      <HeroScreen />
      <Screen id="school18" aria-label="武將養成">
        <School />
      </Screen>
      <Screen id="stable21" aria-label="軍馬廄">
        <Stable />
      </Screen>
      <Screen id="select">
        <Select />
      </Screen>
      <Screen id="difficulty">
        <Difficulty />
      </Screen>
      <Screen id="loading">
        <Loading />
      </Screen>
      {createPortal(<Overlay />, document.getElementById('overlay'))}
      {createPortal(<Relic />, document.getElementById('unlock201'))}
    </>
  );
}

// Renders synchronously, so the menu exists as soon as its code has loaded. From
// then on changed() redraws it synchronously too.
export function mountScreens() {
  const root = createRoot(document.getElementById('front'));
  flushSync(() => root.render(<Menu />));
  redrawWith(flushSync);
  redrawOverlayWith(flushSync);
}
