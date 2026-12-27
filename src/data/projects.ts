export type ProjectStatus = "Concept Project" | "Product Demo" | "Live Product" | "Client Project";
export type Project = {
  slug: string;
  name: string;
  category: string;
  status: ProjectStatus;
  summary: string;
  description: string;
  features: string[];
  tech: string[];
  highlights?: string[];
  challenge?: string;
  solution?: string;
  deliverables?: string[];
  audience?: string;
  featured?: boolean;
  image?: string;
  gallery?: string[];
  repositoryUrl?: string;
  demoUrl?: string;
  projectUrl?: string;
};

const imagePath = (filename: string) => `/images/${encodeURIComponent(filename)}`;

export const projects: Project[] = [
  {
    slug: "chankile-biriyani",
    name: "Chankile Biriyani",
    category: "Web Apps",
    status: "Live Product",
    featured: true,
    summary: "A restaurant website presenting the brand and menu, with WhatsApp ordering and event enquiries.",
    description:
      "A restaurant website for Chankile Biriyani, featuring its Kerala-inspired food, brand story, WhatsApp ordering and event enquiries.",
    features: [
      "Menu highlights and restaurant information",
      "WhatsApp ordering",
      "Party and event enquiries",
      "Responsive experience",
    ],
    tech: [],
    highlights: ["Signature Menu", "WhatsApp Ordering", "Event Enquiries", "Mobile-First UX"],
    challenge:
      "Local food brands often lose orders when customers struggle to browse menus, understand specialties, or reach the kitchen quickly from a mobile phone.",
    solution:
      "We crafted a warm, appetite-led digital storefront that puts Kerala-inspired signature dishes front and center, paired with one-tap WhatsApp ordering and a clear event enquiry path.",
    deliverables: [
      "Brand-aligned responsive restaurant UI",
      "Structured menu showcase and brand story sections",
      "Direct WhatsApp ordering integration",
      "Celebration and catering enquiry flow",
      "SEO metadata and fast mobile loading setup",
    ],
    audience: "Food lovers, families & event catering customers",
    image: imagePath("Chanile biriyani 1.png"),
    gallery: [imagePath("chankile biriyani 2.png")],
    projectUrl: "https://chankilebiriyani.vercel.app/",
  },
  {
    slug: "skillera",
    name: "Skillera",
    category: "Full-Stack",
    status: "Product Demo",
    featured: true,
    summary: "An e-learning platform for exploring courses and developing practical skills.",
    description:
      "Developed as a full-stack learning platform, Skillera brings courses, learner accounts and AI-assisted learning together in a responsive Django application.",
    features: [
      "Course management",
      "Secure authentication",
      "AI-assisted learning features",
      "Responsive learning experience",
    ],
    tech: ["Python", "Django", "MySQL", "Bootstrap"],
    challenge:
      "Online learners need an organized place to discover structured skill courses, manage their accounts, and get guided learning support without cluttered navigation.",
    solution:
      "We built a responsive Django and MySQL web platform combining clean course catalogs, authenticated user journeys, and AI-assisted discovery tools.",
    deliverables: [
      "Course catalog and detail pages",
      "User authentication and account workflows",
      "AI-assisted skill-finder experience",
      "Responsive frontend with Bootstrap",
      "Relational MySQL database schema",
    ],
    audience: "Students, instructors & self-paced learners",
    image: imagePath("Anwarsha N S - Project - Skillera.webp"),
    gallery: [imagePath("Anwarsha N S - Project - Skillera 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/Skillera",
  },
  {
    slug: "urban-drive",
    name: "UrbanDrive",
    category: "Full-Stack",
    status: "Product Demo",
    featured: true,
    summary: "A premium car-rental platform with vehicle listings and booking workflows.",
    description:
      "UrbanDrive lets customers browse available vehicles and submit rental bookings seamlessly, backed by user authentication and management tools powered by PHP and MySQL.",
    features: [
      "Vehicle listings",
      "Rental booking workflows",
      "Authentication",
      "Management tools",
    ],
    tech: ["PHP", "MySQL", "JavaScript", "Bootstrap"],
    challenge:
      "Car-rental businesses rely on fast visual browsing and clear booking requests rather than confusing phone-only reservations.",
    solution:
      "We designed a polished storefront with organized vehicle listings, straightforward booking workflows, account handling, and a backend panel for managing fleet records.",
    deliverables: [
      "Responsive vehicle showcase and detail views",
      "Customer booking request workflow",
      "Authentication and session management",
      "Fleet management backend backed by MySQL",
    ],
    audience: "Travellers, commuters & rental fleet operators",
    image: imagePath("Anwarsha N S - Project - Urban Drive.webp"),
    gallery: [imagePath("Anwarsha N S - Project - Urban Drive 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/Urban_Drive",
  },
  {
    slug: "jobbridge",
    name: "JobBridge",
    category: "Full-Stack",
    status: "Product Demo",
    featured: true,
    summary: "A Django job portal matching opportunities with candidates' qualifications and skills.",
    description:
      "JobBridge helps job seekers discover suitable roles by education, skills and location with front-end and back-end matching workflows.",
    features: [
      "Job search and applications",
      "Qualification-based matching",
      "Candidate and employer workflows",
      "Responsive interface",
    ],
    tech: ["Python", "Django", "Bootstrap"],
    challenge:
      "Generic job boards overwhelm applicants with irrelevant postings while making it harder for employers to filter qualified talent.",
    solution:
      "We created a structured Django portal linking candidate profiles, qualifications, and skills directly to employer job listings for clearer role discovery.",
    deliverables: [
      "Job search, filtering, and application flows",
      "Qualification and skill-based matching logic",
      "Separate candidate and employer experiences",
      "Responsive multi-device UI",
    ],
    audience: "Job seekers, graduates & hiring employers",
    image: imagePath("Anwarsha N S - Project - JobBridge.webp"),
    gallery: [imagePath("Anwarsha N S - Project - JobBridge 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/JobBridge",
  },
  {
    slug: "shadow-escape",
    name: "Shadow Escape",
    category: "Games",
    status: "Live Product",
    summary: "A 2D browser platform adventure with enemy AI and key-based progression.",
    description:
      "A responsive HTML5 platform game featuring dynamic movement, enemy patrols, hazards, collectible crystals and keycards across multiple levels.",
    features: [
      "Dynamic platforming",
      "Enemy AI and hazards",
      "Collectibles and keycards",
      "Responsive controls",
    ],
    tech: ["HTML5", "CSS3", "JavaScript", "Canvas"],
    challenge:
      "Browser games must feel snappy and responsive directly inside a web tab with zero downloads or external plugins.",
    solution:
      "We engineered a lightweight HTML5 Canvas loop featuring smooth physics, patrolling enemy AI, hazards, and multi-stage keycard progression.",
    deliverables: [
      "Custom HTML5 Canvas 2D game engine",
      "Multi-level progression with keycards and crystals",
      "Enemy patrol logic and collision detection",
      "Instant browser deployment with responsive controls",
    ],
    audience: "Casual gamers & browser-game players",
    image: imagePath("Anwarsha Game 1.webp"),
    gallery: [imagePath("Anwarsha Game 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/Shadow_Escape",
    demoUrl: "https://shadowescapegame.vercel.app/",
  },
  {
    slug: "imposter",
    name: "Imposter",
    category: "Games",
    status: "Live Product",
    summary: "A multiplayer social-deduction game for groups of three to ten players.",
    description:
      "Players share clues and discuss who does not belong before voting to identify the hidden imposter. The browser game is built with HTML, CSS and JavaScript.",
    features: [
      "Multiplayer rounds for 3-10 players",
      "Social-deduction gameplay",
      "Clue sharing and voting",
      "Browser-based play",
    ],
    tech: ["HTML5", "CSS3", "JavaScript", "Multiplayer"],
    challenge:
      "Party games lose momentum when players have to install apps or navigate complicated setup screens before playing a round.",
    solution:
      "We built a streamlined browser-based social-deduction experience supporting fast clue sharing, group discussion, and voting right from any device.",
    deliverables: [
      "3–10 player round setup and role assignment",
      "Clue-sharing and voting game loop",
      "Mobile-friendly party game interface",
      "Zero-install web deployment",
    ],
    audience: "Friends, groups & party-game players",
    image: imagePath("Anwarsha N S Game 1.webp"),
    gallery: [imagePath("Anwarsha N S Game 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/Imposter_game",
    demoUrl: "https://imposteronlinegame.vercel.app/",
  },
  {
    slug: "stylora-clothing",
    name: "Stylora Clothing",
    category: "E-Commerce",
    status: "Product Demo",
    summary: "A luxury fashion storefront built with Angular and connected to a backend API.",
    description:
      "An Angular e-commerce front end with responsive product galleries, rating interfaces and product-detail workflows connected to a backend API.",
    features: [
      "Product galleries",
      "Rating interface",
      "Product detail workflows",
      "Responsive storefront",
    ],
    tech: ["Angular", "TypeScript", "Bootstrap", "REST API"],
    challenge:
      "Fashion storefronts need visual elegance alongside clear product details, ratings, and smooth browsing across desktop and mobile.",
    solution:
      "We developed a modular Angular storefront consuming REST APIs, emphasizing clean gallery photography, intuitive product views, and responsive layout grids.",
    deliverables: [
      "Modular Angular + TypeScript frontend",
      "REST API product data integration",
      "Responsive galleries and rating components",
      "Detailed product browsing workflows",
    ],
    audience: "Fashion shoppers & modern apparel brands",
    image: imagePath("Anwarsha N S - Project - Stylora Clothing.webp"),
    gallery: [imagePath("Anwarsha N S - Project - Stylora Clothing 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/Stylora_Clothing",
  },
  {
    slug: "clickmart",
    name: "ClickMart",
    category: "E-Commerce",
    status: "Product Demo",
    summary: "An Angular online store with product browsing, search, filters and checkout.",
    description:
      "A single-page online store featuring a product carousel, search and filtering tools, and a checkout flow connected to backend APIs.",
    features: [
      "Product carousel",
      "Search and filtering",
      "Checkout flow",
      "Backend API integration",
    ],
    tech: ["Angular", "TypeScript", "Bootstrap", "REST API"],
    challenge:
      "Online shoppers expect instant search, smooth category filtering, and a distraction-free path from product discovery to checkout.",
    solution:
      "We built a single-page Angular e-commerce experience with dynamic product carousels, fast search and filter controls, and API-connected checkout steps.",
    deliverables: [
      "Single-page Angular storefront architecture",
      "Interactive product carousel, search & filters",
      "Checkout workflow UI",
      "Backend REST API integration",
    ],
    audience: "Online retail shoppers & growing stores",
    image: imagePath("Anwarsha N S - Project - Online Store.webp"),
    gallery: [imagePath("Anwarsha N S - Project - Online Store 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/ClickMart",
  },
  {
    slug: "kerala-tourism",
    name: "Kerala Tourism",
    category: "Web Apps",
    status: "Product Demo",
    summary: "A travel showcase highlighting Kerala's districts, destinations and experiences.",
    description:
      "A responsive Angular tourism site with district highlights, immersive destination imagery and cards for travel experiences.",
    features: [
      "District highlights",
      "Destination showcases",
      "Travel experience cards",
      "Responsive layout",
    ],
    tech: ["Angular", "TypeScript", "Bootstrap", "REST API"],
    challenge:
      "Tourism websites need to inspire travellers visually while organizing diverse districts and experiences into an easy-to-scan layout.",
    solution:
      "We created an imagery-rich Angular travel showcase featuring structured district highlights, curated destination cards, and fluid responsive grids.",
    deliverables: [
      "District and destination browsing experience",
      "Visual travel experience cards",
      "API-driven Angular frontend architecture",
      "Responsive layout tuned for mobile travellers",
    ],
    audience: "Travellers, tourists & travel agencies",
    image: imagePath("Anwarsha N S - Project - Kerala Tourism.webp"),
    gallery: [imagePath("Anwarsha N S - Project - Kerala Tourism 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/Kerala_Tourism",
  },
];
