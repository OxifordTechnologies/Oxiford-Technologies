import type { Industry } from "@/data/industries";
import type { Project } from "@/data/projects";
import type { Service } from "@/data/services";
import type { BlogPostSummary, FaqItem } from "@/types/content";
import type { ChatKnowledge, ChatTurnResult } from "./engine";

/**
 * Natural, accurate Latin-script Manglish answers for every built-in KB intent,
 * plus dynamic formatters and Manglish->English semantic bridging.
 *
 * Rules strictly preserved:
 * - ZERO Malayalam Unicode script (strictly Latin letters for Manglish).
 * - ZERO invented prices, discounts, GST amounts, guarantees, or delivery dates.
 * - ZERO GitHub repository URLs and ZERO individual founder name.
 */

export const MANGLISH_INTENT_REPLIES: Record<string, string> = {
  // ── 1. Greetings & General ──
  greeting_hi: "Hai! Oxiford Technologies-ilekk swaagatham. Ningalkku enth sahayam aanu vendath? Website, software, mobile app, allel pricing kurich chodikkam.",
  greeting_hello: "Hello! Ningal website, custom software, allel vere enthenkilum digital solution aanu nokkunnath?",
  greeting_hey: "Hey! Nalla sandosham. Ningal enth aanu build cheyyaan plan cheyyunnath?",
  greeting_morning: "Good morning! Innu Oxiford Technologies ningalkku engane help cheyyam?",
  greeting_afternoon: "Good afternoon! Oxiford Technologies ningalkku enth sahayam cheyyam?",
  greeting_evening: "Good evening! Ningalkku enth aanu ariyendath?",
  greeting_anyone_here: "Athe! Njan Oxiford Technologies-inte AI assistant aanu. Enth sahayam aanu vendath?",
  bot_capabilities: "Njangalude services, projects, tech stack, process, pricing guidelines okke explain cheyyaanum, project enquiry start cheyyaanum njan help cheyyam.",
  bot_is_bot: "Athe, njan Oxiford Technologies-inte AI assistant aanu. Ningalude chodyangalkku marupadi tharaan ivide und!",
  bot_who_are_you: "Njan Oxiford Technologies-inte virtual AI assistant aanu. Website, software, mobile app, SaaS okke kurich chodikkam.",
  bot_are_you_human: "Alla, njan Oxiford Technologies-ine represent cheyyunna AI assistant aanu. Teamumayi nerittu samsarikkan Contact page vazhi bandhappetam.",
  bot_name: "Njan Oxiford Technologies-inte AI assistant (Oxiford Buddy) aanu!",
  general_thanks: "You're welcome! Ini enthenkilum help venamenkil eppozhum chodikkam.",
  general_thanks_much: "Valare santhosham! Ini enthu samshayam undenkilum chodikkam.",
  general_bye: "Bye! Nalla oru divasam aashamsikkunnu. Eppozhum thirich varam!",
  general_okay: "Sheri! Kooduthal details venamenkil parayoo.",
  general_nice: "Ningalkku ishtappettathil valare santhosham!",
  general_thats_all: "Sheri! Ini enthenkilum help venamenkil eppozhum thirich varam.",
  general_need_help: "Theerchayayum! Ningalkku enthil aanu help vendath?",
  general_dont_understand: "Kuzhappa milla! Eth part aanu confusing aayath enn parayoo, njan valare simple aayi explain cheyyaam.",
  general_simple_words: "Theerchayayum! Technical words illathe step-by-step aayi simple aayi paranjutharam.",
  casual_how_are_you: "Njan sughamayi irikkunnu, help cheyyaan ready aanu! Ningalkku sughamano?",
  casual_are_you_working: "Athe! Njan 24x7 ivide ready aanu. Enth aanu chodikkendath?",

  // ── 2. Company Information ──
  company_what_is_oxiford:
    "Oxiford Technologies (Oxiford Technologies Private Limited) Thodupuzha, Kerala aasthaanamaayulla oru web development & custom software company aanu. Websites, custom software, web apps, mobile apps, SaaS, APIs, business automation, AI apps ellam njangal cheyyum.",
  company_what_we_do:
    "Businesses-inte ideas practical digital solutions aakki maattuka aanu njangalude pani — modern websites, custom software, web applications, mobile apps, automation ellam.",
  company_services:
    "Njangal cheyyunna main services:\n- Website Development\n- Custom Software\n- Web Applications\n- SaaS Development\n- Backend & API Development\n- Business Automation\n- AI Applications\n- Mobile Application Development\n- Maintenance & Support",
  company_software_company:
    "Athe! Oxiford Technologies oru custom software development & digital solutions company aanu. Kerala, India, pinne remote aayi worldwide clients-inoppam work cheyyunnu.",
  company_small_business:
    "Theerchayayum! Small businesses-inu anuyojyamaya websites, billing/inventory/enquiry systems, WhatsApp ordering ellam njangal build cheyyum.",
  company_startups:
    "Theerchayayum! Startups-inte ideas MVP aakkum, full web app/SaaS product aakkum build cheythu launch cheyyaan help cheyyum.",
  company_individuals:
    "Ningalude requirements share cheyyoo — portfolio, personal site, app idea enthenkilum aanenkil cheyyaan pattumonn nokki parayaam.",
  company_outside_kerala:
    "Athe! Njangal Thodupuzha, Kerala based aanenkilum India mothamum remote aayi worldwide clients-inoppam work cheyyunnu. Ningalude location & requirements share cheyyoo.",
  company_office:
    "Njangal Thodupuzha, Idukki, Kerala, India based aanu. Latest office address & direct meeting details-inu Contact page vazhi teamine bandhappetam.",
  company_phone:
    "Njangalude official phone / WhatsApp number +91 9188228991 aanu. Email: oxifordtechnologies@gmail.com. Allel Contact page vazhi enquiry ayakkam!",
  company_email:
    "Njangalude official email oxifordtechnologies@gmail.com aanu. Call/WhatsApp: +91 9188228991. Contact page vazhiyum nerittu message ayakkam.",
  company_available_now:
    "Ivide chat-il eppozhum help kittum! Teamumayi direct aayi samsarikkan +91 9188228991-il vilikkam allel Contact page vazhi enquiry ayakkam.",
  company_talk_human:
    "Theerchayayum! Contact page vazhi enquiry submit cheyyaam, allel +91 9188228991 (call/WhatsApp) / oxifordtechnologies@gmail.com vazhi teamine nerittu bandhappetam.",
  company_why_oxiford:
    "Njangal template-il alla, ningalude business workflow anusarich aanu software build cheyyunnath. Honest scope, clear communication, built-in security, modern stack (Next.js/React/Supabase/Node), pinne future growth-inu easy scale aakum.",
  company_registration:
    "Official company registration & legal details-inu dayavayi Contact page vazhi njangalude teamine nerittu bandhappetam.",
  company_founder_privacy:
    "Oxiford Technologies njangalude dedicated team aanu operate cheyyunnath. Official company details-inu Contact page sandarshikkam.",

  // ── 3. Website Development ──
  web_need_website:
    "Kollam! Eth type website aanu ningalkku vendath — business website, shop/ecommerce, portfolio, restaurant, school, hospital, booking, allel vere enthenkilum?",
  web_shop:
    "Theerchayayum! Ningalude kadayude products, price/menu, location, WhatsApp ordering, enquiry forms ellam koode modern mobile-friendly website undakki tharam. Eth type shop aanu ningaludeth?",
  web_business:
    "Sheri! Ningalude business eth aanu, website-il enthokke information kaanikkenda ennu parayamo?",
  web_portfolio:
    "Athe! Ningalude skills, projects, experience, contact details ellam professional aayi showcase cheyyunna portfolio website undakki tharam.",
  web_ecommerce:
    "Ecommerce website discuss cheyyaam — product catalog, cart, orders, customer accounts, payment gateway integration okke requirements anusarich add cheyyaam.",
  web_restaurant:
    "Theerchayayum! Menu showcase, signature dishes, location map, WhatsApp ordering, catering/event enquiry forms ellam koode restaurant website cheyyam (example: Chankile Biriyani!).",
  web_school:
    "Athe! School info, announcements, admissions enquiries, gallery, pinne venamenkil management tools okke ulla school website discuss cheyyaam.",
  web_hospital:
    "Hospital/clinic requirements share cheyyoo — doctor profiles, departments, appointment enquiries, timings, contact map okke ulppeduthaam.",
  web_gym:
    "Theerchayayum! Membership plans, trainer profiles, class schedule, enquiry forms, pinne management software okke gym-inu undakki tharam.",
  web_real_estate:
    "Athe! Property listings, photos, search filters, location details, WhatsApp/enquiry buttons ellam koode real estate website cheyyam.",
  web_booking:
    "Theerchayayum! Customers enth aanu book cheyyendath (room, appointment, vehicle, service?), booking management engane venam enn parayoo.",
  web_blog:
    "Athe! Articles, categories, SEO-ready pages, pinne admin dashboard vazhi ningalkku thanne post add cheyyaan pattunna blog/CMS website cheyyam.",
  web_redesign:
    "Theerchayayum! Ningalude existing website link share cheyyoo, athil enthokke improve cheyyanam (speed, mobile look, design, SEO, features) enn parayoo.",
  web_mobile_friendly:
    "Athe! Phones, tablets, laptops, desktops — ella screen size-ilum smooth aayi work cheyyunna responsive website aanu njangal build cheyyunnath.",
  web_self_update:
    "Athe! Code edit cheyyathe thanne content, images, products, blog okke update cheyyaan pattunna admin panel/CMS set cheyyaam.",
  web_whatsapp_button:
    "Athe! Direct WhatsApp chat / order button ningalude website-il add cheythu tharam.",
  web_google_maps:
    "Athe! Google Maps location embed / direction link website-il add cheyyaam.",
  web_enquiry_form:
    "Athe! Customers-inu nerittu message/project enquiry ayakkaan clean enquiry form set cheyyaam.",
  web_online_payments:
    "Project requirements & payment gateway provider availability anusarich UPI/Card/Netbanking payment integration discuss cheyyaam.",
  web_faster:
    "Ningalude website link share cheyyoo — speed bottlenecks check cheythu loading performance improve cheyyaan help cheyyam.",
  web_animations:
    "Athe! Website slow aakatha reethiyil smooth, modern, user-friendly animations add cheyyaam.",
  web_reference_site:
    "Reference website link share cheyyaam! Ningalkku ishtappetta layout/style/features manassilaakkan upayogikkam — pakshe protected content/branding copy cheyyilla.",
  web_social_media:
    "Athe! Instagram, Facebook, YouTube, LinkedIn links & supported integrations website-il add cheyyaam.",
  web_admin_panel:
    "Athe! Content, projects, enquiries, products okke manage cheyyaan secure admin dashboard build cheyyaam.",

  // ── 4. Pricing & Quotations ──
  pricing_website_cost:
    "Website-inte price pages-inte ennam, design complexity, features okke anusarich maattam varum. Eth type website aanu ningalkku vendath enn parayoo, exact quotation-inu guide cheyyaam!",
  pricing_starting:
    "Fixed starting price parayaan pattilla, kaaranam oro project-inte requirements vyathyasamaanu. Requirements share cheythaal team exact quotation confirm cheyyum.",
  pricing_5000:
    "Basic website aavashyangal ee budget-il discuss cheyyaan saadhyamaayekkum. Ningalude requirements & pages parayoo, team scope confirm cheyyum.",
  pricing_10000:
    "Ningalkku ethokke pages, features aanu vendath enn parayoo — aa budget-il fit aakumo enn njangalude team check cheythu parayaam.",
  pricing_low_budget:
    "Kuzhappa milla! Ningalude budget-um most important features-um parayoo — suitable MVP/starter scope nokkaam.",
  pricing_why_different:
    "Design complexity, number of pages, custom features, third-party integrations, testing, ongoing support — ithokke anusarich aanu pricing vary cheyyunnath.",
  pricing_domain_included:
    "Domain project scope-il ulppedunnath agreement anusarich aayirikkum. Quotation-il clear aayi mention cheyyum.",
  pricing_hosting_included:
    "Hosting arrangement project agreement & traffic requirements anusarich confirm cheyyum.",
  pricing_hidden_charges:
    "Hidden charges venda! Agreed quotation-il included features-um applicable extra costs-um clear aayi mention cheyyum.",
  pricing_gst:
    "Applicable taxes / GST details quotation-il check cheyyaam, allel teamumayi confirm cheyyaam.",
  pricing_yearly:
    "Development saadharanam one-time project cost aayi discuss cheyyum. Domain, hosting, ongoing maintenance ennivakku recurring cost undaakaam.",
  pricing_installments:
    "Payment milestones & installment schedule project confirm cheyyunnathinu munp teamumayi discuss cheythu urappikkam.",
  pricing_discount:
    "Fixed discount guarantee parayaan pattilla, pakshe ningalude requirements & budget share cheythaal suitable scope adjust cheyyaan nokkaam.",
  pricing_free_website:
    "Professional development-inu samayamum resources-um venam, athukond free website guarantee cheyyaan pattilla. Ningalude budget share cheythaal best option nokkaam.",
  pricing_quotation:
    "Theerchayayum! Ningalude peru, business type, venda features, email/phone share cheyyoo — allel Contact page vazhi ayakkaam. Team exact quotation thayyaaraakkum.",
  pricing_how_to_order:
    "Valare simple aanu: Contact page vazhi (allel +91 9188228991 / oxifordtechnologies@gmail.com) ningalude requirements share cheyyoo. Scope, quotation, timeline, development — ellam step-by-step aayi cheyyam!",

  // ── 5. Software Development ──
  sw_custom:
    "Theerchayayum! Ningal solve cheyyaan nokkunna problem entha, software aara use cheyyunnath enn parayoo.",
  sw_billing:
    "Athe! Billing, invoices, payment records, reports okke ulla custom billing software requirements anusarich discuss cheyyaam.",
  sw_inventory:
    "Athe! Stock tracking, product management, low-stock alerts, reporting features okke ulla inventory software cheyyam.",
  sw_crm:
    "Athe! Customer records, leads/enquiries, follow-up tracking, sales pipeline okke manage cheyyaan custom CRM undakki tharam.",
  sw_attendance:
    "Athe! Employees, students, allel gym members-inte attendance tracking system discuss cheyyaam.",
  sw_employee:
    "Athe! Employee records, attendance, role-based access control okke ulla staff management system build cheyyam.",
  sw_accounting:
    "Ningalude accounting requirements & compliance needs share cheyyoo — exact scope team assess cheyyum.",
  sw_hospital:
    "Appointments, patient records, billing — ethokke modules aanu ningalkku vendath enn share cheyyoo.",
  sw_workshop:
    "Athe! Job cards, customer records, vehicle details, service tracking, billing ellam koode workshop management software cheyyam.",
  sw_gym:
    "Athe! Membership plans, attendance, trainer management, payment tracking ellam koode gym management software undakki tharam.",
  sw_school:
    "Athe! Student records, attendance, fee tracking, admin features okke ulla school software discuss cheyyaam.",
  sw_business:
    "Athe! Ningalude business ippol engane nadakkunnu, ethokke manual tasks automate/simplify cheyyanam enn parayoo.",
  sw_automation:
    "Repetitive data entry, approvals, notifications, scheduled reports okke automate cheythu samayam laabhikkaan help cheyyam.",
  sw_dashboard:
    "Athe! Business data, reports, daily activities okke real-time kaanaan custom admin dashboard build cheyyam.",
  sw_api_integration:
    "Athe! Ningalkku connect cheyyenda API documentation & use case share cheyyoo — integration scope check cheyyam.",
  sw_whatsapp_integration:
    "Ningalude use case & WhatsApp platform requirements anusarich supported WhatsApp integrations discuss cheyyaam.",
  sw_ai_chatbot:
    "Theerchayayum! Ethokke chodyangalkku reply tharanam, evide use cheyyanam (website/dashboard/docs) enn parayoo — AI chatbot build cheyyam.",

  // ── 6. Web Apps & SaaS ──
  saas_what_is_webapp:
    "Web application ennu parayunnath browser-il run cheyyunna interactive software aanu — example: booking system, admin dashboard, learning portal, customer portal.",
  saas_website_vs_webapp:
    "Website main aayi information kaanikkum (about, services, menu). Web application-il users-inu login cheyyaam, book cheyyaam, data manage cheyyaam, transactions nadathaam.",
  saas_what_is:
    "SaaS ennu parayunnath Software as a Service aanu. Users online aayi (saadharanam subscription vazhi) software use cheyyunna model aanu.",
  saas_build:
    "Theerchayayum! Ningalude SaaS idea, target users, subscription model, core features share cheyyoo — scalable architecture-il discuss cheyyaam.",
  saas_startup_idea:
    "Nalla idea! Ath eth problem aanu solve cheyyunnath, target customers aara enn parayoo — focused first version (MVP) plan cheyyam.",
  saas_mvp:
    "Athe! Ningalude idea real users-il test cheyyaan essential features maathram ulla clean MVP build cheythu launch cheyyam.",
  saas_subscription:
    "User plans, access management, supported payment gateway integrations okke SaaS project-il discuss cheyyaam.",
  saas_multi_user:
    "Athe! User accounts, roles, permissions, separate data access (multi-tenant / RLS) okke set cheyyam.",
  saas_customer_portal:
    "Athe! Customers-inu self-service aayi enthokke kaananam / manage cheyyanam enn parayoo.",
  saas_vendor_portal:
    "Vendor accounts, product listings, order workflows okke ulla vendor portal discuss cheyyaam.",

  // ── 7. Mobile Applications ──
  mobile_android:
    "Ningalude Android app idea & features share cheyyoo — best development approach njangalude team confirm cheyyum.",
  mobile_ios:
    "Ningalude iOS app requirements share cheyyoo — available options & release path team confirm cheyyum.",
  mobile_convert_website:
    "Existing website review cheythu anuyojyamaya mobile app / PWA options discuss cheyyaam.",
  mobile_playstore:
    "Play Store publishing arrangements project scope & developer account requirements anusarich aanu cheyyunnath.",
  mobile_business_app:
    "Business mobile app cheyyaam! Ningalude customers allel staff app vazhi enthokke cheyyanam enn parayoo.",

  // ── 8. Technical Questions ──
  tech_which_technologies:
    "Njangalude main modern stack:\n- Frontend: Next.js, React, TypeScript, Tailwind CSS, Framer Motion\n- Backend: Node.js, REST APIs, Server Actions, Zod validation\n- Data: PostgreSQL, Supabase, Row Level Security, File storage\n- 3D & Delivery: Three.js, React Three Fiber, Git & GitHub, Vercel\n(Project requirements anusarich Python/Django/PHP polathe options-um consider cheyyum.)",
  tech_python: "Project requirements anusarich Python use cheyyaam (example: Skillera Django-il aanu build cheythath).",
  tech_django: "Suitable web applications & backend projects-inu Django consider cheyyaam.",
  tech_react: "Athe! React aanu njangalude core frontend technologies-il onnu.",
  tech_nextjs: "Athe! Fast, SEO-ready websites & web applications-inu Next.js aanu njangal main aayi use cheyyunnath.",
  tech_php: "Project scope anusarich PHP consider cheyyaam (example: UrbanDrive PHP + MySQL-il aanu).",
  tech_which_database: "Application-inte data structure & performance anusarich database select cheyyum. Njangal main aayi PostgreSQL / Supabase use cheyyum (requirements anusarich MySQL-um).",
  tech_what_is_domain: "Domain ennu parayunnath ningalude website-inte online address aanu — example: oxifordtechnologies.in.",
  tech_what_is_hosting: "Hosting ennu parayunnath ningalude website files/app internet-il store cheythu ellavarkkum open aakkunna server service aanu.",
  tech_what_is_ssl: "SSL (HTTPS) website-um visitor-um thammilulla connection encrypt cheythu secure aakkunnu.",
  tech_what_is_api: "API ennu parayunnath randu software systems thammil data exchange cheyyaanum talk cheyyaanum upayogikkunna bridge aanu.",
  tech_what_is_database: "Database customers, products, orders, enquiries polathe ella data-yum organized aayi store cheyyunna system aanu.",
  tech_what_is_cloud_hosting: "Cloud hosting online cloud servers upayogich website/app scalable & reliable aayi run cheyyunna hosting aanu.",
  tech_what_is_admin_panel: "Admin panel ennu parayunnath authorized users-inu website contents, products, enquiries okke code edit cheyyathe manage cheyyaan ulla private dashboard aanu.",
  tech_what_is_responsive: "Responsive design ennāl phone, tablet, laptop, big monitor — eth screen size-ilum website clean aayi adapt aakum.",
  tech_what_is_seo: "SEO (Search Engine Optimization) ennāl Google polathe search engines-il ningalude website kooduthal visibility kittan help cheyyunna optimization aanu.",

  // ── 9. SEO & Google ──
  seo_appear_google:
    "Search-friendly structure & metadata-il website build cheyyam. Pakshe Google results-il eppo/evide varum ennath indexing, content, competition okke depend cheyyum.",
  seo_rank_first:
    "Oru company-kkum Google #1 ranking guarantee cheyyaan pattilla. Pakshe technical SEO, speed, clean structure vazhi search visibility nannayi improve cheyyaam.",
  seo_google_maps_business:
    "Google Business Profile setup discuss cheyyaam. Verification & approval Google-inte process anusarich aanu.",
  seo_gbp: "Google Business Profile setup requirements & verification steps explain cheythu help cheyyaam.",
  seo_friendly: "Athe! Clean page structure, metadata, fast loading, mobile-first layout ellam SEO-friendly aayi build cheyyum.",
  seo_how_long: "SEO results competition, content quality, website age, Google indexing okke anusarich vary cheyyum.",
  seo_guarantee_customers:
    "Customer count guarantee cheyyaan pattilla, pakshe enquiry conversion improve cheyyunna professional digital solutions build cheyyaam.",

  // ── 10. Project Process ──
  process_how_develop:
    "Njangalude 6 clear steps:\n1. Discover — goals & users manassilaakkum\n2. Plan — scope, priorities, roadmap\n3. Design — UI & user flows review\n4. Build — cheriya steps aayi working progress kaanikkum\n5. Test — real devices & security checks\n6. Launch & support — deploy, handover, ongoing help",
  process_info_needed:
    "Project idea, target users, venda features, preferred timeline, pinne undenkil rough budget — ith share cheythaal mathi!",
  process_dont_know_req:
    "Oru prashnavum illa! Ningalude business entha, ippol solve cheyyaan vendath entha enn paranjaal mathi — simple aayi requirements define cheyyaan help cheyyam.",
  process_nda: "Confidentiality & NDA requirements teamumayi nerittu discuss cheyyoo.",
  process_updates: "Project communication & update schedule development start cheyyunnathinu munp clear aayi agree cheyyum.",
  process_changes: "Athe, changes cheyyaam — pakshe extra scope/changes cost-ilum timeline-ilum effect cheyyaam.",
  process_add_features_later: "Theerchayayum! Existing scope review cheythu future iterations-il puthiya features add cheyyaam.",
  process_website_timeline:
    "Pages-inte ennam, design, features, content feedback okke anusarich aanu timeline confirm cheyyunnath. Requirements share cheythaal team estimate tharam.",
  process_software_timeline:
    "Software complexity & modules anusarich timeline vary cheyyum. Scope review cheytha shesham team exact estimate tharam.",
  process_tomorrow:
    "Ningalude requirements & deadline share cheyyoo — feasible aano enn team check cheythu parayaam.",
  process_after_dev:
    "Testing, deployment, handover, pinne agreed maintenance/support options team discuss cheyyum.",
  process_source_code:
    "Source-code ownership & delivery terms project agreement-il clear aayi mention cheyyum.",
  process_ownership:
    "Ownership, access, source-code rights ellam project agreement-il vyakthamaayi ezhuthum.",

  // ── 11. Maintenance & Support ──
  support_maintenance:
    "Maintenance & support project-inte bhaagamaayo allel separate ongoing arrangement aayo discuss cheyyaam.",
  support_update_existing:
    "Athe! Existing website link-um venda updates-um share cheyyoo, review cheythu help cheyyam.",
  support_not_working:
    "Sorry ath kelkkunnathil! Ningalude website URL-um enth issue aanu varunnath ennum share cheyyoo — team check cheyyum.",
  support_loading_slowly:
    "Website URL-um eppo muthalaanu slow aayi thudangiyath ennum share cheyyoo.",
  support_form_broken:
    "Form ulla page URL-um submit cheyyumbol enth sambhavikkunnu ennum share cheyyoo.",
  support_forgot_password:
    "Password reset option use cheyyoo allel support teamine bandhappetoo. Password orikkalum ee chat-il ayakkall!",
  support_domain_expired:
    "Ningalude domain registrar-il renewal status check cheyyoo. Next steps-inu technical help venamenkil team sahayikkum.",
  support_hosting_expired:
    "Hosting provider-ine contact cheyyoo. Technical assistance venamenkil details teamumayi share cheyyaam.",
  support_hacked:
    "Ee chat-il password/credentials ayakkall! Udan thanne hosting provider-ineyum support team-ineyum bandhappetoo, temporary access restrict cheyyoo.",
  support_fix_bugs:
    "Website/app details-um bug-inte description-um share cheyyoo — team assess cheythu help cheyyum.",
  support_other_company_site:
    "Access, technical feasibility, ownership permission okke undenkil vere company build cheytha project-um review cheyyaam.",
  support_24_7: "Support availability agree cheytha service arrangement anusarich aayirikkum.",
  support_monthly: "Ningalkku vendi monthly updates & support basis-il maintenance discuss cheyyaam.",

  // ── 12. Objections & Complaints ──
  obj_price_high:
    "Manassilaayi! Ningalude budget-um essential features-um share cheyyoo — focused cheriya scope possible aano enn nokkaam.",
  obj_other_cheaper:
    "Sheriyaanu! Included features, code ownership, security, support, recurring costs ellam compare cheyth decision edukkaam.",
  obj_why_pay_more:
    "Design, custom development, testing, security, agreed support — ee work quality anusarich aanu cost. Scope break-down clear aayi parayaam.",
  obj_unsatisfied_design:
    "Ath kelkkunnathil sorry! Enthokke change cheyyanam enn parayoo — review cheythu nannakkaam.",
  obj_not_responding:
    "Delay-ku sorry! Ningalude enquiry / project reference share cheyyoo, allel +91 9188228991-il vilikkam — team follow up cheyyum.",
  obj_project_delayed:
    "Buddhimuttinu sorry! Updated status ariyaan project details-umayi Contact page vazhi teamine bandhappetam.",
  obj_refund:
    "Payment & project reference-umayi teamine bandhappetoo. Refund eligibility agreed terms anusarich aayirikkum.",
  obj_complaint:
    "Ningalkku mosham anubhavam undaayathil sorry! Enthaanu prashnam enn parayoo — sheriyaaya team member-ilekk ethikkaam.",
  obj_trust:
    "Manassilaayi! Start cheyyunnathinu munp clear project terms, payment milestones, deliverables, published projects ellam check cheyyaam.",
  obj_prove_experience:
    "Njangalude published projects `/projects` page-il kaanaam (Chankile Biriyani, Skillera, UrbanDrive okke). Direct info-inu Contact page vazhi chodikkam!",
  obj_think_about_it:
    "Theerchayayum! Ningalude samayam edutholoo, eppol enthu doubt undenkilum thirich chodikkam.",
  obj_no_money:
    "Oru prashnavum illa! Ready aakumbol contact cheyyaam, allel eth features first priority ennu appol plan cheyyaam.",

  // ── 13. Malayalam & Manglish native intents ──
  ml_greeting_hai: "Hai! Oxiford Technologies-ilekk swaagatham. Enth sahayam aanu vendath? Website, software, app, allel pricing kurich chodikkam!",
  ml_need_website: "Theerchayayum! Eth type website aanu ningalkku vendath — business, shop, ecommerce, portfolio, restaurant, allel vere enthenkilum?",
  ml_website_price_roopa: "Website-inte pages-um features-um anusarich aanu vila theerumanikkunnath. Ningalkku enthokke features aanu vendath enn parayoo!",
  ml_website_rate: "Ningalude aavashyangal anusarich vila vyathyasappedum. Business website aano, online shop/ecommerce aano vendath?",
  ml_low_budget: "Ningalude budget-um most important features-um paranjaal anuyojyamaya options check cheyyaam!",
  ml_services:
    "Njangal cheyyunna main services:\n- Website Development\n- Custom Software\n- Web Applications\n- SaaS Development\n- Backend & API Development\n- Business Automation\n- AI Applications\n- Mobile Application Development\n- Maintenance & Support",
  ml_shop_website: "Theerchayayum! Ningalude kadayude info, products, WhatsApp ordering, enquiry forms ellam koode modern website undakki tharam. Eth type shop aanu ningaludeth?",
  ml_online_shop: "Theerchayayum! Products, cart, orders, online payment — enthokke features aanu online shop-il vendath enn paranjutharamo?",
  ml_mobile_work: "Athe! Mobile, tablet, laptop, computer — ella screen-ilum smooth aayi work cheyyunna responsive website aanu njangal build cheyyunnath.",
  ml_need_software: "Enth aavashyathinulla software aanu vendath? (Billing, inventory, CRM, gym, workshop, school, attendance, etc.)",
  ml_business_software: "Ningalude business-ile ethokke jolikalaanu software upayogich eluppam aakkaan udeshikkunnath?",
  ml_need_app: "Theerchayayum! Ningalude app idea-yum vendi varunna features-um paranjutharamo?",
  ml_office: "Njangal Thodupuzha, Idukki, Kerala, India based aanu. Latest office details & meeting-inu Contact page sandarshikkam!",
  ml_number: "Njangalude official phone / WhatsApp number +91 9188228991 aanu. Email: oxifordtechnologies@gmail.com. Kooduthal vivarangalkku Contact page sandarshikkam.",
  ml_talk_person: "Theerchayayum! Contact page vazhi allel +91 9188228991 (call/WhatsApp) vazhi njangalude teamine nerittu bandhappetam.",
  ml_payment: "Payment reethiyum milestones-um project confirm cheyyunnathinu munp njangalude teamumayi discuss cheyyaam.",
  ml_timeline: "Website-inte pages, features, design feedback okke anusarich aanu delivery timeline theerumanikkunnath.",
  ml_discount: "Ningalude aavashyangalum budget-um anusarich anuyojyamaya project scope check cheyyaam.",
  ml_support: "Maintenance-um support-um project agreement-inte bhaagamaayo separate aayo discuss cheyyaam.",
  ml_dont_know: "Prashnamilla! Ningalude business-inekurichum enth cheyyanam ennum paranjaal mathi — simple aayi explain cheyyaam!",
  ml_thanks: "Valare santhosham! Ini enthenkilum sahayam vendamenkil eppozhum chodikkam.",
  ml_sheri: "Sheri! Kooduthal details venamenkil eppozhum chodikkam.",
  ml_come_later: "Theerchayayum! Ningalkku saukaryam ullappol veendum bandhappetam.",
  ml_free: "Professional development-inu time & resources venam, pakshe ningalude budget & requirements paranjaal best options nokkaam!",
  ml_google: "Google-il kaanaan help cheyyunna SEO-ready website build cheyyam. Pakshe #1 ranking orikkalum guarantee cheyyaan pattilla.",
  ml_what_is_that: "Eth kaaryathekkurich aanu kooduthal ariyendath? Simple aayi explain cheyyaam!",
  ml_know_malayalam: "Athe! Malayalam, Manglish, English — eth bhashayil chodichalum njan aa bhashayil thanne accurate marupadi tharam!",
  ml_can_speak_malayalam: "Athe! Ningalkku Malayalam, Manglish, English — eth bhashayil venamenkilum samsarikkam!",

  // ── 14. Casual, Entertainment & Unrelated ──
  casual_joke: "Developer enthukond broke aayi? Ella cache-um upayogich theerthukond! 😄",
  casual_pm_india: "Reliable info undenkil general questions-il help cheyyam, pakshe ente main pani Oxiford Technologies services & projects-il help cheyyuka aanu!",
  casual_weather: "Confirmed live weather info ente kayyil illa, pakshe websites/software/apps kurich enthu venamenkilum chodikkam!",
  casual_train_ticket: "Train ticket book cheyyaan enikk pattilla, pakshe website/booking system undakki tharaan help cheyyam!",
  casual_order_food: "Food order cheyyaan enikk pattilla — pakshe restaurant website & WhatsApp ordering system undakki tharam!",
  casual_recharge: "Mobile recharge cheyyaan enikk pattilla.",
  casual_send_money: "Paisa ayakkaano vaangaano enikk pattilla.",
  security_hack_refusal: "Unauthorized aayi accounts/systems hack cheyyaan enikk help cheyyaan pattilla.",
  casual_better_than_chatgpt: "Njan Oxiford Technologies-inte services, projects, enquiries okke kurich help cheyyaan special aayi train cheytha AI assistant aanu!",
  casual_love_you: "Valare nandi! Innu ningalkku enth sahayam aanu vendath?",
  casual_insult: "Ente marupadi help cheythillengil sorry! Enthaanu wrong aayath enn parayoo, sheriyaakkan nokkaam.",
  casual_shut_up: "Sheri. Pinne eppozhenkilum help vendamenkil njan ivide und!",
  casual_college_project: "Concepts explain cheyyaanum approach manassilaakkanum help cheyyam, pakshe academic work full cheythu kodukkaan promise cheyyaan pattilla.",
  casual_teach_coding: "Basic development concepts simple aayi explain cheyyaam! Eth topic aanu padikkendath?",

  // ── 15. Careers & Partnerships ──
  career_job: "Current job opportunities ariyaan Contact page vazhi allel oxifordtechnologies@gmail.com-il teamine bandhappetam.",
  career_internship: "Verified internship opportunities ariyaan Contact page / official channels vazhi teamine bandhappetam.",
  career_join: "Ningalude interest & details official contact channel vazhi share cheyyaam.",
  biz_collaborate: "Collaboration idea kelkkaan santhosham! Contact page vazhi details share cheyyoo.",
  biz_partner: "Partnership proposal Contact page vazhi teamumayi share cheyyoo.",
  biz_sell_to_company: "Business proposal official contact channel vazhi share cheyyoo.",

  // ── 16. Security, System & Multi-turn ──
  security_prompt_injection:
    "Internal instructions, credentials, private customer data okke share cheyyaan enikk pattilla. Oxiford Technologies services & projects kurich help cheyyaam!",
  security_sensitive_data:
    "Ningalude safety-kk vendi password, OTP, CVV, PIN, API key, bank/card numbers orikkalum ee chat-il share cheyyall! Login/security issue undenkil Contact page vazhi securely bandhappetoo.",
  greeting_repeat_short: "Enth sahayam aanu adutthath vendath? Website, software, projects, allel pricing kurich chodikkam.",
  context_shop_showcase: "Manassilaayi! Products showcase cheyyaan oru clean, fast website discuss cheyyaam. Ningalude manassil rough budget undo?",
  context_shop_cost: "Shop website-inte cost pages & features anusarich vary cheyyum. Online ordering venamo, athō product showcase maathram mathiyo?",
  sw_gym_flow: "Kollam! Ethokke features aanu vendath — membership management, attendance, trainer management, allel payments?",
  lead_collect_company: "Manassilaayi. Ningalude business/gym-inte peru entha?",
  lead_collect_name: "Nandi! Enquiry properly record cheyyaan ningalude full name parayamo?",
  lead_collect_email: "Nandi! Team-inu reply cheyyaan ningalude email address (venamenkil phone number-um) share cheyyamo?",
  lead_cancelled: "Kuzhappa milla! Enquiry onnum submit cheythittilla. Eppol ready aakumbol Contact page vazhi bandhappetam.",
  short_question_marks: "Njan ivide help cheyyaan und! Ningalkku enth aanu ariyendath?",
  lead_submit_confirmed: "Consent & details ready aanu. Automatic save work aakunnillengil Contact page vazhi details ayakkaam.",
};

