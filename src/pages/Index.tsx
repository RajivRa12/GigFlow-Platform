import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Navbar } from '@/components/layout/Navbar';
import { useAuth } from '@/contexts/AuthContext';
import { useGigs } from '@/hooks/useGigs';
import { GigCard } from '@/components/gigs/GigCard';
import { ArrowRight, Briefcase, Users, Shield, Zap, CheckCircle, Loader2 } from 'lucide-react';

const features = [
  {
    icon: Briefcase,
    title: 'Post Jobs Easily',
    description: 'Create job posts in seconds and reach talented freelancers worldwide.',
  },
  {
    icon: Users,
    title: 'Find Top Talent',
    description: 'Browse bids from skilled professionals and hire the perfect match.',
  },
  {
    icon: Shield,
    title: 'Secure Platform',
    description: 'Your data and transactions are protected with industry-standard security.',
  },
  {
    icon: Zap,
    title: 'Fast & Efficient',
    description: 'Streamlined workflow to get your projects started quickly.',
  },
];

const steps = [
  { step: '01', title: 'Post a Gig', description: 'Describe your project and set your budget' },
  { step: '02', title: 'Receive Bids', description: 'Freelancers submit proposals for your project' },
  { step: '03', title: 'Hire & Collaborate', description: 'Choose the best fit and start working' },
];

export default function Index() {
  const { user } = useAuth();
  const { gigs, isLoading } = useGigs();
  
  const openGigs = gigs.filter(g => g.status === 'open').slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-hero py-20 lg:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_hsl(172_66%_50%_/_0.15),_transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_hsl(190_80%_45%_/_0.1),_transparent_50%)]" />
        
        <div className="container relative mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-primary">
              <Zap className="h-4 w-4" />
              The Future of Freelancing
            </div>
            
            <h1 className="font-display text-4xl font-bold tracking-tight text-background sm:text-5xl lg:text-6xl">
              Find the perfect{' '}
              <span className="text-gradient">freelance gig</span>{' '}
              or hire top talent
            </h1>
            
            <p className="mt-6 text-lg text-muted-foreground">
              GigFlow connects clients with skilled freelancers. Post jobs, submit bids, 
              and collaborate seamlessly on your next project.
            </p>
            
            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
              {user ? (
                <>
                  <Link to="/gigs">
                    <Button variant="hero" size="xl">
                      Browse Open Gigs
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Link to="/post-gig">
                    <Button variant="hero-outline" size="xl" className="border-background/30 text-background hover:bg-background hover:text-foreground">
                      Post a New Gig
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register">
                    <Button variant="hero" size="xl">
                      Get Started Free
                      <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                  <Link to="/gigs">
                    <Button variant="hero-outline" size="xl" className="border-background/30 text-background hover:bg-background hover:text-foreground">
                      Browse Gigs
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Why Choose GigFlow?
            </h2>
            <p className="mt-4 text-muted-foreground">
              Everything you need to succeed in the freelance marketplace
            </p>
          </div>
          
          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div 
                key={feature.title}
                className="group rounded-2xl border border-border bg-card p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-primary text-primary-foreground transition-transform duration-300 group-hover:scale-110">
                  <feature.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-muted/50 py-20">
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              How It Works
            </h2>
            <p className="mt-4 text-muted-foreground">
              Get started in three simple steps
            </p>
          </div>
          
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {steps.map((item, index) => (
              <div key={item.step} className="relative text-center">
                {index < steps.length - 1 && (
                  <div className="absolute left-1/2 top-8 hidden h-0.5 w-full bg-gradient-to-r from-primary to-primary/30 md:block" />
                )}
                <div className="relative mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-primary text-primary-foreground shadow-glow">
                  <span className="font-display text-xl font-bold">{item.step}</span>
                </div>
                <h3 className="font-display text-xl font-semibold">{item.title}</h3>
                <p className="mt-2 text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Gigs */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold">Latest Gigs</h2>
              <p className="mt-2 text-muted-foreground">Fresh opportunities waiting for you</p>
            </div>
            <Link to="/gigs">
              <Button variant="outline">
                View All
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
          
          {isLoading ? (
            <div className="mt-10 flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : openGigs.length > 0 ? (
            <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {openGigs.map((gig) => (
                <GigCard key={gig.id} gig={gig} />
              ))}
            </div>
          ) : (
            <div className="mt-10 text-center py-12 text-muted-foreground">
              No gigs available yet. Be the first to post one!
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-hero py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-display text-3xl font-bold text-background sm:text-4xl">
            Ready to Get Started?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Join thousands of freelancers and clients who trust GigFlow for their projects.
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link to="/register">
              <Button variant="hero" size="lg">
                Create Free Account
              </Button>
            </Link>
          </div>
          <div className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-primary" />
              No credit card required
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-primary" />
              Free to post gigs
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary">
                <Briefcase className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="font-display text-lg font-bold">GigFlow</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2026 GigFlow. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
