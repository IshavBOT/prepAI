import { Badge } from '@/components/Common/ui/badge';
import { Card, CardContent } from '@/components/Common/ui/card';
import { DIFFICULTY_COLORS } from '@/utils/constants';
import { cn } from '@/lib/utils';

/** InterviewCard — displays a single interview question */
export default function InterviewCard({ question, questionNumber, totalQuestions }) {
  const difficultyClass = DIFFICULTY_COLORS[question.difficulty] || DIFFICULTY_COLORS.Medium;
  const concepts = Array.isArray(question.concepts) ? question.concepts : [];

  return (
    <Card className="border-accent/20">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm text-muted">
            Question {questionNumber} of {totalQuestions}
          </span>
          <Badge className={cn('border', difficultyClass)}>{question.difficulty}</Badge>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="secondary">{question.type}</Badge>
          {concepts.map((concept) => (
            <Badge key={concept} variant="secondary">{concept}</Badge>
          ))}
        </div>

        <p className="text-lg leading-relaxed text-foreground">{question.question}</p>

        {question.leetcodeUrl && (
          <a
            href={question.leetcodeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-4 text-sm text-accent hover:underline"
          >
            View on LeetCode →
          </a>
        )}
      </CardContent>
    </Card>
  );
}