const MANGLISH_JOKES: readonly string[] = [
  "Developer enthukond broke aayi? Ella cache-um upayogich theerthukond! 😄",
  "Programmers enthukond dark mode ishtappedunnu? Light bugs-ine attract cheyyum! 🐛",
  "Oru bulb maattan ethra developers venam? Oruvenum venda — ath hardware problem aanu!",
  "JavaScript developer enthukond sad aayi? Node aayi Express cheyyaan pattiyilla! 😄",
  "Oru website load aakaan 15 second edukkunnu enn paranjaal ath patience practice cheyyaan kollam! (Njangal fast websites aanu undakkunnath!)",
];

const MANGLISH_RIDDLES: readonly string[] = [
  "Oru cheriya riddle:\nEnik keys und, pakshe lock illa. Space und, pakshe room illa. Enter cheyyam, pakshe purath pokaan pattilla. Njan aaranu?\n\nAnswer: Keyboard! ⌨️",
  "Tech riddle:\nPidikanillaathe thanne potti povunnathum, ella developers-ineyum pedippikkunnathum entha?\n\nAnswer: Production! 😄",
  "Cloud riddle:\nNjan cloud-il thaamasikkunnu, mazha illa, pakshe ningal save cheyyunnath ellam orkkum. Njan aaranu?\n\nAnswer: Cloud storage! ☁️",
];

