const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('password123', 10);

  await prisma.user.createMany({
    data: [
      { name: 'Admin User', email: 'admin@farm.com', password: hash, role: 'ADMIN' },
      { name: 'John Farmer', email: 'farmer@farm.com', password: hash, role: 'FARMER' },
      { name: 'Dr. Smith', email: 'vet@farm.com', password: hash, role: 'VETERINARIAN' },
    ],
    skipDuplicates: true,
  });

  await prisma.mrlLimit.createMany({
    data: [
      { antibiotic: 'Oxytetracycline', limitValue: 100 },
      { antibiotic: 'Amoxicillin', limitValue: 50 },
      { antibiotic: 'Enrofloxacin', limitValue: 100 },
      { antibiotic: 'Tylosin', limitValue: 100 },
      { antibiotic: 'Streptomycin', limitValue: 200 },
      { antibiotic: 'Penicillin', limitValue: 50 },
    ],
    skipDuplicates: true,
  });

  console.log('Seed complete. Login: admin@farm.com / password123');
}

main().catch(console.error).finally(() => prisma.$disconnect());
