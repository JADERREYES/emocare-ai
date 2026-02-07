import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserStats, User } from './interfaces/user.interface';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel('User') private userModel: Model<any>,
  ) { }

  async getStats(): Promise<UserStats> {
    const totalUsers = await this.userModel.countDocuments();
    const activeUsers = await this.userModel.countDocuments({
      'lastActive': { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const newToday = await this.userModel.countDocuments({
      'createdAt': { $gte: today }
    });

    const premiumUsers = await this.userModel.countDocuments({
      'subscription.type': 'premium',
      'subscription.status': 'active'
    });

    // Wellness distribution
    const wellnessAgg = await this.userModel.aggregate([
      {
        $group: {
          _id: null,
          avgWellness: { $avg: '$wellnessScore' },
          critical: {
            $sum: { $cond: [{ $lt: ['$wellnessScore', 20] }, 1, 0] }
          },
          low: {
            $sum: {
              $cond: [{
                $and: [
                  { $gte: ['$wellnessScore', 20] },
                  { $lt: ['$wellnessScore', 40] }
                ]
              }, 1, 0]
            }
          },
          moderate: {
            $sum: {
              $cond: [{
                $and: [
                  { $gte: ['$wellnessScore', 40] },
                  { $lt: ['$wellnessScore', 60] }
                ]
              }, 1, 0]
            }
          },
          good: {
            $sum: {
              $cond: [{
                $and: [
                  { $gte: ['$wellnessScore', 60] },
                  { $lt: ['$wellnessScore', 80] }
                ]
              }, 1, 0]
            }
          },
          excellent: {
            $sum: { $cond: [{ $gte: ['$wellnessScore', 80] }, 1, 0] }
          }
        }
      }
    ]);

    const wellnessResult = wellnessAgg[0] || {
      avgWellness: 50,
      critical: 0,
      low: 0,
      moderate: 0,
      good: 0,
      excellent: 0
    };

    // Subscription distribution
    const subscriptionAgg = await this.userModel.aggregate([
      {
        $group: {
          _id: '$subscription.type',
          count: { $sum: 1 }
        }
      }
    ]);

    const subscriptionDistribution = {
      trial: 0,
      basic: 0,
      premium: 0,
      enterprise: 0
    };

    subscriptionAgg.forEach(item => {
      if (subscriptionDistribution.hasOwnProperty(item._id)) {
        subscriptionDistribution[item._id] = item.count;
      }
    });

    return {
      totalUsers,
      activeUsers,
      newToday,
      newThisMonth: Math.floor(totalUsers * 0.1), // EstimaciÃ³n
      premiumUsers,
      avgWellness: wellnessResult.avgWellness || 50,
      churnRate: 5.2, // EstimaciÃ³n
      revenueMetrics: {
        totalRevenue: premiumUsers * 29.99,
        mrr: premiumUsers * 29.99,
        arr: premiumUsers * 29.99 * 12,
        averageRevenuePerUser: 29.99 * (premiumUsers / Math.max(1, totalUsers))
      },
      wellnessDistribution: {
        critical: wellnessResult.critical || 0,
        low: wellnessResult.low || 0,
        moderate: wellnessResult.moderate || 0,
        good: wellnessResult.good || 0,
        excellent: wellnessResult.excellent || 0
      },
      subscriptionDistribution
    };
  }

  async getUsers(filters?: any): Promise<{ users: User[], total: number }> {
    const {
      page = 1,
      limit = 10,
      search,
      role,
      status
    } = filters || {};

    const query: any = {};

    if (search) {
      query.$or = [
        { email: { $regex: search, $options: 'i' } },
        { name: { $regex: search, $options: 'i' } }
      ];
    }

    if (role) {
      query['roles'] = role;
    }

    if (status) {
      query['subscription.status'] = status;
    }

    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.userModel
        .find(query)
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 })
        .lean()
        .exec(),
      this.userModel.countDocuments(query)
    ]);

    // CORRECCIÃ“N DE LA LÃNEA 108:
    return {
      users: users as unknown as unknown as unknown as User[],
      total,
    };
  }

  async findById(id: string): Promise<User> {
    const user = await this.userModel.findById(id).lean().exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user as unknown as unknown as User;
  }

  async createUser(userData: Partial<User>): Promise<User> {
    const user = await this.userModel.create(userData);
    return user.toObject() as unknown as User;
  }

  async updateUser(id: string, updateData: Partial<User>): Promise<User> {
    const user = await this.userModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .lean()
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user as unknown as unknown as User;
  }

  async deleteUser(id: string): Promise<void> {
    const result = await this.userModel.deleteOne({ _id: id }).exec();
    if (result.deletedCount === 0) {
      throw new NotFoundException('User not found');
    }
  }

  async updateSubscription(id: string, subscriptionData: any): Promise<User> {
    const update = {
      'subscription.type': subscriptionData.type,
      'subscription.status': subscriptionData.status,
      'billing.stripeCustomerId': subscriptionData.stripeCustomerId,
      'billing.stripeSubscriptionId': subscriptionData.stripeSubscriptionId,
    };

    const user = await this.userModel
      .findByIdAndUpdate(id, { $set: update }, { new: true })
      .lean()
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user as unknown as unknown as User;
  }

  async getUserActivity(id: string): Promise<any> {
    const user = await this.findById(id);
    // Implementar lÃ³gica de actividad
    return {
      userId: id,
      lastLogin: user.lastActive,
      chatSessions: [],
      contentViewed: [],
      notificationsSent: []
    };
  }

  async getUsersInWellnessRange(min: number, max: number): Promise<User[]> {
    const users = await this.userModel
      .find({
        wellnessScore: { $gte: min, $lte: max }
      })
      .lean()
      .exec();

    return users as unknown as unknown as unknown as User[];
  }


  async findByEmail(email: string): Promise<User | null> {
    const user = await this.userModel.findOne({ email }).lean().exec();
    return user as unknown as unknown as User | null;
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = await this.userModel.create(userData);
    return user.toObject() as unknown as User;
  }

  async update(id: string, updateData: Partial<User>): Promise<User> {
    const user = await this.userModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .lean()
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user as unknown as unknown as User;
  }

  async updateWellnessScore(userId: string, score: number): Promise<User> {
    const user = await this.userModel
      .findByIdAndUpdate(
        userId,
        {
          $set: { wellnessScore: score },
          $currentDate: { lastActive: true }
        },
        { new: true }
      )
      .lean()
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user as unknown as unknown as User;
  }

  async incrementInteractions(userId: string): Promise<void> {
    await this.userModel.updateOne(
      { _id: userId },
      {
        $inc: { 'metadata.interactionCount': 1 },
        $currentDate: { lastActive: true }
      }
    );
  }

  async setOnlineStatus(userId: string, isOnline: boolean): Promise<void> {
    await this.userModel.updateOne(
      { _id: userId },
      {
        $set: { 'metadata.isOnline': isOnline },
        $currentDate: { lastActive: true }
      }
    );
  }
}
