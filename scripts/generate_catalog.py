#!/usr/bin/env python3
"""
Dream Solar Energy - E-Commerce Catalog & Image Optimizer
Automatically processes product category folders, generates cleaned product names,
creates retina-sharp WebP and JPG images on clean 1:1 canvas, and outputs content/products.json.
"""

import os
import sys
import re
import json
from PIL import Image

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE_DIR = os.path.join(BASE_DIR, "product-catalog-source")
OUTPUT_IMG_DIR = os.path.join(BASE_DIR, "public", "images", "products")
OUTPUT_JSON_PATH = os.path.join(BASE_DIR, "content", "products.json")
OUTPUT_TS_PATH = os.path.join(BASE_DIR, "content", "products.ts")

os.makedirs(OUTPUT_IMG_DIR, exist_ok=True)

# Specific curated data enrichment for exact model clarity & customer trust
PRODUCT_ENRICHMENTS = {
    "3 kw.jpeg": {
        "name": "Trion Flux 3005 3 kW Solar Inverter",
        "tagline": "Pure Sine Wave • 3 kW Smart Hybrid Solar Inverter",
        "specs": "3000W Output • 24V DC Battery System • High Voltage PV Input",
        "price": "Rs. 95,000",
        "badge": "Best Seller",
        "warranty": "5-Year Manufacturer Warranty",
        "features": [
            "Pure sine wave output with fast automatic changeover",
            "Wide MPPT voltage range for maximum solar harvesting",
            "Smart LCD display and push-button configuration",
            "Built-in protection against overload, short-circuit, and high temperatures"
        ],
        "description": "The Trion Flux 3005 3 kW Solar Inverter is an ultra-reliable hybrid solution designed for Pakistani homes and offices. Run your ceiling fans, LED lighting, refrigerator, and essential appliances seamlessly during WAPDA outages."
    },
    "4 kw.jpeg": {
        "name": "4 kW Smart Hybrid Solar Inverter",
        "tagline": "High-Efficiency 4000W Solar Inverter for 1 Ton AC & Home Load",
        "specs": "4000W Continuous Output • Dual MPPT Tracking • 24V/48V Compatible",
        "price": "Rs. 135,000",
        "badge": "Popular Choice",
        "warranty": "5-Year Official Warranty",
        "features": [
            "Powers 1 Ton Inverter AC plus complete household load",
            "High solar input voltage up to 450V DC",
            "Works with and without battery storage",
            "Smart battery equalization for extended battery lifespan"
        ],
        "description": "Engineered for 3 to 5 Marla homes, this 4 kW Smart Hybrid Solar Inverter easily runs a 1 Ton Inverter AC along with your refrigerator, water pump, and lights with zero flicker during load shedding."
    },
    "Fronus 4.2 kw.jpeg": {
        "name": "Fronus 4.2 kW Solar Hybrid Inverter",
        "tagline": "Original Fronus Platinum Series 4.2 kW Hybrid Inverter",
        "specs": "4200W Real Output • 24V System • Built-in 120A MPPT Charger",
        "price": "Rs. 155,000",
        "badge": "Top Rated",
        "warranty": "5-Year Official Brand Warranty",
        "features": [
            "Genuine Fronus certified engineering with scannable barcode",
            "Supports high DC input up to 500V",
            "Battery-less operation supported during sunny daytime",
            "RGB status lighting indicator and crisp digital LCD"
        ],
        "description": "The Fronus 4.2 kW Solar Hybrid Inverter is one of Punjab's most trusted solar inverters. Built to withstand extreme summer heat while maximizing solar energy extraction even on hazy or cloudy days."
    },
    "Fronus 6kw inverter.jpeg": {
        "name": "Fronus 6 kW Smart Hybrid Inverter",
        "tagline": "6000W Dual MPPT Solar Inverter for 2 ACs & Heavy Appliances",
        "specs": "6000W Output • 48V Battery Bank • Dual MPPT Tracker • WiFi Ready",
        "price": "Rs. 215,000",
        "badge": "Best for Homes",
        "warranty": "5-Year Official Brand Warranty",
        "features": [
            "Runs 2 Inverter ACs simultaneously during peak daytime sunshine",
            "Built-in WiFi monitoring module for live Android/iOS smartphone app",
            "Compatible with both Lithium LiFePO4 and lead-acid tubular batteries",
            "Anti-dust cooling mechanism designed for South Punjab dusty climate"
        ],
        "description": "The Fronus 6 kW Smart Hybrid Inverter provides rock-solid power for 5 to 10 Marla homes. Delivers uninterrupted electricity for multiple ACs, refrigerators, water motors, and sensitive electronics."
    },
    "Fronus Pv 14000 10 kw.jpeg": {
        "name": "Fronus PV 14000 10 kW Heavy Inverter",
        "tagline": "Commercial & Luxury Home 10 kW Three-Phase Solar Inverter",
        "specs": "10,000W Continuous Output • Dual High Voltage MPPT • 48V / High Volt",
        "price": "Rs. 365,000",
        "badge": "Heavy Duty",
        "warranty": "5-Year Official Brand Warranty",
        "features": [
            "Industrial-grade Fronus PV-14000 architecture",
            "Supports 3 to 4 Inverter ACs simultaneously + commercial loads",
            "Certified for MEPCO green net-metering export",
            "Dual MPPT inputs allow different roof angles and orientations"
        ],
        "description": "Fronus PV 14000 10 kW is a powerhouse hybrid inverter designed for 1 Kanal luxury homes, commercial plazas, private clinics, and small industrial workshops seeking zero electricity bills."
    },
    "Knox 6.6 kw ip 65.jpeg": {
        "name": "Knox 6.6 kW IP65 Weatherproof Inverter",
        "tagline": "IP65 Outdoor-Rated Water & Dust Resistant Hybrid Inverter",
        "specs": "6600W Output • IP65 Weatherproof • Touch Screen • Dual MPPT",
        "price": "Rs. 245,000",
        "badge": "Weatherproof IP65",
        "warranty": "5-Year Knox Brand Warranty",
        "features": [
            "IP65 sealed enclosure — install indoors or outdoors without fear of rain or dust",
            "Passive fanless / silent cooling design for whisper-quiet operation",
            "Rapid 10ms transfer time keeps computers and medical gear from restarting",
            "Full compatibility with modern high-capacity LiFePO4 battery modules"
        ],
        "description": "The Knox 6.6 kW IP65 Weatherproof Inverter is specifically designed for harsh outdoor environments. Sealed against rain, sand, and dust, it delivers extreme reliability and peak 98% efficiency."
    },
    "knox 6kw.jpeg": {
        "name": "Knox 6 kW Hybrid Solar Inverter",
        "tagline": "Knox Krypton 6 kW Smart Hybrid Inverter with Mobile App",
        "specs": "6000W Pure Sine Wave • 48V DC • Wide PV Input (120V - 450V)",
        "price": "Rs. 195,000",
        "badge": "High Demand",
        "warranty": "5-Year Knox Brand Warranty",
        "features": [
            "Smart load prioritization: Solar -> Battery -> WAPDA",
            "Configurable AC/Solar charger priority via intuitive interface",
            "Cold start function and auto-restart on AC grid recovery",
            "Seamless integration with MEPCO net-metering systems"
        ],
        "description": "Knox 6 kW Hybrid Solar Inverter is a customer-favorite across South Punjab. It guarantees uninterrupted electricity for 2 Inverter air conditioners, deep freezers, and full family household loads."
    },
    "Knox 8 kw ip21.jpeg": {
        "name": "Knox 8 kW IP21 Smart Hybrid Inverter",
        "tagline": "8000W High Capacity Solar Inverter for Large Residences",
        "specs": "8000W Continuous Output • Dual MPPT • 48V Battery • WiFi Enabled",
        "price": "Rs. 295,000",
        "badge": "High Capacity",
        "warranty": "5-Year Knox Brand Warranty",
        "features": [
            "Comfortably runs 3 Inverter ACs plus complete household machinery",
            "High PV input power allows up to 10,000W of solar panel arrays",
            "Advanced smart energy management with programmable peak shaving",
            "Heavy-duty internal surge arrestors and thermal dissipators"
        ],
        "description": "Knox 8 kW IP21 Smart Hybrid Inverter offers massive solar throughput and premium reliability. Ideal for 10 Marla to 1 Kanal residences and commercial offices wanting complete energy independence."
    },
    "Pv 11000 6.5 kw tiger.jpeg": {
        "name": "PV 11000 6.5 kW Tiger Hybrid Inverter",
        "tagline": "Tiger Series 6.5 kW High Surge Inverter with RGB Bar",
        "specs": "6500W Pure Output • 11,000W PV Max Input • 48V System",
        "price": "Rs. 225,000",
        "badge": "High Surge Power",
        "warranty": "5-Year Official Brand Warranty",
        "features": [
            "Massive 11,000W PV array capacity for ultra-fast daytime charging",
            "High surge capability starts heavy motors and compressor loads smoothly",
            "Distinctive RGB telemetry light indicates system status at a glance",
            "Touch-sensitive display buttons with scannable barcode verification"
        ],
        "description": "The PV 11000 6.5 kW Tiger Inverter is built for high-demand environments. Accepts oversized solar panel configurations to generate massive power even in low morning or late afternoon sun."
    },
    "5kw fronus battery.jpeg": {
        "name": "Fronus 5 kW Lithium Battery (LiFePO4)",
        "tagline": "5.12 kWh 48V 100Ah Deep Cycle Smart Lithium Storage Bank",
        "specs": "5.12 kWh Capacity • 48V 100Ah • 6,000+ Cycles • Smart BMS",
        "price": "Rs. 320,000",
        "badge": "15-Year Life Expectancy",
        "warranty": "5-Year Official Replacement Warranty",
        "features": [
            "6,000+ deep discharge cycles (up to 90% DoD) without performance loss",
            "Built-in Smart BMS protects against overcharging, short circuit, and heat",
            "Wall-mountable, compact design saves valuable floor space",
            "Zero maintenance required — no acid top-ups, no hazardous fumes"
        ],
        "description": "Upgrade from old acid batteries to the Fronus 5 kW LiFePO4 Lithium Storage Bank. Powers your air conditioner and refrigerator effortlessly throughout the entire night with a 15-year operational lifespan."
    },
    "Ancher plus electric stove.jpeg": {
        "name": "Ancher Plus Infrared Electric Stove",
        "tagline": "High-Efficiency Ceramic Infrared Cooktop for All Cookware",
        "specs": "2200W Rapid Heating • Touch Controls • Compatible with All Pots",
        "price": "Rs. 12,500",
        "badge": "Gas Alternative",
        "warranty": "1-Year Warranty",
        "features": [
            "Works with ALL pots and pans (steel, clay, aluminum, glass, copper)",
            "Instant radiant heating eliminates waiting time for gas pressure",
            "Multi-stage digital temperature adjustment from simmer to rapid boil",
            "Heat-resistant crystal glass top that wipes clean in seconds"
        ],
        "description": "Say goodbye to gas shortages and costly LPG cylinders. The Ancher Plus Infrared Electric Stove runs cleanly on your solar system, cooking your daily rotis, curries, and chai with precision heat."
    },
    "Bosch electric stove.jpeg": {
        "name": "Bosch Premium Infrared Electric Stove",
        "tagline": "German-Standard Heavy-Duty Touch Induction & Infrared Cooker",
        "specs": "2200W – 2600W Power • Microcrystalline Glass • Digital Timer",
        "price": "Rs. 16,500",
        "badge": "Premium Quality",
        "warranty": "1-Year Warranty",
        "features": [
            "Dual-ring infrared heating element for ultra-even cooking",
            "Touch sensor panel with child safety lock and auto-shutoff timer",
            "Sturdy side handles for safe repositioning while hot",
            "High energy efficiency saves up to 50% power compared to conventional coils"
        ],
        "description": "The Bosch Premium Infrared Electric Stove delivers European-inspired cooking performance directly powered by solar electricity. Scratch-resistant ceramic glass and rapid boiling make it a must-have modern kitchen appliance."
    },
    "Bosch electric stove1.jpeg": {
        "name": "Bosch Heavy-Duty Infrared Cooking Plate",
        "tagline": "Commercial-Grade Infrared Electric Stove with Dual Handles",
        "specs": "2400W High Power • Preset Cooking Modes • Rapid Heat Transfer",
        "price": "Rs. 15,000",
        "badge": "Chef Choice",
        "warranty": "1-Year Warranty",
        "features": [
            "Stainless steel safety grab handles on both sides",
            "Preset programs for barbecue, hot pot, deep frying, and tea",
            "Heavy-duty internal cooling fan for extended continuous operation",
            "High thermal conversion rate of over 93%"
        ],
        "description": "Built for rigorous Pakistani kitchen use, this heavy-duty Bosch electric cooking plate boils water and fries food faster than gas. Designed to handle large, heavy pots without bending or slipping."
    },
    "Induction cooker.jpeg": {
        "name": "Smart Electromagnetic Induction Cooker",
        "tagline": "Ultra-Fast Magnetic Induction Cooktop with Instant Touch Control",
        "specs": "2100W Output • Cool-to-Touch Surface • Auto-Pan Detection",
        "price": "Rs. 11,500",
        "badge": "Energy Saver",
        "warranty": "1-Year Warranty",
        "features": [
            "Heats only the cookware base; surrounding surface remains safe and cool",
            "Boils 1 liter of water in under 3 minutes",
            "Automatic pan detection shuts off heat instantly when pot is lifted",
            "8 programmable power stages and digital timer"
        ],
        "description": "Experience lightning-fast, ultra-efficient cooking with the Smart Electromagnetic Induction Cooker. Since heat is generated directly inside the pan, virtually zero energy is wasted, making it ideal for solar setups."
    },
    "Raf electric stove.jpeg": {
        "name": "RAF Commercial Ceramic Electric Stove",
        "tagline": "RAF High-Power Ceramic Cooktop with Ergonomic Handles",
        "specs": "2200W Output • Toughened Black Crystal Plate • All Cookware",
        "price": "Rs. 13,000",
        "badge": "Hot Seller",
        "warranty": "1-Year Warranty",
        "features": [
            "Universal cookware compatibility: works with tawa, karahi, and pressure cooker",
            "Durable ergonomic handles make it safe and convenient to move",
            "Even heat distribution eliminates burnt spots on bottom of pans",
            "Over-voltage and thermal safety cutoff sensors built in"
        ],
        "description": "The RAF Commercial Ceramic Electric Stove is a workhorse for every household. Perfect for baking flat rotis, boiling milk, and preparing full family meals entirely on solar-generated energy."
    },
    "Turk electric stove.jpeg": {
        "name": "Turk Heavy Infrared Electric Stove",
        "tagline": "Turkish Design Ceramic Infrared Cooking Stove",
        "specs": "2000W – 2200W • Fire-Resistant Casing • Precision Heat Knob",
        "price": "Rs. 12,000",
        "badge": "Durable Build",
        "warranty": "1-Year Warranty",
        "features": [
            "Classic Turkish robust engineering with modern ceramic heating plate",
            "Effortless temperature regulation for simmering stews or searing meats",
            "Spill-proof sealed edges prevent liquids from entering electronics",
            "Heavy rubber footing ensures stability on all kitchen countertops"
        ],
        "description": "Combining timeless durability with modern infrared heating, the Turk Electric Stove delivers consistent heat output without relying on erratic gas pipelines. Highly economical and easy to maintain."
    },
    "Electric geezer 30 liter.jpeg": {
        "name": "Electric Storage Geyser 30 Liter",
        "tagline": "Compact 30L Fast-Heating Energy-Saver Electric Water Heater",
        "specs": "30 Liter Tank • 1500W Low-Draw Element • High Density PUF Insulation",
        "price": "Rs. 24,000",
        "badge": "Low Solar Draw",
        "warranty": "2-Year Tank Warranty",
        "features": [
            "Low 1500W heating element runs easily on 3kW and 4kW solar systems",
            "Thick high-density polyurethane foam (PUF) keeps water hot for 24+ hours",
            "Glass-lined anti-rust coated inner tank prevents scale buildup",
            "Dual thermostat protection prevents overheating and dry burning"
        ],
        "description": "The 30 Liter Electric Storage Geyser is ideal for small families and single bathrooms. Its optimized 1500W element draws minimal power, making it fully compatible with daytime solar generation."
    },
    "Electric geezer 40 liter.jpeg": {
        "name": "Electric Storage Geyser 40 Liter",
        "tagline": "Medium Family 40L Electric Water Geyser with Thermal Jacket",
        "specs": "40 Liter Capacity • 2000W Incoloy Element • Pressure Gauge Ready",
        "price": "Rs. 28,000",
        "badge": "Family Favorite",
        "warranty": "2-Year Tank Warranty",
        "features": [
            "Provides ample hot water for 4 to 6 continuous family showers",
            "High-grade Incoloy heating element resists hard South Punjab groundwater",
            "Reinforced steel tank tested up to 8 bar pressure for multi-story buildings",
            "Exterior thermometer display indicates current water temperature clearly"
        ],
        "description": "Never take a cold shower again. The 40 Liter Electric Storage Geyser heats water quickly and retains heat throughout the night, slashing your winter gas and electricity bills with solar operation."
    },
    "Electric hot water tap.jpeg": {
        "name": "Instant Electric Hot Water Tap",
        "tagline": "3-Second Instant Hot Water Faucet with Digital Temperature Display",
        "specs": "3000W Instant Flow • 360° Swivel Spout • Real-time LED Display",
        "price": "Rs. 8,500",
        "badge": "Instant 3-Sec Heat",
        "warranty": "6-Month Warranty",
        "features": [
            "Hot running water within 3 seconds of opening the tap — zero waiting time",
            "Digital LED readout shows exact real-time water temperature",
            "Separate water and electric circuit design for 100% safety",
            "Standard faucet fitting installs easily on kitchen sinks or bathroom basins"
        ],
        "description": "The Instant Electric Hot Water Tap replaces your existing kitchen or washbasin faucet. Wash dishes, wash hands, and prepare warm water instantly in freezing winter mornings without heating a huge tank."
    },
    "Electric instant geyser.jpeg": {
        "name": "Compact Electric Instant Geyser",
        "tagline": "Tankless Instant Electric Water Heater for Instant Showers",
        "specs": "Tankless Flow Design • 3.5 kW Rapid Coil • Wall-Mounted Compact",
        "price": "Rs. 16,500",
        "badge": "Tankless Instant",
        "warranty": "1-Year Warranty",
        "features": [
            "Tankless design: heats water continuously on-demand as it flows through",
            "Saves bathroom space with an ultra-compact wall footprint",
            "High-efficiency copper heating chamber for rapid thermal transfer",
            "Automatic pressure relief valve and thermal cut-out safety features"
        ],
        "description": "Enjoy limitless hot water on demand with the Compact Electric Instant Geyser. Its sleek, tankless design mounts cleanly beside your shower, heating water on the fly without wasting energy storing hot water."
    },
    "Golden Fuji electric geezer 60 liter.jpeg": {
        "name": "Golden Fuji Heavy Electric Geyser 60 Liter",
        "tagline": "Golden Fuji Original 60L Heavy-Duty High-Capacity Water Geyser",
        "specs": "60 Liter High Volume • 2000W Heavy Duty • Enamel Coated Tank",
        "price": "Rs. 36,000",
        "badge": "Golden Fuji Original",
        "warranty": "3-Year Official Tank Warranty",
        "features": [
            "Authentic Golden Fuji Pakistan manufacturing with warranty seal",
            "Extra-thick insulation jacket retains piping hot water for over 36 hours",
            "Heavy-duty magnesium sacrificial anode rod prevents tank corrosion",
            "Ideal for joint families, bungalows, and multi-bathroom residences"
        ],
        "description": "Golden Fuji is Pakistan's premier name in water heating. The 60 Liter Heavy Electric Geyser provides continuous, dependable hot water for large families during the coldest South Punjab winter months."
    },
    "Electric Heater.jpeg": {
        "name": "Electric Radiant Room Heater",
        "tagline": "Twin-Element Infrared Radiant Room Heater for Instant Warmth",
        "specs": "800W / 1200W Dual Heat • Safety Tip-Over Switch • Wide Dispersion",
        "price": "Rs. 6,500",
        "badge": "Cozy Warmth",
        "warranty": "6-Month Warranty",
        "features": [
            "Instant focused radiant heat warms bedrooms, living rooms, and offices",
            "Two adjustable power modes (low/high) to balance energy consumption",
            "Built-in tip-over safety switch automatically turns off unit if knocked over",
            "Silent operation with zero fan noise or dry throat sensation"
        ],
        "description": "Stay cozy through chilly winter evenings with this clean Electric Radiant Room Heater. Provides instant, glowing warmth without open flames, dangerous gas leaks, or oxygen depletion in closed rooms."
    },
    "Electric Heater1.jpeg": {
        "name": "Electric Quartz Radiant Room Heater",
        "tagline": "Triple Quartz Tube Rapid Space Heater with Safety Grill",
        "specs": "1200W Triple Tube • 3-Stage Heat Control • Wide Angle Heating",
        "price": "Rs. 7,500",
        "badge": "Rapid Warmth",
        "warranty": "6-Month Warranty",
        "features": [
            "Three high-efficiency quartz glass heating tubes for broad radiant coverage",
            "Independent tube switching gives you control over 400W, 800W, or 1200W heat",
            "Heavy safety front grill protects curious children and pets from hot tubes",
            "Lightweight carrying handle for easy moving between rooms"
        ],
        "description": "The Electric Quartz Radiant Room Heater brings immediate comfort to bedrooms, majlis, and study rooms. Heats people and objects directly with soft radiant warmth, drawing easily from solar battery power."
    },
    "Vfd 15-18.jpeg": {
        "name": "Solar VFD Inverter 15–18 kW (20–25 HP)",
        "tagline": "Industrial Three-Phase Variable Frequency Drive for Solar Tube Wells",
        "specs": "15kW – 18.5kW (20HP – 25HP) • 3-Phase 380V • Auto MPPT • IP20/IP54",
        "price": "Rs. 185,000",
        "badge": "Agriculture Favorite",
        "warranty": "2-Year Industrial Warranty",
        "features": [
            "Drives 15 HP to 25 HP submersible and turbine tube well pumps without grid electricity",
            "Built-in MPPT tracks maximum solar output from 7:00 AM till evening sunset",
            "Soft-start and soft-stop technology protects water motor windings and pipes",
            "Dual-mode input allows seamless switching between solar panels and WAPDA/generator"
        ],
        "description": "Irrigate crops for Rs. 0 fuel cost! The Solar VFD Inverter 15–18 kW powers high-yield agricultural tube wells across Punjab. Eliminates expensive diesel expenses and irregular WAPDA tube well power cuts."
    },
    "Vfd.jpeg": {
        "name": "Solar VFD Drive Controller 7.5–11 kW",
        "tagline": "Heavy-Duty Solar Pumping Inverter for Submersible & Surface Motors",
        "specs": "7.5kW – 11kW (10HP – 15HP) • High Frequency MPPT • Digital Keypad",
        "price": "Rs. 145,000",
        "badge": "Farmer Proven",
        "warranty": "2-Year Industrial Warranty",
        "features": [
            "Powers 10 HP to 15 HP agricultural pumps, fish farms, and orchard irrigation",
            "Automatic wake-up and sleep based on ambient sunlight intensity",
            "Dry-run protection prevents motor damage when water level drops",
            "Waterproof keypad with real-time frequency, voltage, and RPM telemetry"
        ],
        "description": "Specially calibrated for farming communities, this Solar VFD Drive Controller guarantees uninterrupted water flow for crops and orchards. Works effortlessly even during lower winter sun angles."
    }
}

