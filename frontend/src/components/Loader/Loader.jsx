import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Full-page or inline loading spinner */
export default function Loader({ fullScreen = false, message = 'Loading...' }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3',
        fullScreen ? 'min-h-screen bg-background' : 'py-12'
      )}
    >
      <Loader2 className="h-8 w-8 animate-spin text-accent" />
      {message && <p className="text-sm text-muted">{message}</p>}
    </div>
  );
}
