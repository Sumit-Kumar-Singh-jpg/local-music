import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../db/client';
import { Role } from '@prisma/client';

export const JWT_SECRET = process.env.JWT_SECRET || (process.env.NODE_ENV === 'production' ? '' : 'local-music-development-only');
if (!JWT_SECRET) throw new Error('JWT_SECRET is required in production');

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  static async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static generateToken(userId: string, role: Role): string {
    return jwt.sign({ userId, role }, JWT_SECRET, { expiresIn: '7d' });
  }

  static async createUser(data: { name: string; email: string; passwordHash: string; username: string }) {
    return prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash: data.passwordHash,
        isApproved: process.env.AUTO_APPROVE_USERS === 'true',
        profile: {
          create: {
            handle: data.username,
            displayName: data.name,
            avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${data.username}`,
            settings: {
              audioQuality: 'NORMAL',
              theme: 'SYSTEM',
              dataSaver: false,
              explicitFilter: false,
            },
          },
        },
      },
      include: {
        profile: true,
      },
    });
  }

  static async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
      include: { profile: true, artistProfile: true },
    });
  }

  static async findUserByUsername(username: string) {
    return prisma.user.findUnique({
      where: { username },
      include: { profile: true, artistProfile: true },
    });
  }

  static async findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: { profile: true, artistProfile: true },
    });
  }

  static async validateUser(identifier: string) {
    return prisma.user.findFirst({
      where: {
        OR: [
          { id: identifier },
          { email: identifier },
          { username: identifier }
        ]
      },
      include: { profile: true, artistProfile: true },
    });
  }
}
