import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Minus, X, Trash2, Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const STORAGE_KEY = 'mistakes-data-v2';

// メンフィス・カラーパレット
const COLORS = [
  '#FF3D7F', '#FFD93D', '#06D6A0', '#4361EE',
  '#FF6B35', '#A663CC', '#FF3D7F', '#06D6A0',
  '#FFD93D', '#4361EE', '#FF6B35', '#A663CC',
];

const INK = '#1A1A2E';
const BG = '#FFF8E7';
const PINK = '#FF3D7F';
const YELLOW = '#FFD93D';
const GREEN = '#06D6A0';
const BLUE = '#4361EE';

export default function MistakeTracker() {
  const [mistakes, setMistakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newText, setNewText] = useState('');
  const [newPrevention, setNewPrevention] = useState('');
  const [activeTab, setActiveTab] = useState('list');
  const [historyView, setHistoryView] = useState('week');
  const [expandedId, setExpandedId] = useState(null);
  const [editingPreventionId, setEditingPreventionId] = useState(null);
  const [editPreventionText, setEditPreventionText] = useState('');

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setMistakes(JSON.parse(stored));
      }
    } catch (e) {}
    setLoading(false);
  }, []);

  const saveMistakes = (data) => {
    setMistakes(data);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error('保存失敗', e);
    }
  };

  const addMistake = () => {
    if (!newText.trim()) return;
    const newItem = {
      id: Date.now().toString(),
      text: newText.trim(),
      prevention: newPrevention.trim(),
      timestamps: [new Date().toISOString()],
    };
    saveMistakes([newItem, ...mistakes]);
    setNewText('');
    setNewPrevention('');
    setShowAddModal(false);
  };

  const incrementCount = (id) => {
    const updated = mistakes.map(m =>
      m.id === id ? { ...m, timestamps: [...m.timestamps, new Date().toISOString()] } : m
    );
    saveMistakes(updated);
  };

  const decrementCount = (id) => {
    const updated = mistakes.map(m => {
      if (m.id === id && m.timestamps.length > 1) {
        return { ...m, timestamps: m.timestamps.slice(0, -1) };
      }
      return m;
    });
    saveMistakes(updated);
  };

  const deleteMistake = (id) => {
    if (!confirm('このミスを削除する？')) return;
    saveMistakes(mistakes.filter(m => m.id !== id));
  };

  const updatePrevention = (id, text) => {
    const updated = mistakes.map(m =>
      m.id === id ? { ...m, prevention: text.trim() } : m
    );
    saveMistakes(updated);
    setEditingPreventionId(null);
  };

  const pieData = useMemo(() => {
    return mistakes
      .map((m, i) => ({
        name: m.text,
        value: m.timestamps.length,
        color: COLORS[i % COLORS.length],
      }))
      .filter(d => d.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [mistakes]);

  const totalCount = pieData.reduce((sum, d) => sum + d.value, 0);

  const historyData = useMemo(() => {
    if (mistakes.length === 0) return [];
    const now = new Date();
    const buckets = {};

    if (historyView === 'week') {
      const monday = getMonday(now);
      for (let i = 7; i >= 0; i--) {
        const start = new Date(monday);
        start.setDate(start.getDate() - i * 7);
        const key = `${start.getFullYear()}-${start.getMonth()}-${start.getDate()}`;
        const label = `${start.getMonth() + 1}/${start.getDate()}〜`;
        buckets[key] = { label, count: 0, key, startTime: start.getTime() };
      }
    } else {
      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        buckets[key] = { label: `${d.getMonth() + 1}月`, count: 0, key };
      }
    }

    mistakes.forEach(m => {
      m.timestamps.forEach(ts => {
        const d = new Date(ts);
        if (historyView === 'week') {
          const mon = getMonday(d);
          const key = `${mon.getFullYear()}-${mon.getMonth()}-${mon.getDate()}`;
          if (buckets[key]) buckets[key].count += 1;
        } else {
          const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
          if (buckets[key]) buckets[key].count += 1;
        }
      });
    });

    return Object.values(buckets);
  }, [mistakes, historyView]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: BG }}>
        <div className="text-2xl font-black" style={{ color: INK }}>読み込み中...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-32 relative overflow-hidden" style={{
      background: BG,
      fontFamily: '"Hiragino Maru Gothic ProN", "M PLUS Rounded 1c", system-ui, sans-serif',
      color: INK,
    }}>
      {/* メンフィス背景装飾 */}
      <MemphisBackground />

      <div className="max-w-2xl mx-auto px-5 relative z-10">
        {/* ヘッダー */}
        <header className="pt-10 pb-6 relative">
          {/* 装飾シェイプ */}
          <div className="absolute top-12 right-2 w-8 h-8 rounded-full" style={{ background: PINK, border: `3px solid ${INK}` }} />
          <div className="absolute top-6 right-14 w-5 h-5" style={{ background: GREEN, border: `2px solid ${INK}`, transform: 'rotate(45deg)' }} />

          <div style={{ lineHeight: 0.95 }}>
            <h1 className="font-black tracking-tight" style={{
              fontSize: '54px',
              color: INK,
              letterSpacing: '-0.04em',
              fontFamily: '"Arial Black", system-ui',
            }}>
              MISS
            </h1>
            <h1 className="font-black tracking-tight" style={{
              fontSize: '54px',
              color: PINK,
              letterSpacing: '-0.04em',
              fontFamily: '"Arial Black", system-ui',
            }}>
              LOG.
            </h1>
          </div>

          {/* ウェーブ下線 */}
          <svg width="120" height="10" className="mt-2">
            <path d="M 0 5 q 10 -5 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0" stroke={YELLOW} strokeWidth="3" fill="none" />
          </svg>

          <p className="text-sm mt-3 font-bold" style={{ color: '#666' }}>
            同じミス、見える化して卒業しよ
          </p>
        </header>

        {/* タブ：ピル形 */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { id: 'list', label: '一覧' },
            { id: 'chart', label: '割合' },
            { id: 'history', label: '推移' },
          ].map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="px-5 py-2 rounded-full font-black text-sm transition-transform active:scale-95"
                style={{
                  background: isActive ? INK : BG,
                  color: isActive ? '#FFF' : INK,
                  border: `2.5px solid ${INK}`,
                  boxShadow: isActive ? `3px 3px 0 ${PINK}` : 'none',
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* メインコンテンツ */}
        {activeTab === 'list' && (
          <div className="space-y-5">
            {mistakes.length === 0 ? (
              <EmptyState onAdd={() => setShowAddModal(true)} />
            ) : (
              mistakes.map((m, idx) => (
                <MistakeCard
                  key={m.id}
                  mistake={m}
                  color={COLORS[idx % COLORS.length]}
                  index={idx + 1}
                  expanded={expandedId === m.id}
                  onToggleExpand={() => setExpandedId(expandedId === m.id ? null : m.id)}
                  onIncrement={() => incrementCount(m.id)}
                  onDecrement={() => decrementCount(m.id)}
                  onDelete={() => deleteMistake(m.id)}
                  isEditingPrevention={editingPreventionId === m.id}
                  onStartEditPrevention={() => {
                    setEditingPreventionId(m.id);
                    setEditPreventionText(m.prevention || '');
                  }}
                  editPreventionText={editPreventionText}
                  setEditPreventionText={setEditPreventionText}
                  onSavePrevention={() => updatePrevention(m.id, editPreventionText)}
                  onCancelEditPrevention={() => setEditingPreventionId(null)}
                />
              ))
            )}
          </div>
        )}

        {activeTab === 'chart' && <ChartView pieData={pieData} totalCount={totalCount} />}
        {activeTab === 'history' && (
          <HistoryView historyData={historyData} historyView={historyView} setHistoryView={setHistoryView} />
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-6 right-6 w-16 h-16 rounded-full flex items-center justify-center transition-transform active:scale-90 z-20"
        style={{
          background: PINK,
          border: `3.5px solid ${INK}`,
          boxShadow: `5px 5px 0 ${INK}`,
        }}
      >
        <Plus size={30} color="#FFF" strokeWidth={3.5} />
      </button>

      {/* モーダル */}
      {showAddModal && (
        <Modal onClose={() => setShowAddModal(false)}>
          <h2 className="text-3xl font-black mb-1" style={{ color: INK, fontFamily: '"Arial Black", system-ui' }}>
            NEW MISS
          </h2>
          <p className="text-xs mb-5 font-bold" style={{ color: '#666' }}>
            なにをやらかしたか、どう防ぐかを記録しよう
          </p>

          <label className="block text-xs font-black mb-2 tracking-wider uppercase" style={{ color: INK }}>
            ミスの内容 <span style={{ color: PINK }}>*</span>
          </label>
          <textarea
            value={newText}
            onChange={e => setNewText(e.target.value)}
            placeholder="例：メールの宛先を間違えた"
            className="w-full p-3 resize-none text-base focus:outline-none transition-all mb-4"
            style={{
              background: '#FFF',
              border: `2.5px solid ${INK}`,
              borderRadius: '10px',
              minHeight: '70px',
              fontFamily: 'inherit',
              color: INK,
              fontWeight: 600,
            }}
            autoFocus
          />

          <label className="text-xs font-black mb-2 tracking-wider uppercase flex items-center gap-1.5" style={{ color: INK }}>
            <Lightbulb size={12} />
            防止策（任意）
          </label>
          <textarea
            value={newPrevention}
            onChange={e => setNewPrevention(e.target.value)}
            placeholder="例：送信前に宛先を3回確認する"
            className="w-full p-3 resize-none text-base focus:outline-none transition-all"
            style={{
              background: '#FFFBE5',
              border: `2.5px solid ${INK}`,
              borderRadius: '10px',
              minHeight: '70px',
              fontFamily: 'inherit',
              color: INK,
              fontWeight: 600,
            }}
          />

          <div className="flex gap-3 mt-5">
            <button
              onClick={() => setShowAddModal(false)}
              className="flex-1 py-3 rounded-xl font-black transition-transform active:scale-95"
              style={{
                background: BG,
                color: INK,
                border: `2.5px solid ${INK}`,
              }}
            >
              キャンセル
            </button>
            <button
              onClick={addMistake}
              disabled={!newText.trim()}
              className="flex-[1.5] py-3 rounded-xl font-black text-white transition-transform active:scale-95 disabled:opacity-40"
              style={{
                background: PINK,
                border: `2.5px solid ${INK}`,
                boxShadow: newText.trim() ? `4px 4px 0 ${INK}` : 'none',
              }}
            >
              登録する
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ===== 背景装飾 =====
function MemphisBackground() {
  return (
    <>
      <div className="fixed top-20 left-4 w-3 h-3 pointer-events-none" style={{ background: BLUE, border: `2px solid ${INK}`, transform: 'rotate(45deg)' }} />
      <div className="fixed top-1/3 right-2 w-4 h-4 rounded-full pointer-events-none" style={{ background: GREEN, border: `2px solid ${INK}` }} />
      <div className="fixed bottom-1/4 left-3 pointer-events-none">
        <svg width="40" height="14"><path d="M 0 7 q 5 -5 10 0 t 10 0 t 10 0 t 10 0" stroke={YELLOW} strokeWidth="2.5" fill="none" /></svg>
      </div>
      <div className="fixed top-2/3 right-6 w-5 h-5 pointer-events-none" style={{ background: PINK, border: `2px solid ${INK}`, transform: 'rotate(15deg)' }} />
    </>
  );
}

function getMonday(d) {
  const date = new Date(d);
  const day = date.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

// ===== 空の状態 =====
function EmptyState({ onAdd }) {
  return (
    <div className="text-center py-14 px-6 relative" style={{
      background: '#FFF',
      border: `3px solid ${INK}`,
      borderRadius: '20px',
      boxShadow: `6px 6px 0 ${YELLOW}`,
    }}>
      <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full" style={{ background: PINK, border: `2.5px solid ${INK}` }} />
      <div className="absolute -bottom-3 -left-3 w-6 h-6" style={{ background: GREEN, border: `2.5px solid ${INK}`, transform: 'rotate(45deg)' }} />

      <div className="text-6xl mb-3">🌱</div>
      <h3 className="text-xl font-black mb-2" style={{ color: INK }}>
        まだミスは登録されてないよ
      </h3>
      <p className="text-sm font-bold mb-5" style={{ color: '#666' }}>
        最初の一件を記録してみよう
      </p>
      <button
        onClick={onAdd}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-black text-white transition-transform active:scale-95"
        style={{
          background: INK,
          border: `2.5px solid ${INK}`,
          boxShadow: `4px 4px 0 ${PINK}`,
        }}
      >
        <Plus size={18} strokeWidth={3} />
        追加する
      </button>
    </div>
  );
}

// ===== ミスカード =====
function MistakeCard({
  mistake, color, index, expanded, onToggleExpand,
  onIncrement, onDecrement, onDelete,
  isEditingPrevention, onStartEditPrevention,
  editPreventionText, setEditPreventionText,
  onSavePrevention, onCancelEditPrevention,
}) {
  const count = mistake.timestamps.length;
  const lastDate = new Date(mistake.timestamps[mistake.timestamps.length - 1]);
  const dateStr = `${lastDate.getMonth() + 1}/${lastDate.getDate()}`;

  // 装飾シェイプ：indexで切り替え
  const decorType = index % 3;

  return (
    <div className="p-5 relative" style={{
      background: '#FFF',
      border: `3px solid ${INK}`,
      borderRadius: '18px',
      boxShadow: `5px 5px 0 ${color}`,
    }}>
      {/* 装飾シェイプ（右上） */}
      <div className="absolute top-3 right-3 pointer-events-none">
        {decorType === 0 && (
          <svg width="32" height="10"><path d="M 0 5 q 5 -5 10 0 t 10 0 t 10 0" stroke={YELLOW} strokeWidth="2.5" fill="none" /></svg>
        )}
        {decorType === 1 && (
          <div className="w-4 h-4 rounded-full" style={{ background: BLUE, border: `2px solid ${INK}` }} />
        )}
        {decorType === 2 && (
          <div className="w-4 h-4" style={{ background: GREEN, border: `2px solid ${INK}`, transform: 'rotate(45deg)' }} />
        )}
      </div>

      <div className="flex items-start gap-3 mb-3 mt-1">
        <div className="flex-1 min-w-0 pr-8">
          <p className="font-black text-base mb-1" style={{ color: INK, lineHeight: 1.4 }}>
            {mistake.text}
          </p>
          <p className="text-xs font-bold" style={{ color: '#999' }}>
            最後 · {dateStr}
          </p>
        </div>
        <button
          onClick={onDelete}
          className="p-1.5 rounded-lg transition-all hover:bg-red-50 flex-shrink-0"
          style={{ color: '#CCC' }}
        >
          <Trash2 size={15} />
        </button>
      </div>

      <div className="flex items-center justify-between mb-3">
        <div className="flex items-baseline gap-1.5">
          <span className="font-black" style={{
            color,
            fontSize: '54px',
            letterSpacing: '-0.04em',
            lineHeight: 1,
            fontFamily: '"Arial Black", system-ui',
            WebkitTextStroke: `2px ${INK}`,
          }}>
            {String(count).padStart(2, '0')}
          </span>
          <span className="text-sm font-black" style={{ color: '#999' }}>回</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onDecrement}
            disabled={count <= 1}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-transform active:scale-95 disabled:opacity-20"
            style={{ background: BG, color: INK, border: `2.5px solid ${INK}` }}
          >
            <Minus size={16} strokeWidth={3} />
          </button>
          <button
            onClick={onIncrement}
            className="px-4 h-10 rounded-full flex items-center gap-1.5 font-black text-white transition-transform active:scale-95"
            style={{
              background: INK,
              border: `2.5px solid ${INK}`,
              boxShadow: `3px 3px 0 ${color}`,
            }}
          >
            <Plus size={15} strokeWidth={3} />
            <span className="text-sm">またやった</span>
          </button>
        </div>
      </div>

      {/* 防止策セクション */}
      <button
        onClick={onToggleExpand}
        className="w-full flex items-center justify-between pt-3"
        style={{ borderTop: `2px dashed ${INK}30` }}
      >
        <div className="flex items-center gap-1.5">
          <Lightbulb size={14} style={{ color: YELLOW, fill: YELLOW }} />
          <span className="text-xs font-black tracking-wider uppercase" style={{ color: INK }}>
            防止策 {mistake.prevention ? '' : '·未設定'}
          </span>
        </div>
        {expanded ? <ChevronUp size={16} color={INK} /> : <ChevronDown size={16} color={INK} />}
      </button>

      {expanded && (
        <div className="mt-3 p-3 rounded-xl" style={{ background: '#FFFBE5', border: `2.5px solid ${INK}` }}>
          {isEditingPrevention ? (
            <>
              <textarea
                value={editPreventionText}
                onChange={e => setEditPreventionText(e.target.value)}
                placeholder="例：送信前に宛先を3回確認する"
                className="w-full p-2 rounded-lg resize-none text-sm focus:outline-none"
                style={{
                  background: 'white',
                  border: `2px solid ${INK}`,
                  minHeight: '60px',
                  fontFamily: 'inherit',
                  color: INK,
                  fontWeight: 600,
                }}
                autoFocus
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={onCancelEditPrevention}
                  className="flex-1 py-1.5 rounded-lg text-xs font-black"
                  style={{ background: BG, color: INK, border: `2px solid ${INK}` }}
                >
                  キャンセル
                </button>
                <button
                  onClick={onSavePrevention}
                  className="flex-1 py-1.5 rounded-lg text-xs font-black text-white"
                  style={{ background: INK, border: `2px solid ${INK}` }}
                >
                  保存
                </button>
              </div>
            </>
          ) : (
            <>
              {mistake.prevention ? (
                <p className="text-sm whitespace-pre-wrap font-bold" style={{ color: INK, lineHeight: 1.6 }}>
                  {mistake.prevention}
                </p>
              ) : (
                <p className="text-sm italic font-bold" style={{ color: '#B89B5C' }}>
                  まだ防止策が登録されてないよ
                </p>
              )}
              <button
                onClick={onStartEditPrevention}
                className="mt-2 text-xs font-black underline"
                style={{ color: INK }}
              >
                {mistake.prevention ? '編集する' : '追加する'}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ===== 円グラフ =====
function ChartView({ pieData, totalCount }) {
  if (pieData.length === 0) {
    return (
      <div className="text-center py-14 px-6" style={{
        background: '#FFF',
        border: `3px solid ${INK}`,
        borderRadius: '20px',
        boxShadow: `5px 5px 0 ${BLUE}`,
      }}>
        <div className="text-5xl mb-3">📊</div>
        <p className="font-black" style={{ color: '#999' }}>まだデータがないよ</p>
      </div>
    );
  }

  return (
    <div className="p-6 relative" style={{
      background: '#FFF',
      border: `3px solid ${INK}`,
      borderRadius: '20px',
      boxShadow: `5px 5px 0 ${BLUE}`,
    }}>
      {/* 装飾 */}
      <div className="absolute -top-3 right-6 w-8 h-8 rounded-full" style={{ background: PINK, border: `2.5px solid ${INK}` }} />

      <div className="flex items-end justify-between mb-5">
        <div>
          <h3 className="font-black text-2xl" style={{ color: INK, fontFamily: '"Arial Black", system-ui' }}>RATIO.</h3>
          <p className="text-xs font-bold" style={{ color: '#666' }}>どれを一番やらかしてる？</p>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-black tracking-widest uppercase" style={{ color: '#999' }}>TOTAL</div>
          <div className="font-black" style={{
            color: PINK,
            fontSize: '36px',
            letterSpacing: '-0.04em',
            lineHeight: 1,
            fontFamily: '"Arial Black", system-ui',
            WebkitTextStroke: `1.5px ${INK}`,
          }}>{totalCount}</div>
        </div>
      </div>

      <div style={{ height: 240 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={100} paddingAngle={0} dataKey="value">
              {pieData.map((entry, idx) => (
                <Cell key={idx} fill={entry.color} stroke={INK} strokeWidth={2.5} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: INK,
                border: `2px solid ${INK}`,
                borderRadius: 8,
                color: 'white',
                fontWeight: 900,
                fontSize: 12,
              }}
              itemStyle={{ color: 'white' }}
              formatter={(value, name) => [`${value}回 (${Math.round(value/totalCount*100)}%)`, name]}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="space-y-2 mt-5">
        {pieData.map((d, i) => (
          <div key={i} className="flex items-center justify-between py-2 px-3 rounded-lg" style={{
            background: BG,
            border: `2px solid ${INK}`,
          }}>
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="w-4 h-4 rounded flex-shrink-0" style={{ background: d.color, border: `1.5px solid ${INK}` }} />
              <span className="text-sm font-black truncate" style={{ color: INK }}>{d.name}</span>
            </div>
            <div className="flex items-baseline gap-1 ml-2">
              <span className="font-black text-lg" style={{ color: d.color, WebkitTextStroke: `1px ${INK}` }}>
                {Math.round(d.value / totalCount * 100)}
              </span>
              <span className="text-xs font-black" style={{ color: '#999' }}>%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ===== 推移ビュー =====
function HistoryView({ historyData, historyView, setHistoryView }) {
  const total = historyData.reduce((sum, d) => sum + d.count, 0);

  // 直近期間 vs その前の期間で比較
  const currentCount = historyData.length > 0 ? historyData[historyData.length - 1].count : 0;
  const previousCount = historyData.length > 1 ? historyData[historyData.length - 2].count : 0;
  const diff = currentCount - previousCount;
  const periodLabel = historyView === 'week' ? '先週' : '先月';
  const currentLabel = historyView === 'week' ? '今週' : '今月';

  // メッセージ判定
  let praiseMessage = null;
  if (previousCount > 0 && diff < 0) {
    // 減った！褒める
    const reduction = Math.abs(diff);
    const percent = Math.round((reduction / previousCount) * 100);
    if (percent >= 50) {
      praiseMessage = { emoji: '🎉', title: 'めっちゃ減ってる！', sub: `${periodLabel}より${reduction}回少ない（-${percent}%）`, color: GREEN };
    } else {
      praiseMessage = { emoji: '👏', title: 'いい感じ！', sub: `${periodLabel}より${reduction}回減ったよ（-${percent}%）`, color: GREEN };
    }
  } else if (previousCount > 0 && diff === 0 && currentCount > 0) {
    praiseMessage = { emoji: '🤔', title: 'キープ中', sub: `${periodLabel}と同じ回数だよ`, color: YELLOW };
  } else if (previousCount > 0 && diff > 0) {
    praiseMessage = { emoji: '💪', title: 'ちょっと増えちゃった', sub: `${periodLabel}より${diff}回多いよ。次こそ！`, color: PINK };
  } else if (previousCount === 0 && currentCount === 0 && historyData.length > 1) {
    praiseMessage = { emoji: '🌟', title: 'パーフェクト！', sub: `${currentLabel}も${periodLabel}もミスゼロ！`, color: GREEN };
  }

  return (
    <div className="p-6 relative" style={{
      background: '#FFF',
      border: `3px solid ${INK}`,
      borderRadius: '20px',
      boxShadow: `5px 5px 0 ${GREEN}`,
    }}>
      <div className="absolute -top-3 left-6 w-6 h-6" style={{ background: YELLOW, border: `2.5px solid ${INK}`, transform: 'rotate(45deg)' }} />

      <div className="flex items-end justify-between mb-5">
        <div>
          <h3 className="font-black text-2xl" style={{ color: INK, fontFamily: '"Arial Black", system-ui' }}>TREND.</h3>
          <p className="text-xs font-bold" style={{ color: '#666' }}>時系列で見てみよう</p>
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setHistoryView('week')}
            className="px-3 py-1 rounded-full text-xs font-black transition-transform active:scale-95"
            style={{
              background: historyView === 'week' ? INK : BG,
              color: historyView === 'week' ? '#FFF' : INK,
              border: `2px solid ${INK}`,
            }}
          >
            週
          </button>
          <button
            onClick={() => setHistoryView('month')}
            className="px-3 py-1 rounded-full text-xs font-black transition-transform active:scale-95"
            style={{
              background: historyView === 'month' ? INK : BG,
              color: historyView === 'month' ? '#FFF' : INK,
              border: `2px solid ${INK}`,
            }}
          >
            月
          </button>
        </div>
      </div>

      {total === 0 ? (
        <div className="text-center py-12">
          <div className="text-5xl mb-3">📅</div>
          <p className="font-black" style={{ color: '#999' }}>データがないよ</p>
        </div>
      ) : (
        <>
          {/* 褒め/応援メッセージ */}
          {praiseMessage && (
            <div className="mb-5 p-4 rounded-2xl flex items-center gap-3" style={{
              background: '#FFF',
              border: `2.5px solid ${INK}`,
              boxShadow: `4px 4px 0 ${praiseMessage.color}`,
            }}>
              <div className="text-3xl flex-shrink-0">{praiseMessage.emoji}</div>
              <div className="flex-1 min-w-0">
                <p className="font-black text-base" style={{ color: INK, lineHeight: 1.3 }}>
                  {praiseMessage.title}
                </p>
                <p className="text-xs font-bold mt-0.5" style={{ color: '#666' }}>
                  {praiseMessage.sub}
                </p>
              </div>
            </div>
          )}

          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={historyData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 4" stroke={`${INK}20`} vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fontWeight: 900, fill: INK }}
                  axisLine={{ stroke: INK, strokeWidth: 2.5 }}
                  tickLine={false}
                  angle={historyView === 'week' ? -25 : 0}
                  textAnchor={historyView === 'week' ? 'end' : 'middle'}
                  height={historyView === 'week' ? 50 : 30}
                  interval={0}
                />
                <YAxis
                  tick={{ fontSize: 10, fontWeight: 900, fill: '#999' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    background: INK,
                    border: `2px solid ${INK}`,
                    borderRadius: 8,
                    color: 'white',
                    fontWeight: 900,
                    fontSize: 12,
                  }}
                  itemStyle={{ color: 'white' }}
                  formatter={(value) => [`${value}回`, 'ミス']}
                  cursor={{ fill: '#FFFBE5' }}
                />
                <Bar dataKey="count" fill={PINK} stroke={INK} strokeWidth={2} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl" style={{ background: BG, border: `2.5px solid ${INK}` }}>
              <div className="text-[10px] font-black tracking-widest uppercase mb-0.5" style={{ color: '#999' }}>SUM</div>
              <div className="font-black" style={{
                color: PINK,
                fontSize: '28px',
                letterSpacing: '-0.04em',
                lineHeight: 1,
                fontFamily: '"Arial Black", system-ui',
                WebkitTextStroke: `1.2px ${INK}`,
              }}>{total}<span className="text-sm" style={{ WebkitTextStroke: '0' }}>回</span></div>
            </div>
            <div className="p-3 rounded-xl" style={{ background: BG, border: `2.5px solid ${INK}` }}>
              <div className="text-[10px] font-black tracking-widest uppercase mb-0.5" style={{ color: '#999' }}>
                AVG/{historyView === 'week' ? 'W' : 'M'}
              </div>
              <div className="font-black" style={{
                color: BLUE,
                fontSize: '28px',
                letterSpacing: '-0.04em',
                lineHeight: 1,
                fontFamily: '"Arial Black", system-ui',
                WebkitTextStroke: `1.2px ${INK}`,
              }}>
                {(total / historyData.length).toFixed(1)}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ===== モーダル =====
function Modal({ children, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ background: 'rgba(26, 26, 46, 0.5)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md p-6 relative"
        style={{
          background: '#FFF',
          border: `3px solid ${INK}`,
          borderRadius: '20px',
          boxShadow: `6px 6px 0 ${PINK}`,
        }}
        onClick={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-transform active:scale-95"
          style={{ background: BG, color: INK, border: `2.5px solid ${INK}` }}
        >
          <X size={16} strokeWidth={3} />
        </button>
        {children}
      </div>
    </div>
  );
}
