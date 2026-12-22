// The army stable: the horse roster, the picked horse's plate and abilities.
import { useLayoutEffect, useRef } from 'react';
import { useMenu } from './store.js';
import {
  arts21,
  book18,
  build21,
  choose21,
  closed21,
  coats21,
  elements21,
  equip21,
  eyes21,
  guide21,
  horse21,
  hues21,
  lead21,
  leave21,
  lock21,
  release21,
  revealed21,
  stable21,
  stats21,
  steps21,
} from '../menu/index.js';

// A horse's coat, cut from the coat sprite sheet.
export function Coat({ c }) {
  return (
    <i
      className="coat21"
      style={{ backgroundPosition: (c % 3) * 50 + '% ' + (c > 2 ? 100 : 0) + '%' }}
    ></i>
  );
}

function Roster({ y, pick, glimpse }) {
  const list = useRef(null);
  const { reveal21 } = stable21();
  // After a pick, keep the picked horse in view; a click also gives it focus.
  useLayoutEffect(() => {
    if (!reveal21) return;
    const b = list.current.querySelector('[aria-pressed=true]');
    if (reveal21.focus) b.focus({ preventScroll: true });
    b.scrollIntoView({ block: 'nearest' });
    revealed21();
  });
  return (
    <div id="list21" ref={list}>
      {y.horses.map((o) => {
        const f = horse21(o);
        const fresh = o.fresh || o.id === glimpse;
        return (
          <button
            key={o.id}
            aria-pressed={o.id === pick}
            style={{ '--hue': hues21[f.c] }}
            onClick={() => choose21(o.id)}
          >
            <Coat c={f.c} />
            <div>
              <b>{f.name}</b>
              <small>{coats21[f.c] + '毛 ・ ' + f.lvl + ' 級'}</small>
            </div>
            <em>
              {o.id === y.active ? '出戰' : fresh ? '新獲' : f.king ? '馬王' : o.lock ? '鎖定' : ''}
            </em>
          </button>
        );
      })}
    </div>
  );
}

function Abilities({ h, active }) {
  const a = elements21[h.affinity];
  return (
    <section id="scroll21">
      <h3>
        軍馬能力<small>上限 500</small>
      </h3>{' '}
      <div id="stats21">
        {h.stats.map((num, j) => {
          const diff = num - active.stats[j];
          return (
            <div key={j}>
              {stats21[j]}
              <i>
                <b style={{ width: num / 5 + '%' }}></b>
              </i>
              <strong>{num}</strong>
              <small style={{ color: diff > 0 ? '#96f4c1' : '#ff9b7e' }}>
                {diff ? (diff > 0 ? '+' : '') + diff : ''}
              </small>
            </div>
          );
        })}
      </div>
      <div id="affinity21">
        {a ? (
          <>
            <b style={{ color: a[2] }}>{a[0]}</b>
            {a[1]}
          </>
        ) : (
          <>
            <b>無</b>升至 3 級覺醒炎、冰或雷屬性
          </>
        )}
      </div>
      <h3>
        習得特技<small id="skillsCount21">{h.learned.length + ' / 4'}</small>
      </h3>{' '}
      <div id="skills21">
        {h.learned.map((k) => (
          <div key={k}>
            <b>{arts21[k][0]}</b>
            {arts21[k][1]}
          </div>
        ))}
        {h.lvl < 5 && (
          <p>
            {h.lvl < 4 && (
              <>
                每升一級習得一招，最多三招。
                <br />
              </>
            )}
            滿級時四項能力皆達 485，可覺醒馬王魂。
          </p>
        )}
      </div>
    </section>
  );
}

export function Stable() {
  useMenu();
  const y = book18.stable;
  const { pick21, note21, glimpse21, ask21 } = stable21();
  const q = y.horses.find((o) => o.id === pick21);
  const h = horse21(q);
  const active = horse21(lead21(y));
  const current = q.id === y.active;
  const n = y.horses.length;
  const fresh = q.fresh || q.id === glimpse21;
  return (
    <>
      <header>
        <h2 className="gold">軍馬廄</h2>
        <b id="lead21">{'出戰　' + active.name + '　・　' + active.lvl + ' 級'}</b>
        <span>全軍共用　・　出戰前選擇軍馬</span>
      </header>
      <div id="field21">
        <aside>
          <div id="count21">
            軍馬名冊 <span>{n + ' / 8'}</span>
          </div>
          <Roster y={y} pick={pick21} glimpse={glimpse21} />
        </aside>
        <article id="plate21" style={{ '--hue': hues21[h.c] }}>
          <div id="type21">
            {(h.king ? '馬王　・　' : fresh ? '新獲軍馬　・　' : '') + coats21[h.c] + '毛'}
          </div>
          <div id="halo21"></div>
          <div id="picture21">
            <Coat c={h.c} />
          </div>
          <h2 id="name21" className="gold">
            {h.name}
          </h2>
          <div id="exp21">
            {'等級 ' +
              h.lvl +
              '　・　' +
              (h.lvl === 5 ? '已滿級' : '經驗 ' + q.xp + ' / ' + steps21[h.lvl])}
          </div>
          <div id="gauge21">
            <i style={{ width: (q.xp / (steps21[h.lvl] || 1400)) * 100 + '%' }}></i>
          </div>
          <div id="appraise21">
            <span>眼神</span>
            {eyes21[h.eye]}　<i></i>　<span>體軀</span>
            {build21[h.body]}
          </div>
        </article>
        <Abilities h={h} active={active} />
      </div>
      <div id="news21" role="status">
        {n > 8
          ? '馬廄額滿，出戰前請放歸 ' + (n - 8) + ' 匹。新馬已暫時保留。'
          : note21 ||
            '騎速 ×' +
              h.pace.toFixed(2) +
              '　・　減傷 ' +
              h.guard +
              '%　・　衝刺需 ' +
              h.delay +
              ' 秒　・　衝撞傷害 ' +
              Math.round(100 * h.impact) +
              '% 最大生命'}
      </div>
      <footer>
        <button id="back21" className="warBtn" onClick={leave21}>
          返回
        </button>
        <button id="guide21" onClick={guide21}>
          相馬要訣
        </button>
        <button id="let21" disabled={q.id === 1 || current || q.lock} onClick={release21}>
          放歸
        </button>
        <button id="keep21" disabled={q.id === 1} onClick={lock21}>
          {q.id === 1 ? '初始保留' : q.lock ? '解除鎖定' : '鎖定'}
        </button>
        <button id="equip21" className="warBtn primary" disabled={current} onClick={equip21}>
          {current ? '出戰中' : '選為坐騎'}
        </button>
      </footer>
      <dialog id="dialog21" onClose={closed21}>
        <h3 className="gold">{ask21.title}</h3>
        <div>{ask21.body}</div>
        <button id="cancel21" onClick={(e) => e.currentTarget.parentElement.close()}>
          返回
        </button>
        <button
          id="yes21"
          hidden={!ask21.action}
          onClick={(e) => {
            e.currentTarget.parentElement.close();
            ask21.action();
          }}
        >
          確認放歸
        </button>
      </dialog>
    </>
  );
}
