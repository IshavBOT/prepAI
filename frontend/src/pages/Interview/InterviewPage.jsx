import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import {
  Mic,
  Loader2,
  ChevronRight,
  Trophy,
  ThumbsUp,
  ThumbsDown,
  Lightbulb,
} from 'lucide-react';
import { startInterview, submitAnswer } from '@/api/interviewApi';
import InterviewCard from '@/components/InterviewCard/InterviewCard';
import { Button } from '@/components/Common/ui/button';
import { Textarea } from '@/components/Common/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Common/ui/card';
import { Badge } from '@/components/Common/ui/badge';
import { Progress } from '@/components/Common/ui/progress';
import { INTERVIEW_TYPES } from '@/utils/constants';
import { scoreToPercent } from '@/utils/formatters';
import { cn } from '@/lib/utils';

/**
 * InterviewPage — mock interview flow:
 * 1. Choose type → 2. Answer questions → 3. View feedback → 4. Summary
 */
export default function InterviewPage() {
  const [phase, setPhase] = useState('select'); // select | active | feedback | complete
  const [interviewId, setInterviewId] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedback, setFeedback] = useState(null);
  const [allResults, setAllResults] = useState([]);
  const [isStarting, setIsStarting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleStart = async (type) => {
    setIsStarting(true);
    try {
      const data = await startInterview(type);
      setInterviewId(data.interviewId);
      setQuestions(data.questions);
      setCurrentIndex(0);
      setPhase('active');
      toast.success('Interview started! Good luck.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to start interview');
    } finally {
      setIsStarting(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      toast.error('Please write your answer before submitting');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitAnswer(interviewId, {
        questionId: questions[currentIndex].id,
        answer,
      });
      setFeedback(result);
      setAllResults((prev) => [...prev, { question: questions[currentIndex], result }]);
      setPhase('feedback');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit answer');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((i) => i + 1);
      setAnswer('');
      setFeedback(null);
      setPhase('active');
    } else {
      setPhase('complete');
    }
  };

  const handleRestart = () => {
    setPhase('select');
    setInterviewId(null);
    setQuestions([]);
    setCurrentIndex(0);
    setAnswer('');
    setFeedback(null);
    setAllResults([]);
  };

  const progress = questions.length
    ? Math.round(((currentIndex + (phase === 'feedback' ? 1 : 0)) / questions.length) * 100)
    : 0;

  const averageScore = allResults.length
    ? (allResults.reduce((sum, r) => sum + r.result.score, 0) / allResults.length).toFixed(1)
    : 0;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Mock Interview</h1>
        <p className="text-muted text-sm">Practice with AI-powered interview questions</p>
      </div>

      {/* Type Selection */}
      {phase === 'select' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
          <p className="text-sm text-muted">Choose your interview type:</p>
          <div className="grid gap-4">
            {INTERVIEW_TYPES.map((type) => (
              <Card
                key={type.value}
                className="cursor-pointer hover:border-accent/50 transition-all"
                onClick={() => !isStarting && handleStart(type.value)}
              >
                <CardContent className="p-5 flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">{type.label}</h3>
                    <p className="text-sm text-muted">{type.description}</p>
                  </div>
                  {isStarting ? (
                    <Loader2 className="h-5 w-5 animate-spin text-accent" />
                  ) : (
                    <Mic className="h-5 w-5 text-accent" />
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </motion.div>
      )}

      {/* Active Interview */}
      {(phase === 'active' || phase === 'feedback') && questions.length > 0 && (
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Progress</span>
              <span className="text-accent font-medium">{progress}%</span>
            </div>
            <Progress value={progress} />
          </div>

          <AnimatePresence mode="wait">
            {phase === 'active' && (
              <motion.div
                key="question"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <InterviewCard
                  question={questions[currentIndex]}
                  questionNumber={currentIndex + 1}
                  totalQuestions={questions.length}
                />

                <div className="space-y-2">
                  <label className="text-sm font-medium">Your Answer</label>
                  <Textarea
                    placeholder="Write your detailed answer here..."
                    className="min-h-[180px]"
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                  />
                </div>

                <Button
                  onClick={handleSubmitAnswer}
                  disabled={isSubmitting}
                  className="w-full gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Evaluating...
                    </>
                  ) : (
                    'Submit Answer'
                  )}
                </Button>
              </motion.div>
            )}

            {phase === 'feedback' && feedback && (
              <motion.div
                key="feedback"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <Card className="border-accent/30">
                  <CardContent className="p-6 text-center">
                    <div className="text-5xl font-bold text-accent mb-2">
                      {feedback.score}/10
                    </div>
                    <p className="text-muted text-sm">{scoreToPercent(feedback.score)}% score</p>
                  </CardContent>
                </Card>

                {/* Score Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Score Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Object.entries(feedback.scoreBreakdown || {}).map(([key, value]) => (
                      <div key={key}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="capitalize text-muted">
                            {key.replace(/([A-Z])/g, ' $1').trim()}
                          </span>
                          <span className="font-medium">{value}</span>
                        </div>
                        <Progress
                          value={(value / (key === 'algorithmCorrectness' ? 3 : key === 'communication' ? 1 : 2)) * 100}
                          className="h-1.5"
                        />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Strengths & Weaknesses */}
                <div className="grid sm:grid-cols-2 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <ThumbsUp className="h-4 w-4 text-green-400" />
                        <span className="font-medium text-sm">Strengths</span>
                      </div>
                      <ul className="space-y-1">
                        {feedback.strengths?.map((s) => (
                          <li key={s} className="text-sm text-muted">• {s}</li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <ThumbsDown className="h-4 w-4 text-red-400" />
                        <span className="font-medium text-sm">Weaknesses</span>
                      </div>
                      <ul className="space-y-1">
                        {feedback.weaknesses?.map((w) => (
                          <li key={w} className="text-sm text-muted">• {w}</li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

                {feedback.missingConcepts?.length > 0 && (
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Lightbulb className="h-4 w-4 text-yellow-400" />
                        <span className="font-medium text-sm">Missing Concepts</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {feedback.missingConcepts.map((c) => (
                          <Badge key={c} variant="warning">{c}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {feedback.idealAnswer && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Ideal Answer</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted leading-relaxed">{feedback.idealAnswer}</p>
                    </CardContent>
                  </Card>
                )}

                <Button onClick={handleNext} className="w-full gap-2">
                  {currentIndex < questions.length - 1 ? (
                    <>Next Question <ChevronRight className="h-4 w-4" /></>
                  ) : (
                    <>View Summary <Trophy className="h-4 w-4" /></>
                  )}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Completion Summary */}
      {phase === 'complete' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          <Card className="border-accent/30 text-center">
            <CardContent className="p-8">
              <Trophy className="h-12 w-12 text-accent mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">Interview Complete!</h2>
              <p className="text-4xl font-bold text-accent mb-1">{averageScore}/10</p>
              <p className="text-muted text-sm">Average score across {allResults.length} questions</p>
            </CardContent>
          </Card>

          <div className="space-y-3">
            {allResults.map(({ question, result }, i) => (
              <Card key={question.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">Q{i + 1}: {question.question}</p>
                    <Badge variant="secondary" className="mt-1">{question.difficulty}</Badge>
                  </div>
                  <span className={cn(
                    'text-lg font-bold shrink-0 ml-4',
                    result.score >= 7 ? 'text-green-400' : result.score >= 5 ? 'text-yellow-400' : 'text-red-400'
                  )}>
                    {result.score}/10
                  </span>
                </CardContent>
              </Card>
            ))}
          </div>

          <Button onClick={handleRestart} variant="outline" className="w-full">
            Start New Interview
          </Button>
        </motion.div>
      )}
    </div>
  );
}
