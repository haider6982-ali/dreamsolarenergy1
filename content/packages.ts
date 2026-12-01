export interface SolarPackage {
  id: string;
  name: string;
  type: string;
  idealFor: string;
  unitsMonthly: string;
  billSavings: string;
  priceEstimate?: string;
  loads: string[];
  hardware: string[];
  warranty: string;
  badge: string;
  image: string;
  whatsappMessage: string;
}

export const solarPackages: SolarPackage[] = [
  {
    id: "pkg-4kw",
    name: "4 kW Home Solar System",
    type: "Hybrid / On-Grid",
    idealFor: "3 to 5 Marla Homes",
    unitsMonthly: "450 – 520 Units / Month",
    billSavings: "Rs. 25,000 – 30,000 / mo",
    priceEstimate: "Rs. 650,000 (Turnkey)",
    loads: [
      "1 Inverter AC (1.5 Ton)",
      "1 Refrigerator",
      "1 Water Motor (0.5 – 1 HP)",
      "4–5 Ceiling Fans & LED Lights",
    ],
    hardware: [
      "7x Tier-1 585W N-Type Solar Panels",
      "Knox / Inverex 4kW Smart Hybrid Inverter",
      "Galvanized Heavy-Gauge L2 Structure",
      "Complete DC/AC Breakers, SPDs & Copper Wiring",
    ],
    warranty: "25-Yr Panel Warranty • 5-Yr Inverter Warranty",
    badge: "Budget Friendly",
    image: "/images/pkg-4kw-rooftop.jpg",
    whatsappMessage:
      "Hello Dream Solar Energy, I am interested in the 4 kW Home Solar Package. Please share turnkey cost and site survey details.",
  },
  {
    id: "pkg-6kw",
    name: "6 kW Family Solar System",
    type: "Hybrid with Battery Backup",
    idealFor: "5 to 10 Marla Homes",
    unitsMonthly: "720 – 850 Units / Month",
    billSavings: "Rs. 42,000 – 50,000 / mo",
    priceEstimate: "Rs. 980,000 (Turnkey)",
    loads: [
      "2 Inverter ACs (Day time)",
      "1 Inverter AC + Refrigerator (Night time)",
      "Complete Home Lighting & Fans",
      "Washing Machine & Iron",
    ],
    hardware: [
      "10x Tier-1 585W N-Type Solar Panels",
      "Knox / Fronus 6kW Hybrid Inverter",
      "Lithium LiFePO4 or Tubular Battery Bank",
      "Custom Elevated Galvanized Structure",
    ],
    warranty: "25-Yr Panel Warranty • 5-Yr Inverter Warranty",
    badge: "Most Popular",
    image: "/images/pkg-6kw-rooftop.jpg",
    whatsappMessage:
      "Hello Dream Solar Energy, I would like details and pricing for the 6 kW Family Solar System with battery backup.",
  },
  {
    id: "pkg-8kw",
    name: "8 kW High-Comfort Solar System",
    type: "Three-Phase Hybrid / Net-Metered",
    idealFor: "10 Marla to 1 Kanal Homes",
    unitsMonthly: "1,000 – 1,150 Units / Month",
    billSavings: "Rs. 60,000 – 70,000 / mo",
    priceEstimate: "Rs. 1,280,000 (Turnkey)",
    loads: [
      "2–3 Inverter ACs running simultaneously",
      "Full household appliances 24/7 without tripping",
      "Heavy water pump (1.5 HP)",
      "Net metering export to MEPCO (Green Meter)",
    ],
    hardware: [
      "14x Tier-1 585W N-Type Solar Panels",
      "Knox / Inverex 8kW Three-Phase Hybrid Inverter",
      "Heavy wind-resistant rooftop framing",
      "Full MEPCO Green Meter documentation support",
    ],
    warranty: "25-Yr Panel Warranty • 5-Yr Inverter Warranty",
    badge: "High Performance",
    image: "/images/pkg-8kw-rooftop.jpg",
    whatsappMessage:
      "Hello Dream Solar Energy, please provide information and MEPCO net-metering details for the 8 kW Solar System.",
  },
  {
    id: "pkg-10kw",
    name: "10 kW Turnkey Solar System",
    type: "Three-Phase Net-Metered",
    idealFor: "1 Kanal Homes & Commercial Plazas",
    unitsMonthly: "1,350 – 1,500 Units / Month",
    billSavings: "Rs. 80,000 – 95,000 / mo",
    priceEstimate: "Rs. 1,620,000 (Turnkey)",
    loads: [
      "3–4 Inverter ACs simultaneously",
      "Deep freezers & double-door refrigerators",
      "Water filtration / tube well pump",
      "Generates extra units to sell back to MEPCO",
    ],
    hardware: [
      "18x Tier-1 585W Monocrystalline Panels",
      "10kW Three-Phase Smart Inverter",
      "High-density Lithium Battery or Tubular Bank",
      "Complete MEPCO Net-Metering Package",
    ],
    warranty: "25-Yr Panel Warranty • 5-Yr Inverter Warranty",
    badge: "Zero Bill Solution",
    image: "/images/commercial-solar.jpg",
    whatsappMessage:
      "Hello Dream Solar Energy, I want a quote for a 10 kW Turnkey Solar System with MEPCO Green Net-Metering.",
  },
  {
    id: "pkg-15kw",
    name: "15 kW – 20 kW Commercial Solar",
    type: "Three-Phase Commercial",
    idealFor: "Shopping Plazas, Clinics, Offices & Schools",
    unitsMonthly: "2,000 – 2,800 Units / Month",
    billSavings: "Rs. 130,000 – 180,000 / mo",
    priceEstimate: "Rs. 2,350,000 (Turnkey)",
    loads: [
      "Heavy commercial air conditioning",
      "Computers, servers, printers & lighting",
      "Commercial freezers & display chillers",
      "Massive cut in high commercial peak-hour rates",
    ],
    hardware: [
      "26x to 35x Tier-1 585W Solar Panels",
      "15kW – 20kW Three-Phase Industrial Inverter",
      "Custom heavy-gauge rooftop mounting",
      "Mobile phone app for live generation tracking",
    ],
    warranty: "25-Yr Panel Warranty • 5-Yr Inverter Warranty",
    badge: "Commercial Grade",
    image: "/images/industrial-solar.jpg",
    whatsappMessage:
      "Hello Dream Solar Energy, please provide a commercial proposal for a 15 kW to 20 kW solar system.",
  },
  {
    id: "pkg-tubewell",
    name: "Solar Tube Well (15 – 25 HP)",
    type: "VFD Solar Pumping System",
    idealFor: "Farmland, Orchards & Agriculture",
    unitsMonthly: "Zero WAPDA Dependency",
    billSavings: "Saves Rs. 100,000+ Diesel Every Month",
    priceEstimate: "Custom based on bore depth & HP",
    loads: [
      "15 HP to 25 HP water pump motor",
      "Runs full speed on morning-to-evening sunshine",
      "Soft start through Variable Frequency Drive (VFD)",
      "Zero diesel or expensive agricultural electricity bills",
    ],
    hardware: [
      "Tier-1 Solar Panels tailored for pump HP",
      "Heavy-duty VFD Solar Inverter with MPPT",
      "Manual / Auto Tracking ground structures",
      "Lightning protection & industrial earthing pit",
    ],
    warranty: "25-Yr Panel Warranty • Heavy-Duty Reliability",
    badge: "Farmers Favorite",
    image: "/images/agricultural-tubewell.jpg",
    whatsappMessage:
      "Hello Dream Solar Energy, I want details regarding a Solar Tube Well system for my agricultural land.",
  },
];