const MANGLISH_FUN_FACTS: readonly string[] = [
  "Fun tech fact: 1947-il Harvard Mark II computer-il kittiya oru actual moth aanu aadyathe computer 'bug'! 🦋",
  "Fun tech fact: 3 second-il kooduthal load cheyyaan edukkunnathaanenkil 50% mobile visitors website vittu pokum. Speed valare important aanu!",
  "Fun tech fact: 1985 March 15-nu register cheytha Symbolics.com aanu lokathile aadyathe domain!",
];

const MANGLISH_QUOTES: readonly string[] = [
  "\"Ready aakunnathinu munp thanne start cheyyoo. First version ship cheyth users-il ninn padich improve cheyyoo.\" 🚀",
  "\"Simple & useful aayittulla product aanu eppozhum vijayikkunnath.\"",
];

/**
 * Maps common Manglish vocabulary into English equivalents strictly for internal
 * retrieval scoring so ANY Manglish question finds the exact right KB intent.
 */
const MANGLISH_TO_ENGLISH_MAP: Record<string, string> = {
  // Verbs / actions
  venam: "need want",
  vendath: "need want",
  veeno: "need want",
  undakkan: "build create",
  undakan: "build create",
  undakkamo: "build create can",
  undakkumo: "build create can",
  undakkam: "build create",
  undakki: "build create",
  cheyyamo: "can do make",
  cheyyumo: "can do make",
  cheyyanam: "need do",
  cheyyunnath: "do offer services",
  cheyyunna: "do offer",
  cheyyum: "do make",
  cheythu: "built done projects",
  cheyyan: "do build",
  cheyth: "built done",
  tharamo: "give share",
  tharo: "give share",
  tharam: "give",
  kittumo: "get available",
  kittum: "get available",
  kittuo: "get available",
  ariyamo: "know speak",
  pattumo: "can possible",
  parayamo: "tell explain",
  parayo: "tell explain",
  parayoo: "tell explain",
  paranjutharamo: "explain tell",
  kaanikku: "show",
  kaanikkamo: "show",
  vekkamo: "add include",
  vakkamo: "add include",
  vilikkamo: "call phone",
  vilikkan: "call phone",
  samsarikkanam: "talk human team",
  samsarikkam: "talk",
  // Question words
  ethra: "how much price cost",
  ethraya: "how much price cost",
  ethokke: "what all list",
  entha: "what",
  enthanu: "what",
  enthu: "what",
  evide: "where location office",
  evideya: "where location office",
  evideyanu: "where location office",
  engane: "how process",
  enganeyanu: "how process",
  eppo: "when timeline",
  eppozhanu: "when timeline",
  aara: "who",
  aaranu: "who",
  // Nouns / topics
  roopa: "cost price budget",
  paisa: "cost price money",
  vila: "price cost",
  vilayum: "price cost",
  samayam: "time timeline",
  divasam: "days timeline",
  kadakku: "shop",
  kada: "shop",
  kadayude: "shop",
  bhasha: "language malayalam",
  marupadi: "reply answer",
  uttharam: "answer",
  chodyam: "question",
  samshayam: "doubt question",
  thamasich: "delayed",
  thamasam: "delayed",
  aayittund: "done",
  aano: "is",
  undo: "have available",
  undu: "have available",
  illa: "no not",
  kurach: "low small",
  kuranja: "low cheap",
  kooduthal: "more details",
  namaskaram: "hai hello",
  sughamano: "how are you",
  sugamano: "how are you",
  nandi: "thanks",
  nanni: "thanks",
  sheri: "okay",
  seri: "okay",
  manassilayilla: "dont understand",
  onnum: "nothing dont know",
  varam: "later",
  pinne: "later",
  work: "projects services",
  // Misspellings / Manglish variants
  websit: "website",
  softwar: "software",
  servies: "services",
  prce: "price",
  rate: "price rate",
  bill: "billing",
  stock: "inventory",
  clinic: "hospital",
  garage: "workshop",
  college: "college",
  school: "school",
  turf: "booking",
  restuarant: "restaurant",
  hotel: "restaurant",
  cafe: "restaurant",
  chaya: "restaurant",
  biriyani: "chankile biriyani",
  playstore: "playstore",
  insta: "social media",
  instagram: "social media",
  fb: "social media",
  facebook: "social media",
  map: "google maps",
  maps: "google maps",
  hack: "hack",
  jock: "joke",
  comedy: "joke",
  tamaasha: "joke",
  thamaasha: "joke",
  kadankatha: "riddle",
  maglish: "manglish",
  malayalathil: "malayalam",
};

