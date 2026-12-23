import { createApp } from './app';
import { config } from './config';
import { openDatabase } from './db/database';
import { seedDatabase } from './db/seed';

const db = openDatabase(config.databasePath);
seedDatabase(db);

createApp(db).listen(config.port, config.host, () => {
  console.log(`OrderDesk API listening on http://${config.host}:${config.port}`);
});
