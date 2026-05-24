import { FileText, Star, Trash2, Edit } from 'lucide-react';
import { Card, CardContent } from '@/components/Common/ui/card';
import { Badge } from '@/components/Common/ui/badge';
import { Button } from '@/components/Common/ui/button';
import { formatDate, truncate } from '@/utils/formatters';

/** ResumeCard — displays a single resume in the list */
export default function ResumeCard({ resume, onEdit, onDelete, onSetPrimary }) {
  return (
    <Card className="hover:border-accent/30 transition-all group">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3 min-w-0">
            <div className="rounded-lg bg-accent/15 p-2.5 shrink-0">
              <FileText className="h-5 w-5 text-accent" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold truncate">{resume.title}</h3>
                {resume.isPrimary && (
                  <Badge variant="success" className="shrink-0">
                    <Star className="h-3 w-3 mr-1" />
                    Primary
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted line-clamp-2">
                {truncate(resume.content, 120)}
              </p>
              <p className="text-xs text-muted mt-2">Updated {formatDate(resume.updatedAt)}</p>
            </div>
          </div>

          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            {!resume.isPrimary && (
              <Button variant="ghost" size="sm" onClick={() => onSetPrimary(resume.id)}>
                <Star className="h-4 w-4" />
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={() => onEdit(resume)}>
              <Edit className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onDelete(resume.id)} className="text-red-400 hover:text-red-400">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
