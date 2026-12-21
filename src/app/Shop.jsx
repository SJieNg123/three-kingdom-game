// The smithy over the armory: forge new weapons, temper them, or salvage them.
import { useMenu } from './store.js';
import {
  accept20,
  apply20,
  artwork19,
  closeShop20,
  dismiss20,
  effects19,
  forge20,
  isRelic,
  jobs20,
  mark20,
  marksLabel20,
  pickStock20,
  portraits,
  switch20,
  tag20,
  talent201,
  tiers19,
  tint19,
  total20,
  weaponArt201,
  weaponLabel19,
} from '../menu/index.js';
import { ui } from '../state/menu.js';

// Iron and coal amounts; with short, amounts the army lacks are marked.
function Cash({ fee: [iron, coal], short = false, m }) {
  return [iron, coal].map((n, k) => (
    <span key={k} className={short && n > [m.iron, m.coal][k] ? 'short20' : ''}>
      <svg aria-hidden="true">
        <use href={k ? '#coal20' : '#iron20'} />
      </svg>
      {k ? '赤炭' : '玄鐵'} <b>{n}</b>
    </span>
  ));
}

// The material icons, used through <use> by every price on the page.
function Symbols() {
  return (
    <svg style={{ display: 'none' }} aria-hidden="true">
      <defs>
        <symbol id="iron20" viewBox="0 0 48 44">
          <g stroke="#ffedb4" strokeWidth="1.3" fill="#526479">
            <path d="M2 27 28 12 39 14 46 25 19 40 3 36Z" />
            <path d="M2 27 19 31 46 16 30 12Z" fill="#ced6d7" />
            <path d="M2 27 5 17 30 4 42 7 46 16 19 31Z" />
            <path d="M5 17 17 20 42 7 30 4Z" fill="#f6efd4" />
            <path d="M17 20 19 31 46 16 42 7Z" fill="#859ea9" />
          </g>
        </symbol>
        <symbol id="coal20" viewBox="0 0 48 44">
          <path
            d="M3 31 7 16 22 6 36 7 46 26 33 38 17 40Z"
            fill="#641e12"
            stroke="#ffad52"
            strokeWidth="2"
          />
          <path d="M8 16 21 19 33 10 43 25 29 30 15 27Z" fill="#c34318" />
          <path
            d="M4 31 16 26 22 17 35 8M22 17 30 31 44 26M30 31 32 37M17 26 20 37M8 16 22 17"
            stroke="#ffd269"
            strokeWidth="2.4"
          />
        </symbol>
      </defs>
    </svg>
  );
}

function Stock({ s }) {
  const { h, job, grade, serial } = s;
  const creating = job === 0;
  const pool = creating
    ? [1, 2, 3].map((tier) => ({ tier, id: -1, bonus: tier + 2, temper: 0 }))
    : [...(h.relic ? [h.relic] : []), ...h.gear.slice().reverse()];
  return (
    <div id="stock20">
      {pool.map((q) => {
        const wait = h.gear.indexOf(q) >= 30;
        const detail = creating
          ? q.tier + ' 項詞條'
          : (q.id === h.equip ? '裝備中' : wait ? '待整理' : isRelic(q) ? '永久收藏' : '#' + q.id) +
            (q.locked ? '　鎖' : '');
        return (
          <button
            key={creating ? q.tier : q.id}
            style={{ '--metal': tint19(q) }}
            aria-pressed={creating ? grade === q.tier : serial === q.id}
            onClick={() => pickStock20(q)}
          >
            <i>{tiers19[q.tier]}</i>
            <div>
              <b>{weaponLabel19(q, ui.chosen)}</b>
              <small>{'攻擊 +' + total20(q) + '%　' + detail}</small>
            </div>
          </button>
        );
      })}
      {!pool.length && <p>尚無收藏武器</p>}
      {creating && (
        <p>
          打造後存入武器庫。
          <br />
          神兵可從戰場武器匣取得。
        </p>
      )}
    </div>
  );
}

function Plan({ s }) {
  const { w, job, grade, marks } = s;
  if (!w) return <div className="empty20">初始武器為常備兵器，無法強化或分解。</div>;
  if (job === 0)
    return (
      <>
        <h4>
          自選詞條　{marks.length} / {grade} <small>再點取消，選滿後可替換最早一項</small>
        </h4>
        <div id="marks20">
          {effects19.map(([name, effect], n) => (
            <button key={n} aria-pressed={marks.includes(n)} onClick={() => mark20(n)}>
              <b>{name}</b>
              <span>{effect}</span>
            </button>
          ))}
        </div>
      </>
    );
  return (
    <>
      <h4>
        強化階級　{w.temper} / 5{' '}
        <span className="gems20">
          {Array.from({ length: 5 }, (_, i) => (
            <i
              key={i}
              className={i < w.temper ? 'lit' : i === w.temper && job !== 2 ? 'next' : ''}
            ></i>
          ))}
        </span>
      </h4>
      <div className="traits20">
        {w.mods.length
          ? w.mods.map((n) => (
              <div key={n}>
                <b>{effects19[n][0]}</b>
                {effects19[n][1]}
              </div>
            ))
          : '無附加詞條'}
      </div>
      {w.tier >= 4 && <div className="special20">{talent201(w, ui.chosen)}</div>}
    </>
  );
}

