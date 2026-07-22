/**
 * Seed script. Idempotent: safe to re-run. Bootstraps a platform super admin.
 * Full demo institution + catalog/routes/customers is expanded in Batch 11.
 */
import bcrypt from 'bcryptjs';
import { customAlphabet } from 'nanoid';
import { PrismaClient } from '../src/generated/prisma/index.js';

const prisma = new PrismaClient();
const nano = customAlphabet('346789abcdefghijkmnpqrtwxyz', 16);

async function main() {
  const mobile = process.env.SUPERADMIN_MOBILE ?? '9999999999';
  const password = process.env.SUPERADMIN_PASSWORD ?? 'Admin@12345';

  const existing = await prisma.user.findFirst({
    where: { role: 'super_admin', mobile, institutionId: null },
  });

  if (existing) {
    console.log(`Super admin already exists (mobile ${mobile}).`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.user.create({
    data: {
      hashId: nano(),
      institutionId: null,
      name: 'Platform Super Admin',
      mobile,
      email: 'superadmin@dewroute.com',
      passwordHash,
      role: 'super_admin',
      preferredLanguage: 'en',
    },
  });

  console.log(`Seeded super admin. Login mobile: ${mobile}  password: ${password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
