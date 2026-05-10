import { useState, useEffect } from 'react';
import { Brain, ArrowRight, Search, TrendingUp, Target, Activity } from 'lucide-react';
import { Card, Button } from '../components/ui';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';

type TestHistory = {
  attempt: number;
  score: number;
  rawScore: number;
  total: number;
  difficulty: string;
  date: string;
  topic?: string;
  type?: string;
};

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'] as const;
type Difficulty = typeof DIFFICULTIES[number];

const DIFFICULTY_COLORS: Record<Difficulty, string> = {
  Easy: 'text-green-400 border-green-400/50 bg-green-400/10',
  Medium: 'text-yellow-400 border-yellow-400/50 bg-yellow-400/10',
  Hard: 'text-red-400 border-red-400/50 bg-red-400/10',
};

const DIFFICULTY_ACTIVE: Record<Difficulty, string> = {
  Easy: 'text-green-400 border-green-400 bg-green-400/20 shadow-[0_0_12px_rgba(74,222,128,0.3)]',
  Medium: 'text-yellow-400 border-yellow-400 bg-yellow-400/20 shadow-[0_0_12px_rgba(250,204,21,0.3)]',
  Hard: 'text-red-400 border-red-400 bg-red-400/20 shadow-[0_0_12px_rgba(248,113,113,0.3)]',
};

// Custom tooltip for the chart
function CustomTooltip({ active, payload, label }: any) {
  if (active && payload && payload.length) {
    const d = payload[0].payload;
    return (
      <div className="bg-dark-800 border border-dark-border rounded-xl p-3 shadow-lg text-sm">
        <p className="text-text-muted mb-1">Attempt #{label}</p>
        {d.topic && <p className="text-neon-green font-medium mb-1">{d.topic}</p>}
        <p className="text-text-primary font-bold">{payload[0].value}%</p>
        <p className="text-text-muted text-xs">{d.difficulty} · {d.rawScore}/{d.total}</p>
      </div>
    );
  }
  return null;
}

