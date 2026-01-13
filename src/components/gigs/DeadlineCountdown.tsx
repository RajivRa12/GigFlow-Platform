import { useState, useEffect } from 'react';
import { Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { differenceInDays, differenceInHours, differenceInMinutes, isPast, format } from 'date-fns';

interface DeadlineCountdownProps {
  deadline: string;
  compact?: boolean;
}

export function DeadlineCountdown({ deadline, compact = false }: DeadlineCountdownProps) {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  const deadlineDate = new Date(deadline);
  const isOverdue = isPast(deadlineDate);
  const days = differenceInDays(deadlineDate, now);
  const hours = differenceInHours(deadlineDate, now) % 24;
  const minutes = differenceInMinutes(deadlineDate, now) % 60;

  const getUrgencyColor = () => {
    if (isOverdue) return 'bg-destructive/10 text-destructive border-destructive/30';
    if (days < 1) return 'bg-orange-500/10 text-orange-600 border-orange-500/30';
    if (days < 3) return 'bg-yellow-500/10 text-yellow-600 border-yellow-500/30';
    return 'bg-primary/10 text-primary border-primary/30';
  };

  const getIcon = () => {
    if (isOverdue) return <AlertTriangle className="h-3.5 w-3.5" />;
    if (days < 1) return <AlertTriangle className="h-3.5 w-3.5" />;
    return <Clock className="h-3.5 w-3.5" />;
  };

  const getTimeString = () => {
    if (isOverdue) return 'Overdue';
    if (days >= 7) return `${days}d left`;
    if (days >= 1) return `${days}d ${hours}h left`;
    if (hours >= 1) return `${hours}h ${minutes}m left`;
    return `${minutes}m left`;
  };

  if (compact) {
    return (
      <Badge variant="outline" className={`flex items-center gap-1.5 ${getUrgencyColor()}`}>
        {getIcon()}
        <span className="text-xs font-medium">{getTimeString()}</span>
      </Badge>
    );
  }

  return (
    <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${getUrgencyColor()}`}>
      {getIcon()}
      <div className="flex flex-col">
        <span className="text-sm font-medium">{getTimeString()}</span>
        <span className="text-xs opacity-70">Due: {format(deadlineDate, 'MMM d, yyyy')}</span>
      </div>
    </div>
  );
}