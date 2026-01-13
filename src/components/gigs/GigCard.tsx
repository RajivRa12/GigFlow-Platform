import { Link } from 'react-router-dom';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { IndianRupee, Clock, User, ArrowRight, Tag } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { GIG_CATEGORIES, GigCategory } from '@/hooks/useGigs';
import { DeadlineCountdown } from './DeadlineCountdown';
import { SkillMatch } from './SkillMatch';
import { useProfile } from '@/hooks/useProfile';
import { useAuth } from '@/contexts/AuthContext';

interface Gig {
  id: string;
  title: string;
  description: string;
  budget: number;
  category?: GigCategory;
  status: string;
  owner_id: string;
  owner_name?: string | null;
  created_at: string;
  deadline?: string | null;
  required_skills?: string[];
}

interface GigCardProps {
  gig: Gig;
}

const getCategoryLabel = (category?: GigCategory) => {
  if (!category) return 'Other';
  return GIG_CATEGORIES.find(c => c.value === category)?.label || 'Other';
};

export function GigCard({ gig }: GigCardProps) {
  const { user } = useAuth();
  const { profile } = useProfile(user?.id);
  const userSkills = profile?.skills || [];

  return (
    <Card className="group overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:-translate-y-1">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <Link to={`/gig/${gig.id}`}>
              <h3 className="font-display text-lg font-semibold leading-tight transition-colors group-hover:text-primary line-clamp-2">
                {gig.title}
              </h3>
            </Link>
          </div>
          <div className="flex flex-col gap-2 items-end">
            <Badge 
              variant={gig.status === 'open' ? 'default' : 'secondary'}
              className={gig.status === 'open' ? 'bg-success text-success-foreground' : ''}
            >
              {gig.status === 'open' ? 'Open' : 'Assigned'}
            </Badge>
            <Badge variant="outline" className="flex items-center gap-1">
              <Tag className="h-3 w-3" />
              {getCategoryLabel(gig.category)}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pb-4">
        <p className="text-sm text-muted-foreground line-clamp-3">
          {gig.description}
        </p>
        
        {/* Skill Match Indicator */}
        {user && gig.owner_id !== user.id && gig.required_skills && gig.required_skills.length > 0 && userSkills.length > 0 && (
          <div className="mt-3">
            <SkillMatch requiredSkills={gig.required_skills} userSkills={userSkills} compact />
          </div>
        )}
        
        <div className="mt-4 flex flex-wrap gap-3 text-sm">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <IndianRupee className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground">₹{gig.budget.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <User className="h-4 w-4" />
            <span>{gig.owner_name || 'Unknown'}</span>
          </div>
          {gig.deadline ? (
            <DeadlineCountdown deadline={gig.deadline} compact />
          ) : (
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="h-4 w-4" />
              <span>{formatDistanceToNow(new Date(gig.created_at), { addSuffix: true })}</span>
            </div>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="border-t border-border bg-muted/30 pt-4">
        <Link to={`/gig/${gig.id}`} className="w-full">
          <Button variant="ghost" className="w-full group/btn">
            View Details
            <ArrowRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
