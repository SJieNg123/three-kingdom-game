// The battle's pause and result screen, and the relic dialog over it. Their
// elements are in page.html; React draws what is inside and keeps the
// elements' hidden and inert state in step with src/state/overlay.js.
import { useLayoutEffect, useSyncExternalStore } from 'react';
import { CardContent } from './Armory.jsx';
import { Coat } from './Stable.jsx';
import {
  appraise21,
  arts21,
  build21,
  closeLoot19,
  coats21,
  continue201,
  effects19,
  elements21,
  eyes21,
  horse21,
  hues21,
  seeLoot19,
  skipLoot19,
  stats21,
  unappraise21,
  weaponArt201,
  visitYard21,
  secrets,
  portraits,
  clue201,
  tint19,
} from '../menu/index.js';
import { overlay, overlayVersion, subscribeOverlay } from '../state/overlay.js';

const useOverlay = () => useSyncExternalStore(subscribeOverlay, overlayVersion);
const run = (name) => () => overlay.actions[name]?.();

function Award({ award }) {
  return (
    <div id="award18" hidden={!award}>
      <strong id="mark18">{award?.mark}</strong>
      <div>
        <b id="prize18">{award?.prize}</b>
        <span id="promotion18">{award?.promotion}</span>
      </div>
      <button id="train18" onClick={run('train')}>
        武將養成　›
      </button>
    </div>
  );
}

// The lead horse's growth in this battle and the horses found.
function Horses({ horses, open }) {
  const prize = horses?.prize;
  let growth = null,
    found = null;
  if (prize) {
    const { before, after, points, labels } = prize;
    const learned = after.learned.slice(before.learned.length).map((k) => arts21[k][0]);
    if (after.affinity !== before.affinity) learned.unshift(elements21[after.affinity][0] + '屬性');
    growth = (
      <>
        <Coat c={after.c} />
        <div>
          <strong>
            {after.name +
              '　' +
              (before.lvl === after.lvl ? '' : before.lvl + ' → ') +
              after.lvl +
              ' 級'}
          </strong>
          {'　經驗 +' + points + (learned.length ? '　習得 ' + learned.join('、') : '')}
          <p>
            {after.stats.map((num, i) => (
              <span key={i}>
                {(i ? '　　 ' : '') + stats21[i] + ' ' + num}
                {num > before.stats[i] && (
                  <>
                    {' '}
                    <em>{'+' + (num - before.stats[i])}</em>
                  </>
                )}
              </span>
            ))}
          </p>
        </div>
      </>
    );
    found = prize.found.length ? (
      prize.found.map((q, j) => {
        const h = horse21(q);
        return (
          <article key={q.id} style={{ '--delay': j * 0.21 + 's', '--hue': hues21[h.c] }}>
            <header>{labels[j] + '　・　' + coats21[h.c] + '毛'}</header>
            <Coat c={h.c} />
            <strong>{h.name}</strong>
            <div>{eyes21[h.eye] + '　' + build21[h.body]}</div>
            <small>{stats21.map((n, i) => n + ' ' + h.stats[i]).join('　')}</small>
          </article>
        );
      })
    ) : (
      <p>本戰未取得馬鞍，首座城內的金色「鞍」標記可指引你尋馬。</p>
    );
  }
  return (
    <div id="result21" role="dialog" aria-modal="true" aria-label="戰後鑑馬" hidden={!open}>
      <section>
        <h2 className="gold">戰後鑑馬</h2>
        <div id="growth21">{growth}</div>
        <div id="results21">{found}</div>
        <div id="room21">{horses?.room}</div>
        <button id="return21" onClick={unappraise21}>
          返回戰報
        </button>
        <button id="yard21" onClick={visitYard21}>
          前往馬廄
        </button>
      </section>
    </div>
  );
}

