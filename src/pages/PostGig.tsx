import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useGigs, GIG_CATEGORIES, GigCategory } from '@/hooks/useGigs';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Plus, IndianRupee, FileText, Type, Tag, Calendar, Sparkles, X } from 'lucide-react';
import { format } from 'date-fns';

const COMMON_SKILLS = [
  'React', 'TypeScript', 'JavaScript', 'Node.js', 'Python', 'Java',
  'CSS', 'HTML', 'Tailwind CSS', 'PostgreSQL', 'MongoDB', 'AWS',
  'Docker', 'Kubernetes', 'Flutter', 'React Native', 'iOS', 'Android',
  'Figma', 'UI/UX', 'Machine Learning', 'TensorFlow', 'API Design', 'GraphQL'
];

export default function PostGig() {
  const navigate = useNavigate();
  const { createGig } = useGigs();
  const { user } = useAuth();
  const { toast } = useToast();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [category, setCategory] = useState<GigCategory>('other');
  const [deadline, setDeadline] = useState('');
  const [requiredSkills, setRequiredSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!user) {
    navigate('/login');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const budgetNum = parseFloat(budget);
    if (isNaN(budgetNum) || budgetNum <= 0) {
      toast({
        title: 'Invalid budget',
        description: 'Please enter a valid budget amount.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await createGig({ 
        title, 
        description, 
        budget: budgetNum, 
        category,
        deadline: deadline || undefined,
        required_skills: requiredSkills.length > 0 ? requiredSkills : undefined,
      });
      toast({
        title: 'Gig posted successfully!',
        description: 'Your gig is now visible to freelancers.',
      });
      navigate('/my-gigs');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to post gig. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const addSkill = (skill: string) => {
    const trimmedSkill = skill.trim();
    if (trimmedSkill && !requiredSkills.includes(trimmedSkill)) {
      setRequiredSkills([...requiredSkills, trimmedSkill]);
    }
    setSkillInput('');
  };

  const removeSkill = (skill: string) => {
    setRequiredSkills(requiredSkills.filter(s => s !== skill));
  };

  const handleSkillInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill(skillInput);
    }
  };

  const minDate = format(new Date(), 'yyyy-MM-dd');
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8">
        <Link to="/gigs">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="h-4 w-4" />
            Back to Gigs
          </Button>
        </Link>

        <div className="mx-auto max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-2xl">Post a New Gig</CardTitle>
              <CardDescription>
                Describe your project and set your budget to attract the best freelancers
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="flex items-center gap-2">
                    <Type className="h-4 w-4 text-primary" />
                    Gig Title
                  </Label>
                  <Input
                    id="title"
                    type="text"
                    placeholder="e.g., Build a responsive landing page"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category" className="flex items-center gap-2">
                    <Tag className="h-4 w-4 text-primary" />
                    Category
                  </Label>
                  <Select value={category} onValueChange={(val) => setCategory(val as GigCategory)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {GIG_CATEGORIES.map((cat) => (
                        <SelectItem key={cat.value} value={cat.value}>
                          {cat.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="deadline" className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary" />
                    Deadline (Optional)
                  </Label>
                  <Input
                    id="deadline"
                    type="date"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    min={minDate}
                  />
                  <p className="text-sm text-muted-foreground">
                    Set a deadline to help freelancers plan their work
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="skills" className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    Required Skills (Optional)
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      id="skills"
                      type="text"
                      placeholder="Type a skill and press Enter"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={handleSkillInputKeyDown}
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => addSkill(skillInput)}
                      disabled={!skillInput.trim()}
                    >
                      Add
                    </Button>
                  </div>
                  
                  {/* Common Skills Suggestions */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {COMMON_SKILLS.filter(s => !requiredSkills.includes(s)).slice(0, 8).map(skill => (
                      <Badge 
                        key={skill} 
                        variant="outline" 
                        className="cursor-pointer hover:bg-primary/10 transition-colors"
                        onClick={() => addSkill(skill)}
                      >
                        + {skill}
                      </Badge>
                    ))}
                  </div>
                  
                  {/* Selected Skills */}
                  {requiredSkills.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3 p-3 rounded-lg bg-muted/50">
                      {requiredSkills.map(skill => (
                        <Badge key={skill} variant="secondary" className="flex items-center gap-1">
                          {skill}
                          <X 
                            className="h-3 w-3 cursor-pointer hover:text-destructive" 
                            onClick={() => removeSkill(skill)}
                          />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description" className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    Description
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Provide a detailed description of your project requirements, deliverables, and timeline..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={6}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="budget" className="flex items-center gap-2">
                    <IndianRupee className="h-4 w-4 text-primary" />
                    Budget (INR)
                  </Label>
                  <Input
                    id="budget"
                    type="number"
                    placeholder="Enter your budget"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    min="1"
                    required
                  />
                  <p className="text-sm text-muted-foreground">
                    Set a competitive budget to attract quality freelancers
                  </p>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => navigate('/gigs')}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="flex-1" disabled={isSubmitting}>
                    <Plus className="h-4 w-4" />
                    {isSubmitting ? 'Posting...' : 'Post Gig'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
