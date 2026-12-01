export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  author: string;
  readTime: string;
  isPublished: boolean;
  publishedAt: string;
}

export const initialBlogs: BlogPost[] = [
  {
    id: "blog-1",
    slug: "mepco-net-metering-guide-pakistan-2026",
    title: "Complete Guide to MEPCO Net Metering in Punjab (2026 Process & Rules)",
    excerpt:
      "Understand the step-by-step process of installing a Green Meter with MEPCO, current unit buyback tariffs, required documentation, and approval timelines.",
    coverImage: "/images/mepco-net-metering.jpg",
    category: "Net Metering",
    author: "Engr. Tariq & Technical Advisory",
    readTime: "5 min read",
    isPublished: true,
    publishedAt: "2026-02-15",
    content: `
### What is MEPCO Net Metering?

Net Metering allows solar system owners connected to the MEPCO grid to export surplus solar energy back into the national grid during sunny daylight hours. When the sun goes down or during peak load times, you draw units from MEPCO. At the end of the billing cycle, MEPCO balances your imported units against your exported units.

If you generate more than you consume, your bill drops to zero and you accumulate cash credits that roll forward or are disbursed per NEPRA regulations.

---

### Key Requirements for MEPCO Green Meter Approval

To qualify for net metering in Vehari, Multan, Sahiwal, and throughout Punjab:

1. **Three-Phase Connection**: The property must have an active Three-Phase WAPDA/MEPCO electric meter. Single-phase meters must first be converted through a standard MEPCO phase-extension request.
2. **Approved Inverter**: The solar inverter must be certified by Alternative Energy Development Board (AEDB) / PPIB with grid-code compliance and anti-islanding protection (e.g. Knox, Solis, Huawei, Growatt, Inverex).
3. **Certified Installation**: Wiring, earthing pits (resistance < 5 Ohms), and DC/AC surge protection devices (SPDs) must meet AEDB technical compliance codes.
4. **Sanctioned Load Match**: The solar system capacity typically cannot exceed the sanctioned load on your electricity bill (or requires a load-enhancement petition).

---

### Step-by-Step Approval Timeline

- **Step 1: Application Filing**: Submission of technical single-line diagram (SLD), inverter test certificates, and property ownership documentation to the relevant MEPCO sub-division.
- **Step 2: Technical Site Inspection**: MEPCO SDO and metering staff inspect the installation, inverter protection settings, and dedicated earthing pit.
- **Step 3: NOC & Agreement Signing**: A formal 3-year standard Net-Metering Agreement is executed between the consumer and MEPCO.
- **Step 4: Bi-directional Green Meter Installation**: The old digital meter is replaced with a bi-directional green meter configured to count both Import (KWh In) and Export (KWh Out).

*At Dream Solar Energy, our turnkey packages include end-to-end processing of your MEPCO green meter, from initial paperwork to final meter activation.*
    `,
  },
  {
    id: "blog-2",
    slug: "solar-tubewell-vs-diesel-engine-cost-comparison",
    title: "Solar Tubewell vs Diesel Engine: 5-Year Cost & Payback Analysis",
    excerpt:
      "A comprehensive financial comparison for agricultural landowners in South Punjab showing why solar VFD pumping pays for itself within 14 to 18 months.",
    coverImage: "/images/agricultural-tubewell.jpg",
    category: "Agricultural Solar",
    author: "Agri-Solar Advisory Team",
    readTime: "6 min read",
    isPublished: true,
    publishedAt: "2026-01-20",
    content: `
### The Rising Cost of Diesel Irrigation in Pakistan

With diesel prices exceeding Rs. 280+ per liter and frequent utility tariff escalations, agricultural tube wells running on diesel or conventional three-phase grid connections are eroding farm profit margins across Punjab's cotton, wheat, and corn belts.

---

### Financial Comparison: 25 HP Tubewell (8 Hours Daily Run)

| Metric | Diesel Engine (Tractor / Generator) | 25 HP Solar VFD System |
|---|---|---|
| **Initial Capital Investment** | Rs. 450,000 (Engine / Generator) | Rs. 1,650,000 (Complete Turnkey Solar) |
| **Fuel / Energy Cost per Month** | Rs. 85,000 – Rs. 120,000 | **Rs. 0 (100% Free Sunlight)** |
| **Annual Operating Fuel Cost** | Rs. 1,020,000+ | **Rs. 0** |
| **Mobil Oil & Engine Maintenance** | Rs. 75,000 / year | Rs. 15,000 (Basic panel washing) |
| **5-Year Total Expense** | **Rs. 5,925,000+** | **Rs. 1,725,000** |
| **Total 5-Year Savings with Solar** | — | **Rs. 4,200,000+ Net Profit Saved** |

---

### Technical Advantages of Modern Solar VFDs

1. **Direct AC Drive**: Modern Solar Variable Frequency Drives (VFDs) convert DC panel voltage directly into 3-phase 380V AC power with soft-start functionality that prevents motor burnouts.
2. **Dual-Source Hybrid Option**: On overcast days, the drive seamlessly accepts input from either WAPDA or a small standby generator to top up frequency.
3. **Protection Systems**: Built-in dry-run protection, water level sensors, over-voltage, and reverse-phase safeguard ensure long motor life.
    `,
  },
  {
    id: "blog-3",
    slug: "how-to-choose-best-solar-inverter-pakistan",
    title: "How to Choose the Right Solar Inverter: On-Grid vs Off-Grid vs Hybrid",
    excerpt:
      "Confused between On-Grid, Off-Grid, and Smart Hybrid inverters? Here is what Pakistani homeowners need to know before buying.",
    coverImage: "/images/smart-hybrid-inverter.jpg",
    category: "Buyer's Guide",
    author: "Engr. Tariq & Technical Advisory",
    readTime: "4 min read",
    isPublished: true,
    publishedAt: "2026-01-05",
    content: `
### Understanding the 3 Types of Solar Inverters

Choosing the right inverter architecture is the most important technical decision when going solar in Pakistan.

---

#### 1. On-Grid (Grid-Tied) Inverters
- **Best For**: Locations with reliable grid power where the primary goal is reducing daytime electricity bills to zero through MEPCO Net Metering.
- **How It Works**: Converts solar power and feeds directly to home appliances; exports excess to WAPDA.
- **Key Limitation**: **Does NOT work during load shedding**. For safety reasons (anti-islanding), it shuts down if the grid goes down.
- **Cost**: Most economical option.

#### 2. Hybrid Inverters (The Gold Standard in Pakistan)
- **Best For**: 90% of Pakistani homes and businesses experiencing load-shedding or seeking nighttime battery autonomy.
- **How It Works**: Simultaneously manages Solar Panels + Grid (WAPDA) + Battery Storage (Lithium or Tubular). Runs your home during daylight, charges batteries, exports excess to WAPDA, and automatically switches to battery backup in under 10 milliseconds when load shedding hits.
- **Cost**: Moderate to premium, but delivers maximum reliability and total energy independence.

#### 3. Off-Grid Inverters
- **Best For**: Remote farmhouses, tube wells, or areas with no WAPDA infrastructure.
- **How It Works**: Completely independent of the national grid. Relies strictly on solar and large battery banks or generator backup.

---

### Summary Recommendation for 2026

For urban residential setups in Vehari and Punjab, an **AEDB-approved Smart Hybrid Inverter** (such as Knox, Fronus, or Inverex) paired with Tier-1 N-Type panels and net metering delivers the optimal combination of 24/7 power security and zero utility bills.
    `,
  },
];
