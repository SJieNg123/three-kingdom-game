// Picking a faction and an officer before choosing a mission.
import { useLayoutEffect, useRef } from 'react';
import { useMenu } from './store.js';
import { Icon } from './Icon.jsx';
import {
  book18,
  chooseWarrior,
  enter18,
  grade18,
  held19,
  home,
  openVault19,
  pickHouse,
  portraits,
  preferred,
  realm,
  realms,
  selectStep,
  show,
  spare18,
  stepWarrior,
  stories,
  tint19,
  titles18,
  total20,
  ultimate18,
  weaponLabel19,
} from '../menu/index.js';
import { ui } from '../state/menu.js';

// The ring behind the portrait, with the key pattern repeated every 15 degrees.
function Wheel() {
  return (
    <svg id="wheel" viewBox="0 0 800 800" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        <circle cx="400" cy="400" r="398" />
        <circle cx="400" cy="400" r="388" strokeWidth="8" />
        <circle cx="400" cy="400" r="336" strokeWidth="3" />
        <circle cx="400" cy="400" r="326" />
        <circle cx="400" cy="400" r="299" strokeWidth="14" strokeDasharray="2 7.4" />
        <defs>
          <path id="meander" strokeWidth="7" d="M355 60V27h47v21h-26v-7m31-13h38v34h-22V42h9" />
        </defs>
        {Array.from({ length: 24 }, (_, i) => (
          <use key={i} href="#meander" transform={`rotate(${i * 15} 400 400)`} />
        ))}
      </g>
    </svg>
  );
}

// The officer's portrait slides in again each time an officer is picked.
function Warlord() {
  const portrait = useRef(null);
  useLayoutEffect(() => {
    const node = portrait.current;
    node.getAnimations().forEach((a) => a.cancel());
    node.animate(
      [
        { opacity: 0.56, translate: '18px 0' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 300, easing: 'ease-out' },
    );
  }, [ui.picks]);
  return <div id="warlord" ref={portrait} data-portrait={ui.chosen}></div>;
}

export function Heroes() {
  useMenu();
  const chosen = ui.chosen;
  const r = realms[realm];
  const h = book18.heroes[chosen];
  const w = held19(h);
  const [name, epithet, ultimate] = portraits[chosen];
  const spare = spare18(h);
  return (
    <>
      <div id="tapestry"></div>
      <Warlord />
      <div id="scrollMist"></div>
      <Wheel />
      <header id="pickHeading">
        <i>出陣</i>
        <h2 id="pickTitle">{pickHouse ? '勢力選擇' : '武將選擇'}</h2>
      </header>
      <div id="warBrand">
        赤霞關 <i>破城之戰</i>
      </div>
      <nav id="houses" aria-label="勢力">
        {realms.map((house, i) => (
          <button
            key={house.title}
            style={{ '--color': house.tint }}
            aria-pressed={i === realm}
            onClick={() => {
              chooseWarrior(preferred[i]);
              selectStep(false);
            }}
          >
            <span>
              <b>{house.title}</b>
            </span>
          </button>
        ))}
      </nav>
      <div id="sealHouse">{r.title}</div>
      <div id="heroFile">
        <div id="caption">
          <span id="epithet">{epithet}</span>
        </div>
        <div id="calligraphy">
          <strong id="heroName" aria-live="polite">
            {name}
          </strong>
          <i id="badgeHouse">{r.title === '其他' ? '群雄' : r.title + '軍'}</i>
        </div>
        <div id="paper">
          <p id="story">{stories[chosen]}</p>
          <div id="talentLine">
            <b id="ultimateName">{ultimate}</b>
            <span id="heroDesc">{ultimate18(chosen)}</span>
          </div>
          <div id="pickGear">
            <button id="open18" onClick={() => enter18()}>
              <b>武將養成</b>
              <span id="profile18">{titles18[grade18(h) - 1] + '　・　戰功 ' + h.xp}</span>
              <i id="points18">{spare ? '可用 ' + spare + ' 點' : '查看天賦'}</i>
            </button>
            <button id="quick19" style={{ color: tint19(w) }} onClick={() => openVault19()}>
              {'武器庫　・　' +
                weaponLabel19(w, chosen) +
                '　攻擊 +' +
                total20(w) +
                '%' +
                (h.gear.length > 30 ? '　待整理' : '')}
            </button>
          </div>
        </div>
      </div>
      <nav id="lineup" aria-label="武將">
        <button
          id="heroPrev"
          aria-label="上一位武將"
          hidden={r.members.length === 1}
          onClick={() => stepWarrior(-1)}
        >
          <Icon name="right" />
        </button>
        <div id="heroTabs">
          {portraits.map(([officer], i) => (
            <button
              key={officer}
              aria-pressed={i === chosen}
              hidden={!r.members.includes(i)}
              onClick={(e) => {
                chooseWarrior(i);
                e.currentTarget.blur();
              }}
            >
              <i className="headShot" data-face={i}></i>
              <span>{officer}</span>
            </button>
          ))}
        </div>
        <button
          id="heroNext"
          aria-label="下一位武將"
          hidden={r.members.length === 1}
          onClick={() => stepWarrior(1)}
        >
          <Icon name="right" />
        </button>
      </nav>
      <footer id="pickFooter">
        <button id="heroBack" onClick={() => (pickHouse ? home() : selectStep(true))}>
          <kbd>Esc</kbd>
          <span>{pickHouse ? '返回選單' : '選擇勢力'}</span>
        </button>
        <div id="pickHint">
          {pickHouse || r.members.length === 1 ? (
            <>
              <kbd>↑</kbd>
              <kbd>↓</kbd>
              {' 切換勢力'}
            </>
          ) : (
            <>
              <kbd>←</kbd>
              <kbd>→</kbd>
              {' 切換武將'}
            </>
          )}
        </div>
        <button id="chooseHero" onClick={() => (pickHouse ? selectStep(false) : show('select'))}>
          <span>{pickHouse ? '確認勢力' : '選擇關卡'}</span>
          <kbd>Enter</kbd>
          <Icon name="right" />
        </button>
      </footer>
    </>
  );
}
