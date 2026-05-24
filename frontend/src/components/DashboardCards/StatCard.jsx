import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/Common/ui/card';
import { cn } from '@/lib/utils';

/** StatCard — dashboard metric display card */
export default function StatCard({ title, value, subtitle, icon: Icon, trend, className }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Card className={cn('hover:border-accent/30 transition-colors', className)}>
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-muted mb-1">{title}</p>
              <p className="text-3xl font-bold text-foreground">{value}</p>
              {subtitle && <p className="text-xs text-muted mt-1">{subtitle}</p>}
              {trend && (
                <p className={cn('text-xs mt-2', trend > 0 ? 'text-green-400' : 'text-red-400')}>
                  {trend > 0 ? '+' : ''}{trend}% from last week
                </p>
              )}
            </div>
            {Icon && (
              <div className="rounded-lg bg-accent/15 p-3">
                <Icon className="h-5 w-5 text-accent" />
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
