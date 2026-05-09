import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, Button } from '../components/ui';
import { Target, Activity, Brain, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

type QuizHistory = {
  attempt: number;
  score: number;
  rawScore: number;
  total: number;
  date: string;
};

export function Admin() {
  const navigate = useNavigate();
  const [history, setHistory] = useState<QuizHistory[]>([]);

  useEffect(() => {
    const data = localStorage.getItem('skillMatrixHistory');
    if (data) {
      try {
        setHistory(JSON.parse(data));
      } catch (e) {
        console.error("Failed to parse history");
      }
    }
  }, []);

  const totalTries = history.length;
  const recentScore = totalTries > 0 ? history[totalTries - 1].score : 0;
  const avgScore = totalTries > 0 ? Math.round(history.reduce((acc, curr) => acc + curr.score, 0) / totalTries) : 0;

  const chartData = history.map((item) => ({
    name: `Attempt ${item.attempt}`,
    score: item.score
  }));

  if (totalTries === 0) {
    return (
      <div className="py-20 flex flex-col items-center justify-center min-h-[60vh] text-center max-w-xl mx-auto">
        <div className="w-24 h-24 rounded-full bg-neon-green/10 border border-neon-green/20 flex items-center justify-center mb-8 relative">
          <Activity className="w-10 h-10 text-neon-green relative z-10" />
        </div>
        <h1 className="text-3xl font-bold font-poppins mb-4">No Performance Data Yet</h1>
        <p className="text-text-secondary text-lg mb-8">
          You haven't taken any AI Skill Analysis tests yet. Complete your first test to unlock your performance reports and graphs!
        </p>
        <Button onClick={() => navigate('/quiz')} className="flex items-center gap-2 group">
          <Brain className="w-5 h-5" />
          Start AI Skill Analysis
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    );
  }

  return (
    <div className="py-8 space-y-8 pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-poppins mb-2">Performance Reports</h1>
        <p className="text-text-secondary">Track your AI Skill Analysis scores and progress over time.</p>
      </div>

      {/* Dynamic Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-neon-green/5 blur-2xl rounded-full" />
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="w-10 h-10 rounded-xl bg-dark-800 border border-dark-border flex items-center justify-center">
              <Activity className="w-5 h-5 text-neon-green" />
            </div>
          </div>
          <h3 className="text-text-secondary text-sm font-medium mb-1 relative z-10">Total Quiz Attempts</h3>
          <p className="text-4xl font-bold font-poppins relative z-10">{totalTries}</p>
        </Card>

        <Card className="flex flex-col relative overflow-hidden border-neon-green/30 bg-neon-green/5">
          <div className="absolute top-0 right-0 w-24 h-24 bg-neon-green/10 blur-2xl rounded-full" />
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="w-10 h-10 rounded-xl bg-neon-green/20 border border-neon-green/30 flex items-center justify-center">
              <Target className="w-5 h-5 text-neon-green" />
            </div>
            <span className="text-xs font-medium text-neon-green bg-neon-green/10 px-2 py-1 rounded-md border border-neon-green/20">
              Latest
            </span>
          </div>
          <h3 className="text-neon-green text-sm font-medium mb-1 relative z-10">Recent Score</h3>
          <p className="text-4xl font-bold font-poppins relative z-10 text-neon-green">{recentScore}%</p>
        </Card>

        <Card className="flex flex-col relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-neon-green/5 blur-2xl rounded-full" />
          <div className="flex justify-between items-start mb-4 relative z-10">
            <div className="w-10 h-10 rounded-xl bg-dark-800 border border-dark-border flex items-center justify-center">
              <Brain className="w-5 h-5 text-neon-green" />
            </div>
          </div>
          <h3 className="text-text-secondary text-sm font-medium mb-1 relative z-10">Average Score</h3>
          <p className="text-4xl font-bold font-poppins relative z-10">{avgScore}%</p>
        </Card>
      </div>

      {/* Dynamic Chart */}
      <Card>
        <h3 className="text-xl font-semibold font-poppins mb-6 flex items-center gap-2">
          <Activity className="w-5 h-5 text-neon-green" /> 
          Performance History
        </h3>
        <div className="h-[400px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-neon-green)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--color-neon-green)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-dark-border)" vertical={false} />
              <XAxis dataKey="name" stroke="var(--color-text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} stroke="var(--color-text-secondary)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}%`} />
              <Tooltip 
                contentStyle={{ backgroundColor: 'var(--color-dark-800)', borderColor: 'var(--color-dark-border)', borderRadius: '12px' }}
                itemStyle={{ color: 'var(--color-neon-green)' }}
                formatter={(value: any) => [`${value}%`, 'Score']}
              />
              <Area 
                type="monotone" 
                dataKey="score" 
                stroke="var(--color-neon-green)" 
                strokeWidth={3} 
                fillOpacity={1} 
                fill="url(#colorScore)" 
                activeDot={{ r: 6, fill: 'var(--color-neon-green)', stroke: 'var(--color-dark-900)', strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
