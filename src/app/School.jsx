// Officer training: the talent tree, the armory and the battle record, with the
// smithy over them and the dialog that confirms importing a save.
import { useMenu } from './store.js';
import { Icon } from './Icon.jsx';
import { Armory } from './Armory.jsx';
import { Shop } from './Shop.jsx';
import {
  accept18,
  book18,
  chooseWarrior,
  clear18,
  clock18,
  close18,
  grade18,
  grades18,
  learn18,
  load18,
  missions,
  open21,
  openSmith20,
  openVault19,
  paths18,
  portraits,
  ranks18,
  read18,
  school18,
  scroll18,
  seals18,
  selectStep,
  shopOpen20,
  show,
  spare18,
  storage18,
  tab18,
  thresholds18,
  titles18,
  write18,
} from '../menu/index.js';
import { ui } from '../state/menu.js';

function Head({ h, g, top, spare }) {
  const base = thresholds18[g - 1];
  return (
    <div id="head18">
      <div className="step18">
        <button id="prev18" aria-label="上一位武將" onClick={() => chooseWarrior(ui.chosen - 1)}>
          <Icon name="right" />
        </button>
        <strong id="officer18">{portraits[ui.chosen][0]}</strong>
        <button id="next18" aria-label="下一位武將" onClick={() => chooseWarrior(ui.chosen + 1)}>
          <Icon name="right" />
        </button>
      </div>
      <div id="xp18">
        <div>
          <b id="title18">{titles18[g - 1] + '　' + '一二三四五六七'[g - 1] + '階'}</b>
          <span id="total18">{'戰功 ' + h.xp + (top ? ' / ' + top : '　滿階')}</span>
        </div>
        <div className="lane18">
          <i
            id="merit18"
            style={{ width: (top ? (100 * (h.xp - base)) / (top - base) : 100) + '%' }}
          ></i>
        </div>
      </div>
      <div id="spare18">
        可用天賦點 <b id="balance18">{spare}</b>
      </div>
    </div>
  );
}

function Tree({ h, g, top, spare, view, note }) {
  const list = scroll18(ui.chosen);
  return (
    <div id="tree18" hidden={view !== 'tree'}>
      <div className="caption18">
        <span>每階獲得一點，沿箭頭依序修習。再點已學招式，退還該招及後續點數。</span>
        <button id="clear18" disabled={spare === g} onClick={clear18}>
          重配天賦
        </button>
      </div>
      <div id="branches18">
        {paths18.map((name, i) => (
          <div className="path18" key={name}>
            <div>
              <em>{seals18[i]}</em>
              {name}
            </div>
            {[0, 1, 2].map((j) => {
              const on = h.tree[i] > j,
                next = !on && h.tree[i] === j && spare > 0;
              return (
                <button
                  key={j}
                  aria-pressed={on}
                  className={on ? 'learned18' : next ? 'choice18' : 'idle18'}
                  onClick={() => learn18(i, j)}
                >
                  <i>{on ? '✓' : next ? '＋' : '一二三'[j]}</i>
                  <b>{list[i][j][0]}</b>
                  <small>{list[i][j][1]}</small>
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div id="status18" role="status">
        {note ||
          (top
            ? '再得 ' +
              (top - h.xp) +
              ' 戰功晉升' +
              titles18[g] +
              '。勝利、擊破、單挑及完成軍令均可獲得戰功。'
            : '已達最高軍階。可自由調整七點天賦，挑戰各關神級評價。')}
      </div>
    </div>
  );
}

function History({ h, view }) {
  return (
    <div id="history18" hidden={view !== 'history'}>
      <div className="caption18" id="summary18">
        {'手動勝場 ' +
          h.wins +
          '　　累計擊破 ' +
          h.kills +
          '　　單挑勝利 ' +
          h.duels +
          '　　最高連擊 ' +
          h.peak}
      </div>
      <div id="entries18">
        <div className="names18">
          <b>戰役</b>
          {ranks18.map((n) => (
            <b key={n}>{n}</b>
          ))}
        </div>
        {missions.map((m, i) => (
          <div key={m.name}>
            <strong>{m.name}</strong>
            {h.stages.slice(3 * i, 3 * i + 3).map((s, k) => (
              <span key={k}>
                {s.medal ? (
                  <>
                    <em>{grades18[s.medal]}</em>
                    {clock18(s.time)}
                  </>
                ) : s.demo ? (
                  '展示通關'
                ) : (
                  '未通關'
                )}
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="explain18">
        手動通關記最高評價與最快時間。丙為起評，450 分乙、650 分甲、850 分神。
        <br />
        用過自動展示的戰役不列入紀錄。每將各關各難度首次自動勝利可得 150 戰功。
      </div>
    </div>
  );
}

export function School() {
  useMenu();
  const { view, note, asking, ask, import18 } = school18();
  const h = book18.heroes[ui.chosen],
    g = grade18(h),
    spare = spare18(h),
    top = thresholds18[g];
  const fresh = book18.stable.horses.some((q) => q.fresh);
  return (
    <>
      <div id="folio18" inert={shopOpen20 || asking}>
        <header>
          <h2 className="gold">武將養成</h2>
          <nav>
            <button id="talents18" aria-pressed={view === 'tree'} onClick={() => tab18(false)}>
              天賦圖
            </button>
            <button id="armTab19" aria-pressed={view === 'arm'} onClick={() => openVault19()}>
              武器庫
            </button>
            <button id="shopTab20" onClick={openSmith20}>
              鐵匠鋪
            </button>
            <button id="tab21" onClick={() => open21()}>
              {fresh ? '馬廄 ◆' : '馬廄'}
            </button>
            <button id="ledger18" aria-pressed={view === 'history'} onClick={() => tab18(true)}>
              征戰錄
            </button>
          </nav>
        </header>
        <Head h={h} g={g} top={top} spare={spare} />
        <Tree h={h} g={g} top={top} spare={spare} view={view} note={note} />
        <div id="arm19" hidden={view !== 'arm'}>
          <Armory />
        </div>
        <History h={h} view={view} />
        <footer>
          <button className="warBtn" id="return18" onClick={() => selectStep(false)}>
            返回選將
          </button>
          <button className="warBtn primary" id="deploy18" onClick={() => show('select')}>
            選擇關卡
            <Icon name="right" />
          </button>
          <div id="tools18">
            <span id="storage18">{storage18()}</span>
            <div>
              <button id="write18" onClick={write18}>
                匯出存檔
              </button>
              <button id="read18" onClick={read18}>
                匯入存檔
              </button>
            </div>
          </div>
        </footer>
      </div>
      <section id="shop20" hidden={!shopOpen20} aria-label="鐵匠鋪">
        <Shop />
      </section>
      <input type="file" id="file18" accept=".json,application/json" hidden onChange={load18} />
      <div id="confirm18" role="dialog" aria-modal="true" hidden={!asking}>
        <div>
          <h3 id="importTitle18">{ask.title}</h3>
          <p id="preview18">{ask.preview}</p>
          <button id="cancel18" onClick={close18}>
            取消
          </button>
          <button id="accept18" hidden={!import18} onClick={accept18}>
            確認取代
          </button>
        </div>
      </div>
    </>
  );
}