export function AptitudeDashboard() {
  const navigate = useNavigate();
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [aptiHistory, setAptiHistory] = useState<TestHistory[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('skillMatrix_testHistory');
      if (raw) {
        const all: TestHistory[] = JSON.parse(raw);
        // Filter only aptitude entries
        const apti = all.filter(h => h.type === 'aptitude' || h.difficulty !== undefined);
        setAptiHistory(apti);
      }
    } catch (e) {
      console.error('Failed to load aptitude history', e);
    }
  }, []);

  const avgScore = aptiHistory.length > 0
    ? Math.round(aptiHistory.reduce((s, h) => s + h.score, 0) / aptiHistory.length)
    : 0;

  const bestScore = aptiHistory.length > 0
    ? Math.max(...aptiHistory.map(h => h.score))
    : 0;

  const chartData = aptiHistory.map((h, i) => ({
    attempt: i + 1,
    score: h.score,
    topic: h.topic,
    difficulty: h.difficulty,
    rawScore: h.rawScore,
    total: h.total,
  }));

  const handleStart = () => {
    const params = new URLSearchParams();
    if (topic.trim()) params.set('topic', topic.trim());
    params.set('difficulty', difficulty);
    navigate(`/aptitude-quiz?${params.toString()}`);
  };

  return (
    <div className="py-8 space-y-8 pb-20">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden glass-panel border-neon-green/20">
        <div className="absolute inset-0 bg-gradient-to-r from-neon-green/10 to-transparent"></div>
        <div className="p-10 relative z-10 flex items-center justify-between">
          <div className="max-w-2xl">
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-bold font-poppins mb-4"
            >
              Master Your <span className="text-neon-green">AptiCheck</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-text-secondary text-lg"
            >
              Test and improve your logical reasoning, data interpretation, and problem-solving skills with our AI-powered AptiCheck module.
            </motion.p>
          </div>
          <div className="hidden lg:block relative">
            <div className="w-48 h-48 bg-neon-green/10 rounded-full blur-[50px] absolute inset-0"></div>
            <Brain className="w-32 h-32 text-neon-green relative z-10 opacity-80" />
          </div>
        </div>
      </section>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-neon-green/10 flex items-center justify-center border border-neon-green/20">
              <Activity className="w-5 h-5 text-neon-green" />
            </div>
            <div>
              <p className="text-xs text-text-secondary uppercase tracking-wider font-medium">Tests Taken</p>
              <h3 className="text-2xl font-bold">{aptiHistory.length}</h3>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-neon-green/10 flex items-center justify-center border border-neon-green/20">
              <Target className="w-5 h-5 text-neon-green" />
            </div>
            <div>
              <p className="text-xs text-text-secondary uppercase tracking-wider font-medium">Avg Score</p>
              <h3 className="text-2xl font-bold">{avgScore}%</h3>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-neon-green/10 flex items-center justify-center border border-neon-green/20">
              <TrendingUp className="w-5 h-5 text-neon-green" />
            </div>
            <div>
              <p className="text-xs text-text-secondary uppercase tracking-wider font-medium">Best Score</p>
              <h3 className="text-2xl font-bold">{bestScore}%</h3>
            </div>
          </div>
        </Card>
      </div>

      {/* Growth Graph */}
      <section>
        <h2 className="text-2xl font-bold font-poppins mb-4 flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-neon-green" />
          Your Growth
        </h2>
        <Card className="p-6">
          {aptiHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center">
              <Brain className="w-10 h-10 text-text-muted mb-3" />
              <p className="text-text-secondary font-medium">No aptitude tests taken yet.</p>
              <p className="text-text-muted text-sm mt-1">Complete your first test to see your growth chart here.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis
                  dataKey="attempt"
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  label={{ value: 'Attempt', position: 'insideBottom', offset: -2, fill: 'rgba(255,255,255,0.3)', fontSize: 11 }}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={70} stroke="rgba(74,222,128,0.3)" strokeDasharray="4 4" label={{ value: 'Ready (70%)', fill: 'rgba(74,222,128,0.5)', fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="score"
                  stroke="#4ade80"
                  strokeWidth={2.5}
                  dot={{ fill: '#4ade80', r: 4, strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: '#4ade80', stroke: 'rgba(74,222,128,0.4)', strokeWidth: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>
      </section>

      {/* Start Quiz Card */}
      <section>
        <h2 className="text-2xl font-bold font-poppins mb-6">Start a New Test</h2>
        <Card hoverGlow="green" className="flex flex-col border border-dark-border bg-dark-card">
          <div className="p-6 space-y-6">
            <div className="flex items-center gap-4 mb-2">
              <div className="w-14 h-14 rounded-2xl bg-neon-green/10 flex items-center justify-center border border-neon-green/20">
                <Brain className="w-7 h-7 text-neon-green" />
              </div>
              <div>
                <h3 className="text-xl font-semibold">Take AI Quiz</h3>
                <p className="text-text-secondary text-sm">20 AI-generated questions tailored to your topic and difficulty.</p>
              </div>
            </div>

            {/* Topic Search Bar */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-secondary">
                Your Known Topic <span className="text-text-muted font-normal">(optional — leave blank for random)</span>
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="e.g. Probability, Syllogisms, Data Interpretation..."
                  className="w-full pl-10 pr-4 py-3 bg-dark-800/70 border border-dark-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:ring-1 focus:ring-neon-green focus:border-neon-green transition-colors text-sm"
                />
              </div>
            </div>

            {/* Difficulty Pills */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-text-secondary">Difficulty Level</label>
              <div className="flex gap-3">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d}
                    onClick={() => setDifficulty(d)}
                    className={`px-5 py-2 rounded-xl border font-medium text-sm transition-all duration-200 ${
                      difficulty === d ? DIFFICULTY_ACTIVE[d] : DIFFICULTY_COLORS[d] + ' opacity-60 hover:opacity-90'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            {/* Start Button */}
            <Button
              className="w-full justify-between group"
              onClick={handleStart}
            >
              <span>
                {topic.trim()
                  ? `Start "${topic.trim()}" — ${difficulty}`
                  : `Start Training — ${difficulty}`}
              </span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
