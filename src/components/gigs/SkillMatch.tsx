import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { CheckCircle2, XCircle, Sparkles } from 'lucide-react';

interface SkillMatchProps {
  requiredSkills: string[];
  userSkills: string[];
  compact?: boolean;
}

export function SkillMatch({ requiredSkills, userSkills, compact = false }: SkillMatchProps) {
  if (!requiredSkills || requiredSkills.length === 0) return null;

  const normalizedUserSkills = userSkills.map(s => s.toLowerCase().trim());
  const matchedSkills = requiredSkills.filter(skill => 
    normalizedUserSkills.some(userSkill => 
      userSkill.includes(skill.toLowerCase()) || skill.toLowerCase().includes(userSkill)
    )
  );
  const matchPercentage = Math.round((matchedSkills.length / requiredSkills.length) * 100);

  const getMatchColor = () => {
    if (matchPercentage >= 75) return 'text-green-500';
    if (matchPercentage >= 50) return 'text-yellow-500';
    if (matchPercentage >= 25) return 'text-orange-500';
    return 'text-muted-foreground';
  };

  const getMatchBg = () => {
    if (matchPercentage >= 75) return 'bg-green-500/10 border-green-500/30';
    if (matchPercentage >= 50) return 'bg-yellow-500/10 border-yellow-500/30';
    if (matchPercentage >= 25) return 'bg-orange-500/10 border-orange-500/30';
    return 'bg-muted border-border';
  };

  if (compact) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Badge variant="outline" className={`flex items-center gap-1.5 ${getMatchBg()}`}>
              <Sparkles className={`h-3 w-3 ${getMatchColor()}`} />
              <span className={`text-xs font-medium ${getMatchColor()}`}>
                {matchPercentage}% match
              </span>
            </Badge>
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">
            <p className="font-medium mb-2">Skill Match Analysis</p>
            <div className="space-y-1">
              {requiredSkills.map(skill => {
                const isMatched = normalizedUserSkills.some(us => 
                  us.includes(skill.toLowerCase()) || skill.toLowerCase().includes(us)
                );
                return (
                  <div key={skill} className="flex items-center gap-2 text-xs">
                    {isMatched ? (
                      <CheckCircle2 className="h-3 w-3 text-green-500" />
                    ) : (
                      <XCircle className="h-3 w-3 text-muted-foreground" />
                    )}
                    <span className={isMatched ? 'text-foreground' : 'text-muted-foreground'}>
                      {skill}
                    </span>
                  </div>
                );
              })}
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <div className={`rounded-lg border p-3 ${getMatchBg()}`}>
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className={`h-4 w-4 ${getMatchColor()}`} />
        <span className={`font-medium ${getMatchColor()}`}>
          {matchPercentage}% Skill Match
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {requiredSkills.map(skill => {
          const isMatched = normalizedUserSkills.some(us => 
            us.includes(skill.toLowerCase()) || skill.toLowerCase().includes(us)
          );
          return (
            <Badge 
              key={skill} 
              variant={isMatched ? 'default' : 'outline'}
              className={isMatched ? 'bg-green-500/20 text-green-700 border-green-500/30' : 'opacity-60'}
            >
              {isMatched ? (
                <CheckCircle2 className="h-3 w-3 mr-1" />
              ) : (
                <XCircle className="h-3 w-3 mr-1" />
              )}
              {skill}
            </Badge>
          );
        })}
      </div>
    </div>
  );
}