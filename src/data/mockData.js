/**
 * Clearly identified realistic mock data for Frontend Demonstration.
 * Note: These are simulated records for the Artisan Authentication MVP.
 */

export const INITIAL_ARTISANS = [
  {
    id: "art-101",
    fullName: "Lakshmi Devi",
    craftType: "Kalamkari Hand Painting",
    region: "Srikalahasti, Andhra Pradesh",
    phoneNumber: "+91 98765 43210",
    status: "approved", // approved | pending | rejected
    memberSince: "2024",
    idVerified: true,
    maskedId: "XXXX-XXXX-8921",
    idDocName: "Govt_Artisan_Passbook.pdf",
    bio: "Master craftsperson practicing 4th generation natural vegetable-dye pen Kalamkari on organic cotton."
  },
  {
    id: "art-102",
    fullName: "Rameshwar Chhipa",
    craftType: "Dabu & Bagru Handblock Printing",
    region: "Bagru, Rajasthan",
    phoneNumber: "+91 98112 34567",
    status: "approved",
    memberSince: "2023",
    idVerified: true,
    maskedId: "XXXX-XXXX-4102",
    idDocName: "Craft_Council_Card.pdf",
    bio: "Custodian of traditional carved wooden block resist printing using riverbed mud and natural alizarin."
  },
  {
    id: "art-103",
    fullName: "Sunita Prajapati",
    craftType: "Terracotta Clay Sculpting",
    region: "Gorakhpur, Uttar Pradesh",
    phoneNumber: "+91 97234 56789",
    status: "pending",
    memberSince: "2026",
    idVerified: false,
    maskedId: "XXXX-XXXX-6534",
    idDocName: "National_Artisan_Identity.pdf",
    bio: "Hand-molded terracotta craftswoman creating decorative architectural relief tiles and urns."
  }
];

