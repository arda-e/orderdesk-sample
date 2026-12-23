import type { DatabaseSync } from 'node:sqlite';

export class SessionRepository {
  constructor(private readonly db: DatabaseSync) {}

  create(token: string, userId: number): void {
    this.db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)').run(token, userId);
  }

  findUserId(token: string): number | undefined {
    const row = this.db.prepare('SELECT user_id FROM sessions WHERE token = ?').get(token) as
      | { user_id: number }
      | undefined;
    return row?.user_id;
  }

  delete(token: string): void {
    this.db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  }
}