# Solar Panels from existing Tier-1 stock to ensure catalog is 100% complete
SOLAR_PANELS_CATALOG = [
    {
        "id": "jinko-tiger-neo-585w",
        "slug": "jinko-solar-tiger-neo-585w",
        "name": "Jinko Solar Tiger Neo 585W N-Type Panel",
        "category": "Solar Panels",
        "categorySlug": "solar-panels",
        "brand": "Jinko Solar",
        "tagline": "World #1 N-Type TOPCon High-Efficiency Solar Module",
        "specs": "585W Peak Output • 22.65% Efficiency • N-Type Bifacial",
        "price": "Rs. 24,500 / panel",
        "badge": "World #1 Seller",
        "warranty": "25-Year Product & 30-Year Performance Warranty",
        "image": "/images/products/panels/jinko-solar-tiger-neo-585w.webp",
        "imageFallback": "/images/products/panels/jinko-solar-tiger-neo-585w.jpg",
        "features": [
            "N-Type TOPCon cells generate up to 15% more power in hot 50°C climates",
            "Bifacial generation harvests rear-side reflected light from white roofs",
            "Ultra-low degradation rate: guaranteed 87.4% output after 30 years",
            "Verifiable manufacturer serial barcode on every single panel"
        ],
        "description": "Jinko Solar Tiger Neo 585W is the gold standard of solar modules in Pakistan. Built with cutting-edge TOPCon cell architecture, it generates maximum units during morning, afternoon, and extreme summer heat."
    },
    {
        "id": "longi-himo6-explorer-585w",
        "slug": "longi-himo-6-explorer-585w",
        "name": "Longi Hi-MO 6 Explorer 585W Panel",
        "category": "Solar Panels",
        "categorySlug": "solar-panels",
        "brand": "Longi Solar",
        "tagline": "Next-Gen HPBC Cell Architecture with Sleek Aesthetic",
        "specs": "585W Output • 22.8% Cell Efficiency • Front Busbar-Free",
        "price": "Rs. 24,000 / panel",
        "badge": "High Efficiency",
        "warranty": "25-Year Official Performance Warranty",
        "image": "/images/products/panels/longi-himo-6-explorer-585w.webp",
        "imageFallback": "/images/products/panels/longi-himo-6-explorer-585w.jpg",
        "features": [
            "Busbar-free front design absorbs maximum direct and diffuse sunlight",
            "Superior low-light performance on overcast and winter days",
            "Heavy 35mm anodized aluminum frame withstands violent dust storms",
            "Class A fire rating and high mechanical load resistance"
        ],
        "description": "The Longi Hi-MO 6 Explorer combines striking architectural aesthetics with groundbreaking HPBC cell efficiency. Highly resilient against microcracks, ensuring your rooftop solar system lasts decades."
    },
    {
        "id": "ja-solar-deepblue-580w",
        "slug": "ja-solar-deepblue-4-pro-580w",
        "name": "JA Solar DeepBlue 4.0 Pro 580W Panel",
        "category": "Solar Panels",
        "categorySlug": "solar-panels",
        "brand": "JA Solar",
        "tagline": "Dual-Glass N-Type Monocrystalline Heavy-Duty Solar Module",
        "specs": "580W Output • 22.5% Efficiency • Dual-Glass Bifacial",
        "price": "Rs. 23,500 / panel",
        "badge": "Heavy Duty Build",
        "warranty": "30-Year Performance Warranty",
        "image": "/images/products/panels/ja-solar-deepblue-4-pro-580w.webp",
        "imageFallback": "/images/products/panels/ja-solar-deepblue-4-pro-580w.jpg",
        "features": [
            "Dual-glass construction provides superior resistance to humidity and salt",
            "Near-zero PID (Potential Induced Degradation) ensures zero performance decay",
            "Optimized temperature coefficient tailored for dry continental weather",
            "Universal compatibility with Knox, Fronus, Inverex, and Huawei inverters"
        ],
        "description": "JA Solar DeepBlue 4.0 Pro 580W features double-glass encapsulation that resists hail, dust storms, and thermal stress. The ideal choice for residential and industrial rooftops across Punjab."
    }
]

