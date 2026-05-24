import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Briefcase, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { analyzeJob } from '@/api/jobApi';
import SkillGapChart from '@/components/SkillGapChart/SkillGapChart';
import { Button } from '@/components/Common/ui/button';
import { Textarea } from '@/components/Common/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Common/ui/card';
import { Progress } from '@/components/Common/ui/progress';
import { Badge } from '@/components/Common/ui/badge';

/** JobAnalysisPage — analyze job description against resume skills */
export default function JobAnalysisPage() {
  const [jdText, setJdText] = useState('');
  const [results, setResults] = useState(null);

  const analyzeMutation = useMutation({
    mutationFn: () => analyzeJob(jdText),
    onSuccess: (data) => {
      setResults(data);
      toast.success('Job analysis complete!');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Analysis failed');
    },
  });

  const handleAnalyze = () => {
    if (!jdText.trim()) {
      toast.error('Please paste a job description');
      return;
    }
    analyzeMutation.mutate();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Job Analysis</h1>
        <p className="text-muted text-sm">Paste a job description to find skill gaps against your resume</p>
      </div>

      <Card>
        <CardContent className="p-6 space-y-4">
          <Textarea
            placeholder="Paste the full job description here..."
            className="min-h-[200px]"
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
          />
          <Button
            onClick={handleAnalyze}
            disabled={analyzeMutation.isPending}
            className="gap-2"
          >
            {analyzeMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Briefcase className="h-4 w-4" />
                Analyze Job Description
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {results && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Match Score */}
          <Card className="border-accent/30">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-muted mb-1">Skill Match</p>
                  <p className="text-4xl font-bold text-accent">{results.matchPercentage}%</p>
                </div>
                <div className="h-16 w-16 rounded-full border-4 border-accent flex items-center justify-center">
                  <span className="text-lg font-bold">{results.matchPercentage}%</span>
                </div>
              </div>
              <Progress value={results.matchPercentage} className="h-3" />
            </CardContent>
          </Card>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Matched Skills */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-400" />
                  Matched Skills ({results.matchedSkills.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {results.matchedSkills.length === 0 ? (
                  <p className="text-sm text-muted">No matched skills found</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {results.matchedSkills.map((skill) => (
                      <Badge key={skill} variant="success">{skill}</Badge>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Missing Skills */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <XCircle className="h-5 w-5 text-red-400" />
                  Missing Skills ({results.missingSkills.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {results.missingSkills.length === 0 ? (
                  <p className="text-sm text-muted">No missing skills — great match!</p>
                ) : (
                  <div className="space-y-3">
                    {results.missingSkills.map((skill) => (
                      <div key={skill}>
                        <div className="flex justify-between text-sm mb-1">
                          <span>{skill}</span>
                          <span className="text-red-400">Gap</span>
                        </div>
                        <Progress value={0} className="h-1.5" />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Radar Chart */}
          <SkillGapChart
            matchedSkills={results.matchedSkills}
            missingSkills={results.missingSkills}
          />

          {/* Recommendations */}
          {results.missingSkills.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {results.missingSkills.slice(0, 5).map((skill) => (
                    <li key={skill} className="flex items-start gap-2 text-sm text-muted">
                      <span className="text-accent mt-0.5">→</span>
                      Focus on learning <strong className="text-foreground">{skill}</strong> to improve your match score
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </motion.div>
      )}
    </div>
  );
}
