import 'dotenv/config';
import bcrypt from 'bcryptjs';
import {
  EnquiryStatus,
  EnquiryType,
  GoldRateSource,
  NotificationType,
  PaymentMethod,
  PaymentStatus,
  PrismaClient,
  Purity,
  SubscriptionStatus,
  UserRole
} from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Sri Ganesh Jewellery PostgreSQL database...');

  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const customerPasswordHash = await bcrypt.hash('customer123', 10);

  // 1. Users
  const users = [
    {
      id: 'admin-01',
      name: 'Srihan',
      email: 'admin@sgbw.com',
      phone: '+91 95429 79999',
      passwordHash: adminPasswordHash,
      role: UserRole.admin
    },
    {
      id: 'user-srihan',
      name: 'Srihan',
      email: 'srihan@example.com',
      phone: '+91 95429 79999',
      passwordHash: customerPasswordHash,
      role: UserRole.customer,
      panNumber: 'ABCDE1234F',
      aadhaarNumber: 'XXXX-XXXX-9841',
      address: 'Indiranagar, Bengaluru / Pot Market Hyderabad'
    },
    {
      id: 'user-1',
      name: 'Rajalakshmi Raghavan',
      email: 'rajalakshmi@example.com',
      phone: '+91 98490 23456',
      passwordHash: customerPasswordHash,
      role: UserRole.customer,
      panNumber: 'FGHIJ5678K',
      aadhaarNumber: 'XXXX-XXXX-1234',
      address: 'Banjara Hills, Hyderabad, Telangana 500034'
    },
    {
      id: 'user-3',
      name: 'Divya Venkatraman',
      email: 'divya@example.com',
      phone: '+91 98492 88712',
      passwordHash: customerPasswordHash,
      role: UserRole.customer,
      panNumber: 'KLMNO9012P',
      aadhaarNumber: 'XXXX-XXXX-5678',
      address: 'Jayanagar, Bengaluru, Karnataka 560041'
    }
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user
    });
  }

  // 2. Live Gold Rates & History
  await prisma.goldRate.upsert({
    where: { id: 'current' },
    update: {},
    create: {
      id: 'current',
      gold22k: 11614,
      gold22kChange: 0,
      gold24k: 12707,
      gold24kChange: 0,
      silver: 170,
      silverChange: 0,
      lastUpdated: 'Today (IBJA Official Live)'
    }
  });

  const historySeed = [
    {
      id: 'rate-hist-014',
      date: '2026-12-03',
      time: '09:30 AM IST',
      gold22k: 11614,
      gold22kChange: 0,
      gold24k: 12707,
      gold24kChange: 0,
      silver: 170,
      silverChange: 0,
      source: GoldRateSource.IBJA_LIVE_SYNC,
      note: 'Updated official daily bullion rates (22K ₹11,614/g, 24K ₹12,707/g, Silver ₹170/g)'
    },
    {
      id: 'rate-hist-013',
      date: '2026-12-01',
      time: '06:00 PM IST',
      gold22k: 7325,
      gold22kChange: 15,
      gold24k: 7985,
      gold24kChange: 20,
      silver: 95.3,
      silverChange: 0.6,
      source: GoldRateSource.MARKET_CLOSE,
      note: 'Hyderabad & Bengaluru bullion closing board'
    },
    {
      id: 'rate-hist-012',
      date: '2026-11-30',
      time: '05:45 PM IST',
      gold22k: 7310,
      gold22kChange: -20,
      gold24k: 7965,
      gold24kChange: -25,
      silver: 94.7,
      silverChange: -0.5,
      source: GoldRateSource.MARKET_CLOSE,
      note: 'Mild profit booking in spot bullion'
    },
    {
      id: 'rate-hist-011',
      date: '2026-11-28',
      time: '06:00 PM IST',
      gold22k: 7330,
      gold22kChange: 40,
      gold24k: 7990,
      gold24kChange: 45,
      silver: 95.2,
      silverChange: 1.1,
      source: GoldRateSource.MARKET_CLOSE,
      note: 'Wedding season physical demand uptick'
    }
  ];

  for (const entry of historySeed) {
    await prisma.goldRateHistory.upsert({
      where: { id: entry.id },
      update: {},
      create: entry
    });
  }

  // 3. Categories
  const categories = [
    {
      id: 'antique-bangles',
      name: 'Antique Bangles',
      itemCount: '180+ Designs',
      subtitle: 'Nakshi, Gokhru & Patla styles',
      image: '/images/bangles_kadas.jpg'
    },
    {
      id: 'temple-necklaces',
      name: 'Temple Necklaces',
      itemCount: '140+ Designs',
      subtitle: 'Sacred Lakshmi & Kasu Malas',
      image: '/images/temple_necklace.jpg'
    },
    {
      id: 'chains-mangalsutra',
      name: 'Chains & Mangalsutra',
      itemCount: '150+ Designs',
      subtitle: 'Double Vati, Thali & Nawabi chains',
      image: '/images/chains_mangalsutra.jpg'
    },
    {
      id: 'bridal-kadas',
      name: 'Bridal Kadas',
      itemCount: '80+ Designs',
      subtitle: 'Gaja, Makara & peacock clasps',
      image: '/images/bangles_kadas.jpg'
    },
    {
      id: 'royal-chokers',
      name: 'Royal Chokers',
      itemCount: '95+ Designs',
      subtitle: 'Heavy bridal collar heirlooms',
      image: '/hero_gold_jewellery.jpg'
    },
    {
      id: 'sacred-gold-coins',
      name: 'Sacred Gold Coins',
      itemCount: '1g to 50g Bars',
      subtitle: 'Lakshmi-Ganesh 999 Pure Bullion',
      image: '/images/gold_coins.jpg'
    }
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: cat
    });
  }

  // 4. Products
  const products = [
    {
      id: 'prod-1',
      name: 'Kemp Temple Lakshmi Choker',
      category: 'Royal Chokers',
      grossWeight: 48.5,
      netGoldWeight: 46.2,
      purity: Purity.K22,
      hallmark: 'BIS 916',
      makingChargePercent: 12,
      badge: 'BRIDAL SIGNATURE',
      craftsmanship: 'Nakshi Temple Work',
      occasion: 'Bridal / Muhurtham',
      description:
        'Hand-embossed seated Goddess Lakshmi idol flanked by holy kalash and fine kemp spinels. Handcrafted by hereditary master karigars of Telangana.',
      images: ['/images/products/temple_lakshmi_choker.jpg', '/images/temple_necklace.jpg'],
      inStock: true,
      featured: true,
      stones: 'Untreated Burmese Kemp Rubies & Freshwater Pearls',
      customizable: true
    },
    {
      id: 'prod-2',
      name: 'Regal Mayur Filigree Kada (Pair)',
      category: 'Bridal Kadas',
      grossWeight: 62.0,
      netGoldWeight: 62.0,
      purity: Purity.K22,
      hallmark: 'BIS 916',
      makingChargePercent: 14,
      badge: 'AWARD WINNER',
      craftsmanship: 'Nakshi Temple Work',
      occasion: 'Bridal / Muhurtham',
      description:
        'Twin royal peacocks handcrafted with heirloom filigree wire craft and hidden screw clasp. Cast in solid 22K pure hallmarked gold.',
      images: ['/images/products/regal_mayur_kada.jpg', '/images/bangles_kadas.jpg'],
      inStock: true,
      featured: true,
      stones: 'None (Solid Die-Cast Gold)',
      customizable: true
    },
    {
      id: 'prod-3',
      name: 'Royal Kundan Mangalsutra',
      category: 'Chains & Mangalsutra',
      grossWeight: 26.8,
      netGoldWeight: 25.2,
      purity: Purity.K22,
      hallmark: 'BIS 916',
      makingChargePercent: 11,
      badge: 'SACRED WEDDING',
      craftsmanship: 'Antique Matte Finish',
      occasion: 'Bridal / Muhurtham',
      description:
        'Auspicious double-strand black beads strung with a regal Mughal-inspired uncut kundan centerpiece and floral drop motifs.',
      images: ['/images/products/kundan_mangalsutra.jpg', '/images/chains_mangalsutra.jpg'],
      inStock: true,
      featured: true,
      stones: 'Polki Kundan & South Sea Pearls',
      customizable: true
    },
    {
      id: 'prod-4',
      name: 'Gold Lakshmi Coin (999 Purity) 10g',
      category: 'Sacred Gold Coins',
      grossWeight: 10.0,
      netGoldWeight: 10.0,
      purity: Purity.K24,
      hallmark: '999 Pure',
      makingChargePercent: 3,
      badge: 'AUSPICIOUS',
      craftsmanship: 'Antique Matte Finish',
      occasion: 'Gifting & Auspicious',
      description:
        '24K 999.9 Swiss-minted pure gold Lakshmi-Ganesh auspicious bullion coin sealed in tamper-proof assay card.',
      images: ['/images/products/lakshmi_gold_coin.jpg', '/images/gold_coins.jpg'],
      inStock: true,
      featured: true,
      stones: 'None (999 Pure Bullion)',
      customizable: false
    }
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { id: product.id },
      update: {},
      create: product
    });
  }

  // 5. Scheme Plans
  const plans = [
    {
      id: 'plan-11-plus-1',
      name: 'Sri Ganesh Swarna Sanchay Yojana (11 + 1 Bonus)',
      code: 'SGBW-SSY-11',
      durationMonths: 11,
      bonusMonths: 1,
      minMonthlyAmount: 2000,
      maxMonthlyAmount: 50000,
      description:
        'Pay 11 monthly instalments, and Sri Ganesh Jewellery deposits the 12th month as your loyalty bonus. Plus enjoy 0% making charges (up to 18% value addition) upon maturity!',
      makingChargesWaivedPercent: 18,
      features: [
        '11 Months Installment + 1 Full Month Bonus by SGBW',
        '0% Making Charges (VA waived up to 18%) upon redemption',
        'Fixed monthly savings from ₹2,000 to ₹50,000'
      ]
    },
    {
      id: 'plan-digi-gold-weight',
      name: 'Swarna Vriddhi Weight Accumulator (11 Months)',
      code: 'SGBW-SVW-11',
      durationMonths: 11,
      bonusMonths: 1,
      minMonthlyAmount: 5000,
      maxMonthlyAmount: 100000,
      description:
        'Each monthly payment is instantly converted into grams of 22K gold at the day’s certified IBJA rate. Sri Ganesh adds a 5% extra gold weight bonus at maturity!',
      makingChargesWaivedPercent: 15,
      features: [
        'Gold weight locked at live market rate each month',
        'Protection against rising bullion prices over 11 months',
        '5% additional gold bonus credited at final maturity'
      ]
    }
  ];

  for (const plan of plans) {
    await prisma.schemePlan.upsert({
      where: { code: plan.code },
      update: {},
      create: plan
    });
  }

  // 6. Scheme Subscriptions & Payments
  await prisma.schemeSubscription.upsert({
    where: { subscriptionNumber: 'SSY-2025-0841' },
    update: {},
    create: {
      id: 'sub-101',
      subscriptionNumber: 'SSY-2025-0841',
      userId: 'user-1',
      userName: 'Rajalakshmi Raghavan',
      userPhone: '+91 98490 23456',
      planId: 'plan-11-plus-1',
      planName: 'Swarna Sanchay 11+1',
      monthlyAmount: 10000,
      tenureMonths: 11,
      installmentsPaid: 11,
      totalPaid: 110000,
      bonusAmount: 10000,
      startDate: '2024-11-10',
      nextDueDate: 'Matured',
      maturityDate: '2025-10-10',
      status: SubscriptionStatus.MATURED,
      nomineeName: 'Raghavan Sundaram',
      nomineeRelation: 'Spouse'
    }
  });

  await prisma.schemeSubscription.upsert({
    where: { subscriptionNumber: 'SSY-2025-1102' },
    update: {},
    create: {
      id: 'sub-102',
      subscriptionNumber: 'SSY-2025-1102',
      userId: 'user-srihan',
      userName: 'Srihan',
      userPhone: '+91 95429 79999',
      planId: 'plan-11-plus-1',
      planName: 'Swarna Sanchay 11+1',
      monthlyAmount: 15000,
      tenureMonths: 11,
      installmentsPaid: 0,
      totalPaid: 0,
      bonusAmount: 15000,
      startDate: '2025-10-01',
      nextDueDate: 'Due Today (Instalment #1)',
      maturityDate: '2026-09-01',
      status: SubscriptionStatus.ACTIVE,
      nomineeName: 'Suresh Rao',
      nomineeRelation: 'Father'
    }
  });

  await prisma.paymentTransaction.upsert({
    where: { receiptNumber: 'RCPT-2025-9801' },
    update: {},
    create: {
      id: 'pay-001',
      receiptNumber: 'RCPT-2025-9801',
      subscriptionId: 'sub-101',
      subscriptionNumber: 'SSY-2025-0841',
      customerName: 'Rajalakshmi Raghavan',
      customerPhone: '+91 98490 23456',
      amount: 10000,
      installmentNumber: 11,
      paymentMethod: PaymentMethod.UPI,
      date: '2025-10-05',
      time: '11:42 AM',
      status: PaymentStatus.SUCCESS,
      transactionRef: 'UPI/527810394812/HDFC'
    }
  });

  // 7. Enquiries
  await prisma.enquiry.upsert({
    where: { id: 'enq-01' },
    update: {},
    create: {
      id: 'enq-01',
      customerName: 'Smt. Gayatri Rao',
      phone: '+91 98490 00000',
      email: 'gayatri.rao@gmail.com',
      productName: 'Kemp Temple Lakshmi Choker',
      showroomLocation: 'Hyderabad Flagship (Pot Market)',
      occasion: 'Bridal Wedding Trousseau (Heavy Sets)',
      notes: 'Looking for a matching pair of 48g kadas and maang tikka for Muhurtham.',
      date: '2025-10-09 11:15 AM',
      status: EnquiryStatus.New,
      type: EnquiryType.SHOWROOM_VIEWING
    }
  });

  // 8. Notifications
  await prisma.notification.upsert({
    where: { id: 'notif-1' },
    update: {},
    create: {
      id: 'notif-1',
      title: 'Bullion Board Active',
      message: 'PostgreSQL backend seeded with live IBJA gold rates and catalog inventory.',
      time: 'Just now',
      type: NotificationType.system,
      read: false,
      actionUrl: '/admin'
    }
  });

  // 9. Showrooms
  const showrooms = [
    {
      id: 'hyd-flagship',
      name: 'Hyderabad Flagship (Pot Market)',
      city: 'Secunderabad & Hyderabad',
      address: '48, Jewellers Street, Pot Market, Secunderabad & Hyderabad, Telangana 500003.',
      pinCode: '500003',
      phone: '+91 95429 79999',
      whatsapp: '919542979999',
      timings: 'Open 10:00 AM – 9:00 PM (All 7 Days)',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Pot+Market+Secunderabad&t=&z=15&ie=UTF8&iwloc=&output=embed',
      directionsUrl: 'https://maps.google.com/?q=Pot+Market+Secunderabad'
    },
    {
      id: 'blr-flagship',
      name: 'Bengaluru Flagship (Commercial St)',
      city: 'Bengaluru',
      address: '112, Commercial Street / Jewellers Lane, Shivajinagar, Bengaluru, Karnataka 560001.',
      pinCode: '560001',
      phone: '+91 95429 79999',
      whatsapp: '919542979999',
      timings: 'Open 10:00 AM – 9:00 PM (All 7 Days)',
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Commercial+Street+Bangalore&t=&z=15&ie=UTF8&iwloc=&output=embed',
      directionsUrl: 'https://maps.google.com/?q=Commercial+Street+Bangalore'
    }
  ];

  for (const showroom of showrooms) {
    await prisma.showroom.upsert({
      where: { id: showroom.id },
      update: {},
      create: showroom
    });
  }

  // 10. Testimonials & Store Settings
  await prisma.testimonial.upsert({
    where: { id: 'test-1' },
    update: {},
    create: {
      id: 'test-1',
      name: 'Rajalakshmi Raghavan',
      role: "Daughter's Wedding Bridal Suite",
      city: 'Hyderabad',
      quote:
        "We ordered 8 handcrafted antique bridal bangles for my daughter's wedding in Banjara Hills. Complete pricing transparency—no hidden wastages.",
      badge: 'Verified Buyer',
      rating: 5,
      avatar:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=200&auto=format&fit=crop'
    }
  });

  await prisma.storeSetting.upsert({
    where: { id: 'default' },
    update: {},
    create: { id: 'default' }
  });

  console.log('Seed completed successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
