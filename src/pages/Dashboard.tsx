
import { FileText, Star, ArrowRight } from 'lucide-react';
import { Card, Button } from '../components/ui';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

export function Dashboard() {
  const navigate = useNavigate();
  const [topStrength, setTopStrength] = useState<string | null>(null);
  const [showQuizLevels, setShowQuizLevels] = useState(false);
  const [testCount, setTestCount] = useState(0);

  useEffect(() => {
    const data = localStorage.getItem('skillMatrix_strengths');
    if (data) {
      try {
        const parsed = JSON.parse(data);
        if (Object.keys(parsed).length > 0) {
          const sorted = Object.entries(parsed).sort((a: any, b: any) => b[1] - a[1]);
          setTopStrength(sorted[0][0]);
        }
      } catch (e) {
        console.error("Failed to parse strengths for dashboard preview");
      }
    }

    const history = localStorage.getItem('skillMatrix_testHistory');
    if (history) {
      try {
        const parsed = JSON.parse(history);
        setTestCount(parsed.length || 0);
      } catch (e) {
        setTestCount(0);
      }
    }
  }, []);

  return (
    <div className="py-8 space-y-8 pb-20">
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative"
      >
        <div className="mb-8">
          <p className="text-neon-green font-medium mb-2">Welcome back!</p>
          <h1 className="text-5xl font-bold font-poppins mb-4 tracking-tight">
            Your AI-Powered <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-text-secondary">Learning Companion</span>
          </h1>
          <p className="text-text-secondary text-lg max-w-xl">
            Personalized insights, smart roadmaps, and industry-ready career guidance.
          </p>
        </div>

        <Card hoverGlow="green" className="p-8 relative overflow-hidden w-full">
          <div className="relative z-10 max-w-3xl">
            <h2 className="text-2xl font-semibold mb-3">AI Intelligence Active</h2>
            <p className="text-text-secondary text-lg leading-relaxed">
              SkillMatrix continuously evaluates your assessment scores to dynamically update your personalized learning roadmaps and map your core strengths across the IT sector.
            </p>
          </div>
        </Card>
      </motion.div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* AI Skill Analysis Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card hoverGlow="green" className="h-full flex flex-col">
            <div className="w-14 h-14 rounded-2xl bg-neon-green/10 flex items-center justify-center mb-6 border border-neon-green/20">
              <FileText className="w-7 h-7 text-neon-green" />
            </div>
            <h3 className="text-xl font-semibold mb-3">AI Skill Analysis</h3>
            <p className="text-text-secondary mb-8 flex-1">
              Take a 20-question AI-powered test based on current IT trends to evaluate your skills.
            </p>
            
            {!showQuizLevels ? (
              <Button 
                variant="outline" 
                className="w-full justify-between group"
                onClick={() => setShowQuizLevels(true)}
              >
                Start AI Test
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            ) : (
              <div className="grid grid-cols-3 gap-2">
                <Button variant="outline" className="text-xs px-2" onClick={() => navigate('/quiz?difficulty=easy')}>Easy</Button>
                <Button variant="outline" className="text-xs px-2 border-neon-green/50 text-neon-green" onClick={() => navigate('/quiz?difficulty=medium')}>Medium</Button>
                <Button theme="red" className="text-xs px-2" onClick={() => navigate('/quiz?difficulty=hard')}>Hard</Button>
              </div>
            )}
          </Card>
        </motion.div>

        {/* Strengths Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card hoverGlow={testCount >= 5 ? "red" : "none"} className={`h-full flex flex-col ${testCount < 5 ? 'opacity-75 grayscale' : ''}`}>
            <div className="w-14 h-14 rounded-2xl bg-neon-green/10 flex items-center justify-center mb-6 border border-neon-green/20">
              <Star className="w-7 h-7 text-neon-green" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Topics You're Good At</h3>
            <p className="text-text-secondary mb-8 flex-1">
              {testCount >= 5 
                ? (topStrength ? `Your current strongest field is ${topStrength}. Click to view your full breakdown.` : "Discover the topics where you excel the most.") 
                : `Complete ${5 - testCount} more AI test${(5 - testCount) !== 1 ? 's' : ''} to unlock AI analysis of your strengths.`}
            </p>
            <Button 
              variant="outline" 
              className="w-full justify-between group"
              onClick={() => testCount >= 5 && navigate('/strengths')}
              disabled={testCount < 5}
            >
              {testCount >= 5 ? "View Strengths" : "Locked"}
              {testCount >= 5 && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            </Button>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
