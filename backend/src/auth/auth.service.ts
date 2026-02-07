import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { User } from './schemas/user.schema';

interface LoginResponse {
  access_token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

@Injectable()
export class AuthService {
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
  private readonly JWT_EXPIRES_IN = '7d';

  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
  ) { }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.userModel.findOne({ email }).exec();

    if (!user) {
      return null;
    }

    // Verificar si el usuario tiene propiedad password (dependiendo de cómo se definió el schema)
    const userObj = user.toObject ? user.toObject() : (user as any);

    if (!userObj.password) {
      return null;
    }

    const isPasswordValid = await bcrypt.compare(password, userObj.password);
    return isPasswordValid ? user : null;
  }

  async generateToken(user: User): Promise<string> {
    const payload = {
      sub: user._id,
      email: user.email,
      role: user.role,
    };

    return jwt.sign(payload, this.JWT_SECRET, {
      expiresIn: this.JWT_EXPIRES_IN,
    });
  }

  async register(data: {
    email: string;
    password: string;
    name: string;
    role?: string;
  }): Promise<LoginResponse> {
    const existingUser = await this.userModel.findOne({ email: data.email });
    if (existingUser) {
      throw new UnauthorizedException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await this.userModel.create({
      email: data.email,
      password: hashedPassword,
      name: data.name,
      role: data.role || 'user',
      createdAt: new Date(),
    });

    const token = await this.generateToken(user);

    return {
      access_token: token,
      user: {
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };
  }

  async refreshToken(refreshToken: string): Promise<{ access_token: string }> {
    try {
      const payload = jwt.verify(refreshToken, this.JWT_SECRET) as any;
      const user = await this.userModel.findById(payload.sub);

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const newToken = await this.generateToken(user);
      return { access_token: newToken };
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }
}