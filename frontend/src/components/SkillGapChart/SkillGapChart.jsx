import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/Common/ui/card';

/** SkillGapChart — radar chart comparing matched vs missing skills */
export default function SkillGapChart({ matchedSkills = [], missingSkills = [] }) {
  const allSkills = [...new Set([...matchedSkills.slice(0, 6), ...missingSkills.slice(0, 6)])];

  const chartData = allSkills.map((skill) => ({
    skill: skill.length > 12 ? `${skill.slice(0, 12)}...` : skill,
    matched: matchedSkills.includes(skill) ? 100 : 0,
    missing: missingSkills.includes(skill) ? 100 : 0,
  }));

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Skill Gap Analysis</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64 flex items-center justify-center text-muted text-sm">
            Analyze a job description to see skill gap chart
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Skill Gap Analysis</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={chartData}>
            <PolarGrid stroke="#1F2937" />
            <PolarAngleAxis dataKey="skill" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#9CA3AF' }} />
            <Radar name="Matched" dataKey="matched" stroke="#6D5DF6" fill="#6D5DF6" fillOpacity={0.4} />
            <Radar name="Missing" dataKey="missing" stroke="#EF4444" fill="#EF4444" fillOpacity={0.3} />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