def clean_text_name(filename, category_name):
    """Clean filename by removing extensions, underscores, dashes and normalizing case."""
    base = os.path.splitext(filename)[0]
    base = base.replace("_", " ").replace("-", " ")
    base = re.sub(r"\s+", " ", base).strip()
    base = re.sub(r"\bgeezer\b", "Geyser", base, flags=re.IGNORECASE)

    # Word capitalization
    words = base.split(" ")
    cleaned = []
    special_upper = {
        "kw": "kW", "pv": "PV", "vfd": "VFD", "ip": "IP",
        "hp": "HP", "raf": "RAF", "dc": "DC", "ac": "AC", "led": "LED"
    }
    brands = {
        "fronus": "Fronus", "knox": "Knox", "bosch": "Bosch",
        "ancher": "Ancher", "turk": "Turk", "fuji": "Fuji",
        "golden": "Golden", "tiger": "Tiger", "trion": "Trion"
    }

    for i, w in enumerate(words):
        lw = w.lower()
        if lw in special_upper:
            cleaned.append(special_upper[lw])
        elif lw in brands:
            cleaned.append(brands[lw])
        elif re.match(r"^ip\d+$", lw):
            cleaned.append(lw.upper())
        elif lw.isdigit() and i == len(words) - 1 and not ("liter" in base.lower() or "kw" in base.lower()):
            # Strip trailing duplicate file counter
            pass
        else:
            cleaned.append(w.capitalize())

    return " ".join(cleaned)

