import { PrismaClient } from '@prisma/client';
import crypto from 'node:crypto';

const prisma = new PrismaClient();

// Simple password hashing function - will be replaced with a more secure method later
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Admin user data
const users = [
  {
    username: "admin",
    password: hashPassword("admin123"),
    name: "Admin User",
    email: "admin@thefarm.com",
    role: "admin"
  },
  {
    username: "editor",
    password: hashPassword("editor123"),
    name: "Content Editor",
    email: "editor@thefarm.com",
    role: "editor"
  }
];


// Tour data from frontend
const tours = [
  {
    id: "livestock-tour",
    title: "Daily Animal Feeding",
    duration: "1 hour",
    price: "0",
    time: "10:00 AM Daily",
    maxParticipants: 50,
    ageRequirement: "All ages welcome",
    special: false,
    featuredTour: false,
    backgroundImage: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/4b8fb596-0396-467f-af1a-2139c4464cb3/Screenshot+2024-01-02+at+4.23.45+pm.jpg?format=1000w",
    description: "<p>Join us in front of the wishing well daily at 10.00am and see our muddy mates having breakfast! Our farmers will share fun facts about farm animals while they feed.</p>",
    url: "animalfeeding",
    startMarker: "cmazda26g0000jv096mivlsax",
    bookingSite: null
  },
  {
    id: "farm-adventure",
    title: "Guided Farm Tour",
    duration: "1 hour",
    price: "15", // Store as string if schema expects string, otherwise convert to number
    time: "10:30AM Fridays, Saturdays and Sundays ",
    maxParticipants: 15,
    ageRequirement: "All ages welcome",
    special: true,
    featuredTour: true,
    backgroundImage: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1541546108515-0U6GE4G62F3JFNXB6VMW/IMG_3944+copy.jpg",
    description: "<p>If you're interested in learning about regenerative farming and growing practices, come and join one of our Guided Farm Tours.</p><p><br></p><p>Our experienced Farmer will show you around The Farm and share our sustainable approach to farming as you walk through the fields. gaining a deeper understanding of regenerative farming in our unique Northern Rivers climate.</p><p><br></p><p>Meet our pasture-raised chickens; see the pigs in their natural muddy habitat, walk past the flower fields, marvel at the gardens where our ‘Growers Collective’ produce organic, spray-free, local produce, and more.</p><p><br></p><p>Wear comfortable shoes, sun protective clothing, and bring your camera!</p><p><br></p><h3><strong>AFTER THE TOUR</strong></h3><p><br></p><p>Join our community by tagging us in your photos from the tour. Use the hashtags <strong>#growfeededucate #thefarmatbyronbay</strong></p>",
    url: "guidedfarmtour",
    startMarker: "cmaytaa2c0002jx0gzcxby2ay",
    bookingSite: "https://www.eventbrite.com.au/e/weekend-farm-tours-tickets-294982168607"
  }
];

// Event data from frontend
const events = [

  {
    id: "farm-festival",
    title: "Festival of The Farm",
    date: "Saturday 03/05",
    hourStart: "10:00 AM",
    hourEnd: "02:30 PM",
    emoji: "🔟 🥳 🐮",
    img: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/e40812e1-6227-495d-b9df-38603138ff06/Farm_Fest_EB_Banner_POSTPONED.jpg?format=2500w",
    url: "/event/farm-festival",
    category: "festival",
    description: "Celebrate our 10th anniversary with live music, demonstrations, food stalls, and fun activities for all ages.",
    ticketsAvailable: true,
    price: "$25 per person, children under 12 free"
  }
];

