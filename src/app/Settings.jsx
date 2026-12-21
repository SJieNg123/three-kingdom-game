// The options screen: music volume and screen brightness.
import { useMenu } from './store.js';
import { Icon } from './Icon.jsx';
import { adjust, home, settings } from '../menu/index.js';

const rows = [
  { key: 'volume', label: '音樂音量', icon: 'tune', max: 10 },
  { key: 'brightness', label: '畫面亮度', icon: 'day', max: 5 },
];

export function Settings() {
  useMenu();
  return (
    <>
      <h2 className="sectionTitle">
        <i></i>選項<i></i>
      </h2>
      {rows.map(({ key, label, icon, max }) => {
        const value = settings[key];
        return (
          <div className="row" id={key} key={key}>
            <div>
              <Icon name={icon} />
              {label}
            </div>
            <button
              aria-label={'降低' + label}
              disabled={value === 1}
              onClick={() => adjust(key, -1)}
            >
              <Icon name="right" />
            </button>
            <span className="ticks">
              {Array.from({ length: max }, (_, i) => (
                <i key={i} className={i < value ? 'lit' : undefined}></i>
              ))}
            </span>
            <output>{value}</output>
            <button
              aria-label={'提高' + label}
              disabled={value === max}
              onClick={() => adjust(key, 1)}
            >
              <Icon name="right" />
            </button>
          </div>
        );
      })}
      <button className="warBtn primary" id="back" onClick={home}>
        返回選單
      </button>
    </>
  );
}
