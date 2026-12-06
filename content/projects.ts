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
  videoUrl?: string;
  gallery: string[];
  hardwareSpecs: string[];
  summary: string;
  description: string;
  isFeatured: boolean;
  displayOrder: number;
}

export const initialProjects: ProjectItem[] = [
  {
    id: "proj-solis-8kw-vehari-city",
    slug: "8kw-residential-solar-solis-vehari-city",
    title: "8 kW Residential Solar Installation — Solis Inverter & 18x IQ Solar Panels",
    systemSize: "8 kW Residential Solar",
    systemType: "residential",
    location: "Vehari City",
    coverImage: "/images/projects/solis-8kw-vehari-residential.jpg",
    videoUrl: "/videos/projects/solis-8kw-vehari-residential.mp4",
    gallery: [
      "/images/projects/solis-8kw-vehari-residential.jpg",
      "/videos/projects/solis-8kw-vehari-residential.mp4",
    ],
    hardwareSpecs: [
      "18x IQ Solar Panels",
      "Solis 8 kW Inverter with Solis Storage",
      "Dual Pixel AC/DC Distribution & Protection Boxes",
      "Heavy-Duty Cable Trunking & Complete Residential Earthing",
    ],
    summary:
      "Turnkey 8 kW residential solar system installed in Vehari City featuring 18 IQ solar panels, a Solis 8 kW inverter, and clean indoor switchgear cabling.",
    description:
      "Completed residential solar project in Vehari City engineered by Dream Solar Energy. The installation pairs 18 high-output IQ solar panels with an 8 kW Solis inverter, SolisStorage unit, and neatly routed Pixel distribution protection boxes in PVC cable trunking for dependable household power generation and backup.",
    isFeatured: true,
    displayOrder: 1,
  },
];
