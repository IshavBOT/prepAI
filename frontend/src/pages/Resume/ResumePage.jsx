import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Upload, Plus, FileText, Loader2 } from 'lucide-react';
import {
  getResumes,
  createResume,
  uploadResumePdf,
  updateResume,
  deleteResume,
} from '@/api/resumeApi';
import ResumeCard from '@/components/ResumeCard/ResumeCard';
import EmptyState from '@/components/EmptyState/EmptyState';
import { Button } from '@/components/Common/ui/button';
import { Input } from '@/components/Common/ui/input';
import { Label } from '@/components/Common/ui/label';
import { Textarea } from '@/components/Common/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/Common/ui/dialog';
import { Skeleton } from '@/components/Common/ui/skeleton';
import { cn } from '@/lib/utils';

const resumeSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(10, 'Content must be at least 10 characters'),
});

/** ResumePage — manage resumes with upload, create, edit, delete */
export default function ResumePage() {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingResume, setEditingResume] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const { data: resumes = [], isLoading } = useQuery({
    queryKey: ['resumes'],
    queryFn: getResumes,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resumeSchema),
  });

  const createMutation = useMutation({
    mutationFn: createResume,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Resume created successfully');
      closeDialog();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create resume'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateResume(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Resume updated');
      closeDialog();
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to update resume'),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteResume,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Resume deleted');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to delete resume'),
  });

  const setPrimaryMutation = useMutation({
    mutationFn: (id) => updateResume(id, { isPrimary: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Primary resume updated');
    },
  });

  const openCreateDialog = () => {
    setEditingResume(null);
    reset({ title: '', content: '' });
    setDialogOpen(true);
  };

  const openEditDialog = (resume) => {
    setEditingResume(resume);
    reset({ title: resume.title, content: resume.content });
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditingResume(null);
    reset();
  };

  const onSubmit = (data) => {
    if (editingResume) {
      updateMutation.mutate({ id: editingResume.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  // PDF upload handler — sends multipart form to backend
  const handleFileUpload = async (file) => {
    if (!file || file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('File must be under 5MB');
      return;
    }

    setIsUploading(true);
    try {
      await uploadResumePdf(file);
      queryClient.invalidateQueries({ queryKey: ['resumes'] });
      toast.success('Resume uploaded and parsed successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFileUpload(file);
  }, []);

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this resume?')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Resumes</h1>
          <p className="text-muted text-sm">Manage your resumes for AI-powered analysis</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={openCreateDialog}>
            <Plus className="h-4 w-4" />
            Create
          </Button>
          <label>
            <Button asChild disabled={isUploading}>
              <span>
                {isUploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                Upload PDF
              </span>
            </Button>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => handleFileUpload(e.target.files[0])}
            />
          </label>
        </div>
      </div>

      {/* Drag and Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          'border-2 border-dashed rounded-xl p-8 text-center transition-all',
          isDragging ? 'border-accent bg-accent/5' : 'border-border hover:border-accent/50'
        )}
      >
        <Upload className="h-8 w-8 text-muted mx-auto mb-3" />
        <p className="text-sm font-medium mb-1">Drag & drop your PDF resume here</p>
        <p className="text-xs text-muted">PDF only, max 5MB</p>
      </div>

      {/* Resume List */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : resumes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resumes yet"
          description="Upload a PDF or create a resume to get started with job analysis and interviews."
          actionLabel="Create Resume"
          onAction={openCreateDialog}
        />
      ) : (
        <div className="space-y-4">
          {resumes.map((resume) => (
            <ResumeCard
              key={resume.id}
              resume={resume}
              onEdit={openEditDialog}
              onDelete={handleDelete}
              onSetPrimary={(id) => setPrimaryMutation.mutate(id)}
            />
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingResume ? 'Edit Resume' : 'Create Resume'}</DialogTitle>
            <DialogDescription>
              {editingResume ? 'Update your resume details' : 'Add a new resume manually'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" placeholder="Software Engineer Resume" {...register('title')} />
              {errors.title && <p className="text-xs text-red-400">{errors.title.message}</p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                placeholder="Paste your resume content here..."
                className="min-h-[200px]"
                {...register('content')}
              />
              {errors.content && <p className="text-xs text-red-400">{errors.content.message}</p>}
            </div>
            <div className="flex gap-2 justify-end">
              <Button type="button" variant="outline" onClick={closeDialog}>Cancel</Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {(createMutation.isPending || updateMutation.isPending) && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                {editingResume ? 'Save Changes' : 'Create Resume'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