// The weapon chests won in this battle, opened one after another.
function Loot({ drops, open, instant, horses }) {
  return (
    <div id="loot19" hidden={!open} role="dialog" aria-modal="true" aria-label="戰利品鑑定">
      <section>
        <h2 className="gold">戰利品鑑定</h2>
        <p id="chestNote19">{drops?.note}</p>
        <div id="boxes19" className={instant ? 'instant19' : ''}>
          {drops?.items.map(({ item, source }, k) => (
            <button
              key={item.id}
              style={{ '--metal': tint19(item), '--delay': k * 0.35 + 's' }}
              onClick={() => window.campaign.inspect(item.id)}
            >
              <CardContent w={item} i={drops.hero} title={source} />
            </button>
          ))}
        </div>
        <footer>
          <button id="skip19" onClick={skipLoot19}>
            略過演出
          </button>
          <button id="close19" onClick={closeLoot19}>
            返回戰報
          </button>
          <button id="appraiseLoot21" hidden={!horses} onClick={appraise21}>
            戰後鑑馬
          </button>
          <button id="vault19" onClick={() => window.campaign.inspect(drops.items[0].item.id)}>
            前往武器庫
          </button>
        </footer>
      </section>
    </div>
  );
}

export function Overlay() {
  useOverlay();
  const o = overlay;
  useLayoutEffect(() => {
    const host = document.getElementById('overlay');
    host.hidden = !o.open;
    host.inert = !!o.relic;
  });
  return (
    <>
      <div className="label">{o.label}</div>
      <h2 className="gold" id="result">
        {o.title}
      </h2>
      <Award award={o.award} />
      <div id="booty21">
        <span id="drops19" hidden={!o.drops}>
          <button id="see19" onClick={seeLoot19}>
            {o.drops ? '本戰戰利品　× ' + o.drops.items.length + '　查看鑑定' : ''}
          </button>
        </span>
        <button id="earned21" hidden={!o.horses} onClick={appraise21}>
          {o.horses ? o.horses.prize.headline + '　鑑馬 ›' : ''}
        </button>
      </div>
      <div id="report201" hidden={!o.report}>
        {o.report}
      </div>
      <Horses horses={o.horses} open={o.appraise} />
      <Loot drops={o.drops} open={o.loot} instant={o.instant} horses={o.horses} />
      <div id="detail">{o.detail}</div>
      <div>
        <button
          id="resume"
          className="active"
          style={{ display: o.end ? 'none' : undefined }}
          onClick={run('resume')}
        >
          繼續戰鬥
        </button>
        <button id="reset" className={o.end ? 'active' : undefined} onClick={run('reset')}>
          重新出戰
        </button>
        <button id="nextLevel" hidden={!o.next} onClick={run('next')}>
          下一關
        </button>
        <button id="quality" onClick={run('quality')}>
          {o.quality}
        </button>
        <button id="levels" onClick={run('levels')}>
          選擇關卡
        </button>
        <button id="mainMenu" onClick={run('home')}>
          返回選單
        </button>
      </div>
      <div id="fieldGuide">
        靠近拾取　｜　綠瓶回復 25% 生命　・　金劍提升 25% 攻擊　・　藍盾提升 25%
        防禦　｜　攻防增益持續 30 秒
      </div>
      <div id="keys">
        WASD　移動　　空格　跳躍　　J 連斬　I 重擊　Y 翻滾　K 絕技　／
        武藝譜　　T　自動展示　　M　音效　　G　畫質　　Esc　暫停
      </div>
    </>
  );
}

// The dialog that shows a relic the moment its trial is won.
export function Relic() {
  useOverlay();
  const r = overlay.relic;
  useLayoutEffect(() => {
    document.getElementById('unlock201').hidden = !r;
  });
  if (!r) return null;
  const i = r.hero,
    s = secrets[i],
    w = r.weapon;
  return (
    <>
      <div id="newOwner201">{portraits[i][0] + '　・　' + clue201(i)}</div>
      <h2 className="gold">秘武現世</h2>
      <div
        id="relicArt201"
        className="disc201"
        dangerouslySetInnerHTML={{ __html: weaponArt201(i) }}
      ></div>
      <h3 id="newTitle201">{s[0]}</h3>
      <div id="newMods201">
        <b>攻擊 +8%</b>
        {w.mods.map((n) => (
          <span key={n}>{effects19[n][0]}</span>
        ))}
      </div>
      <div id="newTalent201">
        <b>{s[3]}</b>
        {s[4]}
      </div>
      <small id="newSave201">
        {r.saved
          ? '已收入秘武珍藏，不占武器庫容量。'
          : '已收入秘武珍藏。瀏覽器未儲存，離開前請匯出。'}
      </small>
      <button id="continue201" onClick={continue201}>
        收下秘武　›
      </button>
    </>
  );
}