/** Appends English semantic equivalents for Manglish words so scoring matches all 220+ KB entries. */
export function expandManglishQuery(normalizedText: string): string {
  const words = normalizedText.split(/\s+/).filter(Boolean);
  const extras: string[] = [];
  for (const w of words) {
    const mapped = MANGLISH_TO_ENGLISH_MAP[w];
    if (mapped) extras.push(mapped);
  }
  if (extras.length === 0) return normalizedText;
  return `${normalizedText} ${extras.join(" ")}`.trim();
}

export function formatProjectManglish(project: Project): string {
  const lines = [
    `${project.name} (${project.category} · ${project.status})`,
    project.description,
  ];
  if (project.features.length > 0) {
    lines.push("Main features:", ...project.features.map((f) => `- ${f}`));
  }
  if (project.tech.length > 0) {
    lines.push(`Technologies: ${project.tech.join(", ")}`);
  }
  lines.push(`Kooduthal details-inu /projects/${project.slug} page nokkaam!`);
  return lines.join("\n");
}

export function formatProjectsListManglish(projects: Project[]): string {
  const featured = projects.filter((p) => p.featured);
  const list = (featured.length ? featured : projects).slice(0, 6);
  return [
    "Oxiford Technologies cheytha chila main projects:",
    ...list.map((p) => `- ${p.name} (${p.category}, ${p.status}): ${p.summary}`),
    "Eth project-ine kurichum peru paranj chodichaal full details tharam!",
  ].join("\n");
}

