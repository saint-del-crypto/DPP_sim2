import { useState } from 'react';
import { Volume2, VolumeX, BookOpen } from 'lucide-react';
import { Activity } from './components/Activity';
import { DayBoard, Tutorial } from './components/DayBoard';
import { EndingScreen, RandomEventModal, TitleScreen } from './components/EventAndEndingModals';
import { RightSidebar } from './components/RightSidebar';
import { ThreadsFeed } from './components/ThreadsFeed';
import { GAME_ASSETS } from './data/gameData';
import { useGameState } from './hooks/useGameState';
import { ActiveTab } from './types/game';

export default function App() {
  const game = useGameState();
  const { state, leaderboard, equipSummary, reachPower, resetGame } = game;
  const [tab, setTab] = useState<ActiveTab>('feed');
  const [tutorial, setTutorial] = useState(false);
  const navigate = (next: ActiveTab) => {
    setTab(next);
    window.scrollTo(0, 0);
  };
  const home = () => navigate('feed');

  if (tutorial) {
    return (
      <main className="game-shell">
        <Tutorial
          resume={state.screen === 'PLAYING'}
          onExit={() => {
            setTutorial(false);
            if (state.screen === 'TITLE') game.startGame(state.playerHandle);
            home();
          }}
        />
      </main>
    );
  }
  if (state.screen === 'TITLE') {
    return (
      <TitleScreen
        defaultHandle={state.playerHandle}
        leaderboard={leaderboard}
        onStart={(handle, guided) => {
          game.startGame(handle, guided);
          setTutorial(guided);
          home();
        }}
      />
    );
  }
  if (state.screen === 'ENDING' && state.activeEnding) {
    return (
      <EndingScreen
        ending={state.activeEnding}
        stats={state.stats}
        reachPower={reachPower}
        leaderboard={leaderboard}
        onContinueEndless={() => {
          game.continueEndless();
          home();
        }}
        onRestart={() => {
          resetGame();
          home();
        }}
      />
    );
  }

  const active = state.stats.legalRisk >= 100 ? 'court' : tab;
  return (
    <main className="game-shell">
      <header className="flex items-center gap-2 border-b border-[#2a3b32] pb-3">
        <img src={GAME_ASSETS.emblem} alt="" className="size-9 rounded-lg" />
        <h1 className="font-display font-bold text-lg sm:text-2xl mr-auto">青鳥模擬器</h1>
        {active === 'feed' && (
          <button
            className="quiet"
            onClick={() => {
              setTutorial(true);
              home();
            }}
          >
            <BookOpen size={16} />
            教學
          </button>
        )}
        <button
          className="quiet"
          onClick={game.toggleSound}
          aria-label={state.soundEnabled ? '關閉音效' : '開啟音效'}
        >
          {state.soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        </button>
      </header>
      {active === 'feed' && (
        <>
          <DayBoard game={game} navigate={navigate} />
          <details className="game-details">
            <summary>動態牆與留言對戰</summary>
            <ThreadsFeed
              playerHandle={state.playerHandle}
              posts={state.posts}
              onStartBattle={() => navigate('battle')}
            />
          </details>
          <details className="game-details">
            <summary>裝備、抖內與出勤紀錄</summary>
            <RightSidebar
              equipped={state.equipped}
              powerMultiplier={equipSummary.powerMultiplier}
              donors={state.donors}
              attendance={state.attendance}
              onOpenShop={() => navigate('shop')}
            />
          </details>
          <button
            className="quiet"
            onClick={() => {
              if (window.confirm('要清除這局的進度並回到標題畫面嗎？')) {
                resetGame();
                home();
              }
            }}
          >
            重開新局
          </button>
        </>
      )}
      {active !== 'feed' && <Activity active={active} game={game} home={home} />}
      {state.activeEvent && (
        <RandomEventModal event={state.activeEvent} onChoose={game.resolveRandomEvent} />
      )}
    </main>
  );
}
