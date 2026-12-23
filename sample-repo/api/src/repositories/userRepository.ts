import type { Role, User } from '@orderdesk/shared';
import type { DatabaseSync } from 'node:sqlite';

export interface UserRecord extends User {
  passwordHash: string;
}

interface UserRow {
  id: number;
  email: string;
  name: string;
  role: Role;
  password_hash: string;
}

const toRecord = ({ password_hash, ...row }: UserRow): UserRecord => ({ ...row, passwordHash: password_hash });

export class UserRepository {
  constructor(private readonly db: DatabaseSync) {}

  findByEmail(email: string): UserRecord | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as UserRow | undefined;
    return row && toRecord(row);
  }

  findById(id: number): UserRecord | undefined {
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as UserRow | undefined;
    return row && toRecord(row);
  }
}
