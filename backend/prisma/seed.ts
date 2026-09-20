import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const categories = [
  { name: 'Phones', slug: 'phones' },
  { name: 'Laptops', slug: 'laptops' },
  { name: 'Tablets', slug: 'tablets' },
  { name: 'Audio', slug: 'audio' },
  { name: 'Monitors', slug: 'monitors' },
  { name: 'Chargers', slug: 'chargers' },
  { name: 'Cables', slug: 'cables' },
  { name: 'Cases', slug: 'cases' },
  { name: 'Smartwatches', slug: 'smartwatches' },
  { name: 'Gaming', slug: 'gaming' },
  { name: 'Spare Parts', slug: 'spare-parts' },
];

async function main() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: category,
    });
  }

  console.log('Seeded categories:', categories.length);
}

main()
  .catch((error) => {
    console.error('Seed categories error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