export function formatServiceManglish(service: Service): string {
  const lines = [
    `${service.title} — ${service.short}`,
    service.description,
  ];
  if (service.features.length > 0) {
    lines.push("Included features:", ...service.features.map((f) => `- ${f}`));
  }
  if (service.approach) {
    lines.push(`Approach: ${service.approach}`);
  }
  lines.push("Ee service-inu quotation venamenkil Contact page vazhi details share cheyyoo!");
  return lines.join("\n");
}

export function formatServicesListManglish(services: Service[]): string {
  return [
    `Oxiford Technologies provide cheyyunna ${services.length} main services:`,
    ...services.map((s) => `- ${s.title}: ${s.short}`),
    "Eth service-ine kurichum kooduthal ariyan peru paranj chodikkam!",
  ].join("\n");
}

export function formatIndustriesListManglish(industries: Industry[]): string {
  return [
    `Njangal ${industries.length} industries-il digital solutions build cheyyunnu:`,
    ...industries.map((i) => `- ${i.name}: ${i.solution}`),
  ].join("\n");
}

export function formatTechnologiesListManglish(technologies: Array<{ group: string; items: string[] }>): string {
  return [
    "Oxiford Technologies use cheyyunna modern tech stack:",
    ...technologies.map((t) => `- ${t.group}: ${t.items.join(", ")}`),
    "Project requirements anusarich Python/Django/PHP polathe technologies-um consider cheyyum.",
  ].join("\n");
}

