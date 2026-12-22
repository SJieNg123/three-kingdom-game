// The armory tab: the relic case, the weapon list and the two weapons compared.
import { useMenu } from './store.js';
import {
  artwork19,
  case201,
  effects19,
  equip19,
  gradeLabel19,
  initial19,
  isRelic,
  lock19,
  openShop20,
  pick19,
  seek201,
  sort19,
  talent201,
  tint19,
  total20,
  vault19,
  weaponArt201,
  weaponLabel19,
} from '../menu/index.js';
import { ui } from '../state/menu.js';

// Weapon and relic pictures are SVG markup built by weapons.js and armory.js.
function Art({ svg, ...props }) {
  return <div {...props} dangerouslySetInnerHTML={{ __html: svg }}></div>;
}

function RelicCase({ h }) {
  const c = case201(h);
  return (
    <aside id="case201" data-owned={+!!c.w}>
      <h3 id="inscription201">{c.inscription}</h3>
      <Art id="sigil201" className="disc201" svg={weaponArt201(ui.chosen)} />
      <h4 id="caption201">{c.caption}</h4>
      <div id="guide201">
        <strong>{c.headline}</strong>
        <p>
          {c.lines[0]}
          {c.lines[1] && (
            <>
              <br />
              {c.lines[1]}
            </>
          )}
        </p>
        <small>{c.footnote}</small>
      </div>
      <button id="seek201" onClick={seek201}>
        {c.action}
      </button>
    </aside>
  );
}

// What a weapon card shows: picture, name, grade, attack and its marks. The
// armory puts it in an article, the battle's loot dialog in a button.
export function CardContent({ w, i, title }) {
  return (
    <>
      <header>{title}</header>
      <Art className="art19" svg={isRelic(w) ? weaponArt201(i) : artwork19(i)} />
      <strong>{weaponLabel19(w, i)}</strong>
      <div className="grade19">{gradeLabel19(w) + '　攻擊 +' + total20(w) + '%'}</div>
      <div className="mods19">
        {w.mods.length ? (
          w.mods.map((n) => (
            <div key={n}>
              <b>{effects19[n][0]}</b>
              {' ' + effects19[n][1]}
            </div>
          ))
        ) : (
          <div>無附加詞條</div>
        )}
      </div>
      {w.tier >= 4 && <div className="unique19">{talent201(w, i)}</div>}
    </>
  );
}

function WeaponCard({ id, w, title }) {
  return (
    <article id={id} style={{ '--metal': tint19(w) }}>
      <CardContent w={w} i={ui.chosen} title={title} />
    </article>
  );
}

export function Armory() {
  useMenu();
  const { h, w, current, extra, overflow, note } = vault19();
  const all = [...h.gear].sort((a, b) =>
    ui.quality19 ? b.tier - a.tier || total20(b) - total20(a) || b.id - a.id : b.id - a.id,
  );
  const same = w.id === h.equip;
  const diff = total20(w) - total20(current);
  const delta = (a, b) => a.mods.filter((n) => !b.mods.includes(n)).map((n) => effects19[n][0]);
  const plus = delta(w, current),
    minus = delta(current, w);
  if (w.tier >= 4 && current.tier !== w.tier) plus.push(isRelic(w) ? '秘武技' : '神兵技');
  if (current.tier >= 4 && current.tier !== w.tier)
    minus.push(isRelic(current) ? '秘武技' : '神兵技');
  return (
    <>
      <RelicCase h={h} />
      <div id="bar19">
        <span id="space19">
          {'收藏 ' + Math.min(h.gear.length, 30) + ' / 30' + (extra ? '　待整理 ' + extra : '')}
        </span>
        <button id="sort19" onClick={sort19}>
          {ui.quality19 ? '依品質排列 ⇅' : '依取得順序 ⇅'}
        </button>
        <span id="info19" role="status">
          {note ||
            (extra
              ? '待整理的武器已保存。空出位置後會依序入庫。'
              : h.gear.length
                ? '裝備將於下次出戰生效。'
                : '前往鐵匠鋪打造第一把武器。')}
        </span>
      </div>
      <div id="compare19">
        <div id="list19" aria-label="武器清單">
          {[initial19, ...(h.relic ? [h.relic] : []), ...all].map((q) => (
            <button
              key={q.id}
              style={{ '--metal': tint19(q) }}
              aria-pressed={q.id === w.id}
              onClick={() => pick19(q)}
            >
              <i>{gradeLabel19(q)}</i>
              <div>
                <b>{weaponLabel19(q, ui.chosen)}</b>
                <small>
                  {'攻擊 +' +
                    total20(q) +
                    '%　' +
                    (q.id === h.equip
                      ? '裝備中'
                      : h.gear.indexOf(q) >= 30
                        ? '待整理'
                        : isRelic(q)
                          ? '永久收藏'
                          : q.fresh
                            ? '新入手'
                            : q.id
                              ? '#' + q.id
                              : '常備') +
                    (q.locked && q.id && !isRelic(q) ? '　鎖定' : '')}
                </small>
              </div>
            </button>
          ))}
        </div>
        <WeaponCard id="current19" w={current} title="現正裝備" />
        {same ? (
          <article id="picked19">
            <div className="empty19">
              <b>試兵</b>
              <p>選取左側武器，即可比較攻擊與詞條。</p>
              <p>首勝單挑、三令全成、攻陷本陣各得一匣。每戰至多三匣。</p>
              <p>鐵匠鋪可鍛造、強化及分解武器。</p>
            </div>
          </article>
        ) : (
          <WeaponCard id="picked19" w={w} title={overflow ? '待整理' : '候選武器'} />
        )}
      </div>
      <div id="action19">
        <span id="delta19">
          {same
            ? '已裝備　・　每名武將可收藏 30 件武器'
            : '攻擊 ' +
              (diff >= 0 ? '+' : '') +
              diff +
              '%　' +
              (plus.length ? '新增 ' + plus.join('、') + '　' : '') +
              (minus.length ? '失去 ' + minus.join('、') : '')}
        </span>
        <button
          id="scrap19"
          disabled={!w.id || w.locked || same}
          onClick={() => openShop20(2, w.id)}
        >
          分解
        </button>
        <button
          id="open20"
          onClick={() => openShop20(isRelic(w) ? 1 : extra ? 2 : w.id ? 1 : 0, w.id)}
        >
          鐵匠鋪
        </button>
        <button id="lock19" disabled={!w.id || isRelic(w)} onClick={lock19}>
          {isRelic(w) ? '永久' : !w.id ? '常備' : w.locked ? '解鎖' : '鎖定'}
        </button>
        <button id="equip19" disabled={same || overflow} onClick={equip19}>
          {same ? '已裝備' : overflow ? '待入庫' : '裝備'}
        </button>
      </div>
    </>
  );
}
