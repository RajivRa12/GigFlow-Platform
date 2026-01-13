import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
import { format, subDays, startOfDay, isSameDay } from 'date-fns';

interface Gig {
  id: string;
  created_at: string;
  status: string;
}

interface Bid {
  id: string;
  created_at: string;
  status: string;
}

interface GigActivityChartProps {
  gigs: Gig[];
  bids: Bid[];
}

export function GigActivityChart({ gigs, bids }: GigActivityChartProps) {
  const chartData = useMemo(() => {
    const days = 14; // Last 14 days
    const data = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = startOfDay(subDays(new Date(), i));
      
      const gigsCount = gigs.filter(g => 
        isSameDay(new Date(g.created_at), date)
      ).length;
      
      const bidsCount = bids.filter(b => 
        isSameDay(new Date(b.created_at), date)
      ).length;

      data.push({
        date: format(date, 'MMM d'),
        fullDate: format(date, 'MMMM d, yyyy'),
        gigs: gigsCount,
        bids: bidsCount,
      });
    }

    return data;
  }, [gigs, bids]);

  const totalGigs = chartData.reduce((sum, d) => sum + d.gigs, 0);
  const totalBids = chartData.reduce((sum, d) => sum + d.bids, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Activity Over Time
        </CardTitle>
        <CardDescription>
          Gigs posted and bids submitted in the last 14 days ({totalGigs} gigs, {totalBids} bids)
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorGigs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorBids" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                className="text-muted-foreground"
              />
              <YAxis 
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
                className="text-muted-foreground"
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                }}
                labelStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
                labelFormatter={(_, payload) => payload[0]?.payload?.fullDate || ''}
              />
              <Area
                type="monotone"
                dataKey="gigs"
                name="Gigs Posted"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorGigs)"
              />
              <Area
                type="monotone"
                dataKey="bids"
                name="Bids Submitted"
                stroke="hsl(var(--chart-2))"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorBids)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 flex items-center justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full bg-primary" />
            <span className="text-muted-foreground">Gigs Posted</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: 'hsl(var(--chart-2))' }} />
            <span className="text-muted-foreground">Bids Submitted</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}