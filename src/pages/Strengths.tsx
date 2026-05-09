import { useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Trophy, ArrowRight, Brain, AlertCircle, RefreshCw } from 'lucide-react';
import { Card, Button } from '../components/ui';
import { useNavigate } from 'react-router-dom';

type StrengthsData = Record<string, number>;

export function Strengths() {
  const navigate = useNavigate();
  
  // Read synchronously to prevent initial render crashes
  const [strengths] = useState<[string, number][]>(() => {
    const data = localStorage.getItem('skillMatrix_strengths');
    if (data) {
      try {
        const parsed: StrengthsData = JSON.parse(data);
        if (Object.keys(parsed).length > 0) {
          return Object.entries(parsed).sort((a, b) => b[1] - a[1]);
        }
      } catch (e) {
        console.error("Failed to parse strengths data");
      }
    }
    return [];
  });

  const hasTakenQuiz = strengths.length > 0;

  if (!hasTakenQuiz) {
    return (
      <div className="py-20 flex flex-col items-center justify-center min-h-[60vh] text-center max-w-xl mx-auto">
        <div className="w-24 h-24 rounded-full bg-neon-green/10 border border-neon-green/20 flex items-center justify-center mb-8 relative">
          <div className="absolute inset-0 bg-neon-green/20 blur-[30px] rounded-full"></div>
          <AlertCircle className="w-10 h-10 text-neon-green relative z-10" />
        </div>
        <h1 className="text-3xl font-bold font-poppins mb-4">No Data Available Yet</h1>
        <p className="text-text-secondary text-lg mb-8">
          We need to analyze your skills before we can identify your strengths! Take the AI Skill Analysis quiz to generate your personalized IT profile.
        </p>
        <Button onClick={() => navigate('/quiz')} className="flex items-center gap-2 group">
          <Brain className="w-5 h-5" />
          Take AI Skill Analysis
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    );
  }

  const topStrength = strengths[0];
  const maxPossibleScore = 20; // Assuming 20 questions total

  return (
    <div className="py-8 space-y-8 pb-20 max-w-5xl mx-auto">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden glass-panel border-neon-green/20">
        <div className="absolute inset-0 bg-gradient-to-br from-neon-green/10 via-transparent to-transparent"></div>
        <div className="p-10 relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neon-green/10 border border-neon-green/20 text-neon-green text-sm font-medium mb-4"
            >
              <Trophy className="w-4 h-4" />
              Your Top Field
            </motion.div>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-4xl md:text-5xl font-bold font-poppins mb-4 text-transparent bg-clip-text bg-gradient-to-r from-white to-text-secondary"
            >
              {topStrength[0]}
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-text-secondary text-lg max-w-xl"
            >
              Based on your recent AI Skill Analysis, you have demonstrated exceptional proficiency in this sector of Information Technology.
            </motion.p>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex-shrink-0 text-center p-6 rounded-3xl bg-dark-800 border border-dark-border"
          >
            <div className="text-5xl font-bold text-neon-green mb-2">{topStrength[1]}</div>
            <div className="text-sm text-text-secondary uppercase tracking-wider font-semibold">Correct Answers</div>
          </motion.div>
        </div>
      </section>

      {/* Breakdown */}
      <section>
        <h2 className="text-2xl font-bold font-poppins mb-6">Complete Skill Profile</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {strengths.map(([category, score], index) => {
            const isTop = index === 0;
            return (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card 
                  hoverGlow={isTop ? "red" : "none"} 
                  className={`flex items-center p-6 ${isTop ? 'border-neon-green/30 bg-neon-green/5' : ''}`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 ${isTop ? 'bg-neon-green/20 text-neon-green' : 'bg-dark-700 text-text-secondary border border-dark-border'}`}>
                    {isTop ? <Trophy className="w-6 h-6" /> : <Star className="w-5 h-5" />}
                  </div>
                  <div className="flex-1">
                    <h3 className={`text-lg font-semibold ${isTop ? 'text-white' : 'text-text-secondary'}`}>{category}</h3>
                    <div className="w-full bg-dark-800 h-2 rounded-full mt-2 overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${(score / maxPossibleScore) * 100}%` }}
                        className={`h-full ${isTop ? 'bg-neon-green shadow-neon-green' : 'bg-text-muted'}`}
                      />
                    </div>
                  </div>
                  <div className={`ml-6 text-2xl font-bold ${isTop ? 'text-neon-green' : 'text-text-muted'}`}>
                    {score}
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </section>
      
      <div className="flex justify-center pt-8">
        <Button onClick={() => navigate('/quiz')} variant="outline" className="flex items-center gap-2 group">
          <RefreshCw className="w-4 h-4" />
          Retake AI Analysis
        </Button>
      </div>
    </div>
  );
}
