import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, Target, ArrowRight, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Card, Button } from '../components/ui';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { useNavigate } from 'react-router-dom';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

type Question = {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  category?: string;
};

export function AptitudeQuiz() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    generateQuiz();
  }, []);

  const generateQuiz = async () => {
    setIsLoading(true);
    setQuestions([]);
    setCurrentIndex(0);
    setScore(0);
    setIsCompleted(false);

    try {
      const allTopics = ["Numerical Reasoning", "Logical Reasoning", "Data Interpretation", "Pattern Recognition", "Abstract Reasoning", "Quantitative Aptitude", "Critical Thinking"];
      const randomTopics = allTopics.sort(() => 0.5 - Math.random()).slice(0, 3);
      
      const prompt = `
        Generate a professional aptitude and logical reasoning test with exactly 20 questions.
        To ensure maximum variety, focus specifically on these topics: ${randomTopics.join(', ')}.
        Do NOT just use standard textbook questions. Generate highly randomized, unique, and challenging questions. (Generation Seed: ${Math.random()}).
        All 20 questions should be purely focused on logic, math, and data interpretation. Do not include any technical or coding questions.
        
        Return the response STRICTLY as a JSON array of objects. Do not include any markdown formatting or backticks.
        Each object must have the following exact schema:
        {
          "question": "The question text",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": "The exact string from the options array that is correct",
          "explanation": "A short 1 sentence explanation of why it is correct"
        }
      `;

      const result = await model.generateContent(prompt);
      let text = result.response.text();
      // Clean up markdown code blocks if the model still includes them
      text = text.replace(/```json/gi, '').replace(/```/gi, '').trim();
      
      const parsedData = JSON.parse(text) as Question[];
      if (parsedData && Array.isArray(parsedData)) {
        setQuestions(parsedData);
      } else {
        throw new Error("Invalid format");
      }
    } catch (error) {
      console.error("Failed to generate quiz:", error);
      // Fallback data in case of parsing error or quota limits
      setQuestions([
        { question: "Look at this series: 2, 1, (1/2), (1/4), ... What number should come next?", options: ["(1/3)", "(1/8)", "(2/8)", "(1/16)"], correctAnswer: "(1/8)", explanation: "This is a simple division series; each number is one-half of the previous number.", category: "Aptitude" },
        { question: "If all Zlorps are Flarps, and some Flarps are Glarps, what can be definitively concluded?", options: ["Some Zlorps are Glarps", "All Flarps are Zlorps", "It is possible that no Zlorps are Glarps", "All Glarps are Flarps"], correctAnswer: "It is possible that no Zlorps are Glarps", explanation: "The intersection of Flarps and Glarps does not necessarily overlap with the subset of Zlorps.", category: "Aptitude" },
        { question: "Odometer is to mileage as compass is to:", options: ["Speed", "Hiking", "Needle", "Direction"], correctAnswer: "Direction", explanation: "An odometer is used to measure mileage, just as a compass is used to determine direction.", category: "Aptitude" },
        { question: "Which word does NOT belong with the others?", options: ["Leopard", "Cougar", "Elephant", "Lion"], correctAnswer: "Elephant", explanation: "A leopard, cougar, and lion all belong to the feline family, while an elephant does not.", category: "Aptitude" },
        { question: "Look at this series: 7, 10, 8, 11, 9, 12, ... What number should come next?", options: ["7", "10", "12", "13"], correctAnswer: "10", explanation: "This is a simple alternating addition and subtraction series. First, 3 is added, then 2 is subtracted.", category: "Aptitude" },
        { question: "Window is to pane as book is to:", options: ["Novel", "Glass", "Cover", "Page"], correctAnswer: "Page", explanation: "A window is made up of panes, and a book is made up of pages.", category: "Aptitude" },
        { question: "If 'A' is the son of 'B' and 'B' is the sister of 'C', how is 'A' related to 'C'?", options: ["Nephew", "Uncle", "Brother", "Cousin"], correctAnswer: "Nephew", explanation: "Since A is the son of B, and B is C's sister, A is C's nephew.", category: "Aptitude" },
        { question: "What comes next in the sequence: A, C, F, J, O, ...?", options: ["T", "U", "V", "S"], correctAnswer: "U", explanation: "The sequence increases by +2 (A to C), +3 (C to F), +4 (F to J), +5 (J to O), so the next is +6, making it U.", category: "Aptitude" },
        { question: "Which fraction is the largest?", options: ["3/4", "7/8", "4/5", "5/6"], correctAnswer: "7/8", explanation: "Converted to decimals: 3/4=0.75, 7/8=0.875, 4/5=0.8, 5/6≈0.833. 7/8 is the largest.", category: "Aptitude" },
        { question: "A train travels 60 miles in 1.5 hours. At this speed, how far will it travel in 4 hours?", options: ["160 miles", "240 miles", "120 miles", "200 miles"], correctAnswer: "160 miles", explanation: "The speed is 60/1.5 = 40 mph. In 4 hours, it will travel 40 * 4 = 160 miles.", category: "Aptitude" },
        { question: "If 5 machines take 5 minutes to make 5 widgets, how long would it take 100 machines to make 100 widgets?", options: ["100 minutes", "5 minutes", "20 minutes", "50 minutes"], correctAnswer: "5 minutes", explanation: "Each machine takes 5 minutes to make 1 widget. Thus, 100 machines working simultaneously take 5 minutes.", category: "Aptitude" },
        { question: "SCD, TEF, UGH, ____, WKL", options: ["CMN", "UJI", "VIJ", "IJT"], correctAnswer: "VIJ", explanation: "The first letters follow alphabetical order (S, T, U, V, W). The remaining letters are consecutive alphabets (CD, EF, GH, IJ, KL).", category: "Aptitude" },
        { question: "Re-arrange the letters 'CIFAICP' to form the name of an ocean. What is the last letter?", options: ["C", "F", "P", "A"], correctAnswer: "C", explanation: "The rearranged word is PACIFIC, ending with C.", category: "Aptitude" },
        { question: "A bat and a ball cost $1.10 in total. The bat costs $1.00 more than the ball. How much does the ball cost?", options: ["$0.10", "$0.05", "$1.00", "$0.01"], correctAnswer: "$0.05", explanation: "Bat + Ball = $1.10. Bat = Ball + $1.00. So, (Ball + $1.00) + Ball = $1.10. 2 * Ball = $0.10. Ball = $0.05.", category: "Aptitude" },
        { question: "A farmer has 17 sheep, and all but 9 die. How many are left?", options: ["8", "17", "0", "9"], correctAnswer: "9", explanation: "The question states 'all but 9 die', so 9 are left.", category: "Aptitude" },
        { question: "Which number is the odd one out? 9, 16, 25, 36, 42, 49", options: ["9", "42", "25", "36"], correctAnswer: "42", explanation: "All the other numbers are perfect squares (3^2, 4^2, etc.), while 42 is not.", category: "Aptitude" },
        { question: "If 3x + 7 = 22, what is the value of x?", options: ["3", "5", "15", "7"], correctAnswer: "5", explanation: "Subtract 7 from both sides to get 3x = 15, then divide by 3 to get x = 5.", category: "Aptitude" },
        { question: "Which of the following logically completes the pattern? 1, 4, 9, 16, 25, ...", options: ["30", "35", "36", "49"], correctAnswer: "36", explanation: "The sequence is the squares of integers: 1^2, 2^2, 3^2, 4^2, 5^2, so the next is 6^2 = 36.", category: "Aptitude" },
        { question: "If it takes 2 hours to paint a wall with 3 painters, how long will it take 6 painters to paint the same wall?", options: ["1 hour", "4 hours", "2 hours", "30 minutes"], correctAnswer: "1 hour", explanation: "Doubling the number of painters halves the time required.", category: "Aptitude" },
        { question: "A shop gives a 20% discount on a $50 item. What is the final price?", options: ["$40", "$30", "$10", "$45"], correctAnswer: "$40", explanation: "20% of $50 is $10. Subtracting the discount gives $50 - $10 = $40.", category: "Aptitude" }
      ].sort(() => 0.5 - Math.random()));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
    setIsAnswered(true);
    
    if (option === questions[currentIndex].correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsCompleted(true);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="relative mb-8">
          <div className="w-24 h-24 rounded-full border-4 border-neon-green/20 border-t-neon-green animate-spin"></div>
          <Brain className="w-10 h-10 text-neon-green absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <h2 className="text-2xl font-bold font-poppins mb-2 animate-pulse">Formulating Aptitude Test...</h2>
        <p className="text-text-secondary text-center max-w-md">Generating 20 challenging logical reasoning and aptitude questions to test your problem-solving skills.</p>
      </div>
    );
  }

  if (isCompleted) {
    const percentage = Math.round((score / questions.length) * 100);
    const isReady = percentage >= 70;

    return (
      <div className="py-12 max-w-3xl mx-auto">
        <Card className="text-center p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-neon-green/10 blur-[100px] rounded-full" />
          <Target className="w-20 h-20 text-neon-green mx-auto mb-6" />
          <h2 className="text-4xl font-bold font-poppins mb-4">AptiCheck Complete!</h2>
          
          <div className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-neon-green to-white mb-2">
            {percentage}%
          </div>
          <p className="text-xl text-text-secondary mb-8">
            You scored {score} out of {questions.length}.
          </p>

          <div className={`text-2xl font-bold font-poppins mb-10 px-6 py-4 rounded-2xl border inline-block ${isReady ? 'text-green-500 border-green-500/30 bg-green-500/10' : 'text-neon-green border-neon-green/30 bg-neon-green/10'}`}>
            {isReady ? "You are Ready! 🚀" : "You still need training. 📚"}
          </div>

          <div className="flex gap-4 justify-center">
            <Button onClick={() => navigate('/aptitude')} variant="outline">Back to Dashboard</Button>
            <Button onClick={generateQuiz} className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4" /> Retake Test
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  return (
    <div className="py-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold font-poppins">AptiCheck</h1>
          <p className="text-text-secondary">Question {currentIndex + 1} of {questions.length}</p>
        </div>
        <div className="text-xl font-bold text-neon-green bg-neon-green/10 px-4 py-2 rounded-xl border border-neon-green/20">
          Score: {score}
        </div>
      </div>

      <div className="w-full bg-dark-800 h-2 rounded-full mb-10 overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${((currentIndex) / questions.length) * 100}%` }}
          className="h-full bg-neon-green shadow-neon-green"
        />
      </div>

      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
      >
        <Card className="mb-8">
          <h2 className="text-xl font-medium mb-8 leading-relaxed">{currentQ.question}</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQ.options.map((option, idx) => {
              const isSelected = selectedOption === option;
              const isCorrect = option === currentQ.correctAnswer;
              
              let btnClass = "text-left h-auto py-4 px-6 border-2 border-dark-border bg-dark-800 hover:border-neon-green/50 hover:bg-dark-700 transition-all rounded-2xl";
              
              if (isAnswered) {
                if (isCorrect) {
                  btnClass = "text-left h-auto py-4 px-6 border-2 border-neon-green bg-neon-green/10 text-neon-green rounded-2xl";
                } else if (isSelected && !isCorrect) {
                  btnClass = "text-left h-auto py-4 px-6 border-2 border-red-500/50 bg-red-500/10 text-red-400 rounded-2xl opacity-70";
                } else {
                  btnClass = "text-left h-auto py-4 px-6 border-2 border-dark-border bg-dark-800 opacity-50 rounded-2xl";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(option)}
                  disabled={isAnswered}
                  className={btnClass}
                >
                  <div className="flex items-start justify-between">
                    <span>{option}</span>
                    {isAnswered && isCorrect && <CheckCircle2 className="w-5 h-5 shrink-0" />}
                  </div>
                </button>
              );
            })}
          </div>
        </Card>

        {isAnswered && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card hoverGlow="none" className="bg-neon-green/5 border-neon-green/20 mb-8 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div>
                <h3 className="text-neon-green font-semibold mb-1">Explanation</h3>
                <p className="text-text-secondary">{currentQ.explanation}</p>
              </div>
              <Button onClick={handleNext} className="shrink-0 flex items-center gap-2 group">
                {currentIndex === questions.length - 1 ? 'View Results' : 'Next Question'} 
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
