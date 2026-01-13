import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { IndianRupee, Clock, User, CheckCircle, XCircle, Clock3 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Bid {
  id: string;
  gig_id: string;
  freelancer_id: string;
  freelancer_name?: string | null;
  message: string;
  price: number;
  status: string;
  created_at: string;
}

interface BidCardProps {
  bid: Bid;
  showHireButton?: boolean;
  onHire?: () => void;
  isOwner?: boolean;
}

export function BidCard({ bid, showHireButton, onHire, isOwner }: BidCardProps) {
  const getStatusConfig = () => {
    switch (bid.status) {
      case 'accepted':
        return {
          icon: CheckCircle,
          label: 'Hired',
          className: 'bg-success text-success-foreground',
        };
      case 'rejected':
        return {
          icon: XCircle,
          label: 'Rejected',
          className: 'bg-destructive text-destructive-foreground',
        };
      default:
        return {
          icon: Clock3,
          label: 'Pending',
          className: 'bg-warning text-warning-foreground',
        };
    }
  };

  const statusConfig = getStatusConfig();
  const StatusIcon = statusConfig.icon;

  return (
    <Card className={`transition-all duration-300 ${bid.status === 'accepted' ? 'ring-2 ring-success' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
              <User className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <h4 className="font-semibold">{bid.freelancer_name || 'Freelancer'}</h4>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                {formatDistanceToNow(new Date(bid.created_at), { addSuffix: true })}
              </div>
            </div>
          </div>
          <Badge className={statusConfig.className}>
            <StatusIcon className="mr-1 h-3.5 w-3.5" />
            {statusConfig.label}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="pb-4">
        <p className="text-sm text-muted-foreground">{bid.message}</p>
        
        <div className="mt-4 flex items-center gap-1.5 rounded-lg bg-accent/50 px-3 py-2 w-fit">
          <IndianRupee className="h-4 w-4 text-primary" />
          <span className="font-display text-lg font-bold">₹{bid.price.toLocaleString('en-IN')}</span>
        </div>
      </CardContent>
      
      {showHireButton && bid.status === 'pending' && isOwner && (
        <CardFooter className="border-t border-border pt-4">
          <Button variant="success" className="w-full" onClick={onHire}>
            <CheckCircle className="h-4 w-4" />
            Hire This Freelancer
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
