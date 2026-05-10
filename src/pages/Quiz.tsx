import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Brain, Target, ArrowRight, RefreshCw, CheckCircle2 } from 'lucide-react';
import { Card, Button } from '../components/ui';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { useNavigate, useLocation } from 'react-router-dom';


type Question = {
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  category: string;
};

export function Quiz() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [categoryScores, setCategoryScores] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);

  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const difficulty = searchParams.get('difficulty') || 'medium';

  useEffect(() => {
    generateQuiz();
  }, [difficulty]);

  const generateQuiz = async () => {
    setIsLoading(true);
    setQuestions([]);
    setCurrentIndex(0);
    setScore(0);
    setCategoryScores({});
    setIsCompleted(false);

    try {
      const allTopics = [
        "React", "Node.js", "Python", "Machine Learning", "AWS", "Cybersecurity", "Docker", "Kubernetes", 
        "SQL", "NoSQL", "System Design", "Cloud Computing", "Web Security", "GraphQL", "Redis", "Kafka", 
        "Microservices", "Serverless", "CI/CD", "Terraform", "Vue.js", "Angular", "TypeScript", "Go", 
        "Rust", "WebAssembly", "Data Engineering", "Big Data", "Blockchain", "Ethical Hacking"
      ];
      // Fisher-Yates shuffle for true randomness
      for (let i = allTopics.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [allTopics[i], allTopics[j]] = [allTopics[j], allTopics[i]];
      }
      const randomTopics = allTopics.slice(0, 6);
      
      const prompt = `
        Generate a professional technical skill assessment quiz with EXACTLY 20 questions.
        The difficulty level of the questions should be: ${difficulty.toUpperCase()}.
        To ensure maximum variety, focus specifically on these niche sub-topics: ${randomTopics.join(', ')}.
        CRITICAL: Do NOT generate the same generic questions. Ensure questions are highly unique, specific, and non-generic. 
        (Random Generation Seed: ${Math.random().toString(36).substring(7)} - ${Date.now()}).
        All 20 questions should be purely technical.
        
        Return the response STRICTLY as a JSON array of objects. Do not include any markdown formatting or backticks.
        Each object must have the following exact schema:
        {
          "question": "The question text",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": "The exact string from the options array that is correct",
          "explanation": "A short 1 sentence explanation of why it is correct",
          "category": "The specific IT field this belongs to (e.g., Web Development, Cybersecurity, Cloud Computing, AI/ML, Data Science)"
        }
      `;

      const ai = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');
      const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash-lite', generationConfig: { temperature: 1.0 } });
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
      const fallbackQuestions = [
        { question: "Which of the following is NOT a core principle of REST APIs?", options: ["Statelessness", "Client-Server architecture", "Session-based authentication", "Cacheability"], correctAnswer: "Session-based authentication", explanation: "REST APIs are designed to be stateless, meaning no client context is stored on the server between requests.", category: "Web Development" },
        { question: "What is the primary function of a reverse proxy?", options: ["To intercept outgoing requests", "To balance load among servers", "To encrypt network traffic", "To store session data"], correctAnswer: "To balance load among servers", explanation: "A reverse proxy sits in front of web servers and forwards client requests to those web servers, often for load balancing or security.", category: "Cloud Computing" },
        { question: "In React, what hook is used to manage side effects?", options: ["useState", "useEffect", "useContext", "useReducer"], correctAnswer: "useEffect", explanation: "The useEffect hook lets you perform side effects in function components.", category: "Web Development" },
        { question: "Which SQL clause is used to filter the results of an aggregate function?", options: ["WHERE", "ORDER BY", "HAVING", "GROUP BY"], correctAnswer: "HAVING", explanation: "The HAVING clause was added to SQL because the WHERE keyword cannot be used with aggregate functions.", category: "Database Management" },
        { question: "What does 'CORS' stand for in web security?", options: ["Cross-Origin Resource Sharing", "Centralized Object Routing System", "Cross-Origin Request Security", "Content-Origin Routing Status"], correctAnswer: "Cross-Origin Resource Sharing", explanation: "CORS is an HTTP-header based mechanism that allows a server to indicate any origins other than its own from which a browser should permit loading resources.", category: "Cybersecurity" },
        { question: "Which AWS service is designed as a highly available and scalable DNS web service?", options: ["Amazon EC2", "Amazon S3", "Amazon Route 53", "AWS Lambda"], correctAnswer: "Amazon Route 53", explanation: "Amazon Route 53 is a scalable and highly available Domain Name System (DNS) service.", category: "Cloud Computing" },
        { question: "What is the primary purpose of Docker?", options: ["Version control", "Containerization", "Database hosting", "Load balancing"], correctAnswer: "Containerization", explanation: "Docker is an open platform for developing, shipping, and running applications in isolated containers.", category: "DevOps" },
        { question: "In machine learning, what is 'overfitting'?", options: ["When a model learns the training data too well, failing to generalize", "When a model is too simple to learn the underlying pattern", "When a dataset is too large to fit in memory", "When learning rate is set too high"], correctAnswer: "When a model learns the training data too well, failing to generalize", explanation: "Overfitting occurs when a model captures the noise of the training data rather than the underlying distribution.", category: "AI/ML" },
        { question: "Which cryptographic algorithm is commonly used for secure key exchange?", options: ["AES", "DES", "RSA", "MD5"], correctAnswer: "RSA", explanation: "RSA is a public-key cryptosystem widely used for secure data transmission and key exchange.", category: "Cybersecurity" },
        { question: "What does the 'S' in SOLID principles stand for?", options: ["Single Responsibility Principle", "System Reliability Protocol", "Synchronous Request Principle", "Standardized Routing Process"], correctAnswer: "Single Responsibility Principle", explanation: "The Single Responsibility Principle states that a class should have one, and only one, reason to change.", category: "Software Engineering" },
        { question: "Which data structure operates on a Last-In, First-Out (LIFO) principle?", options: ["Queue", "Tree", "Stack", "Linked List"], correctAnswer: "Stack", explanation: "A stack is a linear data structure that follows the LIFO principle.", category: "Computer Science" },
        { question: "What is the time complexity of searching in a perfectly balanced binary search tree?", options: ["O(1)", "O(n)", "O(n log n)", "O(log n)"], correctAnswer: "O(log n)", explanation: "In a balanced BST, each step cuts the search space in half, resulting in O(log n) time complexity.", category: "Computer Science" },
        { question: "In Kubernetes, what is the smallest deployable computing unit?", options: ["Node", "Cluster", "Pod", "Container"], correctAnswer: "Pod", explanation: "A Pod is the smallest and simplest unit in the Kubernetes object model that you create or deploy.", category: "DevOps" },
        { question: "Which CSS property is used to create space around elements, outside of any defined borders?", options: ["padding", "margin", "border-spacing", "outline"], correctAnswer: "margin", explanation: "Margins clear an area around an element, outside of the border.", category: "Web Development" },
        { question: "What type of attack involves overwhelming a server with traffic from multiple sources?", options: ["Phishing", "SQL Injection", "DDoS", "Cross-Site Scripting"], correctAnswer: "DDoS", explanation: "A Distributed Denial of Service (DDoS) attack overwhelms a target with a flood of internet traffic.", category: "Cybersecurity" },
        { question: "Which Python framework is best known for building asynchronous web applications?", options: ["Django", "Flask", "FastAPI", "Pyramid"], correctAnswer: "FastAPI", explanation: "FastAPI is a modern, fast (high-performance), web framework for building APIs with Python based on standard Python type hints.", category: "Web Development" },
        { question: "What is the primary use of a 'salt' in password hashing?", options: ["To encrypt the password", "To compress the password", "To defend against dictionary and rainbow table attacks", "To speed up the hashing process"], correctAnswer: "To defend against dictionary and rainbow table attacks", explanation: "A salt is random data added to a password before hashing to ensure unique hashes even for identical passwords.", category: "Cybersecurity" },
        { question: "In Git, which command is used to combine the specified branch's history into the current branch?", options: ["git push", "git pull", "git merge", "git fetch"], correctAnswer: "git merge", explanation: "The git merge command lets you take the independent lines of development created by git branch and integrate them.", category: "DevOps" },
        { question: "Which neural network architecture is primarily used for image recognition?", options: ["RNN", "CNN", "GAN", "Transformer"], correctAnswer: "CNN", explanation: "Convolutional Neural Networks (CNNs) use mathematical operations called convolutions that are highly effective for image processing.", category: "AI/ML" },
        { question: "What does an HTTP 403 status code signify?", options: ["Not Found", "Internal Server Error", "Forbidden", "Bad Request"], correctAnswer: "Forbidden", explanation: "The HTTP 403 Forbidden client error status response code indicates that the server understood the request but refuses to authorize it.", category: "Web Development" },
        { question: "What is the main purpose of a database index?", options: ["To encrypt data", "To speed up data retrieval", "To enforce foreign keys", "To compress the database"], correctAnswer: "To speed up data retrieval", explanation: "An index is a data structure that improves the speed of data retrieval operations on a database table.", category: "Database Management" },
        { question: "Which protocol is used to securely transfer files over a network?", options: ["FTP", "HTTP", "SFTP", "SMTP"], correctAnswer: "SFTP", explanation: "SFTP (SSH File Transfer Protocol) provides file access, file transfer, and file management over any reliable data stream.", category: "Networking" },
        { question: "In JavaScript, what does 'hoisting' refer to?", options: ["Moving variable and function declarations to the top of their scope", "Elevating a variable's type", "Uploading code to a server", "Increasing the priority of a script"], correctAnswer: "Moving variable and function declarations to the top of their scope", explanation: "Hoisting is JavaScript's default behavior of moving declarations to the top.", category: "Web Development" },
        { question: "Which DevOps tool is used for infrastructure as code (IaC)?", options: ["Jenkins", "Docker", "Terraform", "Git"], correctAnswer: "Terraform", explanation: "Terraform is an open-source IaC software tool that provides a consistent CLI workflow to manage hundreds of cloud services.", category: "DevOps" },
        { question: "What is a 'Zero-Day' vulnerability?", options: ["A bug that takes zero days to fix", "A vulnerability discovered by the software vendor", "A vulnerability that is unknown to the vendor and has no patch", "A completely harmless bug"], correctAnswer: "A vulnerability that is unknown to the vendor and has no patch", explanation: "A zero-day vulnerability is a software security flaw that is known to attackers before the vendor is aware of it.", category: "Cybersecurity" },
        { question: "What does the CAP theorem state regarding distributed data stores?", options: ["A system can only guarantee two of the following: Consistency, Availability, and Partition tolerance", "A system must guarantee all three: Consistency, Availability, Partition tolerance", "Only Consistency and Availability are possible", "Partition tolerance is impossible in distributed systems"], correctAnswer: "A system can only guarantee two of the following: Consistency, Availability, and Partition tolerance", explanation: "The CAP theorem states that it is impossible for a distributed data store to simultaneously provide more than two out of the three guarantees.", category: "System Design" },
        { question: "Which is a characteristic of a NoSQL database?", options: ["Strict schema", "Relational data model", "Horizontal scaling", "ACID transactions by default"], correctAnswer: "Horizontal scaling", explanation: "NoSQL databases are designed to scale horizontally across many servers.", category: "Database Management" },
        { question: "What is the purpose of 'memoization' in programming?", options: ["To write code from memory", "To optimize execution by caching results of expensive function calls", "To add comments to code", "To encrypt variables in memory"], correctAnswer: "To optimize execution by caching results of expensive function calls", explanation: "Memoization is an optimization technique used primarily to speed up computer programs by storing the results of expensive function calls.", category: "Computer Science" },
        { question: "Which cloud computing model provides a complete software application delivered over the internet?", options: ["IaaS", "PaaS", "SaaS", "FaaS"], correctAnswer: "SaaS", explanation: "Software as a Service (SaaS) delivers software applications over the internet, on demand and typically on a subscription basis.", category: "Cloud Computing" },
        { question: "What is 'phishing'?", options: ["A method to encrypt data", "A type of social engineering attack to steal data", "A tool for scanning networks", "A database optimization technique"], correctAnswer: "A type of social engineering attack to steal data", explanation: "Phishing is a fraudulent practice of sending emails purporting to be from reputable companies to induce individuals to reveal personal info.", category: "Cybersecurity" }
      ];
      
      // Fisher-Yates shuffle for fallback to guarantee non-repeating sets
      for (let i = fallbackQuestions.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [fallbackQuestions[i], fallbackQuestions[j]] = [fallbackQuestions[j], fallbackQuestions[i]];
      }
      setQuestions(fallbackQuestions.slice(0, 20));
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
      const cat = questions[currentIndex].category;
      setCategoryScores(prev => ({ ...prev, [cat]: (prev[cat] || 0) + 1 }));
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setIsCompleted(true);
      // Accumulate category scores in localStorage
      const existingStrengthsStr = localStorage.getItem('skillMatrix_strengths');
      let existingStrengths: Record<string, number> = {};
      if (existingStrengthsStr) {
        try { existingStrengths = JSON.parse(existingStrengthsStr); } catch(e) {}
      }
      Object.keys(categoryScores).forEach(cat => {
        existingStrengths[cat] = (existingStrengths[cat] || 0) + categoryScores[cat];
      });
      localStorage.setItem('skillMatrix_strengths', JSON.stringify(existingStrengths));
      
      // Save history when quiz completes
      const finalScore = score;
      const percentage = Math.round((finalScore / questions.length) * 100);
      const existingHistory = localStorage.getItem('skillMatrix_testHistory');
      let historyArray: any[] = [];
      if (existingHistory) {
        try { historyArray = JSON.parse(existingHistory); } catch(e) {}
      }
      historyArray.push({
        attempt: historyArray.length + 1,
        score: percentage,
        rawScore: finalScore,
        total: questions.length,
        difficulty: difficulty,
        date: new Date().toISOString()
      });
      localStorage.setItem('skillMatrix_testHistory', JSON.stringify(historyArray));
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="relative mb-8">
          <div className="w-24 h-24 rounded-full border-4 border-neon-green/20 border-t-neon-green animate-spin"></div>
          <Brain className="w-10 h-10 text-neon-green absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <h2 className="text-2xl font-bold font-poppins mb-2 animate-pulse">Generating your personalized AI Test...</h2>
        <p className="text-text-secondary text-center max-w-md">Analyzing current industry trends and formulating 20 technical questions.</p>
      </div>
    );
  }

  if (isCompleted) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="py-12 max-w-3xl mx-auto">
        <Card className="text-center p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-neon-green/10 blur-[100px] rounded-full" />
          <Target className="w-20 h-20 text-neon-green mx-auto mb-6" />
          <h2 className="text-4xl font-bold font-poppins mb-4">Assessment Complete!</h2>
          <div className="text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-neon-green to-white mb-6">
            {percentage}%
          </div>
          <p className="text-xl text-text-secondary mb-4">
            You scored {score} out of {questions.length}.
          </p>



          <div className="flex gap-4 justify-center">
            <Button onClick={() => navigate('/')} variant="outline">Back to Dashboard</Button>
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
          <h1 className="text-2xl font-bold font-poppins">AI Skill Analysis <span className="text-neon-green uppercase text-sm ml-2 border border-neon-green/30 px-2 py-1 rounded-md">{difficulty}</span></h1>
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