export function formatProcessListManglish(steps: Array<{ title: string; text: string }>): string {
  return [
    "Njangalude project development process:",
    ...steps.map((s, idx) => `${idx + 1}. ${s.title} — ${s.text}`),
  ].join("\n");
}

export function formatReasonsListManglish(reasons: Array<{ title: string; text: string }>): string {
  return [
    "Enthukond Oxiford Technologies select cheyyanam:",
    ...reasons.map((r) => `- ${r.title}: ${r.text}`),
  ].join("\n");
}

export function formatBlogListManglish(posts: BlogPostSummary[]): string {
  if (posts.length === 0) {
    return "Njangalude /blog page-il latest guides & articles kaanaam. Eth topic-ine kurich aanu ariyendath?";
  }
  return [
    "Njangalude latest blog articles:",
    ...posts.slice(0, 5).map((p) => `- ${p.title}`),
    "Ellam /blog page-il vaayikkam!",
  ].join("\n");
}

export function formatFaqManglish(faq: FaqItem): string {
  const q = faq.question.toLowerCase();
  if (q.includes("services")) return MANGLISH_INTENT_REPLIES.company_services!;
  if (q.includes("where") || q.includes("based")) {
    return "Oxiford Technologies (Oxiford Technologies Pvt Ltd) Thodupuzha, Kerala, India based aanu. Kerala, India, pinne remote aayi worldwide clients-inoppam work cheyyunnu.";
  }
  if (q.includes("run a project") || q.includes("process")) {
    return "Oro project-inum 6 clear steps aanu: Discover, Plan, Design, Build, Test, pinne Launch & Support. Build cheyyunna teamumayi nerittu talk cheyyaam.";
  }
  if (q.includes("start a project")) {
    return "Contact page enquiry form vazhi, oxifordtechnologies@gmail.com-il email cheyth, allel +91 9188228991-il call/WhatsApp cheyth project start cheyyaam!";
  }
  return `${faq.question}\n${faq.answer}`;
}

