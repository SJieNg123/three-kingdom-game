// The title screen's two buttons.
import { Icon } from './Icon.jsx';
import { selectStep, show } from '../menu/index.js';

export function Home() {
  return (
    <>
      <button className="warBtn primary" id="play" onClick={() => selectStep(true)}>
        <Icon name="swords" />
        <span>開始遊戲</span>
      </button>
      <button className="warBtn" id="options" onClick={() => show('settings')}>
        <Icon name="cog" />
        <span>選　項</span>
      </button>
    </>
  );
}
