-- Seed data. Safe to re-run (upserts). No clients, awards, statistics or testimonials are invented.

insert into public.services (slug, title, short_description, description, problems_solved, key_features, approach, icon, display_order, is_published) values
('website-development','Website Development','Fast, responsive business websites that are easy to find and easy to use.',
 'We design and build modern websites that present your business clearly and turn visitors into enquiries.',
 array['An outdated or slow website','A site that does not work well on phones','No clear way for customers to get in touch'],
 array['Responsive design','SEO-ready structure','Contact and enquiry forms','Content you can update yourself'],
 'We agree the goals and content first, design the key pages, build, test on real devices, then launch and hand over.','Globe',1,true),
('custom-software','Custom Software','Software built around the way your business actually works.',
 'When off-the-shelf tools do not fit, we build software tailored to your processes.',
 array['Manual, repetitive work','Data spread across spreadsheets','Tools that do not fit your workflow'],
 array['Requirements workshop','Role-based access','Reports and exports','Integrations with tools you already use'],
 'We start small with the core workflow, release early, and improve in iterations based on your feedback.','Code2',2,true),
('web-applications','Web Applications','Secure, interactive applications that run in the browser.',
 'Dashboards, portals and booking or management systems that your team and customers can use anywhere.',
 array['Teams working from disconnected tools','Customers who need self-service','Lack of real-time visibility'],
 array['User accounts and permissions','Real-time data','Admin dashboards','Mobile-friendly interface'],
 'We model your data, design the user flows, build the application and test it with real scenarios.','LayoutDashboard',3,true),
('saas-development','SaaS Development','From idea to a subscription-ready software product.',
 'We help founders turn a product idea into a working SaaS platform with accounts, billing-ready architecture and an admin back office.',
 array['Turning an idea into a first version','Scaling beyond a prototype','Multi-customer data separation'],
 array['Multi-tenant architecture','Authentication','Admin back office','Scalable cloud deployment'],
 'We define a focused first release, build it on a scalable foundation, and plan the roadmap with you.','Layers',4,true),
('backend-api-development','Backend & API Development','Reliable back-end systems and APIs that power your products.',
 'We build secure APIs, databases and server logic that web and mobile applications depend on.',
 array['Slow or unreliable back ends','Systems that cannot talk to each other','Unclear or insecure data handling'],
 array['REST APIs','Database design','Authentication and authorization','Documentation'],
 'We design the data model and API contract first, then implement with validation, security and tests.','Server',5,true),
('business-automation','Business Automation','Replace repetitive manual work with dependable automation.',
 'We automate approvals, notifications, reports and data entry so your team can focus on higher-value work.',
 array['Repetitive data entry','Missed follow-ups','Slow manual reporting'],
 array['Workflow automation','Scheduled reports','Email and notification flows','System integrations'],
 'We map your current process, automate the highest-impact steps first, and measure the time saved.','Workflow',6,true),
('ai-applications','AI Applications','Practical AI features added where they genuinely help.',
 'We integrate AI into real workflows, such as document handling, search, summaries and assistants.',
 array['Information that is hard to search','Time lost on repetitive text work','Unclear where AI would help'],
 array['AI-assisted search and summaries','Chat assistants','Document processing','Human review where it matters'],
 'We begin with a small proof of value, test quality with your data, and only then expand.','Sparkles',7,true),
('maintenance-support','Maintenance & Support','Keep your software secure, updated and running smoothly.',
 'Ongoing updates, fixes and improvements for websites and applications.',
 array['Unpatched software','No one to call when something breaks','Slow, unmaintained applications'],
 array['Bug fixes','Security updates','Performance checks','Feature improvements'],
 'We agree a support scope with you, monitor the essentials, and respond to requests in a clear order of priority.','LifeBuoy',8,true),
('mobile-app-development','Mobile Application Development','Mobile applications shaped around the needs of your customers and team.',
 'We plan and build mobile applications around a clear user need, with thoughtful onboarding, secure accounts and reliable connections to your services.',
 array['Customers need a mobile experience beyond a website','Staff rely on disconnected tools while away from a desk','A product idea needs a focused first mobile release'],
 array['User flows designed for small screens','Secure sign-in and API integration','Notifications where they genuinely help','Device testing and release guidance'],
 'We validate the core mobile use case, prototype essential screens, build and test on target devices, then prepare a measured release.','Smartphone',9,true)
on conflict (slug) do update set
  title = excluded.title, short_description = excluded.short_description, description = excluded.description,
  problems_solved = excluded.problems_solved, key_features = excluded.key_features, approach = excluded.approach,
  icon = excluded.icon, display_order = excluded.display_order;

update public.projects
set is_published = false, is_featured = false
where slug in ('dineflow','stayora','bookease','edutrack','servicedesk','business-suite');

insert into public.projects
  (slug, name, category, summary, description, key_features, project_status, cover_image_url, gallery_urls,
   project_url, repository_url, demo_url, display_order, is_featured, is_published)
