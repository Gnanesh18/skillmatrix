import { Brain, ArrowRight } from 'lucide-react';
import { Card, Button } from '../components/ui';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

export function AptitudeDashboard() {
  const navigate = useNavigate();

  return (
    <div className="py-8 space-y-8 pb-20">
      {/* Hero Section */}
      <section className="relative rounded-3xl overflow-hidden glass-panel border-neon-green/20">
        <div className="absolute inset-0 bg-gradient-to-r from-neon-green/10 to-transparent"></div>
        <div className="p-12 relative z-10 flex items-center justify-between">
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
              className="text-text-secondary text-lg mb-8"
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

      {/* Main Feature */}
      <section>
        <h2 className="text-2xl font-bold font-poppins mb-6">Available Tests</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card hoverGlow="green" className="flex flex-col h-full border border-dark-border bg-dark-card group">
            <div className="p-6 flex-1 flex flex-col">
              <div className="w-14 h-14 rounded-2xl bg-neon-green/10 flex items-center justify-center mb-6 border border-neon-green/20 group-hover:scale-110 transition-transform">
                <Brain className="w-7 h-7 text-neon-green" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Take AI Quiz</h3>
              <p className="text-text-secondary mb-8 flex-1">Challenge yourself with a 20-question AI-generated aptitude test covering logic, math, and data analysis.</p>
              <Button 
                variant="outline" 
                className="w-full justify-between group-hover:border-neon-green/50 group-hover:text-neon-green"
                onClick={() => navigate('/aptitude-quiz')}
              >
                Start Training
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </div>
          </Card>
        </div>
      </section>
    </div>
  );
}