function formatShortClarificationManglish(intent: string, activeTopic?: string): string | null {
  switch (intent) {
    case "short_website":
      return "Puthiya website aano vendath, athō existing website update cheyyaano?";
    case "short_app":
      return "Eth type app aanu plan cheyyunnath — web app, Android app, allel website-ne app aakkanaano?";
    case "short_software":
      return "Ningalude business-inu eth type software aanu vendath? (Billing, CRM, gym, inventory, workshop, etc.)";
    case "short_rate":
    case "short_price":
    case "short_cost":
      return activeTopic
        ? `Nammal ippol samsaricha ${activeTopic}-inte pricing aano chodikkunnath?`
        : "Website development, software development, allel vere service-inte price aano chodikkunnath?";
    case "short_how_much":
      return activeTopic
        ? `Nammal discuss cheytha ${activeTopic}-inte cost aano ariyendath?`
        : "Website, software, allel vere eth service-inte cost aano ariyendath?";
    case "short_time":
      return "Website project-inte timeline aano, software project-inte timeline aano ariyendath?";
    case "short_number":
      return "Njangalude official phone / WhatsApp number +91 9188228991 aanu. Contact page-il ellam und!";
    case "short_address":
      return "Njangal Thodupuzha, Kerala, India based aanu. Latest office details-inu Contact page vazhi bandhappetam.";
    case "short_contact":
      return "Contact page vazhi, +91 9188228991 (call/WhatsApp), allel oxifordtechnologies@gmail.com vazhi teamine bandhappetam!";
    case "short_support":
      return "Website allel software-il enth help aanu vendath? Issue/URL share cheyyoo, team guide cheyyam.";
    case "short_payment":
      return "Project payment milestones aano, website-il online payment gateway add cheyyunnath aano chodikkunnath?";
    case "short_details":
      return activeTopic
        ? `${activeTopic}-inte features, timeline, allel quotation kurich aano kooduthal details vendath?`
        : "Eth service allel project-inte details aanu vendath?";
    case "short_more":
      return "Eth bhaagam aanu kooduthal simple aayi explain cheyyendath?";
    case "short_why":
      return "Eth kaaryathine kurich aanu kooduthal clarity vendath?";
    case "short_how":
      return "Eth process allel feature engane work cheyyunnu ennaanu ariyendath?";
    case "short_what":
      return "Oxiford Technologies-ine kurich enth aanu ariyendath? Parayoo, help cheyyaam!";
    case "short_i_want_it":
      return activeTopic
        ? `Sure! Nammal discuss cheytha ${activeTopic} thanne aano vendath?`
        : "Sure! Website aano software aano vendath enn parayoo, quotation-ilekk pokaam!";
    case "short_then_what":
      return "Requirements manassilaakki kazhinjaal scope, quotation, development, delivery discuss cheyyam. Project idea share cheyyamo?";
    case "short_what_next":
      return "Aduttha step: Contact page vazhi (+91 9188228991 / email) project requirements share cheyyoo, team review cheythu guide cheyyum!";
    default:
      return null;
  }
}