def slugify(text):
    text = text.lower()
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"[\s_-]+", "-", text)
    return text.strip("-")

def optimize_image(src_path, dest_webp_path, dest_jpg_path, canvas_size=1000):
    """
    Produce a clean, crisp 1000x1000 retina square image:
    - Maintains original aspect ratio
    - Centers on clean white/subtle neutral background with margin
    - High-quality Lanczos resampling
    - Exports both WebP (sharp & compressed) and JPG fallback
    """
    with Image.open(src_path) as img:
        img = img.convert("RGB")
        canvas = Image.new("RGB", (canvas_size, canvas_size), (255, 255, 255))
        
        # Calculate fit within canvas keeping a clean 40px margin
        margin = 44
        max_dim = canvas_size - (2 * margin)
        scale = min(max_dim / img.width, max_dim / img.height)
        new_w = max(1, int(img.width * scale))
        new_h = max(1, int(img.height * scale))
        
        resized = img.resize((new_w, new_h), Image.Resampling.LANCZOS)
        offset_x = (canvas_size - new_w) // 2
        offset_y = (canvas_size - new_h) // 2
        canvas.paste(resized, (offset_x, offset_y))
        
        # Save WebP
        canvas.save(dest_webp_path, "WEBP", quality=88, method=6)
        # Save JPG fallback
        canvas.save(dest_jpg_path, "JPEG", quality=90, optimize=True)

