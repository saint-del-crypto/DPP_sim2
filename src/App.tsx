import { useState } from 'react';
import {
  MessageSquareText,
  Flag,
  Scale,
  ShoppingBag,
  Volume2,
  VolumeX,
  RotateCcw,
  LayoutList,
  Shield,
  X,
} from 'lucide-react';
import { CardBattle } from './components/CardBattle';
import { CourtGame } from './components/CourtGame';
import {
  EndingScreen,
  RandomEventModal,
  TitleScreen,
} from './components/EventAndEndingModals';
import { GearShop } from './components/GearShop';
import { IssueBoard } from './components/IssueBoard';
import { RightSidebar } from './components/RightSidebar';
import { ThreadsFeed } from './components/ThreadsFeed';
import { StreetQte } from './components/StreetQte';
import { GAME_ASSETS } from './data/gameData';
import { useGameState } from './hooks/useGameState';
import { ActiveTab, IssueAngleKey } from './types/game';

type MobileDrawer = 'none' | 'issues' | 'gear';

export default function App() {
  const {
    state,
    leaderboard,
    equipSummary,
    reachPower,
    startGame,
    resetGame,
    toggleSound,
    selectIssue,
    publishThreadsPost,
    resolveRandomEvent,
    dismissEventOutcome,
    applyBattleResult,
    applyStreetResult,
    applyCourtResult,
    buyOrEquipItem,
    buyConsumable,
    restAndRecover,
    continueEndless,
  } = useGameState();

  const [activeTab, setActiveTab] = useState<ActiveTab>('feed');
  const [mobileDrawer, setMobileDrawer] = useState<MobileDrawer>('none');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3800);
  };

  if (state.screen === 'TITLE') {
    return (
      <TitleScreen
        defaultHandle={state.playerHandle}
        leaderboard={leaderboard}
        onStart={startGame}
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
        onContinueEndless={continueEndless}
        onRestart={() => {
          resetGame();
          setActiveTab('feed');
        }}
      />
    );
  }

  const handlePublish = (issueId: string, angle: IssueAngleKey, content: string) => {
    const result = publishThreadsPost(issueId, angle, content);
    if (result.triggeredCourt) {
      setActiveTab('court');
      showToast('法律風險達 100！收到法院傳票，立即出庭答辯！');
    } else if (result.triggeredBattle) {
      setActiveTab('battle');
      showToast('貼文引爆熱議！對立陣營帳號殺進留言區，進入卡牌對戰！');
    } else {
      showToast('貼文已發佈至 Threads！脆友讚數與抖內持續湧入。');
    }
  };

  const handleBattleFinish = (res: {
    won: boolean;
    followersDelta: number;
    moneyDelta: number;
    purityDelta: number;
    legalRiskDelta: number;
    staminaCost: number;
  }) => {
    applyBattleResult(res);
    setActiveTab('feed');
    showToast(
      res.won
        ? `對線大勝！獲得 ${res.followersDelta} 追蹤與 NT$${res.moneyDelta} 抖內。`
        : '本場論戰惜敗，建議升級裝備或調整牌組策略！'
    );
  };

  const handleStreetComplete = (res: {
    score: number;
    maxCombo: number;
    suppliesCaught: number;
    interviewed: boolean;
  }) => {
    applyStreetResult(res);
    setActiveTab('feed');
    showToast(
      res.interviewed
        ? '街頭出勤獲電視台連線採訪！同溫層人數暴漲！'
        : `街頭舉牌完成！最高連擊 ${res.maxCombo}x，已登記至出勤表。`
    );
  };

  const handleCourtResolve = (won: boolean) => {
    applyCourtResult(won);
    setActiveTab('feed');
    showToast(
      won
        ? '法院答辯勝訴！法律風險大幅下降，聲量再創新高！'
        : '法院答辯失利，已支付和解金並結案。'
    );
  };

  const navItems: { id: ActiveTab; label: string; icon: typeof MessageSquareText }[] = [
    { id: 'feed', label: '脆友牆', icon: MessageSquareText },
    { id: 'street', label: '街頭舉牌', icon: Flag },
    { id: 'court', label: '法院答辯', icon: Scale },
    { id: 'shop', label: '黑熊商店', icon: ShoppingBag },
  ];

  const purityStatus =
    state.stats.purity > 90
      ? '過厚'
      : state.stats.purity < 20
      ? '偏低'
      : '健康';

  const legalStatus =
    state.stats.legalRisk >= 80
      ? '高危'
      : state.stats.legalRisk >= 50
      ? '警戒'
      : '安全';

  return (
    <div className="min-h-screen bg-[#0c100e] text-[#f3efe6] pb-20 lg:pb-8">
      {/* Top Bar: strict 3-zone single-row contract */}
      <header className="sticky top-0 z-30 bg-[#0e1411]/95 backdrop-blur border-b-2 border-[#25362d]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setActiveTab('feed');
              setMobileDrawer('none');
            }}
            className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src={GAME_ASSETS.emblem}
              alt="青鳥模擬器 Logo"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded object-cover border border-[#8c6d2f] bg-[#0c100e]"
            />
            <span className="font-display text-lg font-bold tracking-tight text-[#f3efe6]">
              青鳥模擬器
            </span>
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => {
              const isCurrent = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isCurrent
                      ? 'text-emerald-400 border-b-2 border-emerald-400 font-bold'
                      : 'text-[#a6b4ac] hover:text-[#f3efe6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Status / Action */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs sm:text-sm font-mono-num font-bold text-emerald-400 whitespace-nowrap">
              同溫層 {state.stats.followers.toLocaleString()} 人
            </span>
          </div>
        </div>
      </header>

      {/* Core 5 Stats HUD + Utility Strip */}
      <div className="bg-[#111814] border-b border-[#223129]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-mono-num">
            <div>
              <span className="text-[#8fa297]">進度 </span>
              <span className="font-bold text-[#f3efe6]">
                第 {state.stats.day} 天{state.stats.endlessMode ? '（無限）' : ' / 10'}
              </span>
            </div>
            <div>
              <span className="text-[#8fa297]">青鳥值 </span>
              <span
                className={`font-bold ${
                  state.stats.purity > 90 || state.stats.purity < 20
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              >
                {state.stats.purity}/100 ({purityStatus})
              </span>
            </div>
            <div>
              <span className="text-[#8fa297]">戰力 </span>
              <span className="font-bold text-[#f3efe6]">{reachPower.toLocaleString()}</span>
            </div>
            <div>
              <span className="text-[#8fa297]">體力 </span>
              <span
                className={`font-bold ${
                  state.stats.stamina <= 20 ? 'text-red-400' : 'text-sky-300'
                }`}
              >
                {state.stats.stamina}/100
              </span>
            </div>
            <div>
              <span className="text-[#8fa297]">荷包 </span>
              <span className="font-bold text-amber-400">
                NT${state.stats.money.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="text-[#8fa297]">法律風險 </span>
              <span
                className={`font-bold ${
                  state.stats.legalRisk >= 75
                    ? 'text-red-400'
                    : state.stats.legalRisk >= 45
                    ? 'text-amber-400'
                    : 'text-[#dce5df]'
                }`}
              >
                {state.stats.legalRisk}% ({legalStatus})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={state.soundEnabled ? '關閉音效' : '開啟音效'}
              className="px-2.5 py-1.5 rounded bg-[#18231d] hover:bg-[#223129] border border-[#2c4035] text-xs text-[#dce5df] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              {state.soundEnabled ? (
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <VolumeX className="w-3.5 h-3.5 text-[#8fa297]" />
              )}
              <span>{state.soundEnabled ? '音效開' : '靜音'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                resetGame();
                setActiveTab('feed');
                showToast('已重置存檔，展開全新政治系覺醒旅程！');
              }}
              className="px-2.5 py-1.5 rounded bg-[#18231d] hover:bg-[#223129] border border-[#2c4035] text-xs text-[#dce5df] flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>重開新局</span>
            </button>
          </div>
        </div>
      </div>

      {/* Inline Notification Banner */}
      {(toastMessage || state.lastEventOutcome) && (
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 pt-3">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-md bg-[#16281e] border border-emerald-600/70 text-xs text-emerald-100">
            <span>{state.lastEventOutcome || toastMessage}</span>
            <button
              type="button"
              onClick={() => {
                setToastMessage(null);
                dismissEventOutcome();
              }}
              aria-label="關閉通知"
              className="text-emerald-300 hover:text-white p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main 3-Column Desktop Workspace */}
      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-5">
        {/* Mobile Quick Toggles for Left Issue Board & Right Gear Sidebar */}
        <div className="flex lg:hidden items-center gap-2 mb-4">
          <button
            type="button"
            onClick={() => setMobileDrawer(mobileDrawer === 'issues' ? 'none' : 'issues')}
            className={`flex-1 py-2.5 px-3 rounded-md border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              mobileDrawer === 'issues'
                ? 'bg-emerald-600 border-emerald-400 text-white'
                : 'bg-[#141c18] border-[#283930] text-[#dce5df]'
            }`}
          >
            <LayoutList className="w-4 h-4" />
            <span>立院直播與議題板</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileDrawer(mobileDrawer === 'gear' ? 'none' : 'gear')}
            className={`flex-1 py-2.5 px-3 rounded-md border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
              mobileDrawer === 'gear'
                ? 'bg-emerald-600 border-emerald-400 text-white'
                : 'bg-[#141c18] border-[#283930] text-[#dce5df]'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>裝備、抖內與出勤</span>
          </button>
        </div>

        {/* Mobile Drawer Content */}
        {mobileDrawer === 'issues' && (
          <div className="lg:hidden mb-5">
            <IssueBoard
              issueStatuses={state.issueStatuses}
              selectedIssueId={state.selectedIssueId}
              followers={state.stats.followers}
              onSelectIssue={(id) => {
                selectIssue(id);
                setActiveTab('feed');
                setMobileDrawer('none');
              }}
            />
          </div>
        )}
        {mobileDrawer === 'gear' && (
          <div className="lg:hidden mb-5">
            <RightSidebar
              equipped={state.equipped}
              powerMultiplier={equipSummary.powerMultiplier}
              donors={state.donors}
              attendance={state.attendance}
              onOpenShop={() => {
                setActiveTab('shop');
                setMobileDrawer('none');
              }}
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Live Legislative Yuan + Trello Issue Board */}
          <aside className="hidden lg:block lg:col-span-3">
            <IssueBoard
              issueStatuses={state.issueStatuses}
              selectedIssueId={state.selectedIssueId}
              followers={state.stats.followers}
              onSelectIssue={(id) => {
                selectIssue(id);
                if (activeTab !== 'battle') setActiveTab('feed');
              }}
            />
          </aside>

          {/* Center Column: Primary Active Game View */}
          <div className="lg:col-span-6">
            {activeTab === 'feed' && (
              <ThreadsFeed
                playerHandle={state.playerHandle}
                selectedIssueId={state.selectedIssueId}
                stamina={state.stats.stamina}
                staminaDiscount={equipSummary.staminaDiscount}
                purity={state.stats.purity}
                posts={state.posts}
                onPublish={handlePublish}
                onStartBattle={() => setActiveTab('battle')}
                onRest={() => {
                  restAndRecover();
                  showToast('好好補眠一天！體力回復 +35，法律風險 -5。');
                }}
              />
            )}

            {activeTab === 'battle' && (
              <CardBattle
                money={state.stats.money}
                powerMultiplier={equipSummary.powerMultiplier}
                hasMiaoMic={state.equipped.legendary === 'eq-miao-mic'}
                onFinish={handleBattleFinish}
                onExit={() => setActiveTab('feed')}
              />
            )}

            {activeTab === 'street' && (
              <StreetQte
                stamina={state.stats.stamina}
                qteBonus={equipSummary.qteBonus}
                onComplete={handleStreetComplete}
              />
            )}

            {activeTab === 'court' && (
              <CourtGame
                legalRisk={state.stats.legalRisk}
                onResolve={handleCourtResolve}
              />
            )}

            {activeTab === 'shop' && (
              <GearShop
                money={state.stats.money}
                stamina={state.stats.stamina}
                ownedEquipmentIds={state.ownedEquipmentIds}
                equipped={state.equipped}
                onBuyOrEquip={buyOrEquipItem}
                onBuyConsumable={buyConsumable}
              />
            )}
          </div>

          {/* Right Column: Equipment Slots + Donor Board + Attendance */}
          <aside className="hidden lg:block lg:col-span-3">
            <RightSidebar
              equipped={state.equipped}
              powerMultiplier={equipSummary.powerMultiplier}
              donors={state.donors}
              attendance={state.attendance}
              onOpenShop={() => setActiveTab('shop')}
            />
          </aside>
        </div>
      </main>

      {/* Mobile Bottom Thumb-Nav (height 56px, well within 15% mobile sticky cap) */}
      <nav
        aria-label="行動版主選單"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[#0e1411]/95 backdrop-blur border-t-2 border-[#25362d] grid grid-cols-4"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isCurrent = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileDrawer('none');
              }}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
                isCurrent ? 'text-emerald-400 font-bold' : 'text-[#9eb0a5]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Random Life Event Modal */}
      {state.activeEvent && (
        <RandomEventModal
          event={state.activeEvent}
          onChoose={resolveRandomEvent}
        />
      )}
    </div>
  );
}
