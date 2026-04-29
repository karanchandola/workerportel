import ServiceCategory from "@/models/ServiceCategory";

type SeedCategory = {
  name: string;
  slug: string;
  icon: string;
  description: string;
  sortOrder: number;
};

const DEFAULT_CATEGORIES: SeedCategory[] = [
  { name: "Plumber", slug: "plumber", icon: "wrench", description: "Pipe, leak, and water fitting services", sortOrder: 10 },
  { name: "Electrician", slug: "electrician", icon: "zap", description: "Electrical repair, wiring, and installation", sortOrder: 20 },
  { name: "Carpenter", slug: "carpenter", icon: "hammer", description: "Furniture, wooden fixtures, and repairs", sortOrder: 30 },
  { name: "Painter", slug: "painter", icon: "paintbrush", description: "Interior and exterior painting services", sortOrder: 40 },
  { name: "AC Technician", slug: "ac-technician", icon: "wind", description: "Air conditioner service and repair", sortOrder: 50 },
  { name: "Appliance Repair", slug: "appliance-repair", icon: "wrench", description: "Home appliance diagnosis and repair", sortOrder: 60 },
  { name: "House Cleaning", slug: "house-cleaning", icon: "sparkles", description: "Deep cleaning and regular housekeeping", sortOrder: 70 },
  { name: "Pest Control", slug: "pest-control", icon: "flower", description: "Residential and commercial pest treatment", sortOrder: 80 },
  { name: "RO / Water Purifier", slug: "ro-water-purifier", icon: "droplet", description: "RO installation, maintenance, and service", sortOrder: 90 },
  { name: "CCTV Technician", slug: "cctv-technician", icon: "zap", description: "CCTV setup, repair, and monitoring systems", sortOrder: 100 },
  { name: "Mason", slug: "mason", icon: "brick", description: "Brickwork, plastering, and structural repairs", sortOrder: 110 },
  { name: "Welder", slug: "welder", icon: "hammer", description: "Gate, grill, and metal fabrication services", sortOrder: 120 },
];

let seededInThisProcess = false;

export async function ensureDefaultCategories() {
  if (seededInThisProcess) {
    return;
  }

  for (const category of DEFAULT_CATEGORIES) {
    await ServiceCategory.updateOne(
      { slug: category.slug },
      { $setOnInsert: category },
      { upsert: true }
    );
  }

  seededInThisProcess = true;
}