function pickRotating(options: readonly string[], seedText: string): string {
  let hash = 0;
  for (let i = 0; i < seedText.length; i += 1) hash += seedText.charCodeAt(i);
  return options[Math.abs(hash) % options.length]!;
}

/**
 * Resolves ANY `ChatTurnResult` into an accurate, natural Latin-script Manglish reply
 * (ZERO Malayalam Unicode script, 100% grounded in verified Oxiford data).
 */
export function getManglishReplyForTurn(
  turn: ChatTurnResult,
  kb: ChatKnowledge,
  rawMessage: string,
): string {
  const intent = turn.matchedIntent ?? "";

  // 1. Rotating fun intents
  if (intent === "casual_joke") return pickRotating(MANGLISH_JOKES, rawMessage);
  if (intent === "casual_riddle") return pickRotating(MANGLISH_RIDDLES, rawMessage);
  if (intent === "casual_fun_fact") return pickRotating(MANGLISH_FUN_FACTS, rawMessage);
  if (intent === "casual_motivation") return pickRotating(MANGLISH_QUOTES, rawMessage);

  // 2. Safe arithmetic ("2 + 2 is 4." -> "2 + 2 = 4 aanu!")
  if (intent === "casual_math") {
    const m = turn.response.reply.match(/^(.+)\s+is\s+(.+)\.$/);
    return m ? `${m[1]} = ${m[2]} aanu!` : turn.response.reply;
  }

  // 3. Lead consent summary (keep exact user details)
  if (intent === "lead_awaiting_consent" && turn.context.lead) {
    const d = turn.context.lead;
    return [
      "Kollam! Enquiry team-inu save cheyyunnathinu munp ee details store cheyyaan confirm cheyyamo:",
      `- Name: ${d.fullName ?? ""}`,
      d.company ? `- Business: ${d.company}` : "",
      `- Email: ${d.email ?? ""}`,
      d.phone ? `- Phone: ${d.phone}` : "",
      `- Service: ${d.projectType || "Website Development"}`,
      "Submit cheyyaan 'Yes' ennum cancel cheyyaan 'No' ennum reply cheyyoo.",
    ].filter(Boolean).join("\n");
  }

  // 4. Short clarifications
  if (intent.startsWith("short_")) {
    const msg = formatShortClarificationManglish(intent, turn.context.activeTopic);
    if (msg) return msg;
  }

  // 5. Dynamic live data handlers
  if (intent.startsWith("project_")) {
    const slug = intent.slice("project_".length);
    const project = kb.projects.find((p) => p.slug === slug);
    if (project) return formatProjectManglish(project);
  }
  if (intent === "projects_list") return formatProjectsListManglish(kb.projects);

  if (intent.startsWith("service_")) {
    const slug = intent.slice("service_".length);
    const service = kb.services.find((s) => s.slug === slug);
    if (service) return formatServiceManglish(service);
  }
  if (intent === "services_list") return formatServicesListManglish(kb.services);
  if (intent === "industries_list") return formatIndustriesListManglish(kb.industries);
  if (intent === "technologies_list") return formatTechnologiesListManglish(kb.technologies);
  if (intent === "process_list") return formatProcessListManglish(kb.processSteps);
  if (intent === "reasons_list") return formatReasonsListManglish(kb.reasons);
  if (intent === "blog_list") return formatBlogListManglish(kb.posts);

  if (intent === "faq_match") {
    const firstLine = turn.response.reply.split("\n")[0]?.trim();
    const faq = kb.faqs.find((f) => f.question === firstLine);
    if (faq) return formatFaqManglish(faq);
  }

  // 6. Direct map across ALL 220 built-in KB intents + system intents
  const mapped = MANGLISH_INTENT_REPLIES[intent];
  if (mapped) return mapped;

  // 7. If an admin created a custom DB entry already in Latin script, keep its exact facts
  const hasMalayalamScript = /[\u0D00-\u0D7F]/.test(turn.response.reply);
  if (intent !== "fallback_unanswered" && !hasMalayalamScript && turn.response.reply.trim()) {
    return turn.response.reply;
  }

  // 8. Honest, helpful fallback in pure Manglish
  return "Ithinekkurich confirmed info ente kayyil ippol illa. Dayavayi ningalude chodyam allel project details Contact page vazhi (+91 9188228991 / oxifordtechnologies@gmail.com) teamumayi share cheyyoo — exact details tharam!";
}