export const INITIAL_PRODUCTS = [
  {
    id: "prod-001",
    artisanId: "art-101",
    artisanName: "Lakshmi Devi",
    title: "Hand-painted Kalamkari Silk Dupatta",
    craftType: "Kalamkari Hand Painting",
    claimedOrigin: "Srikalahasti, Andhra Pradesh",
    description: "Pure mulberry silk hand-drawn with bamboo kalam pens using natural myrobalan and alum dye baths. Required 6 days of detailed artisan rendering.",
    status: "approved", // approved | pending_review | rejected | draft
    submissionDate: "2026-10-15",
    approvalDate: "2026-10-18",
    certificateCode: "AUTH-2026-00042",
    verificationCode: "KALAM-8842",
    images: [
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80"
    ],
    videoProof: {
      title: "Pen Work & Natural Dye Immersion",
      timestamp: "2026-10-14 11:24 IST",
      location: "Srikalahasti Workshop Studio #2",
      duration: "0:45"
    },
    verifiedClaims: [
      "Artisan Identity Confirmed (Lakshmi Devi)",
      "Council Physical Evidence Audit Passed",
      "Tamper-Evident Anti-Transfer Tag Bound",
      "Verified Non-Mechanical Handcraft"
    ],
    artisanClaims: [
      "100% Pure Mulberry Silk Substrate",
      "Natural Vegetable & Mineral Fermented Dye",
      "Hand-drawn Bamboo Kalam Technique",
      "6 Days Individual Handcraft Duration"
    ],
    journeySteps: [
      { step: "Silk Weft Reeling", location: "Dharmavaram Cluster", date: "Oct 2026", status: "complete" },
      { step: "Myrobalan Milk Curing", location: "Srikalahasti Studio", date: "Oct 2026", status: "complete" },
      { step: "Freehand Kalam Inking", location: "Lakshmi Devi Workshop", date: "Oct 2026", status: "complete" },
      { step: "Alum Bath & River Wash", location: "Swarnamukhi Riverbed", date: "Oct 2026", status: "complete" },
      { step: "Council Inspection & Tagging", location: "National Registry Hub", date: "Oct 2026", status: "complete" }
    ],
    scanCount: 4,
    hasWarning: false
  },
  {
    id: "prod-002",
    artisanId: "art-102",
    artisanName: "Rameshwar Chhipa",
    title: "Natural Indigo Handblock Dabu Silk Sari",
    craftType: "Dabu Handblock Printing",
    claimedOrigin: "Bagru, Rajasthan",
    description: "Double mud-resist hand-printed saree dyed in fermented indigo vats. Printed with hand-carved sheesham wood blocks.",
    status: "approved",
    submissionDate: "2026-10-28",
    approvalDate: "2026-11-02",
    certificateCode: "AUTH-2026-00088",
    verificationCode: "BAGRU-9021",
    images: [
      "https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80"
    ],
    videoProof: {
      title: "Mud Resist Application on Chanderi Weft",
      timestamp: "2026-10-27 15:10 IST",
      location: "Chhipa Mohalla Printing Shed",
      duration: "1:12"
    },
    verifiedClaims: [
      "Artisan Identity Confirmed (Rameshwar Chhipa)",
      "Council Physical Evidence Audit Passed",
      "Tamper-Evident Anti-Transfer Tag Bound"
    ],
    artisanClaims: [
      "Traditional Dabu Mud Resist Print",
      "Natural Indigo Vat Fermentation",
      "Handloom Chanderi Base Fabric",
      "Sun-Dried Open Field Curing"
    ],
    journeySteps: [
      { step: "Handloom Weaving", location: "Chanderi, MP", date: "Oct 2026", status: "complete" },
      { step: "Teak Block Carving", location: "Pethapur, Gujarat", date: "Oct 2026", status: "complete" },
      { step: "Dabu Mud Stamping", location: "Bagru Workshop", date: "Oct 2026", status: "complete" },
      { step: "Indigo Vat Dyeing", location: "Sanjharia Riverbed", date: "Oct 2026", status: "complete" },
      { step: "Audit & NFC Tag Association", location: "Regional Verification Center", date: "Nov 2026", status: "complete" }
    ],
    scanCount: 18,
    hasWarning: true,
    warningReason: "Flagged: Multiple scans recorded from disparate locations in short intervals. Treat label with scrutiny."
  },
  {
    id: "prod-003",
    artisanId: "art-103",
    artisanName: "Sunita Prajapati",
    title: "Hand-sculpted Terracotta Relief Tile Set",
    craftType: "Terracotta Clay Sculpting",
    claimedOrigin: "Gorakhpur, Uttar Pradesh",
    description: "Set of three handcrafted terracotta plaques showing village folklore. Fired in traditional wood kiln with natural red clay wash.",
    status: "pending_review",
    submissionDate: "2026-11-20",
    approvalDate: null,
    certificateCode: null,
    verificationCode: null,
    images: [
      "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80"
    ],
    videoProof: {
      title: "Wet Clay Modeling & Carving",
      timestamp: "2026-11-19 14:02 IST",
      location: "Prajapati Pottery Studio",
      duration: "0:58"
    },
    verifiedClaims: [],
    artisanClaims: [
      "Local Alluvial River Clay",
      "100% Hand-modeled without Plaster Mold",
      "Wood Kiln Fired at 850°C"
    ],
    journeySteps: [
      { step: "Clay Extraction", location: "Rapti Riverbank", date: "Nov 2026", status: "complete" },
      { step: "Hand Kneading & Relief Sculpting", location: "Gorakhpur Workshop", date: "Nov 2026", status: "complete" },
      { step: "Air Curing & Kiln Firing", location: "Village Kiln", date: "Nov 2026", status: "complete" },
      { step: "Admin Evidence Review", location: "Council Desk", date: "Pending", status: "in_progress" }
    ],
    scanCount: 0,
    hasWarning: false
  },
  {
    id: "prod-004",
    artisanId: "art-101",
    artisanName: "Lakshmi Devi",
    title: "Traditional Tree-of-Life Kalamkari Wall Tapestry",
    craftType: "Kalamkari Hand Painting",
    claimedOrigin: "Srikalahasti, Andhra Pradesh",
    description: "Intricate floral canopy painted with natural pomegranate rind yellow, madder root red, and iron-jaggery black ink.",
    status: "pending_review",
    submissionDate: "2026-11-24",
    approvalDate: null,
    certificateCode: null,
    verificationCode: null,
    images: [
      "https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=800&q=80"
    ],
    videoProof: {
      title: "Fine Detailing with Bamboo Quill",
      timestamp: "2026-11-23 09:45 IST",
      location: "Lakshmi Devi Studio",
      duration: "0:35"
    },
    verifiedClaims: [],
    artisanClaims: [
      "Handloom Khadi Cotton Base",
      "Zero Chemical Mordants",
      "45 Hours Artistic Inking"
    ],
    journeySteps: [
      { step: "Organic Khadi Weaving", location: "Ponduru, AP", date: "Nov 2026", status: "complete" },
      { step: "Botanical Inking", location: "Srikalahasti Studio", date: "Nov 2026", status: "complete" },
      { step: "Council Review", location: "Verification Queue", date: "Pending", status: "in_progress" }
    ],
    scanCount: 0,
    hasWarning: false
  },
  {
    id: "prod-revoked-sample",
    artisanId: "art-suspended",
    artisanName: "Unverified Vendor (Suspended)",
    title: "Counterfeit-Attempted Block Print Fabric",
    craftType: "Handblock Print Replica",
    claimedOrigin: "Unknown / Mismatched Cluster",
    description: "Sample artifact flagged during forensic market inspection. Tag transfer detected.",
    status: "rejected",
    submissionDate: "2026-09-01",
    approvalDate: null,
    certificateCode: "AUTH-2026-00019",
    verificationCode: "REVOKED-0019",
    images: [
      "https://images.unsplash.com/photo-1607344645866-009c320c5ab8?auto=format&fit=crop&w=800&q=80"
    ],
    videoProof: null,
    verifiedClaims: [],
    artisanClaims: [
      "Unverified Claim: Handblock Print"
    ],
    journeySteps: [],
    scanCount: 42,
    hasWarning: true,
    warningReason: "Physical tamper-evident seal violated; duplicate scans detected from three different states within 10 minutes."
  }
];

