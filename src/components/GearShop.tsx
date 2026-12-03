import { useState } from 'react';
import { ShoppingBag, Coffee, Check, ShieldCheck } from 'lucide-react';
import { CONSUMABLE_ITEMS, EQUIPMENT_ITEMS } from '../data/gameData';
import { EquipmentSlot } from '../types/game';

interface GearShopProps {
  money: number;
  stamina: number;
  ownedEquipmentIds: string[];
  equipped: Record<EquipmentSlot, string | null>;
  onBuyOrEquip: (itemId: string) => void;
  onBuyConsumable: (consumableId: string) => void;
}

const SLOT_LABELS: Record<EquipmentSlot, string> = {
  head: '頭部裝備',
  hand: '手部裝備',
  mount: '交通坐騎',
  legendary: '傳奇神器',
};

export function GearShop({
  money,
  stamina,
  ownedEquipmentIds,
  equipped,
  onBuyOrEquip,
  onBuyConsumable,
}: GearShopProps) {
  const [section, setSection] = useState<'gear' | 'supplies'>('gear');

  return (
    <section className="temple-panel rounded-lg p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#26362e]">
        <div>
          <h2 className="font-display text-base font-bold text-[#f3efe6]">
            黑熊學院周邊與補給站
          </h2>
          <p className="text-xs text-[#9eb0a5]">
            升級裝備倍增發文戰力，喝咖啡與上課回復體力
          </p>
        </div>
        <div className="font-mono-num text-sm font-bold text-amber-400">
          荷包 NT${money.toLocaleString()}
        </div>
      </div>

      {/* Category Switcher */}
      <div className="flex items-center gap-2 p-1 rounded-md bg-[#0e1411] border border-[#24342c] w-fit">
        <button
          type="button"
          onClick={() => setSection('gear')}
          className={`px-3.5 py-2 rounded text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            section === 'gear'
              ? 'bg-emerald-600 text-white'
              : 'text-[#9eb0a5] hover:text-[#f3efe6]'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>戰術與傳奇裝備</span>
        </button>
        <button
          type="button"
          onClick={() => setSection('supplies')}
          className={`px-3.5 py-2 rounded text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
            section === 'supplies'
              ? 'bg-emerald-600 text-white'
              : 'text-[#9eb0a5] hover:text-[#f3efe6]'
          }`}
        >
          <Coffee className="w-3.5 h-3.5" />
          <span>體力補給與課程</span>
        </button>
      </div>

      {section === 'gear' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {EQUIPMENT_ITEMS.map((item) => {
            const owned = ownedEquipmentIds.includes(item.id);
            const isEquipped = equipped[item.slot] === item.id;
            const affordable = money >= item.price;
            const isLegendary = item.slot === 'legendary';

            return (
              <div
                key={item.id}
                className={`p-4 rounded-md border flex flex-col justify-between gap-3 ${
                  isLegendary
                    ? 'bg-[#1b1912] border-[#8c6d2f]'
                    : 'bg-[#111814] border-[#26362e]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={isLegendary ? 'text-amber-400 font-bold' : 'text-[#9eb0a5]'}>
                      {SLOT_LABELS[item.slot]}
                    </span>
                    <span className="font-mono-num text-[#f3efe6] font-bold">
                      {owned ? '已擁有' : `NT$${item.price.toLocaleString()}`}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#f3efe6]">
                    {item.name}
                  </h3>
                  <p className="text-xs font-medium text-emerald-400">{item.perkLabel}</p>
                  <p className="text-xs text-[#9eb0a5] leading-relaxed">{item.description}</p>
                </div>

                <button
                  type="button"
                  disabled={!owned && !affordable}
                  onClick={() => onBuyOrEquip(item.id)}
                  className={`pixel-btn w-full py-2.5 px-3 rounded text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    isEquipped
                      ? 'bg-[#1d3126] border border-emerald-500 text-emerald-300'
                      : owned
                      ? 'bg-[#202f27] hover:bg-[#2a3e33] text-[#f3efe6]'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  {isEquipped ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>已裝備（點擊卸下）</span>
                    </>
                  ) : owned ? (
                    <span>點擊裝備</span>
                  ) : affordable ? (
                    <span>購買並裝備</span>
                  ) : (
                    <span>抖內餘額不足</span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-xs text-[#9eb0a5] font-mono-num">
            目前體力：{stamina} / 100
          </div>
          {CONSUMABLE_ITEMS.map((item) => {
            const affordable = money >= item.price;
            return (
              <div
                key={item.id}
                className="p-4 rounded-md bg-[#111814] border border-[#26362e] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-display font-bold text-base text-[#f3efe6]">
                      {item.name}
                    </h3>
                    <span className="font-mono-num text-xs text-amber-400 font-bold">
                      NT${item.price}
                    </span>
                  </div>
                  <p className="text-xs text-[#a6b4ac] leading-relaxed">{item.description}</p>
                </div>
                <button
                  type="button"
                  disabled={!affordable}
                  onClick={() => onBuyConsumable(item.id)}
                  className="pixel-btn px-4 py-2.5 rounded bg-emerald-600 hover:bg-emerald-500 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>立即使用</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
