// Demo data for the portal. Safe to run many times (it clears the tables first).
// NOTE: market prices created here are SAMPLE DATA for demonstration, not live prices.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const SAMPLE_SOURCE = 'Sample data (demo seed, not live)';

const categories = [
  ['Vegetables', 'Leafy and fruit vegetables'],
  ['Fruits', 'Tropical and highland fruits'],
  ['Root Crops & Tubers', 'Potato, manioc, sweet potato'],
  ['Spices & Condiments', 'Chilli, onion, ginger'],
];

// [crop, category, base price LKR/kg]
const crops = [
  ['Carrot', 'Vegetables', 220], ['Cabbage', 'Vegetables', 140], ['Tomato', 'Vegetables', 260],
  ['Beans', 'Vegetables', 340], ['Pumpkin', 'Vegetables', 110], ['Brinjal', 'Vegetables', 200],
  ['Banana', 'Fruits', 180], ['Potato', 'Root Crops & Tubers', 280],
  ['Onion', 'Spices & Condiments', 300], ['Green Chilli', 'Spices & Condiments', 450],
];

// [market, district, price multiplier]
const markets = [
  ['Dambulla', 'Matale', 0.92], ['Colombo', 'Colombo', 1.1], ['Kandy', 'Kandy', 1.03],
  ['Kegalle', 'Kegalle', 1.0], ['Nuwara Eliya', 'Nuwara Eliya', 0.95], ['Kurunegala', 'Kurunegala', 1.0],
];

const advisoryCategories = [
  'Crop Cultivation', 'Soil Preparation', 'Fertilizer Recommendations', 'Irrigation Management',
  'Pest Control', 'Plant Disease Management', 'Harvesting Guidelines', 'Seasonal Recommendations',
];