def main():
    print("🚀 Starting Dream Solar Catalog & Image Processing...")
    
    categories = [
        {"name": "Inverters", "slug": "inverters", "folder": "Inverters", "icon": "Zap"},
        {"name": "Batteries", "slug": "batteries", "folder": "Batteries", "icon": "Battery"},
        {"name": "Stoves & Cookers", "slug": "stoves", "folder": "Stoves", "icon": "Flame"},
        {"name": "Geysers & Water Heating", "slug": "geysers", "folder": "Geysers", "icon": "Droplets"},
        {"name": "Room Heaters", "slug": "heaters", "folder": "Heaters", "icon": "Sun"},
        {"name": "Solar VFD Pumping", "slug": "solar-vfd", "folder": "Solar VFD", "icon": "Cpu"},
        {"name": "Solar Panels", "slug": "solar-panels", "folder": "Solar Panels", "icon": "Layers"},
    ]
    
    products_list = []
    
    for cat in categories:
        cat_slug = cat["slug"]
        cat_folder = cat["folder"]
        src_cat_dir = os.path.join(SOURCE_DIR, cat_folder)
        dest_cat_dir = os.path.join(OUTPUT_IMG_DIR, cat_slug)
        os.makedirs(dest_cat_dir, exist_ok=True)
        
        if not os.path.exists(src_cat_dir):
            continue
            
        file_list = sorted(os.listdir(src_cat_dir))
        for filename in file_list:
            if not filename.lower().endswith((".jpg", ".jpeg", ".png", ".webp")):
                continue
                
            src_file_path = os.path.join(src_cat_dir, filename)
            base_filename_no_ext = os.path.splitext(filename)[0]
            clean_name_base = clean_text_name(filename, cat["name"])
            
            enrichment = PRODUCT_ENRICHMENTS.get(filename, {})
            product_name = enrichment.get("name", clean_name_base)
            product_slug = slugify(product_name)
            product_id = product_slug
            
            # Target output file paths
            img_file_stem = slugify(base_filename_no_ext)
            dest_webp_rel = f"/images/products/{cat_slug}/{img_file_stem}.webp"
            dest_jpg_rel = f"/images/products/{cat_slug}/{img_file_stem}.jpg"
            dest_webp_abs = os.path.join(dest_cat_dir, f"{img_file_stem}.webp")
            dest_jpg_abs = os.path.join(dest_cat_dir, f"{img_file_stem}.jpg")
            
            # Process & optimize image
            optimize_image(src_file_path, dest_webp_abs, dest_jpg_abs, canvas_size=1000)
            
            # Detect brand
            brand = "Dream Solar"
            for b in ["Fronus", "Knox", "Bosch", "Ancher", "RAF", "Turk", "Golden Fuji", "Trion"]:
                if b.lower() in product_name.lower():
                    brand = b
                    break
                    
            prod_data = {
                "id": product_id,
                "slug": product_slug,
                "name": product_name,
                "category": cat["name"],
                "categorySlug": cat_slug,
                "brand": brand,
                "tagline": enrichment.get("tagline", f"Original {product_name} with official warranty"),
                "specs": enrichment.get("specs", "Authentic Hardware • Tested Quality"),
                "price": enrichment.get("price", "Call / Inquire for Daily Rate"),
                "badge": enrichment.get("badge", "100% Genuine"),
                "warranty": enrichment.get("warranty", "Official Brand Warranty"),
                "image": dest_webp_rel,
                "imageFallback": dest_jpg_rel,
                "features": enrichment.get("features", [
                    "100% genuine and verified hardware",
                    "Ready stock available in Vehari showroom",
                    "Official warranty with local after-sales service",
                    "Direct turnkey delivery across South Punjab"
                ]),
                "description": enrichment.get("description", f"High-quality {product_name} offered by Dream Solar Energy Vehari. Engineered for optimal energy efficiency and long service life.")
            }
            
            products_list.append(prod_data)
            print(f"✅ Processed: {cat['name']:20} | {product_name}")

    # Add curated Solar Panels
    products_list.extend(SOLAR_PANELS_CATALOG)
    print(f"✅ Added {len(SOLAR_PANELS_CATALOG)} Tier-1 Solar Panels to catalog.")

    # Calculate category counts
    for cat in categories:
        count = sum(1 for p in products_list if p["categorySlug"] == cat["slug"])
        cat["count"] = count

    catalog_data = {
        "metadata": {
            "totalProducts": len(products_list),
            "generatedAt": "2026-11-29",
            "company": "Dream Solar Energy",
            "location": "Vehari, Punjab, Pakistan",
            "whatsapp": "923202200884",
            "phone": "0320-2200884"
        },
        "categories": categories,
        "products": products_list
    }

    # Write JSON
    with open(OUTPUT_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(catalog_data, f, indent=2, ensure_ascii=False)
    print(f"📁 Generated JSON at: {OUTPUT_JSON_PATH}")

    # Write TypeScript helper & constants
    ts_content = f"""// AUTO-GENERATED FILE BY scripts/generate_catalog.py
// DO NOT EDIT DIRECTLY; RUN 'npm run catalog' TO REGENERATE

export interface Product {{
  id: string;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  brand: string;
  tagline: string;
  specs: string;
  price: string;
  badge: string;
  warranty: string;
  image: string;
  imageFallback: string;
  features: string[];
  description: string;
}}

export interface ProductCategory {{
  name: string;
  slug: string;
  folder: string;
  icon: string;
  count: number;
}}

export interface CatalogData {{
  metadata: {{
    totalProducts: number;
    generatedAt: string;
    company: string;
    location: string;
    whatsapp: string;
    phone: string;
  }};
  categories: ProductCategory[];
  products: Product[];
}}

import catalogRaw from "./products.json";

export const catalog: CatalogData = catalogRaw as CatalogData;
export const allProducts: Product[] = catalog.products;
export const productCategories: ProductCategory[] = catalog.categories;

export function getProductBySlug(slug: string): Product | undefined {{
  return allProducts.find((p) => p.slug === slug || p.id === slug);
}}

export function getProductsByCategory(categorySlug: string): Product[] {{
  if (!categorySlug || categorySlug === "all") return allProducts;
  return allProducts.filter((p) => p.categorySlug === categorySlug);
}}

export function getRelatedProducts(product: Product, limit = 4): Product[] {{
  return allProducts
    .filter((p) => p.categorySlug === product.categorySlug && p.id !== product.id)
    .slice(0, limit);
}}
"""
    with open(OUTPUT_TS_PATH, "w", encoding="utf-8") as f:
        f.write(ts_content)
    print(f"📁 Generated TypeScript at: {OUTPUT_TS_PATH}")
    print(f"🎉 Complete! Processed {len(products_list)} total products across {len(categories)} categories.")

if __name__ == "__main__":
    main()
