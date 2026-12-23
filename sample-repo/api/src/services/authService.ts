import type { LoginRequest, LoginResponse, User } from '@orderdesk/shared';
import { randomBytes } from 'node:crypto';
import { unauthorized } from '../errors';
import { verifyPassword } from '../password';
import type { SessionRepository } from '../repositories/sessionRepository';
import type { UserRecord, UserRepository } from '../repositories/userRepository';

const toUser = ({ id, email, name, role }: UserRecord): User => ({ id, email, name, role });

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionRepository,
  ) {}

  login({ email, password }: LoginRequest): LoginResponse {
    const user = this.users.findByEmail(email.toLowerCase());
    if (!user || !verifyPassword(password, user.passwordHash)) {
      throw unauthorized('Invalid e-mail or password');
    }
    const token = randomBytes(24).toString('hex');
    this.sessions.create(token, user.id);
    return { token, user: toUser(user) };
  }

  logout(token: string): void {
    this.sessions.delete(token);
  }

  authenticate(token: string): User {
    const userId = this.sessions.findUserId(token);
    const user = userId === undefined ? undefined : this.users.findById(userId);
    if (!user) {
      throw unauthorized();
    }
    return toUser(user);
  }
}