function Blade({ s }) {
  const { h, w, job } = s;
  if (!w) return <div id="blade20"></div>;
  let stat = '攻擊 +' + total20(w) + '%';
  if (job === 1 && w.temper < 5) stat += '　 →　+' + (total20(w) + 1) + '%';
  // The picture is SVG markup; display: contents keeps it a direct flex item.
  const art = isRelic(w) ? weaponArt201(ui.chosen) : artwork19(ui.chosen);
  return (
    <div id="blade20" style={{ '--metal': tint19(w) }}>
      <span style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: art }}></span>
      <div>
        <small>
          {tiers19[w.tier] +
            (job === 0
              ? '　・　鍛造預覽'
              : isRelic(w)
                ? '　・　永久收藏'
                : '　・　#' + w.id + (w.id === h.equip ? '　裝備中' : ''))}
        </small>
        <strong>{weaponLabel19(w, ui.chosen)}</strong>
        <b>{stat}</b>
      </div>
    </div>
  );
}

function Receipt({ r, m }) {
  const { job, w, fee, left } = r;
  return (
    <>
      <h3 id="title20">{['開爐鍛造', '強化一階', '分解武器'][job]}</h3>
      <div id="summary20">
        <strong>{tag20(w)}</strong>
        <p>
          {'攻擊 +' +
            total20(w) +
            '%' +
            (job === 1 ? ' → +' + (total20(w) + 1) + '%' : '') +
            '　・　' +
            marksLabel20(w)}
        </p>
        <div>
          {job === 2 ? '回收' : '消耗'}
          <Cash fee={fee} m={m} />
        </div>
        <div>
          剩餘
          <Cash fee={left} m={m} />
        </div>
        <p>
          {job === 2
            ? '分解後武器將永久消失。'
            : job === 0
              ? '新武器將存入' + portraits[ui.chosen][0] + '的武器庫。'
              : '強化必定成功，保留現有詞條。'}
        </p>
      </div>
    </>
  );
}

export function Shop() {
  useMenu();
  const s = forge20();
  const { m, job, w, fee, reason, note, receipt } = s;
  const breaking = job === 2;
  return (
    <>
      <Symbols />
      <div id="smith20" inert={!!receipt}>
        <header>
          <h2 className="gold">鐵匠鋪</h2>
          <b id="owner20">{portraits[ui.chosen][0]}</b>
          <div id="purse20">
            <Cash fee={[m.iron, m.coal]} m={m} />
          </div>
        </header>
        <nav id="tabs20">
          {jobs20.map((name, i) => (
            <button key={name} aria-pressed={i === job} onClick={() => switch20(i)}>
              {name}
            </button>
          ))}
        </nav>
        <main>
          <aside>
            <h3 id="listTitle20">
              {job === 0 ? '鍛造圖譜' : '武器庫　' + s.h.gear.length + ' / 30'}
            </h3>
            <Stock s={s} />
          </aside>
          <article>
            <Blade s={s} />
            <div id="plan20">
              <Plan s={s} />
            </div>
            <div id="fee20">
              {w && (
                <>
                  <b>{breaking ? '回收材料' : '消耗材料'}</b>
                  <Cash fee={fee} short={!breaking} m={m} />
                </>
              )}
            </div>
          </article>
        </main>
        <p id="notice20" role="status" className={note ? 'success20' : reason ? 'warn20' : ''}>
          {note ||
            reason ||
            [
              '材料全軍共用，鍛造的武器僅限' + portraits[ui.chosen][0] + '使用。',
              '每階攻擊加成提高 1 個百分點，保留全部詞條與神兵技。',
              '分解會移除武器，並額外回收一半強化材料。',
            ][job]}
        </p>
        <footer>
          <button id="back20" className="warBtn" onClick={closeShop20}>
            返回武器庫
          </button>
          <button id="apply20" className="warBtn primary" disabled={!!reason} onClick={apply20}>
            {['開爐鍛造', '強化一階', '分解回收'][job]}
          </button>
        </footer>
      </div>
      <aside id="sources20">
        <h4>手動戰役　・　取材</h4>
        <div>
          <b>玄鐵</b>每擊破 50 人得 1 份，上限 6 份。
          <br />
          通關依難度另得 2 至 4 份。
        </div>
        <div>
          <b>赤炭</b>單挑首勝、三令全成、通關各得 1 份。
        </div>
      </aside>
      <div
        id="confirm20"
        hidden={!receipt}
        role="dialog"
        aria-modal="true"
        aria-labelledby="title20"
      >
        <div>
          {receipt ? <Receipt r={receipt} m={m} /> : <h3 id="title20"></h3>}{' '}
          <button id="cancel20" onClick={dismiss20}>
            取消
          </button>
          <button id="accept20" onClick={accept20}>
            {'確認' + jobs20[job]}
          </button>
        </div>
      </div>
    </>
  );
}
