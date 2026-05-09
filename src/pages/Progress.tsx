import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Activity, Star, Target, Brain, ArrowRight } from 'lucide-react';
import { Card, Button } from '../components/ui';
import { useNavigate } from 'react-router-dom';

type TestHistory = {
  attempt: number;
  score: number;
  rawScore: number;
  total: number;
  difficulty: string;
  date: string;
};

export function Progress() {
  const navigate = useNavigate();
  const [history, setHistory] = useState<TestHistory[]>([]);
  const [topStrength, setTopStrength] = useState<string | null>(null);

  useEffect(() => {
    // Load History
    const historyData = localStorage.getItem('skillMatrix_testHistory');
    let loadedHistory: TestHistory[] = [];
    if (historyData) {
      try {
        loadedHistory = JSON.parse(historyData);
        setHistory(loadedHistory);
      } catch (e) {
        console.error("Failed to parse history");
      }
    }

    // Load Strengths if >= 5 tests
    if (loadedHistory.length >= 5) {
      const strengthData = localStorage.getItem('skillMatrix_strengths');
      if (strengthData) {
        try {
          const parsed = JSON.parse(strengthData);
          if (Object.keys(parsed).length > 0) {
            const sorted = Object.entries(parsed).sort((a: any, b: any) => b[1] - a[1]);
            setTopStrength(sorted[0][0]);
          }
        } catch (e) {
          console.error("Failed to parse strengths");
        }
      }
    }
  }, []);

  const averageScore = history.length > 0 
    ? Math.round(history.reduce((acc, curr) => acc + curr.score, 0) / history.length) 
    : 0;

  const testsRemaining = Math.max(0, 5 - history.length);

  return (
    <div className="py-8 max-w-6xl mx-auto px-4 space-y-8">
      <div className="mb-10">
        <h1 className="text-3xl md:text-4xl font-bold font-poppins mb-2">Learning Progress</h1>
        <p className="text-text-secondary text-lg">Track your AI skill analysis performance over time.</p>
      </div>

      {/* Top Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-neon-green/10 flex items-center justify-center border border-neon-green/20">
              <Activity className="w-6 h-6 text-neon-green" />
            </div>
            <div>
              <p className="text-sm text-text-secondary font-medium uppercase tracking-wider">Tests Taken</p>
              <h2 className="text-3xl font-bold text-text-primary">{history.length}</h2>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-neon-green/10 flex items-center justify-center border border-neon-green/20">
              <Target className="w-6 h-6 text-neon-green" />
            </div>
            <div>
              <p className="text-sm text-text-secondary font-medium uppercase tracking-wider">Average Score</p>
              <h2 className="text-3xl font-bold text-text-primary">{averageScore}%</h2>
            </div>
          </div>
        </Card>

        <Card className="p-6 bg-gradient-to-br from-dark-800 to-dark-900 border-neon-green/30 relative overflow-hidden">
          <div className="absolute top-[-50%] right-[-10%] w-32 h-32 bg-neon-green/10 blur-[50px] rounded-full" />
          <div className="flex items-center gap-4 relative z-10">
            <div className="w-12 h-12 rounded-xl bg-neon-green/20 flex items-center justify-center border border-neon-green/40 shadow-[0_0_15px_rgba(var(--color-neon-green),0.2)]">
              <Star className="w-6 h-6 text-neon-green" />
            </div>
            <div>
              <p className="text-sm text-text-secondary font-medium uppercase tracking-wider">Strongest Field</p>
              {testsRemaining > 0 ? (
                <p className="text-lg font-medium text-text-muted mt-1">Locked ({testsRemaining} tests left)</p>
              ) : (
                <h2 className="text-xl font-bold text-neon-green mt-1">{topStrength || "Analyzing..."}</h2>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: History List */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-2xl font-bold font-poppins flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-neon-green" /> Test History
          </h2>
          
          {history.length === 0 ? (
            <Card className="p-12 text-center border-dashed border-dark-border bg-dark-800/50">
              <Brain className="w-12 h-12 text-text-muted mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Test Data Yet</h3>
              <p className="text-text-secondary mb-6 max-w-md mx-auto">Take your first AI Skill Analysis test to start tracking your performance and unlock your strongest field.</p>
              <Button onClick={() => navigate('/quiz')}>Take First Test</Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {[...history].reverse().map((test, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-neon-green/30 transition-colors">
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-semibold text-lg">Attempt #{test.attempt}</h3>
                        <span className="text-xs px-2 py-1 rounded bg-dark-900 border border-dark-border text-text-secondary uppercase">
                          {test.difficulty || "Medium"}
                        </span>
                      </div>
                      <p className="text-sm text-text-muted">
                        {new Date(test.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <p className="text-sm text-text-secondary">Raw Score</p>
                        <p className="font-medium">{test.rawScore} / {test.total}</p>
                      </div>
                      <div className="w-16 h-16 rounded-full flex items-center justify-center border-4 border-dark-900 border-t-neon-green border-r-neon-green bg-dark-900/50 shadow-[0_0_10px_rgba(var(--color-neon-green),0.1)]">
                        <span className="font-bold text-neon-green">{test.score}%</span>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Right Side: AI Analysis Panel */}
        <div className="space-y-6">
          <Card className="p-6 sticky top-24">
            <div className="w-12 h-12 rounded-xl bg-neon-green/10 flex items-center justify-center border border-neon-green/20 mb-4">
              <Brain className="w-6 h-6 text-neon-green" />
            </div>
            <h3 className="text-xl font-bold mb-2">AI Performance Analysis</h3>
            
            {testsRemaining > 0 ? (
              <>
                <p className="text-text-secondary mb-6 text-sm leading-relaxed">
                  The AI engine requires a minimum of 5 completed tests across various difficulties to accurately determine your strongest IT sector and generate a personalized roadmap.
                </p>
                
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-text-secondary">Progress</span>
                    <span className="text-neon-green font-medium">{history.length} / 5 Tests</span>
                  </div>
                  <div className="w-full h-2 bg-dark-900 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${(history.length / 5) * 100}%` }}
                      className="h-full bg-neon-green shadow-[0_0_10px_rgba(var(--color-neon-green),0.5)]"
                    />
                  </div>
                </div>
                
                <Button className="w-full flex justify-center items-center gap-2" onClick={() => navigate('/')}>
                  Take Another Test <ArrowRight className="w-4 h-4" />
                </Button>
              </>
            ) : (
              <>
                <p className="text-text-secondary mb-6 text-sm leading-relaxed">
                  Based on comprehensive analysis of your {history.length} test attempts, your dominant strength lies in <span className="text-neon-green font-semibold">{topStrength}</span>.
                </p>
                <div className="p-4 bg-dark-900/50 rounded-xl border border-dark-border mb-6">
                  <p className="text-sm text-text-muted mb-2">AI Recommendation</p>
                  <p className="text-sm text-text-primary">Focus your upcoming learning sessions on advanced architecture patterns within this field to maximize your career growth potential.</p>
                </div>
                <Button variant="outline" className="w-full border-neon-green/50 text-neon-green" onClick={() => navigate('/roadmaps')}>
                  View Roadmap
                </Button>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
