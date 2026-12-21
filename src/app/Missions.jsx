// Mission choice, difficulty and the loading screen shown while the battle starts.
import { useRef } from 'react';
import { useMenu } from './store.js';
import { Icon } from './Icon.jsx';
import {
  choice,
  choose,
  chooseRank,
  difficulty,
  grades18,
  home,
  label21,
  launch,
  medal18,
  missions,
  open21,
  portraits,
  ranks18,
  selectStep,
  setRank,
  show,
} from '../menu/index.js';
import { ui } from '../state/menu.js';

const numbers = '一二三';

export function Select() {
  useMenu();
  // A horizontal swipe over the cards changes the mission instead of clicking one.
  const drag = useRef(null);
  const swiped = useRef(0);
  const down = (e) => (drag.current = e.clientX);
  const up = (e) => {
    if (drag.current != null && Math.abs(e.clientX - drag.current) > 48) {
      choose(choice + (drag.current > e.clientX ? 1 : -1));
      swiped.current = performance.now();
    }
    drag.current = null;
  };
  const pick = (i) => {
    if (performance.now() - swiped.current < 180) return;
    choose(i);
    chooseRank();
  };
  return (
    <>
      <h2 className="sectionTitle">
        <i></i>選擇關卡<i></i>
      </h2>
      <div id="carousel">
        <button className="arrow" id="prev" aria-label="上一關" onClick={() => choose(choice - 1)}>
          <Icon name="right" />
        </button>
        <div id="cards" onPointerDown={down} onPointerUp={up}>
          {missions.map((m, i) => {
            const best = medal18(i);
            return (
              <button
                className="card"
                key={m.name}
                aria-pressed={i === choice}
                onClick={() => pick(i)}
              >
                <span className="art"></span>
                <em>第{numbers[i]}關</em>
                <strong>{m.name}</strong>
                <small>{m.info}</small>
                <b className="medal18" hidden={!best} title="手動最高評價">
                  {grades18[best]}
                </b>
              </button>
            );
          })}
        </div>
        <button className="arrow" id="next" aria-label="下一關" onClick={() => choose(choice + 1)}>
          <Icon name="right" />
        </button>
      </div>
      <div id="selectionActions">
        <button className="warBtn" id="return" onClick={() => selectStep(false)}>
          返回選將
        </button>
        <button className="warBtn" id="go21" onClick={() => open21()}>
          馬廄　{label21()}
        </button>
        <button className="warBtn primary" id="chooseRank" onClick={chooseRank}>
          <Icon name="swords" />
          選擇難度
        </button>
      </div>
    </>
  );
}

export function Difficulty() {
  useMenu();
  const m = missions[choice];
  return (
    <>
      <h2 className="sectionTitle">
        <i></i>選擇難度<i></i>
      </h2>
      <div id="missionName">{portraits[ui.chosen][0] + '　・　' + m.name + '　・　' + m.info}</div>
      <div id="ranks" role="group" aria-label="難度">
        {ranks18.map((rank, i) => (
          <button
            key={rank}
            aria-pressed={i === difficulty}
            onClick={(e) => {
              setRank(i);
              e.currentTarget.blur();
            }}
          >
            <span>{rank}</span>
          </button>
        ))}
      </div>
      <div id="rankActions">
        <button className="warBtn" id="pickAgain" onClick={() => show('select')}>
          返回選關
        </button>
        <button className="warBtn" id="rank21" onClick={() => open21()}>
          軍馬　{label21()}
        </button>
        <button className="warBtn primary" id="launch" onClick={launch}>
          <Icon name="swords" />
          開始遊戲
        </button>
      </div>
    </>
  );
}

export function Loading() {
  useMenu();
  return (
    <>
      <div id="loadingText" role="status">
        {ui.loading}
      </div>
      <button className="warBtn" id="retry" hidden={!ui.failed} onClick={home}>
        返回選單
      </button>
    </>
  );
}