values
('skillera','Skillera','Full-Stack','An e-learning platform for teaching and learning personal skills.',
 'Developed as an academic project at Santhigiri College, Skillera brings courses, learner accounts and AI-assisted learning together in a responsive Django platform.',
 array['Course management','Secure authentication','AI-assisted learning features','Responsive learning experience'],'demo',
 '/images/Anwarsha%20N%20S%20-%20Project%20-%20Skillera.webp',
 array['/images/Anwarsha%20N%20S%20-%20Project%20-%20Skillera%202.webp'],null,
 'https://github.com/anwarshans/Skillera',null,1,true,true),
('urban-drive','UrbanDrive','Full-Stack','A premium car-rental platform with vehicle listings and booking workflows.',
 'Built as a mini project at Santhigiri College, Urban Drive lets customers browse vehicles and book rentals, with authentication and management tools backed by PHP and MySQL.',
 array['Vehicle listings','Rental booking workflows','Authentication','Management tools'],'demo',
 '/images/Anwarsha%20N%20S%20-%20Project%20-%20Urban%20Drive.webp',
 array['/images/Anwarsha%20N%20S%20-%20Project%20-%20Urban%20Drive%202.webp'],null,
 'https://github.com/anwarshans/Urban_Drive',null,2,true,true),
('jobbridge','JobBridge','Full-Stack','A Django job portal matching opportunities with candidates'' qualifications and skills.',
 'JobBridge helps job seekers discover suitable roles by education, skills and location. Anwarsha contributed front-end and back-end features during a Software Developer internship at Santhisoft Technologies.',
 array['Job search and applications','Qualification-based matching','Candidate and employer workflows','Responsive interface'],'demo',
 '/images/Anwarsha%20N%20S%20-%20Project%20-%20JobBridge.webp',
 array['/images/Anwarsha%20N%20S%20-%20Project%20-%20JobBridge%202.webp'],null,
 'https://github.com/anwarshans/JobBridge',null,3,true,true),
('shadow-escape','Shadow Escape','Games','A 2D browser platform adventure with enemy AI and key-based progression.',
 'A responsive HTML5 platform game featuring dynamic movement, enemy patrols, hazards, collectible crystals and keycards across multiple levels.',
 array['Dynamic platforming','Enemy AI and hazards','Collectibles and keycards','Responsive controls'],'live',
 '/images/Anwarsha%20Game%201.webp',
 array['/images/Anwarsha%20Game%202.webp'],null,
 'https://github.com/anwarshans/Shadow_Escape','https://shadowescapegame.vercel.app/',4,false,true),
('imposter','Imposter','Games','A multiplayer social-deduction game for groups of three to ten players.',
 'Players share clues and discuss who does not belong before voting to identify the hidden imposter. The browser game is built with HTML, CSS and JavaScript.',
 array['Multiplayer rounds for 3-10 players','Social-deduction gameplay','Clue sharing and voting','Browser-based play'],'live',
 '/images/Anwarsha%20N%20S%20Game%201.webp',
 array['/images/Anwarsha%20N%20S%20Game%202.webp'],null,
 'https://github.com/anwarshans/Imposter_game','https://imposteronlinegame.vercel.app/',5,false,true),
('stylora-clothing','Stylora Clothing','E-Commerce','A luxury fashion storefront built with Angular and connected to a backend API.',
 'An Angular e-commerce front end with responsive product galleries, rating interfaces and product-detail workflows connected to a backend API.',
 array['Product galleries','Rating interface','Product detail workflows','Responsive storefront'],'demo',
 '/images/Anwarsha%20N%20S%20-%20Project%20-%20Stylora%20Clothing.webp',
 array['/images/Anwarsha%20N%20S%20-%20Project%20-%20Stylora%20Clothing%202.webp'],null,
 'https://github.com/anwarshans/Stylora_Clothing',null,6,false,true),
('clickmart','ClickMart','E-Commerce','An Angular online store with product browsing, search, filters and checkout.',
 'A single-page online store featuring a product carousel, search and filtering tools, and a checkout flow connected to backend APIs.',
 array['Product carousel','Search and filtering','Checkout flow','Backend API integration'],'demo',
 '/images/Anwarsha%20N%20S%20-%20Project%20-%20Online%20Store.webp',
 array['/images/Anwarsha%20N%20S%20-%20Project%20-%20Online%20Store%202.webp'],null,
 'https://github.com/anwarshans/ClickMart',null,7,false,true),
('kerala-tourism','Kerala Tourism','Web Apps','A travel showcase highlighting Kerala''s districts, destinations and experiences.',
 'A responsive Angular tourism site with district highlights, immersive destination imagery and cards for travel experiences.',
 array['District highlights','Destination showcases','Travel experience cards','Responsive layout'],'demo',
 '/images/Anwarsha%20N%20S%20-%20Project%20-%20Kerala%20Tourism.webp',
 array['/images/Anwarsha%20N%20S%20-%20Project%20-%20Kerala%20Tourism%202.webp'],null,
 'https://github.com/anwarshans/Kerala_Tourism',null,8,false,true)
