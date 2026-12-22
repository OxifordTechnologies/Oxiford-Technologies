export type ProjectStatus = "Concept Project" | "Product Demo" | "Live Product" | "Client Project";
export type Project = {
  slug: string; name: string; category: string; status: ProjectStatus; summary: string;
  description: string; features: string[]; tech: string[]; highlights?: string[]; featured?: boolean;
  image?: string; gallery?: string[]; repositoryUrl?: string; demoUrl?: string; projectUrl?: string;
};

const imagePath = (filename: string) => `/images/${encodeURIComponent(filename)}`;

export const projects: Project[] = [
  {
    slug: "chankile-biriyani", name: "Chankile Biriyani", category: "Web Apps", status: "Live Product", featured: true,
    summary: "A restaurant website presenting the brand and menu, with WhatsApp ordering and event enquiries.",
    description: "A restaurant website for Chankile Biriyani, featuring its Kerala-inspired food, brand story, WhatsApp ordering and event enquiries.",
    features: ["Menu highlights and restaurant information", "WhatsApp ordering", "Party and event enquiries", "Responsive experience"],
    tech: [],
    highlights: ["Menu", "WhatsApp orders", "Event enquiries"],
    image: imagePath("Chanile biriyani 1.png"),
    gallery: [imagePath("chankile biriyani 2.png")],
    projectUrl: "https://chankilebiriyani.vercel.app/",
  },
  {
    slug: "skillera", name: "Skillera", category: "Full-Stack", status: "Product Demo", featured: true,
    summary: "An e-learning platform for exploring courses and developing practical skills.",
    description: "Developed as an academic project at Santhigiri College, Skillera brings courses, learner accounts and AI-assisted learning together in a responsive Django platform.",
    features: ["Course management", "Secure authentication", "AI-assisted learning features", "Responsive learning experience"],
    tech: ["Python", "Django", "MySQL", "Bootstrap"],
    image: imagePath("Anwarsha N S - Project - Skillera.webp"),
    gallery: [imagePath("Anwarsha N S - Project - Skillera 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/Skillera",
  },
  {
    slug: "urban-drive", name: "UrbanDrive", category: "Full-Stack", status: "Product Demo", featured: true,
    summary: "A premium car-rental platform with vehicle listings and booking workflows.",
    description: "Built as a mini project at Santhigiri College, Urban Drive lets customers browse vehicles and book rentals, with authentication and management tools backed by PHP and MySQL.",
    features: ["Vehicle listings", "Rental booking workflows", "Authentication", "Management tools"],
    tech: ["PHP", "MySQL", "JavaScript", "Bootstrap"],
    image: imagePath("Anwarsha N S - Project - Urban Drive.webp"),
    gallery: [imagePath("Anwarsha N S - Project - Urban Drive 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/Urban_Drive",
  },
  {
    slug: "jobbridge", name: "JobBridge", category: "Full-Stack", status: "Product Demo", featured: true,
    summary: "A Django job portal matching opportunities with candidates' qualifications and skills.",
    description: "JobBridge helps job seekers discover suitable roles by education, skills and location. Anwarsha contributed front-end and back-end features during a Software Developer internship at Santhisoft Technologies.",
    features: ["Job search and applications", "Qualification-based matching", "Candidate and employer workflows", "Responsive interface"],
    tech: ["Python", "Django", "Bootstrap"],
    image: imagePath("Anwarsha N S - Project - JobBridge.webp"),
    gallery: [imagePath("Anwarsha N S - Project - JobBridge 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/JobBridge",
  },
  {
    slug: "shadow-escape", name: "Shadow Escape", category: "Games", status: "Live Product",
    summary: "A 2D browser platform adventure with enemy AI and key-based progression.",
    description: "A responsive HTML5 platform game featuring dynamic movement, enemy patrols, hazards, collectible crystals and keycards across multiple levels.",
    features: ["Dynamic platforming", "Enemy AI and hazards", "Collectibles and keycards", "Responsive controls"],
    tech: ["HTML5", "CSS3", "JavaScript", "Canvas"],
    image: imagePath("Anwarsha Game 1.webp"),
    gallery: [imagePath("Anwarsha Game 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/Shadow_Escape",
    demoUrl: "https://shadowescapegame.vercel.app/",
  },
  {
    slug: "imposter", name: "Imposter", category: "Games", status: "Live Product",
    summary: "A multiplayer social-deduction game for groups of three to ten players.",
    description: "Players share clues and discuss who does not belong before voting to identify the hidden imposter. The browser game is built with HTML, CSS and JavaScript.",
    features: ["Multiplayer rounds for 3-10 players", "Social-deduction gameplay", "Clue sharing and voting", "Browser-based play"],
    tech: ["HTML5", "CSS3", "JavaScript", "Multiplayer"],
    image: imagePath("Anwarsha N S Game 1.webp"),
    gallery: [imagePath("Anwarsha N S Game 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/Imposter_game",
    demoUrl: "https://imposteronlinegame.vercel.app/",
  },
  {
    slug: "stylora-clothing", name: "Stylora Clothing", category: "E-Commerce", status: "Product Demo",
    summary: "A luxury fashion storefront built with Angular and connected to a backend API.",
    description: "An Angular e-commerce front end with responsive product galleries, rating interfaces and product-detail workflows connected to a backend API.",
    features: ["Product galleries", "Rating interface", "Product detail workflows", "Responsive storefront"],
    tech: ["Angular", "TypeScript", "Bootstrap", "REST API"],
    image: imagePath("Anwarsha N S - Project - Stylora Clothing.webp"),
    gallery: [imagePath("Anwarsha N S - Project - Stylora Clothing 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/Stylora_Clothing",
  },
  {
    slug: "clickmart", name: "ClickMart", category: "E-Commerce", status: "Product Demo",
    summary: "An Angular online store with product browsing, search, filters and checkout.",
    description: "A single-page online store featuring a product carousel, search and filtering tools, and a checkout flow connected to backend APIs.",
    features: ["Product carousel", "Search and filtering", "Checkout flow", "Backend API integration"],
    tech: ["Angular", "TypeScript", "Bootstrap", "REST API"],
    image: imagePath("Anwarsha N S - Project - Online Store.webp"),
    gallery: [imagePath("Anwarsha N S - Project - Online Store 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/ClickMart",
  },
  {
    slug: "kerala-tourism", name: "Kerala Tourism", category: "Web Apps", status: "Product Demo",
    summary: "A travel showcase highlighting Kerala's districts, destinations and experiences.",
    description: "A responsive Angular tourism site with district highlights, immersive destination imagery and cards for travel experiences.",
    features: ["District highlights", "Destination showcases", "Travel experience cards", "Responsive layout"],
    tech: ["Angular", "TypeScript", "Bootstrap", "REST API"],
    image: imagePath("Anwarsha N S - Project - Kerala Tourism.webp"),
    gallery: [imagePath("Anwarsha N S - Project - Kerala Tourism 2.webp")],
    repositoryUrl: "https://github.com/anwarshans/Kerala_Tourism",
  },
];
