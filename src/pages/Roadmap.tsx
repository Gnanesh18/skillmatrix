import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Circle, Brain, AlertCircle } from 'lucide-react';
import { Card, Button } from '../components/ui';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { useNavigate } from 'react-router-dom';



type Step = {
  title: string;
  status: 'completed' | 'in-progress' | 'pending';
  desc: string;
  duration: string;
  challenges: string[];
};

export function Roadmap() {
  const navigate = useNavigate();
  const [roadmapSteps, setRoadmapSteps] = useState<Step[]>([]);
  const [overallChallenges, setOverallChallenges] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [topStrength, setTopStrength] = useState("Full Stack Development");
  const [hasQuizData, setHasQuizData] = useState(false);
  const [activePhaseIndex, setActivePhaseIndex] = useState<number>(0);

  useEffect(() => {
    // 1. Determine top strength
    let strength = "Full Stack Development";
    let hasData = false;
    
    const data = localStorage.getItem('skillMatrix_strengths');
    if (data) {
      try {
        const parsed = JSON.parse(data);
        if (Object.keys(parsed).length > 0) {
          const sorted = Object.entries(parsed).sort((a: any, b: any) => b[1] - a[1]);
          strength = sorted[0][0];
          hasData = true;
        }
      } catch (e) {
        console.error("Failed to parse strengths data");
      }
    }
    
    setTopStrength(strength);
    setHasQuizData(hasData);

    // Only generate roadmap if the strongest field is unlocked
    if (!hasData) {
      setIsLoading(false);
      return;
    }

    // 2. Load or Generate Roadmap
    const loadRoadmap = async () => {
      const cacheKey = `skillMatrix_roadmap_${strength.replace(/\s+/g, '_')}`;
      const cached = localStorage.getItem(cacheKey);
      
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          // Ensure cache matches the new schema (object with steps array)
          if (parsed && parsed.steps && Array.isArray(parsed.steps) && parsed.overallChallenges) {
            setRoadmapSteps(parsed.steps);
            setOverallChallenges(parsed.overallChallenges);
            setIsLoading(false);
            return;
          }
        } catch (e) {
          console.error("Cache corrupted, regenerating...");
        }
      }

      // Generate via Gemini
      setIsLoading(true);
      try {
        const prompt = `
          Generate a professional 4-step learning roadmap for a developer who wants to master "${strength}".
          Make the steps sequential. The first step should be 'completed', and the rest should be 'in-progress' or 'pending'. Do not lock any steps.
          
          Return the response STRICTLY as a JSON object. Do not include any markdown formatting or backticks.
          The object must have the following exact schema:
          {
            "overallChallenges": ["Overall challenge 1", "Overall challenge 2", "Overall challenge 3"],
            "steps": [
              {
                "title": "Short title of the milestone",
                "status": "Must be exactly 'completed', 'in-progress', or 'pending'",
                "desc": "A brief 1-sentence description of the skills to learn",
                "duration": "e.g., '2 weeks' or '1 month'",
                "challenges": ["AI predicted challenge 1", "AI predicted challenge 2", "AI predicted challenge 3"]
              }
            ]
          }
        `;

        const ai = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');
        const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });
        const result = await model.generateContent(prompt);
        let text = result.response.text();
        text = text.replace(/```json/gi, '').replace(/```/gi, '').trim();
        
        const parsedData = JSON.parse(text);
        if (parsedData && parsedData.steps && Array.isArray(parsedData.steps)) {
          setRoadmapSteps(parsedData.steps);
          setOverallChallenges(parsedData.overallChallenges || []);
          localStorage.setItem(cacheKey, JSON.stringify(parsedData));
        } else {
          throw new Error("Invalid format");
        }
      } catch (error) {
        console.error("Failed to generate roadmap:", error);
        // Fallback
        const fallbackSteps = [
          { title: `${strength} Basics`, status: "completed", desc: "Core fundamentals and principles.", duration: "2 weeks", challenges: ["Understanding core syntax", "Setting up development environment", "Debugging initial syntax errors"] },
          { title: "Advanced Concepts", status: "in-progress", desc: "Deep dive into industry standards.", duration: "3 weeks", challenges: ["Managing complex application state", "Optimizing performance", "Applying advanced design patterns"] },
          { title: "Architecture & Design", status: "pending", desc: "System design and scalability.", duration: "4 weeks", challenges: ["Designing scalable architectures", "Efficient database modeling", "Understanding microservices"] },
          { title: "Mastery & Certification", status: "pending", desc: "Preparation for professional certification.", duration: "1 month", challenges: ["Passing technical interviews", "Building production-ready apps", "Contributing to open source"] }
        ] as Step[];
        setRoadmapSteps(fallbackSteps);
        setOverallChallenges(["Staying motivated during complex topics", "Keeping up with rapidly changing technologies", "Balancing theory with practical application"]);
      } finally {
        setIsLoading(false);
      }
    };

    loadRoadmap();
  }, []);

  // --- Locked state: strongest field not yet unlocked ---
  if (!hasQuizData && !isLoading) {
    const history = JSON.parse(localStorage.getItem('skillMatrix_testHistory') || '[]');
    const testsLeft = Math.max(0, 5 - history.length);
    return (
      <div className="py-8 max-w-3xl mx-auto px-4">
        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-4xl font-bold font-poppins mb-2">Your Learning Roadmap</h1>
          <p className="text-text-secondary text-lg">Complete the AI Skill Analysis to unlock your personalized path.</p>
        </div>

        <div className="relative rounded-3xl overflow-hidden border border-dark-border bg-dark-card p-12 text-center">
          {/* Blurred placeholder rows */}
          <div className="absolute inset-0 flex flex-col justify-center gap-5 px-8 py-12 pointer-events-none select-none">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-dark-800 border border-dark-border shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 rounded-full bg-dark-800" style={{ width: `${70 - i * 10}%` }} />
                  <div className="h-3 rounded-full bg-dark-800/60" style={{ width: `${50 - i * 8}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Lock overlay */}
          <div className="relative z-10 backdrop-blur-sm py-8">
            <div className="w-20 h-20 rounded-full bg-dark-800 border border-dark-border flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold font-poppins mb-3">Roadmap Locked</h2>
            <p className="text-text-secondary mb-2 max-w-md mx-auto">
              Your personalized roadmap is generated once the AI identifies your strongest skill field.
            </p>
            <p className="text-text-muted text-sm mb-8">
              Take at least <span className="text-neon-green font-semibold">5 skill tests</span> to unlock.
              {history.length > 0 && (
                <span> You've completed <span className="text-neon-green font-semibold">{history.length}</span> so far — {testsLeft} more to go.</span>
              )}
            </p>

            {/* Progress bar */}
            {history.length > 0 && (
              <div className="max-w-xs mx-auto mb-8">
                <div className="flex justify-between text-xs text-text-muted mb-1">
                  <span>Progress</span>
                  <span>{history.length} / 5 Tests</span>
                </div>
                <div className="w-full h-2 bg-dark-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-neon-green shadow-[0_0_10px_rgba(74,222,128,0.5)] transition-all"
                    style={{ width: `${Math.min(100, (history.length / 5) * 100)}%` }}
                  />
                </div>
              </div>
            )}

            <button
              onClick={() => navigate('/quiz')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-neon-green/10 border border-neon-green/50 text-neon-green font-medium hover:bg-neon-green/20 hover:shadow-neon-green transition-all"
            >
              Take Skill Test →
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="relative mb-8">
          <div className="w-24 h-24 rounded-full border-4 border-neon-green/20 border-t-neon-green animate-spin"></div>
          <Brain className="w-10 h-10 text-neon-green absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <h2 className="text-2xl font-bold font-poppins mb-2 animate-pulse">Formulating AI Roadmap...</h2>
        <p className="text-text-secondary text-center max-w-md">Analyzing your top strength ({topStrength}) to generate a personalized path.</p>
      </div>
    );
  }

  return (
    <div className="py-8 max-w-6xl mx-auto px-4">
      <div className="mb-10 text-center">
        <h1 className="text-3xl md:text-4xl font-bold font-poppins mb-4">Your Personalized Learning Roadmap</h1>
        <p className="text-text-secondary max-w-2xl mx-auto mb-6 text-lg">
          Generated by AI to help you master <span className="text-neon-green font-semibold">{topStrength}</span>.
        </p>
        
        {!hasQuizData && (
          <div className="inline-flex items-center gap-2 bg-dark-800 border border-dark-border px-4 py-2 rounded-xl text-sm text-text-muted mb-4">
            <AlertCircle className="w-4 h-4 text-neon-green" />
            <span>This is a generic path. Take the AI Skill Analysis for a personalized one.</span>
            <Button onClick={() => navigate('/quiz')} variant="outline" className="ml-2 py-1 px-3 h-auto text-xs">
              Take Quiz
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mt-12">
        {/* Left Side: Roadmap Timeline */}
        <div className="relative">
          {/* Glowing Timeline Line */}
          <div className="absolute left-6 top-0 bottom-0 w-[2px] bg-dark-border hidden md:block">
            <div className="absolute top-0 bottom-1/2 w-full bg-neon-green shadow-neon-green"></div>
          </div>

          <div className="space-y-6">
            {roadmapSteps.map((step, i) => {
              const isActive = activePhaseIndex === i;
              return (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="relative md:pl-16"
                  onClick={() => setActivePhaseIndex(i)}
                >
                  {/* Timeline dot */}
                  <div className="hidden md:flex absolute left-[20px] top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-dark-900 border-2 border-dark-900 items-center justify-center z-10">
                    {step.status === 'completed' && <CheckCircle2 className="w-5 h-5 text-neon-green fill-neon-green/20" />}
                    {step.status === 'in-progress' && (
                      <div className="relative flex items-center justify-center">
                        <Circle className="w-4 h-4 text-neon-green animate-ping absolute" />
                        <Circle className="w-4 h-4 text-neon-green relative z-10" />
                      </div>
                    )}
                    {step.status === 'pending' && <Circle className="w-4 h-4 text-text-muted" />}
                  </div>

                  <Card 
                    hoverGlow="green"
                    className={`relative overflow-hidden cursor-pointer transition-all duration-300 ${isActive ? 'ring-2 ring-neon-green shadow-[0_0_20px_rgba(var(--color-neon-green),0.15)] bg-dark-800' : ''}`}
                  >
                    {step.status === 'in-progress' && (
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-neon-green/50 to-neon-green"></div>
                    )}
                    
                    <div className="flex flex-col justify-between items-start gap-4 p-2">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className={`text-xl font-semibold ${isActive ? 'text-neon-green' : ''}`}>{step.title}</h3>
                          <span className="text-xs px-2 py-1 rounded-md bg-dark-900 text-text-secondary border border-dark-border shrink-0">{step.duration}</span>
                        </div>
                        <p className="text-text-secondary text-sm">{step.desc}</p>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right Side: AI Predicted Challenges */}
        <div className="lg:sticky lg:top-24 h-fit space-y-6">
          {overallChallenges.length > 0 && (
            <Card className="p-6 border-neon-green/10 bg-dark-800/50 backdrop-blur-xl">
              <h3 className="text-lg font-bold mb-4 text-text-primary">Overall {topStrength} Challenges</h3>
              <ul className="space-y-3">
                {overallChallenges.map((challenge, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-text-secondary">
                    <span className="text-neon-green mt-0.5">•</span>
                    {challenge}
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card className="p-8 border-neon-green/20 bg-dark-800/80 backdrop-blur-xl">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-neon-green/10 flex items-center justify-center border border-neon-green/30">
                <Brain className="w-5 h-5 text-neon-green" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Phase Challenges</h2>
                <p className="text-sm text-text-secondary">Analysis for: <span className="text-text-primary font-medium">{roadmapSteps[activePhaseIndex]?.title}</span></p>
              </div>
            </div>
            
            <div className="space-y-4">
              {roadmapSteps[activePhaseIndex]?.challenges?.map((challenge, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="flex items-start gap-3 p-4 rounded-xl bg-dark-900/50 border border-dark-border hover:border-neon-green/30 transition-colors"
                >
                  <AlertCircle className="w-5 h-5 text-neon-green shrink-0 mt-0.5" />
                  <p className="text-text-primary text-sm leading-relaxed">{challenge}</p>
                </motion.div>
              ))}
            </div>
            
            
          </Card>
        </div>
      </div>
    </div>
  );
}