on conflict (slug) do update set
  name = excluded.name, category = excluded.category, summary = excluded.summary, description = excluded.description,
  key_features = excluded.key_features, project_status = excluded.project_status,
  cover_image_url = excluded.cover_image_url, gallery_urls = excluded.gallery_urls, project_url = excluded.project_url,
  repository_url = excluded.repository_url, demo_url = excluded.demo_url, display_order = excluded.display_order,
  is_featured = excluded.is_featured, is_published = excluded.is_published;

insert into public.project_technologies (project_id, name, display_order)
select p.id, t.name, t.ord
from public.projects p
join (values
  ('skillera','Python',1),('skillera','Django',2),('skillera','MySQL',3),('skillera','Bootstrap',4),
  ('urban-drive','PHP',1),('urban-drive','MySQL',2),('urban-drive','JavaScript',3),('urban-drive','Bootstrap',4),
  ('jobbridge','Python',1),('jobbridge','Django',2),('jobbridge','Bootstrap',3),
  ('shadow-escape','HTML5',1),('shadow-escape','CSS3',2),('shadow-escape','JavaScript',3),('shadow-escape','Canvas',4),
  ('imposter','HTML5',1),('imposter','CSS3',2),('imposter','JavaScript',3),('imposter','Multiplayer',4),
  ('stylora-clothing','Angular',1),('stylora-clothing','TypeScript',2),('stylora-clothing','Bootstrap',3),('stylora-clothing','REST API',4),
  ('clickmart','Angular',1),('clickmart','TypeScript',2),('clickmart','Bootstrap',3),('clickmart','REST API',4),
  ('kerala-tourism','Angular',1),('kerala-tourism','TypeScript',2),('kerala-tourism','Bootstrap',3),('kerala-tourism','REST API',4)
) as t(slug, name, ord) on t.slug = p.slug
on conflict (project_id, name) do update set display_order = excluded.display_order;

insert into public.blog_categories (slug, name, description) values
('web-development','Web Development','Websites and web applications'),
('software','Software','Custom software and SaaS'),
('automation-ai','Automation & AI','Business automation and AI applications')
on conflict (slug) do nothing;

insert into public.site_settings (key, value, is_public) values
('company', jsonb_build_object(
   'name','Oxiford Technologies','tagline','Innovate. Develop. Deliver.',
   'message','Turn your ideas into digital solutions.',
   'description','Oxiford Technologies is a software development company building modern web applications, custom software, business platforms and digital solutions.',
   'founder_name','Anwarsha N S','founder_title','Founder'), true),
('contact', jsonb_build_object('email','oxifordtechnologies@gmail.com','phone','','address',''), true),
('social', jsonb_build_object('linkedin','','instagram','https://www.instagram.com/oxifordtechnologies','github','','x','','facebook',''), true),
('seo', jsonb_build_object('default_title','Oxiford Technologies — Innovate. Develop. Deliver.',
   'default_description','Modern websites, web applications and custom software that turn business ideas into practical digital solutions.'), true),
('home', jsonb_build_object(
   'hero_badge','Oxiford Technologies · Innovate. Develop. Deliver.',
   'hero_subtext','Oxiford Technologies designs and develops modern websites, web applications, mobile apps and custom software that transform business ideas into practical digital experiences.',
   'intro_heading','Websites and software by Oxiford Technologies, built around your business.'), true),
('footer', jsonb_build_object('text','© Oxiford Technologies. All rights reserved.'), true),
('home_cta', jsonb_build_object('heading','Have an idea? Let us build it.','button','Start a project'), true)
on conflict (key) do nothing;

-- Seed default FAQs only when missing (idempotent)
insert into public.faqs (question, answer, display_order, is_published)
select q, a, ord, true
from (values
  ('What services does Oxiford Technologies offer?',
   'Oxiford Technologies provides website development, custom software, web applications, mobile application development, SaaS development, backend and API development, business automation, AI applications, and ongoing maintenance and support.', 1),
  ('Where is Oxiford Technologies based and who do you work with?',
   'Oxiford Technologies is based in Kerala, India and works with startups, entrepreneurs, and small-to-growing businesses across Kerala, India, and remotely with teams worldwide.', 2),
  ('How does Oxiford Technologies run a project?',
   'Every project follows six clear steps: Discover, Plan, Design, Build, Test, and Launch and support. You speak directly with the people building your product and see working progress early.', 3),
  ('How can I start a project with Oxiford Technologies?',
   'Use the enquiry form on our Contact page or email oxifordtechnologies@gmail.com with a short summary of what you want to build, who will use it, and any target timeline.', 4)
) as v(q, a, ord)
where not exists (select 1 from public.faqs f where f.question = v.q);