async function main() {
  console.log('Clearing old data...');
  for (const m of ['auditLog', 'notification', 'inquiry', 'announcement', 'cropAdvisory', 'advisoryCategory',
    'marketPrice', 'market', 'cropListing', 'crop', 'cropCategory', 'farmerProfile', 'buyerProfile',
    'agriculturalOfficerProfile', 'user']) {
    await prisma[m].deleteMany();
  }

  console.log('Creating users...');
  const hash = (p) => bcrypt.hash(p, 10);
  const mk = async (name, email, pw, role, phone, profile) =>
    prisma.user.create({ data: { name, email, passwordHash: await hash(pw), role, phone, ...profile } });

  const admin = await mk('System Administrator', 'admin@agriportal.lk', 'Admin@123', 'ADMIN', '0112345678', {});
  const officer = await mk('Dr. Kamala Jayasinghe', 'officer@agriportal.lk', 'Officer@123', 'OFFICER', '0812223344', {
    officerProfile: { create: { designation: 'Agricultural Instructor', office: 'Regional Agriculture Office, Kandy', district: 'Kandy' } },
  });
  const farmer = await mk('Sunil Bandara', 'farmer@agriportal.lk', 'Farmer@123', 'FARMER', '0771234567', {
    farmerProfile: { create: { farmName: 'Bandara Highland Farm', district: 'Nuwara Eliya', address: 'Kandapola, Nuwara Eliya', bio: 'Third-generation vegetable farmer growing carrot, cabbage and leeks.' } },
  });
  const farmer2 = await mk('Nadeesha Fernando', 'farmer2@agriportal.lk', 'Farmer@123', 'FARMER', '0712345678', {
    farmerProfile: { create: { farmName: 'Fernando Farm', district: 'Kurunegala', address: 'Polgahawela, Kurunegala', bio: 'Growing banana, pumpkin and brinjal.' } },
  });
  const buyer = await mk('Ruwan Silva', 'buyer@agriportal.lk', 'Buyer@123', 'BUYER', '0761234567', {
    buyerProfile: { create: { businessName: 'Silva Fresh Produce', district: 'Colombo', address: 'Manning Market, Colombo' } },
  });

  console.log('Creating crops, markets and categories...');
  const catMap = {};
  for (const [name, description] of categories) catMap[name] = await prisma.cropCategory.create({ data: { name, description } });
  const cropMap = {};
  for (const [name, cat] of crops) cropMap[name] = await prisma.crop.create({ data: { name, categoryId: catMap[cat].id } });
  const marketRows = [];
  for (const [name, district] of markets) marketRows.push(await prisma.market.create({ data: { name, district } }));
  const advCats = [];
  for (const name of advisoryCategories) advCats.push(await prisma.advisoryCategory.create({ data: { name } }));

  console.log('Creating 30 days of sample market prices...');
  const today = new Date();
  const base = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const rows = [];
  crops.forEach(([cropName, , basePrice], ci) => {
    markets.forEach(([, , mult], mi) => {
      for (let d = 29; d >= 0; d--) {
        const wave = 1 + 0.07 * Math.sin((29 - d) * 0.6 + ci * 1.3 + mi * 0.7);
        rows.push({
          cropId: cropMap[cropName].id,
          marketId: marketRows[mi].id,
          pricePerKg: Math.round(basePrice * mult * wave),
          unit: 'kg',
          source: SAMPLE_SOURCE,
          recordedDate: new Date(base - d * 86400000),
          recordedById: admin.id,
        });
      }
    });
  });
  await prisma.marketPrice.createMany({ data: rows });

  console.log('Creating listings...');
  const L = (farmerId, crop, title, price, qty, district, location, description, status = 'AVAILABLE') =>
    ({ farmerId, cropId: cropMap[crop].id, title, pricePerKg: price, quantityKg: qty, district, location, description, status });
  await prisma.cropListing.createMany({ data: [
    L(farmer.id, 'Carrot', 'Fresh Nuwara Eliya Carrots', 210, 800, 'Nuwara Eliya', 'Kandapola', 'Harvested this week, washed and sorted. Bulk orders welcome.'),
    L(farmer.id, 'Cabbage', 'Highland Cabbage', 135, 1200, 'Nuwara Eliya', 'Kandapola', 'Firm, medium-size heads grown in cool climate.'),
    L(farmer.id, 'Beans', 'Tender Green Beans', 330, 300, 'Nuwara Eliya', 'Ramboda', 'Hand-picked tender beans.'),
    L(farmer.id, 'Potato', 'Nuwara Eliya Potatoes', 270, 0, 'Nuwara Eliya', 'Kandapola', 'Currently sold out. New harvest expected soon.', 'OUT_OF_STOCK'),
    L(farmer2.id, 'Banana', 'Ambul Bananas', 170, 600, 'Kurunegala', 'Polgahawela', 'Sweet ambul bananas, naturally ripened.'),
    L(farmer2.id, 'Pumpkin', 'Fresh Pumpkin', 100, 900, 'Kurunegala', 'Polgahawela', 'Large pumpkins, good for curries.'),
    L(farmer2.id, 'Brinjal', 'Long Purple Brinjal', 190, 250, 'Kurunegala', 'Mawathagama', 'Fresh brinjal picked every morning.'),
    L(farmer2.id, 'Green Chilli', 'Green Chilli (Spicy)', 430, 120, 'Kurunegala', 'Mawathagama', 'Strong flavour, ideal for restaurants.'),
  ] });
  const listing = await prisma.cropListing.findFirst({ where: { farmerId: farmer.id }, orderBy: { id: 'asc' } });

  console.log('Creating advisories...');
  const A = (i, cropCat, title, summary, content, practices, status = 'PUBLISHED') => ({
    title, summary, content, practices, status, authorId: officer.id,
    advisoryCategoryId: advCats[i].id, cropCategoryId: cropCat ? catMap[cropCat].id : null,
    publishedAt: status === 'PUBLISHED' ? new Date() : null,
  });
  await prisma.cropAdvisory.createMany({ data: [
    A(0, 'Vegetables', 'Growing carrots in the up-country', 'Key steps for a healthy carrot crop in Nuwara Eliya and Badulla.',
      'Carrots grow best in cool climates with loose, deep, well-drained soil. Sow seed directly because transplanting damages the taproot.',
      'Sow seed 1 cm deep in rows 30 cm apart\nThin seedlings to 5 cm after 3 weeks\nKeep soil evenly moist\nHarvest at 90 to 110 days'),
    A(1, null, 'Preparing soil before the season', 'Simple soil preparation steps that improve yield.',
      'Good soil preparation improves root growth and water use. Test soil pH where possible and aim for 6.0 to 6.8 for most vegetables.',
      'Deep-plough or dig to 30 cm\nMix in compost or well-rotted manure\nLevel beds and mark drainage channels\nApply lime only if a soil test shows acidity'),
    A(2, 'Vegetables', 'Balanced fertilizer for cabbage', 'How to split fertilizer for better cabbage heads.',
      'Cabbage needs nitrogen for leaf growth and potassium for firm heads. Follow the Department of Agriculture recommendation for your zone and avoid over-applying nitrogen.',
      'Apply basal dressing at planting\nTop-dress in 2 or 3 splits\nDo not apply fertilizer on wet leaves\nKeep records of what you apply'),
    A(3, null, 'Irrigation in the dry season', 'Save water and protect crops during dry spells.',
      'Water early in the morning to reduce evaporation. Mulching keeps soil moist and cuts weed growth. Drip lines use less water than flooding.',
      'Water at the base of plants\nMulch with straw or dry leaves\nCheck soil moisture before each watering\nAvoid watering at midday'),
    A(4, 'Vegetables', 'Controlling diamondback moth in cabbage', 'Integrated pest management for a common cabbage pest.',
      'Diamondback moth caterpillars damage leaves and can destroy young plants. Rotating crops and encouraging natural enemies reduces the problem.',
      'Scout fields twice a week\nRotate with non-brassica crops\nUse recommended insecticides only when the threshold is reached\nRotate insecticide groups'),
    A(5, 'Vegetables', 'Preventing blight in tomato and potato', 'Recognise early blight symptoms and act quickly.',
      'Blight spreads fast in cool, wet weather. Brown spots with yellow rings on leaves are an early sign.',
      'Use healthy certified seed\nRemove and destroy infected leaves\nAvoid overhead irrigation\nSpray recommended fungicide at the first sign'),
    A(6, 'Fruits', 'When to harvest bananas', 'Harvest at the right maturity for better price and shelf life.',
      'Bananas should be cut when fingers are rounded and the angles have faded, usually 90 to 110 days after bunch emergence.',
      'Use a sharp tool and support the bunch\nAvoid dropping bunches\nKeep harvested bunches in shade\nTransport in padded crates'),
    A(7, null, 'Preparing for the Maha season', 'Plan crops, seed and inputs before the Maha rains.',
      'Check forecast information, choose suitable varieties and arrange seed and fertilizer early.',
      'Buy certified seed early\nPlan drainage for heavy rain\nSpread planting dates\nWatch Department of Meteorology updates', 'DRAFT'),
  ] });

  await prisma.announcement.createMany({ data: [
    { title: 'Welcome to the Agricultural Market & Crop Advisory Portal', content: 'Farmers can list crops, buyers can send inquiries, and officers share advice here.', authorId: admin.id },
    { title: 'Market prices are officer-entered', content: 'Prices come from records entered by administrators and officers. Always confirm at your local market before a big sale.', authorId: officer.id },
  ] });

  if (listing) {
    await prisma.inquiry.create({ data: {
      listingId: listing.id, buyerId: buyer.id, farmerId: farmer.id,
      message: 'Can you supply 200 kg to Colombo on Friday?', quantityKg: 200,
    } });
    await prisma.notification.create({ data: { userId: farmer.id, title: 'New buyer inquiry', message: 'Ruwan Silva asked about "Fresh Nuwara Eliya Carrots".' } });
  }
  await prisma.auditLog.create({ data: { userId: admin.id, action: 'SEED', entity: 'System', details: { note: 'Demo data created' } } });

  console.log('\nSeed complete. Demo logins:');
  console.log('  ADMIN   admin@agriportal.lk    Admin@123');
  console.log('  OFFICER officer@agriportal.lk  Officer@123');
  console.log('  FARMER  farmer@agriportal.lk   Farmer@123');
  console.log('  BUYER   buyer@agriportal.lk    Buyer@123');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
