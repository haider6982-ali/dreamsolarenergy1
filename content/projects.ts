export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  systemSize: string;
  systemType: "residential" | "commercial" | "agricultural" | "industrial";
  location: string;
  clientName?: string;
  completionDate?: string;
  coverImage: string;
  gallery: string[];
  hardwareSpecs: string[];
  summary: string;
  description: string;
  isFeatured: boolean;
  displayOrder: number;
}

export const initialProjects: ProjectItem[] = [
  {
    id: "proj-1",
    slug: "15kw-three-phase-hybrid-officers-colony-vehari",
    title: "15 kW Three-Phase Hybrid Residential Solar Installation",
    systemSize: "15 kW Hybrid (Net-Metered)",
    systemType: "residential",
    location: "Officers Colony, Vehari",
    clientName: "Chaudhry Nadeem Akhtar",
    completionDate: "January 2026",
    coverImage: "/images/residential-solar.jpg",
    gallery: [
      "/images/residential-solar.jpg",
      "/images/solar-rooftop-showcase.jpg",
      "/images/galvanized-mounting-structure.jpg",
    ],
    hardwareSpecs: [
      "26x Tier-1 585W N-Type Bifacial Solar Panels",
      "Knox 15kW Three-Phase Hybrid Smart Inverter",
      "15kWh High-Voltage Lithium LiFePO4 Battery Bank",
      "Custom 14-Gauge Elevated Galvanized Steel Structure",
      "MEPCO Approved Three-Phase Green Net-Meter",
    ],
    summary:
      "Full household zero-bill transformation running 4 inverter ACs, deep freezers, and daily water pumping with MEPCO net metering.",
    description:
      "Designed and executed for an expansive 1-Kanal residence in Officers Colony, Vehari. Prior to solar conversion, the summer utility bills exceeded Rs. 145,000 per month. Our engineering team deployed Tier-1 Bifacial N-Type solar panels mounted on an elevated structural rooftop that preserves rooftop terrace utilization while delivering peak solar generation exceeding 72 kWh per day.",
    isFeatured: true,
    displayOrder: 1,
  },
  {
    id: "proj-2",
    slug: "30kw-commercial-grid-tied-plaza-club-road-vehari",
    title: "30 kW Commercial Grid-Tied Solar System for Commercial Plaza",
    systemSize: "30 kW On-Grid",
    systemType: "commercial",
    location: "Club Road Commercial Hub, Vehari",
    clientName: "Al-Rehman Shopping Mall",
    completionDate: "December 2025",
    coverImage: "/images/commercial-solar.jpg",
    gallery: [
      "/images/commercial-solar.jpg",
      "/images/tier1-solar-panels.jpg",
      "/images/mepco-net-metering.jpg",
    ],
    hardwareSpecs: [
      "52x Longi Hi-MO 6 Explorer 585W High-Efficiency Panels",
      "Solis 30kW Three-Phase On-Grid Commercial Inverter",
      "Complete Lightning Protection, Surge Protectors & DC Isolators",
      "Heavy Wind-Tolerant L2 Galvanized Framing",
    ],
    summary:
      "Heavy commercial installation powering lighting, elevator systems, and central AC units with commercial tariff reduction of 85%.",
    description:
      "Commercial electricity rates in Punjab have risen above Rs. 75 per peak unit. This 30 kW system was engineered with an automatic zero-export fallback and bidirectional MEPCO net meter, slashing the commercial plaza's peak daytime power costs by 85% with an expected payback timeline under 2.2 years.",
    isFeatured: true,
    displayOrder: 2,
  },
  {
    id: "proj-3",
    slug: "25hp-solar-vfd-tubewell-system-burewala-farms",
    title: "25 HP High-Discharge Solar Tubewell Pumping Project",
    systemSize: "25 HP Solar VFD",
    systemType: "agricultural",
    location: "Chak 445/EB, Burewala, District Vehari",
    clientName: "Mian Tariq Farooq Farms",
    completionDate: "February 2026",
    coverImage: "/images/agricultural-tubewell.jpg",
    gallery: [
      "/images/agricultural-tubewell.jpg",
      "/images/turnkey-installation.jpg",
    ],
    hardwareSpecs: [
      "44x 585W Monocrystalline High-Voltage Panels",
      "18.5 kW / 25 HP Heavy Agricultural Solar VFD Drive",
      "Dual AC/DC Auto-Switching Controller for Grid/Generator Fallback",
      "Ground-Mounted Heavy Concrete Pier Structure",
    ],
    summary:
      "Replaced expensive diesel tractor pumping with 100% free solar irrigation delivering 8+ hours uninterrupted water discharge daily.",
    description:
      "Diesel tube well operations were costing the farmer over Rs. 350,000 per crop cycle. Dream Solar engineered a 25 HP solar tube well system capable of operating directly from sunrise to sunset with low-frequency variable drive protection for submersible water motors.",
    isFeatured: true,
    displayOrder: 3,
  },
  {
    id: "proj-4",
    slug: "10kw-hybrid-solar-colony-mailsi",
    title: "10 kW Hybrid Family Solar System with Lithium Backup",
    systemSize: "10 kW Hybrid",
    systemType: "residential",
    location: "Main City, Mailsi",
    clientName: "Dr. Asif Mehmood",
    completionDate: "November 2025",
    coverImage: "/images/pkg-8kw-rooftop.jpg",
    gallery: [
      "/images/pkg-8kw-rooftop.jpg",
      "/images/lithium-battery-storage.jpg",
    ],
    hardwareSpecs: [
      "18x Tier-1 585W N-Type Solar Panels",
      "Fronus / Knox 10kW Smart Hybrid Inverter",
      "10kWh LiFePO4 Lithium Battery Storage",
      "Full MEPCO Net Metering Documentation",
    ],
    summary:
      "Zero load-shedding peace of mind with 3 inverter ACs operating simultaneously and excess power exported to MEPCO.",
    description:
      "Engineered for high comfort residential needs in Mailsi. Provides uninterrupted power during grid outages with millisecond UPS transfer switch, ensuring zero computer or medical equipment disruption.",
    isFeatured: false,
    displayOrder: 4,
  },
];
