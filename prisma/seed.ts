import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding VendorSaathi Bengaluru database...");

  const vendors = [
    {
      vendorCode: "VND-BLR-2026-001",
      fullName: "Lakshmi Narayana",
      phone: "9845123401",
      phoneVerified: true,
      aadhaarLast4: "4821",
      stallName: "Lakshmi Tiffin Corner",
      category: "Street Food",
      zone: "Jayanagar",
      landmark: "4th Block, Near BDA Complex",
      operatingHours: "06:30 AM – 11:30 AM",
      yearsActive: 9,
      status: "VERIFIED",
      svanidhiEligible: true,
      fssaiRegistered: true,
      issuedAt: new Date("2026-01-12T08:30:00Z"),
    },
    {
      vendorCode: "VND-BLR-2026-002",
      fullName: "Meenakshi Sundaram",
      phone: "9900234512",
      phoneVerified: true,
      aadhaarLast4: "7319",
      stallName: "Kaveri Fresh Greens",
      category: "Vegetables",
      zone: "KR Market",
      landmark: "North Gate, Wholesale Lane 2",
      operatingHours: "05:00 AM – 01:00 PM",
      yearsActive: 14,
      status: "VERIFIED",
      svanidhiEligible: true,
      fssaiRegistered: false,
      issuedAt: new Date("2026-01-18T06:15:00Z"),
    },
    {
      vendorCode: "VND-BLR-2026-003",
      fullName: "Shanthamma Gowda",
      phone: "9741345623",
      phoneVerified: true,
      aadhaarLast4: "2054",
      stallName: "Sri Mallige Pushpa Stall",
      category: "Flowers",
      zone: "Malleswaram",
      landmark: "8th Cross, Beside Sampige Road",
      operatingHours: "05:30 AM – 08:30 PM",
      yearsActive: 11,
      status: "VERIFIED",
      svanidhiEligible: true,
      fssaiRegistered: false,
      issuedAt: new Date("2026-02-02T07:00:00Z"),
    },
    {
      vendorCode: "VND-BLR-2026-004",
      fullName: "Ramesh Babu K",
      phone: "9886456734",
      phoneVerified: true,
      aadhaarLast4: "6190",
      stallName: "Filter Kaapi & Bun Maska",
      category: "Tea & Snacks",
      zone: "Indiranagar",
      landmark: "100 Feet Road, Near CMH Metro",
      operatingHours: "07:00 AM – 07:30 PM",
      yearsActive: 6,
      status: "VERIFIED",
      svanidhiEligible: true,
      fssaiRegistered: true,
      issuedAt: new Date("2026-02-14T09:45:00Z"),
    },
    {
      vendorCode: "VND-BLR-2026-005",
      fullName: "Kavitha Rao",
      phone: "9632567845",
      phoneVerified: true,
      aadhaarLast4: "8842",
      stallName: "Channapatna Crafts Cart",
      category: "Handicrafts",
      zone: "Jayanagar",
      landmark: "3rd Block, Cool Joint Junction",
      operatingHours: "10:30 AM – 08:00 PM",
      yearsActive: 4,
      status: "VERIFIED",
      svanidhiEligible: true,
      fssaiRegistered: false,
      issuedAt: new Date("2026-02-26T11:20:00Z"),
    },
    {
      vendorCode: "VND-BLR-2026-006",
      fullName: "Syed Irfan",
      phone: "9980678956",
      phoneVerified: true,
      aadhaarLast4: "3476",
      stallName: "Metro Footwear & Zip Repair",
      category: "Repairs",
      zone: "Banashankari",
      landmark: "Stage 2, Near Bus Terminal",
      operatingHours: "09:00 AM – 08:00 PM",
      yearsActive: 8,
      status: "VERIFIED",
      svanidhiEligible: true,
      fssaiRegistered: false,
      issuedAt: new Date("2026-03-04T10:10:00Z"),
    },
    {
      vendorCode: "VND-BLR-2026-007",
      fullName: "Manjunath Shetty",
      phone: "9448789067",
      phoneVerified: true,
      aadhaarLast4: "5513",
      stallName: "Udupi Masala Dosa Cart",
      category: "Street Food",
      zone: "Banashankari",
      landmark: "3rd Stage, Near BDA Park",
      operatingHours: "04:30 PM – 10:00 PM",
      yearsActive: 3,
      status: "PENDING",
      svanidhiEligible: true,
      fssaiRegistered: true,
      issuedAt: new Date("2026-03-21T16:00:00Z"),
    },
    {
      vendorCode: "VND-BLR-2026-008",
      fullName: "Anitha Kumari",
      phone: "9148890178",
      phoneVerified: false,
      aadhaarLast4: "9028",
      stallName: "Nandini Tender Coconut & Juice",
      category: "Tea & Snacks",
      zone: "Indiranagar",
      landmark: "12th Main, Opposite Park Gate",
      operatingHours: "08:00 AM – 06:00 PM",
      yearsActive: 2,
      status: "PENDING",
      svanidhiEligible: true,
      fssaiRegistered: false,
      issuedAt: new Date("2026-03-24T09:05:00Z"),
    },
  ];

  const vendorMap = new Map<string, string>();
  for (const v of vendors) {
    const record = await prisma.vendor.upsert({
      where: { vendorCode: v.vendorCode },
      update: {
        fullName: v.fullName,
        phone: v.phone,
        phoneVerified: v.phoneVerified,
        aadhaarLast4: v.aadhaarLast4,
        stallName: v.stallName,
        category: v.category,
        zone: v.zone,
        landmark: v.landmark,
        operatingHours: v.operatingHours,
        yearsActive: v.yearsActive,
        status: v.status,
        svanidhiEligible: v.svanidhiEligible,
        fssaiRegistered: v.fssaiRegistered,
      },
      create: v,
    });
    vendorMap.set(v.vendorCode, record.id);
  }

  const schemes = [
    {
      slug: "pm-svanidhi",
      title: "PM SVANidhi Micro-Loan Scheme",
      shortTitle: "PM SVANidhi",
      ministry: "Ministry of Housing & Urban Affairs",
      benefitHeadline: "₹10k / ₹20k / ₹50k Collateral-Free Loan",
      summary:
        "Tiered working capital loans for urban street vendors with 7% interest subsidy and cashback on digital UPI repayments.",
      description:
        "PM Street Vendor's AtmaNirbhar Nidhi (PM SVANidhi) enables verified vendors to access affordable working capital starting at ₹10,000, scaling to ₹20,000 and ₹50,000 on timely repayment—no collateral required.",
      maxBenefit: "₹50,000",
      category: "Credit & Loans",
      active: true,
      officialUrl: "https://pmsvanidhi.mohua.gov.in/",
      sortOrder: 1,
      documents: JSON.stringify([
        "Aadhaar Card linked with active mobile number",
        "Certificate of Vending (CoV) / VendorSaathi Digital ID",
        "Active Savings Bank Account passbook / statement",
        "Passport-size photograph (digital copy accepted)",
      ]),
      questions: JSON.stringify([
        {
          id: "q1",
          text: "Do you actively vend goods or services within Bengaluru municipal limits?",
          requiredAnswer: true,
          explanation: "Scheme covers street vendors operating in urban local body (BBMP) limits.",
        },
        {
          id: "q2",
          text: "Do you have an Aadhaar-linked mobile number and an active bank account?",
          requiredAnswer: true,
          explanation: "Direct benefit transfer and e-KYC require an Aadhaar-linked phone and bank account.",
        },
        {
          id: "q3",
          text: "Is your street vending business currently free from any defaulted PM SVANidhi tranche?",
          requiredAnswer: true,
          explanation: "No active default is allowed to unlock the first or subsequent loan tranches.",
        },
      ]),
    },
    {
      slug: "fssai-hygiene",
      title: "FSSAI Hygiene Registration",
      shortTitle: "FSSAI Basic",
      ministry: "Food Safety and Standards Authority of India",
      benefitHeadline: "Official Food Safety Badge & Training",
      summary:
        "Fast-track basic registration for street food and beverage carts along with FoSTaC safe food handling certification.",
      description:
        "Street food and tea/snack vendors with annual turnover under ₹12 lakh qualify for FSSAI Basic Registration at a nominal ₹100/year fee, strengthening customer trust and protecting against hygiene-related notices.",
      maxBenefit: "₹100/yr Fee",
      category: "Compliance",
      active: true,
      officialUrl: "https://foscos.fssai.gov.in/",
      sortOrder: 2,
      documents: JSON.stringify([
        "Aadhaar / Voter ID of the stall proprietor",
        "Passport-size photograph",
        "VendorSaathi Digital ID or stall location proof",
        "Clean water & food handling self-declaration",
      ]),
      questions: JSON.stringify([
        {
          id: "q1",
          text: "Does your stall prepare, pack, or sell cooked food, beverages, or fresh snacks?",
          requiredAnswer: true,
          explanation: "FSSAI registration applies specifically to food and beverage handling vendors.",
        },
        {
          id: "q2",
          text: "Is your annual stall turnover below ₹12 lakh?",
          requiredAnswer: true,
          explanation: "Vendors below ₹12 lakh qualify for Basic Registration instead of a State License.",
        },
        {
          id: "q3",
          text: "Are you willing to follow basic potable water and covered-food storage norms?",
          requiredAnswer: true,
          explanation: "Compliance with FoSTaC street food hygiene guidelines is required.",
        },
      ]),
    },
    {
      slug: "pm-suraksha-bima",
      title: "PM Suraksha Bima Yojana",
      shortTitle: "PMSBY Insurance",
      ministry: "Department of Financial Services",
      benefitHeadline: "₹2 Lakh Accidental Cover at ₹20/Year",
      summary:
        "Low-cost accidental death and permanent disability insurance designed to safeguard vendor households against emergencies.",
      description:
        "Auto-debited once a year from any participating bank account, PMSBY delivers ₹2 lakh coverage for accidental death or total disability and ₹1 lakh for partial disability.",
      maxBenefit: "₹2,00,000",
      category: "Insurance",
      active: true,
      officialUrl: "https://jansuraksha.gov.in/",
      sortOrder: 3,
      documents: JSON.stringify([
        "Active Savings Bank Account with auto-debit consent",
        "Aadhaar Card (for KYC verification)",
        "Nominee full name and relationship details",
      ]),
      questions: JSON.stringify([
        {
          id: "q1",
          text: "Are you between 18 and 70 years of age?",
          requiredAnswer: true,
          explanation: "PMSBY enrollment is open to Indian citizens aged 18–70 years.",
        },
        {
          id: "q2",
          text: "Do you hold an active individual savings bank account?",
          requiredAnswer: true,
          explanation: "The ₹20 annual premium is collected via auto-debit from a savings account.",
        },
        {
          id: "q3",
          text: "Can you maintain a minimum ₹20 balance during the annual May auto-debit cycle?",
          requiredAnswer: true,
          explanation: "Unbroken coverage requires sufficient balance on the renewal date.",
        },
      ]),
    },
    {
      slug: "municipal-zone-allotment",
      title: "Municipal Vending Zone Allotment",
      shortTitle: "BBMP Zone Bay",
      ministry: "BBMP Town Vending Committee (TVC)",
      benefitHeadline: "Protected Bay, Shade & Water Access",
      summary:
        "Official allotment inside demarcated Bengaluru vending zones with drinking water, waste bins, and solar lighting.",
      description:
        "Under the Street Vendors (Protection of Livelihood and Regulation of Street Vending) Act, verified vendors receive priority allocation for numbered vending bays inside ward-level demarcated markets.",
      maxBenefit: "5-Yr Lease",
      category: "Infrastructure",
      active: true,
      officialUrl: "https://bbmp.gov.in/",
      sortOrder: 4,
      documents: JSON.stringify([
        "Verified VendorSaathi Digital ID (Certificate of Vending)",
        "Proof of vending in the locality (photos or past receipts)",
        "Aadhaar Card & local Bengaluru residential address proof",
        "Undertaking to maintain designated bay dimensions (6x4 ft)",
      ]),
      questions: JSON.stringify([
        {
          id: "q1",
          text: "Have you already submitted your vendor registration in VendorSaathi?",
          requiredAnswer: true,
          explanation: "A registered Digital ID is mandatory before bay allotment review.",
        },
        {
          id: "q2",
          text: "Have you been operating regularly in the same Bengaluru ward/zone?",
          requiredAnswer: true,
          explanation: "Town Vending Committees prioritize existing regular vendors in each zone.",
        },
        {
          id: "q3",
          text: "Do you agree to keep your stall within standard non-blocking pedestrian clearances?",
          requiredAnswer: true,
          explanation: "Zone bays require unobstructed footpath and emergency vehicle access.",
        },
      ]),
    },
  ];

  for (const s of schemes) {
    await prisma.scheme.upsert({
      where: { slug: s.slug },
      update: {
        title: s.title,
        shortTitle: s.shortTitle,
        ministry: s.ministry,
        benefitHeadline: s.benefitHeadline,
        summary: s.summary,
        description: s.description,
        maxBenefit: s.maxBenefit,
        category: s.category,
        active: s.active,
        documents: s.documents,
        questions: s.questions,
        officialUrl: s.officialUrl,
        sortOrder: s.sortOrder,
      },
      create: s,
    });
  }

  const grievances = [
    {
      ticketCode: "GRV-101",
      vendorName: "Lakshmi Narayana",
      vendorCode: "VND-BLR-2026-001",
      vendorId: vendorMap.get("VND-BLR-2026-001") ?? null,
      zone: "Jayanagar",
      category: "Water/Power",
      description:
        "The community drinking water tap beside Jayanagar 4th Block vending bay 12 has been dry since Tuesday morning, impacting morning food prep.",
      status: "RESOLVED",
      resolutionNote:
        "BWSSB maintenance crew restored line pressure on 2026-03-22 and installed a replacement brass valve.",
      createdAt: new Date("2026-03-19T09:15:00Z"),
    },
    {
      ticketCode: "GRV-102",
      vendorName: "Meenakshi Sundaram",
      vendorCode: "VND-BLR-2026-002",
      vendorId: vendorMap.get("VND-BLR-2026-002") ?? null,
      zone: "KR Market",
      category: "Eviction/Harassment",
      description:
        "Unscheduled clearance notice issued near North Gate Wholesale Lane 2 despite holding an active verified Certificate of Vending.",
      status: "IN_REVIEW",
      resolutionNote:
        "Escalated to BBMP West Zone Assistant Commissioner & TVC representative for site verification.",
      createdAt: new Date("2026-03-23T11:40:00Z"),
    },
    {
      ticketCode: "GRV-103",
      vendorName: "Manjunath Shetty",
      vendorCode: "VND-BLR-2026-007",
      vendorId: vendorMap.get("VND-BLR-2026-007") ?? null,
      zone: "Banashankari",
      category: "Licensing Delay",
      description:
        "PM SVANidhi recommendation letter and vendor ID verification have been pending for over 10 working days after stall photo upload.",
      status: "OPEN",
      resolutionNote: null,
      createdAt: new Date("2026-03-26T15:20:00Z"),
    },
  ];

  for (const g of grievances) {
    await prisma.grievance.upsert({
      where: { ticketCode: g.ticketCode },
      update: {
        vendorName: g.vendorName,
        vendorCode: g.vendorCode,
        vendorId: g.vendorId,
        zone: g.zone,
        category: g.category,
        description: g.description,
        status: g.status,
        resolutionNote: g.resolutionNote,
      },
      create: g,
    });
  }

  console.log(
    `Seed complete: ${vendors.length} vendors, ${schemes.length} schemes, ${grievances.length} grievances.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
