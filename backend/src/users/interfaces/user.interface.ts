export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  newToday: number;
  newThisMonth: number;
  premiumUsers: number;
  avgWellness: number;
  churnRate: number;
  revenueMetrics: {
    totalRevenue: number;
    mrr: number;
    arr: number;
    averageRevenuePerUser: number;
  };
  wellnessDistribution: {
    critical: number;
    low: number;
    moderate: number;
    good: number;
    excellent: number;
  };
  subscriptionDistribution: {
    trial: number;
    basic: number;
    premium: number;
    enterprise: number;
  };
}

export interface User {
  _id?: any;
  email: string;
  name: string;
  wellnessScore: number;
  lastActive: Date;
  subscription: {
    type: 'trial' | 'basic' | 'premium' | 'enterprise';
    status: 'active' | 'canceled' | 'expired';
  };
  roles?: string[];
  metadata?: any;
  billing?: {
    stripeCustomerId?: string;
    stripeSubscriptionId?: string;
  };
}