export const INITIAL_CERTIFICATES = [
  {
    certificateCode: "AUTH-2026-00042",
    productId: "prod-001",
    productTitle: "Hand-painted Kalamkari Silk Dupatta",
    artisanName: "Lakshmi Devi",
    status: "active", // active | revoked
    issuedAt: "2026-10-18T10:30:00Z",
    issuedBy: "Admin Inspector #04",
    revokedAt: null,
    revocationReason: null,
    qrPayloadUrl: "https://artisan-verify.org/verify/KALAM-8842",
    tagId: "NTAG-213-44819"
  },
  {
    certificateCode: "AUTH-2026-00088",
    productId: "prod-002",
    productTitle: "Natural Indigo Handblock Dabu Silk Sari",
    artisanName: "Rameshwar Chhipa",
    status: "active",
    issuedAt: "2026-11-02T14:15:00Z",
    issuedBy: "Admin Inspector #02",
    revokedAt: null,
    revocationReason: null,
    qrPayloadUrl: "https://artisan-verify.org/verify/BAGRU-9021",
    tagId: "NTAG-213-90218"
  },
  {
    certificateCode: "AUTH-2026-00019",
    productId: "prod-revoked-sample",
    productTitle: "Counterfeit-Attempted Block Print Fabric",
    artisanName: "Unverified Vendor (Suspended)",
    status: "revoked",
    issuedAt: "2026-09-01T09:00:00Z",
    issuedBy: "Admin Inspector #01",
    revokedAt: "2026-10-05T16:20:00Z",
    revocationReason: "Physical tamper-evident seal violated; duplicate scans detected from three different states within 10 minutes.",
    qrPayloadUrl: "https://artisan-verify.org/verify/REVOKED-0019",
    tagId: "NTAG-213-00192"
  }
];

export const INITIAL_SCAN_LOGS = [
  {
    id: "scan-901",
    timestamp: "Just now",
    productCode: "BAGRU-9021",
    productTitle: "Natural Indigo Handblock Dabu Silk Sari",
    tagUid: "NTAG-213-90218",
    scanMethod: "nfc", // nfc | qr | manual_code
    location: "Bengaluru, Karnataka (Retail)",
    flaggedSuspicious: true,
    warningDetail: "Velocity alert: 18 total scans recorded in short window."
  },
  {
    id: "scan-900",
    timestamp: "12 mins ago",
    productCode: "KALAM-8842",
    productTitle: "Hand-painted Kalamkari Silk Dupatta",
    tagUid: "NTAG-213-44819",
    scanMethod: "qr",
    location: "Mumbai, Maharashtra (Buyer Verification)",
    flaggedSuspicious: false,
    warningDetail: null
  },
  {
    id: "scan-899",
    timestamp: "1 hour ago",
    productCode: "KALAM-8842",
    productTitle: "Hand-painted Kalamkari Silk Dupatta",
    tagUid: "NTAG-213-44819",
    scanMethod: "qr",
    location: "Hyderabad, Telangana (Boutique Showroom)",
    flaggedSuspicious: false,
    warningDetail: null
  },
  {
    id: "scan-898",
    timestamp: "Yesterday",
    productCode: "REVOKED-0019",
    productTitle: "Revoked Label Sample",
    tagUid: "NTAG-213-00192",
    scanMethod: "manual_code",
    location: "New Delhi, Delhi",
    flaggedSuspicious: true,
    warningDetail: "Revoked Certificate lookup attempt."
  }
];
