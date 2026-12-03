import { CardBattle } from './CardBattle';
import { CourtGame } from './CourtGame';
import { GearShop } from './GearShop';
import { StreetQte } from './StreetQte';
import { ArrowLeft } from 'lucide-react';
import { useGameState } from '../hooks/useGameState';
import { ActiveTab } from '../types/game';

export function Activity({
  active,
  game,
  home,
  practice = false,
}: {
  active: Exclude<ActiveTab, 'feed'>;
  game: ReturnType<typeof useGameState>;
  home: () => void;
  practice?: boolean;
}) {
  const { state, equipSummary } = game;
  return (
    <>
      {practice && active === 'shop' && <p>試買一件裝備，購買後會自動穿戴。補給品則會立刻生效。</p>}
      {practice && active === 'court' && <p>假設風險已達 100%，選一個答辯方式，再查看結果。</p>}
      {(practice || active === 'street' || active === 'shop') && (
        <button className="quiet" onClick={home}>
          <ArrowLeft size={16} />
          {practice ? '返回練習選單' : '返回今日行動'}
        </button>
      )}
      {active === 'battle' && (
        <>
          <p>先點手牌消耗能量，攻擊對手或加護盾。能量用完就結束回合，先把對方心態降到 0 即可獲勝。</p>
          <CardBattle
            money={state.stats.money}
            powerMultiplier={equipSummary.powerMultiplier}
            hasMiaoMic={state.equipped.legendary === 'eq-miao-mic'}
            onExit={home}
            onFinish={(result) => {
              game.applyBattleResult(result);
              home();
            }}
          />
        </>
      )}
      {active === 'street' && (
        <StreetQte
          stamina={state.stats.stamina}
          qteBonus={equipSummary.qteBonus}
          onComplete={(result) => {
            game.applyStreetResult(result);
            home();
          }}
        />
      )}
      {active === 'court' && (
        <CourtGame
          legalRisk={practice ? 100 : state.stats.legalRisk}
          onResolve={(won) => {
            game.applyCourtResult(won);
            home();
          }}
        />
      )}
      {active === 'shop' && (
        <GearShop
          money={state.stats.money}
          stamina={state.stats.stamina}
          ownedEquipmentIds={state.ownedEquipmentIds}
          equipped={state.equipped}
          onBuyOrEquip={game.buyOrEquipItem}
          onBuyConsumable={game.buyConsumable}
        />
      )}
    </>
  );
}
