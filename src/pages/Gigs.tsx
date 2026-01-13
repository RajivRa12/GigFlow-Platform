import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { GigCard } from '@/components/gigs/GigCard';
import { useGigs, GIG_CATEGORIES, GigCategory } from '@/hooks/useGigs';
import { Input } from '@/components/ui/input';
import { Search, Briefcase, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';

export default function Gigs() {
  const { searchGigs, isLoading, gigs } = useGigs();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<GigCategory | 'all'>('all');
  const [dbStatus, setDbStatus] = useState<'checking' | 'connected' | 'error'>('checking');
  const [dbError, setDbError] = useState<string>('');
  
  const filteredGigs = searchGigs(searchQuery, selectedCategory);

  // Check database connection on mount
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const { error } = await supabase.from('gigs').select('count').limit(1);
        if (error) {
          setDbStatus('error');
          setDbError(error.message);
          console.error('Database connection error:', error);
        } else {
          setDbStatus('connected');
          console.log('Database connected successfully. Total gigs:', gigs.length);
        }
      } catch (err: any) {
        setDbStatus('error');
        setDbError(err.message || 'Unknown error');
        console.error('Database connection error:', err);
      }
    };
    
    checkConnection();
  }, [gigs.length]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Browse Gigs</h1>
          <p className="mt-2 text-muted-foreground">Find the perfect opportunity for your skills</p>
        </div>

        {/* Database Status Alert */}
        {dbStatus === 'error' && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Database connection error: {dbError}. Please check your Supabase configuration.
            </AlertDescription>
          </Alert>
        )}
        
        {dbStatus === 'connected' && gigs.length === 0 && !isLoading && (
          <Alert className="mb-6">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              Database connected successfully, but no gigs found. Try posting your first gig!
            </AlertDescription>
          </Alert>
        )}

        {/* Search */}
        <div className="relative mb-6 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search gigs by title or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Category Filter */}
        <div className="mb-8 flex flex-wrap gap-2">
          <Badge
            variant={selectedCategory === 'all' ? 'default' : 'outline'}
            className="cursor-pointer px-3 py-1.5 text-sm transition-colors hover:bg-primary hover:text-primary-foreground"
            onClick={() => setSelectedCategory('all')}
          >
            All Categories
          </Badge>
          {GIG_CATEGORIES.map((cat) => (
            <Badge
              key={cat.value}
              variant={selectedCategory === cat.value ? 'default' : 'outline'}
              className="cursor-pointer px-3 py-1.5 text-sm transition-colors hover:bg-primary hover:text-primary-foreground"
              onClick={() => setSelectedCategory(cat.value)}
            >
              {cat.label}
            </Badge>
          ))}
        </div>

        {/* Gigs Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredGigs.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredGigs.map((gig) => (
              <GigCard key={gig.id} gig={gig} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/30 py-20">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Briefcase className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-display text-lg font-semibold">No gigs found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {searchQuery || selectedCategory !== 'all' 
                ? 'Try adjusting your filters' 
                : 'Be the first to post a gig!'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
