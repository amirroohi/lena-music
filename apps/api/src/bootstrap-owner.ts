import { config } from 'dotenv';
import { resolve } from 'node:path';
import { DatabaseService } from './database.service';
import { hashPassword } from './auth/password';

config({ path: resolve(__dirname, '../../../.env') });

async function bootstrap() {
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const name = process.env.OWNER_NAME?.trim();
  const password = process.env.OWNER_PASSWORD;
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !name || !password || password.length < 12 || password.length > 256) throw new Error('Set OWNER_EMAIL, OWNER_NAME and OWNER_PASSWORD (12–256 characters)');
  const db = new DatabaseService();
  try {
    await db.$transaction(async tx => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(512019)::text`;
      if (await tx.user.findFirst({ where: { role: 'OWNER' } })) throw new Error('An owner account already exists');
      await tx.user.create({ data: { email, name, passwordHash: await hashPassword(password), role: 'OWNER' } });
    });
    console.log('Owner account created');
  } finally {
    await db.$disconnect();
  }
}

void bootstrap().catch(error => { console.error(error.message); process.exitCode = 1; });
