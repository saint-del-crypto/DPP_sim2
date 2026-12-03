import { Award, Coins, CalendarCheck2, Shield } from 'lucide-react';
import { EQUIPMENT_ITEMS } from '../data/gameData';
import { AttendanceRecord, DonorEntry, EquipmentSlot } from '../types/game';

interface RightSidebarProps {
  equipped: Record<EquipmentSlot, string | null>;
  powerMultiplier: number;
  donors: DonorEntry[];
  attendance: AttendanceRecord[];
  onOpenShop: () => void;
}

const SLOTS: { key: EquipmentSlot; label: string }[] = [
  { key: 'head', label: '頭' },
  { key: 'hand', label: '手' },
  { key: 'mount', label: '坐騎' },
  { key: 'legendary', label: '傳奇' },
];

export function RightSidebar({
  equipped,
  powerMultiplier,
  donors,
  attendance,
  onOpenShop,
}: RightSidebarProps) {
  return (
    <div className="space-y-5">
      {/* 裝備欄 */}
      <section className="temple-panel rounded-lg p-4">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#26362e]">
          <div className="flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-emerald-400" />
            <h2 className="font-display text-base font-bold text-[#f3efe6]">裝備欄</h2>
          </div>
          <span className="text-xs font-mono-num font-bold text-amber-400">
            戰力 ×{powerMultiplier.toFixed(2)}
          </span>
        </div>

        <div className="space-y-2 mb-3">
          {SLOTS.map(({ key, label }) => {
            const item = EQUIPMENT_ITEMS.find((e) => e.id === equipped[key]);
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded bg-[#101613] border border-[#23322a] text-xs"
              >
                <span className="text-[#8fa297] font-medium shrink-0">{label}</span>
                {item ? (
                  <span
                    className={`font-bold truncate ${
                      key === 'legendary' ? 'text-amber-400' : 'text-[#f3efe6]'
                    }`}
                  >
                    {item.name}
                  </span>
                ) : (
                  <span className="text-[#617369]">未裝備</span>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenShop}
          className="w-full py-2 px-3 rounded bg-[#1b2921] hover:bg-[#23352b] border border-[#314a3c] text-xs font-bold text-emerald-300 cursor-pointer"
        >
          前往黑熊商店升級裝備
        </button>
      </section>

      {/* 抖內榜 */}
      <section className="temple-panel rounded-lg p-4">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#26362e]">
          <div className="flex items-center gap-1.5">
            <Coins className="w-4 h-4 text-amber-400" />
            <h2 className="font-display text-base font-bold text-[#f3efe6]">脆友抖內榜</h2>
          </div>
          <span className="text-xs text-[#9eb0a5]">即時應援</span>
        </div>

        <div className="space-y-2.5">
          {donors.slice(0, 5).map((donor, idx) => (
            <div
              key={donor.id}
              className="flex items-start justify-between gap-2 text-xs pb-2 border-b border-[#1d2922] last:border-b-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="font-bold text-[#f3efe6] truncate">
                  {idx + 1}. {donor.name}
                </p>
                <p className="text-[11px] text-[#9eb0a5] truncate">{donor.message}</p>
              </div>
              <span className="font-mono-num font-bold text-amber-400 shrink-0">
                NT${donor.amount}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* 街頭出勤表 */}
      <section className="temple-panel rounded-lg p-4">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#26362e]">
          <div className="flex items-center gap-1.5">
            <CalendarCheck2 className="w-4 h-4 text-emerald-400" />
            <h2 className="font-display text-base font-bold text-[#f3efe6]">街頭出勤表</h2>
          </div>
          <span className="text-xs font-mono-num text-[#9eb0a5]">
            累計 {attendance.length} 次
          </span>
        </div>

        <div className="space-y-2">
          {attendance.slice(0, 4).map((rec, idx) => (
            <div
              key={`${rec.day}-${idx}`}
              className="flex items-center justify-between gap-2 text-xs px-2.5 py-2 rounded bg-[#101613]"
            >
              <span className="text-[#dce5df] truncate">
                Day {rec.day} · {rec.location}
              </span>
              <span className="font-mono-num text-[#9eb0a5] shrink-0 flex items-center gap-1">
                {rec.combo}x
                {rec.interviewed && (
                  <Award className="w-3.5 h-3.5 text-amber-400" aria-label="獲媒體採訪" />
                )}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