// Updated tenant data
const tenants = [
  {
    id: "343bb557-016e-4cdc-aa76-2e7daf8faf52",
    tenantName: "The Orchard",
    tenantLogo: "/src/assets/logo.png",
    category: "Info Point",
    location: "Paddocks",
    businessHours: "",
    phone: "",
    website: "",
    description: "<p><strong>Macadamias</strong> and <strong>Pecans Macadamias</strong> grow best in Australia because that's where mother nature intended to grow them! It was on the north-east coast of Australia that macadamias evolved more than 60 million years ago...</p>",
    backgroundImage: "/src/assets/default_backgroundimage.JPG",
    featured: false,
    url: "theorchardvenue",
    isVenue: true,
    mapMarker: {
      create: {
        id: "cmbg1ws450000jr09j8th9j1c",
        icon: "stone_venue",
        latitude: -28.63546586458146,
        longitude: 153.5562219778992,
        tooltipDirection: "bottom",
        active: true
      }
    }
  },
  {
    id: "70b39291-8532-46b6-a0e8-2641db930624",
    tenantName: "The Wishing Well",
    tenantLogo: "/src/assets/logo.png",
    category: "Info Point",
    location: "Main Courtyard",
    businessHours: "",
    phone: "",
    website: "",
    description: "<p><strong>The Wishing Well</strong> is a common meeting spot for Farm events, it's also a great spot to have a look around, take some photos, and as an easy waypoint to meet with friends!</p>",
    backgroundImage: "/src/assets/default_backgroundimage.JPG",
    featured: false,
    url: "thewishingwell",
    isVenue: true,
    mapMarker: {
      create: {
        id: "cmbg0x7660000jv09eau6l4mo",
        icon: "stone_venue",
        latitude: -28.63530801945977,
        longitude: 153.5538506992897,
        tooltipDirection: "bottom",
        active: true
      }
    }
  },
  {
    id: "fd0ab5ad-8140-472a-8a60-a5a16c16b6af",
    tenantName: "Venue",
    tenantLogo: "/src/assets/logo.png",
    category: "Venue",
    location: "Playground",
    businessHours: "",
    phone: "",
    website: "info@thefarm.com.au",
    description: "<p>UNDESCRIBED VENUE</p>",
    backgroundImage: "/src/assets/default_backgroundimage.JPG",
    featured: false,
    url: "venue-venue",
    isVenue: true,
    mapMarker: {
      create: {
        id: "cmbfwozxp0000l50aysa0tz54",
        icon: "compost_venue",
        latitude: -28.63550941613725,
        longitude: 153.5535257366876,
        tooltipDirection: "bottom",
        active: true
      }
    }
  },
  {
    id: "three-blue-ducks",
    tenantName: "Three Blue Ducks",
    tenantLogo: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524542591681-4UA4D6QJ4FMCVF1G7E1X/TBD-primary-CMYK-black.png?format=500w",
    category: "Food",
    location: "Main Building",
    businessHours: "Open 7am - 4pm",
    phone: "(02) 6684 7795",
    website: "https://www.threeblueducks.com",
    description: "<p>At the heart of The Farm beats the kitchen of <strong>Three Blue Ducks</strong> — five mates turned culinary collective, feeding people with food that means something. Grown just metres away or sourced from the surrounding regions, every ingredient on the plate is picked with purpose and cooked with care. Spray-free. Sustainably farmed. Seasonally honest. No fluff, no fakery — just real food, made well.</p><p>The Ducks aren't just running a restaurant. They're cultivating a culture. One that respects the soil it comes from, the hands that grow it, and the mouths it nourishes. Whether you're tucking into a slow-roasted lamb from the Argentinian grill, sipping something wild from the 56 taps, or watching the sky burn orange over Mt Warning, the experience is raw, rooted, and unforgettable.</p><p>Pull up a seat under the patio. The fire's already going.</p><p> This is food that speaks the language of the land.</p>",
    backgroundImage: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524553862158-KY9XBQV76YZ8V95NMUX6/Page+7.jpg?format=2500w",
    featured: true,
    url: "threeblueducks",
    isVenue: false,
    mapMarker: {
      create: {
        id: "cmaytbney0005jx0gl030wws1",
        icon: "stone_cutlery",
        latitude: -28.63583711158098,
        longitude: 153.5537946224213,
        tooltipDirection: "bottom",
        active: true
      }
    }
  },
  {
    id: "bread-social",
    tenantName: "The Bread Social",
    tenantLogo: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524542416677-Y3CHNPVY73NFT71K0AUB/TheBreadSocial_Logo_Black_RGB.png?format=500w",
    category: "Food",
    location: "Market Area",
    businessHours: "Open 7am - 4pm",
    phone: "(02) 6684 7940",
    website: "https://www.thebreadsocial.com.au",
    description: "<p>Every morning, before the sun rises over The Farm, <strong>The Bread Social</strong> is already alive — hands deep in dough, ovens blazing, the scent of sourdough curling into the paddock air. This is not just a bakery. It's a daily ritual. A labour of love. A promise to feed people right.</p><p>Their loaves are honest — wild-fermented, hand-shaped, slow-baked — using organic flour, local grains, and ingredients grown with care, not chemicals. Nothing artificial. Nothing rushed. Just wholesome, hand-crafted baked goods made by people who believe in feeding the community like it matters. Because it does.</p>",
    backgroundImage: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524542249429-ANCDSSZOU7C1WFPUUZRG/TheFarm-3245.jpg?format=2500w",
    featured: false,
    url: "thebreadsocial",
    isVenue: false,
    mapMarker: {
      create: {
        id: "cmaytbbpn0004jx0gw0my1urx",
        icon: "stone_food",
        latitude: -28.6359731802319,
        longitude: 153.5538831353188,
        tooltipDirection: "bottom",
        active: true
      }
    }
  },
  {
    id: "baylato",
    tenantName: "Baylato",
    tenantLogo: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1550467147806-NJCU8PMKH90Z2X0A97O0/Black+logo-01.png?format=1000w",
    category: "Food",
    location: "Western Courtyard",
    businessHours: "Open 10am - 5pm",
    phone: "(02) 6684 7930",
    website: "https://www.baylato.com.au",
    description: "<p>Handcrafted gelato using farm-fresh milk and seasonal fruits, offering a rotating selection of creative flavors.</p>",
    backgroundImage: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1550464721867-FS9RLGJVRHN4BCH62P2F/IMG-4962.jpg?format=2500w",
    featured: false,
    url: "baylato",
    isVenue: false,
    mapMarker: {
      create: {
        id: "cmaytb08z0003jx0gyrbf6927",
        icon: "stone_icecream",
        latitude: -28.63572175913236,
        longitude: 153.5535572469235,
        tooltipDirection: "bottom",
        active: true
      }
    }
  },
  {
    id: "flowers-at-the-farm",
    tenantName: "Poppy and Fern Florist",
    tenantLogo: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1600846724345-0FNC5NHVWSBEUIJ6ENOZ/thumbnail_Poppy%26fern_Logo_Grey.png?format=1500w",
    category: "Retail",
    location: "Garden Area",
    businessHours: "Open 9am - 3pm",
    phone: "(02) 6684 7950",
    website: "https://www.flowersfarm.com.au",
    description: "<p>Poppy &amp; Fern is a working flower farm and florist based right here at The Farm Byron Bay. Focused on sustainability, they grow all their blooms organically and arrange everything by hand — no floral foam, no air miles, no shortcuts.</p><p>This is part of the <strong>slow flower movement</strong> — growing with the seasons, working with the land, and cutting only what's needed. The result? Fresh, local flowers straight from field to vase, designed by a skilled team with an eye for wild form and natural beauty.</p><p>Located at the front of Three Blue Ducks, the shop also stocks indoor plants, gardening tools, botanical books, gifts, and homewares. Poppy &amp; Fern offer regular workshops in sustainable floristry, flower growing, and botanical crafts — as well as tailored floral design for weddings and events, big or small.</p>",
    backgroundImage: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/86e51539-f4fe-4df4-bcf9-a3b2401148a9/02_Poppy-and-Fern_Flower-school_Mia-Forrest.jpeg?format=2500w",
    featured: false,
    url: "poppyandfernflorist",
    isVenue: false,
    mapMarker: {
      create: {
        id: "cmaytaa2c0002jx0gzcxby2ay",
        icon: "stone_flower_vase",
        latitude: -28.63593457253417,
        longitude: 153.5534761101008,
        tooltipDirection: "bottom",
        active: true
      }
    }
  },
  {
    id: "farm-produce-store",
    tenantName: "The Produce Store",
    tenantLogo: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1524542547789-EAIRJGMA5MBX0BCSKL1Y/TBD-primary-CMYK-black.png?format=750w",
    category: "Retail",
    location: "Main Building",
    businessHours: "Open 8am - 5pm",
    phone: "(02) 6684 7960",
    website: "https://www.thefarmbyronbay.com.au/shop",
    description: "<p>Just inside the main entrance, The Produce Store is where the food story continues — fresh produce grown on-site and from neighbouring farms, deli staples from the Three Blue Ducks kitchen, and a handpicked range of goods from the Northern Rivers region.</p><p>It's part larder, part pantry, part love letter to local makers. You'll find seasonal fruit and veg, slow-cured meats from Salumi, cheeses from Byron Bay Cheese Co., probiotic krauts from Peace Love &amp; Vegetables, and bone broths that rarely last the day.</p><p>Whether you're heading to the beach, setting the table for friends, or just after something real — this is your spot.</p>",
    backgroundImage: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1541546108515-0U6GE4G62F3JFNXB6VMW/IMG_3944+copy.jpg",
    featured: true,
    url: "theproducestore",
    isVenue: false,
    mapMarker: {
      create: {
        id: "cmayt9za00001jx0gu1h42i1p",
        icon: "stone_jar",
        latitude: -28.6359596439993,
        longitude: 153.5536336864137,
        tooltipDirection: "bottom",
        active: true
      }
    }
  },
  {
    id: "byron-bay-honey",
    tenantName: "Flow Hive",
    tenantLogo: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1550538992964-NV5H9NP8AL94TQRR5QW4/Flow+Logo_Horizontal_K-01.png?format=1500w",
    category: "Food",
    location: "Apiary Section",
    businessHours: "Open 7 days a week",
    phone: "",
    website: "http://www.honeyflow.com.au/",
    description: "<p>Tucked inside The Apiary at The Farm, <strong>Flow Hives</strong> offer a window into a better way of beekeeping — one that's gentle on the bees and easy on the land.</p><p>Invented just up the road by local father-son team Stuart and Cedar Anderson, the Flow Hive is a game-changer in honey harvesting. Instead of disturbing the hive, a simple key turns the internal frame, splitting the cells and letting the honey flow — raw, unfiltered, and untouched by heat — straight into your jar.</p><p>It's a design born from generations of beekeeping and a deep respect for the natural process. Come take a look. It's local innovation, working in harmony with nature.</p>",
    backgroundImage: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1550539452734-S775B9FRE39ZRVJL4351/xpro2_FH2+WRC+cedar+house+harvest_20180613_05-Edit_300dpi.jpg?format=2500w",
    featured: false,
    url: "flowhive",
    isVenue: false,
    mapMarker: {
      create: {
        id: "cmayt9g2f0000jx0gzrdi7qnd",
        icon: "stone_beehive",
        latitude: -28.63444063219563,
        longitude: 153.5540507733822,
        tooltipDirection: "bottom",
        active: true
      }
    }
  },
  {
    id: "aefd6477-6dbf-4330-af46-be6e8c509f4c",
    tenantName: "Oliver's Hens",
    tenantLogo: "https://images.squarespace-cdn.com/content/v1/635605304b7f7a64fc5f258d/5ebc28b1-5738-4148-be4f-d2de8da077a6/t-shirt+logo.png?format=1500w",
    category: "Paddock",
    location: "Western Courtyard",
    businessHours: "",
    phone: "",
    website: "https://olivershens.com/",
    description: "<p>At just 17, Oliver Bora turned a school project into a thriving ethical farming business. Since joining our farm in 2021 with 1,500 hens, he's been committed to producing fresh, local, organic, and truly free-range eggs.</p><p>What sets Oliver's hens apart?</p><ol><li data-list=\"bullet\"><span class=\"ql-ui\" contenteditable=\"false\"></span><strong>More space</strong>: 4m² per hen—four times more than conventional systems.</li><li data-list=\"bullet\"><span class=\"ql-ui\" contenteditable=\"false\"></span><strong>Better feed</strong>: Locally sourced organic grain from Casino.</li><li data-list=\"bullet\"><span class=\"ql-ui\" contenteditable=\"false\"></span><strong>Healthier practices</strong>: Hens are moved every two weeks for soil regeneration and hen wellbeing.</li><li data-list=\"bullet\"><span class=\"ql-ui\" contenteditable=\"false\"></span><strong>Tastier eggs</strong>: Twice the Omega-3 of cage eggs, thanks to fresh forage.</li></ol>",
    backgroundImage: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1634183867785-5TTUQ7G7V45O5YLSRVKV/olivers_hens_02.jpg?format=2500w",
    featured: false,
    url: "olivershens",
    isVenue: false,
    mapMarker: {
      create: {
        id: "cmazda26g0000jv096mivlsax",
        icon: "stone_eggs",
        latitude: -28.63537581873987,
        longitude: 153.5535418219683,
        tooltipDirection: "bottom",
        active: true
      }
    }
  },
  {
    id: "91033cdc-8761-4dd5-a8fd-be96836b8ebe",
    tenantName: "The Farmhouse Venue",
    tenantLogo: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1571272313979-GAQGUIV2U12C0JU55JNE/TheFarm_Logo_Black_RGB.png?format=750w",
    category: "Venue",
    location: "Main Courtyard",
    businessHours: "",
    phone: "",
    website: "info@thefarm.com.au",
    description: "<p>A small building with big heart. The Farmhouse is our quiet corner for the loud ideas — a space you can make your own. </p><p>Tucked into the living rhythm of The Farm, surrounded by the soft noise of animals and the occasional gust of sea air, the Farmhouse is available to lease for your next venture. Workshops, meetings, art happenings, seed swaps or soul-searches — if it brings people together with purpose, the door is open.</p><p>It's not just a venue. <strong>It's a little piece of land that listens.</strong></p><p><br></p>",
    backgroundImage: "https://images.squarespace-cdn.com/content/v1/5a9f42243c3a53481a5c1800/1634183867785-5TTUQ7G7V45O5YLSRVKV/olivers_hens_02.jpg?format=2500w",
    featured: false,
    url: "thefarmhousevenue",
    isVenue: true,
    mapMarker: {
      create: {
        id: "cmb4cacmz0000uucxw4ty2sf3",
        icon: "compost_bricks",
        latitude: -28.63570127818132,
        longitude: 153.5540615022183,
        tooltipDirection: "bottom",
        active: true
      }
    }
  },
  {
    id: "6f452f6e-d2fc-4cc8-b2f7-b62fbe5f0011",
    tenantName: "The Garlic Shed",
    tenantLogo: "public/src/assets/logo.png",
    category: "Venue",
    location: "The Sheds",
    businessHours: "",
    phone: "",
    website: "info@thefarm.com.au",
    description: "<p>The Garlic Shed is raw, rustic, and unapologetically real. Timber bones. Concrete floor. The kind of space where truth echoes and creativity clings to the walls. It smells faintly of earth and memory. And it's yours to use.</p>",
    backgroundImage: "public/src/assets/default_backgroundimage.JPG",
    featured: false,
    url: "the-garlic-shed-venue",
    isVenue: true,
    mapMarker: {
      create: {
        id: "cmb4i4bk80000uu0xy6q9ho88",
        icon: "compost_shed",
        latitude: -28.63602967927088,
        longitude: 153.5545228501422,
        tooltipDirection: "bottom",
        active: true
      }
    }
  }
];

async function main() {
  console.log('Start seeding the database...');
  
  // Clear existing data
  await prisma.user.deleteMany();
  await prisma.tour.deleteMany();
  await prisma.event.deleteMany();
  await prisma.tenant.deleteMany();
  
  console.log('Database cleared. Adding new data...');
  
  // Seed User data
  for (const user of users) {
    await prisma.user.create({
      data: user
    });
  }
  console.log(`Added ${users.length} users`);
  
  // Seed Tour data
  for (const tour of tours) {
    await prisma.tour.create({
      data: tour
    });
  }
  console.log(`Added ${tours.length} tours`);
  
  // Seed Event data
  for (const event of events) {
    await prisma.event.create({
      data: event
    });
  }
  console.log(`Added ${events.length} events`);
  
  // Seed Tenant data
  for (const tenant of tenants) {
    await prisma.tenant.create({
      data: tenant
    });
  }
  console.log(`Added ${tenants.length} makers`);
  
  console.log('Database seeding completed.');
}

main()
  .catch((e) => {
    console.error('Error during database seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
