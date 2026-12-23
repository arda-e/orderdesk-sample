export const config = {
  host: process.env.API_HOST ?? '127.0.0.1',
  port: Number(process.env.API_PORT ?? 4010),
  databasePath: process.env.DB_PATH ?? ':memory:',
};
