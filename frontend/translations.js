(function() {
  function initTranslations() {
    // 1. Full Translation Dictionary (Home, About, Contact)
    const translations = {
      en: {
        nav_home: "Home",
        nav_about: "About",
        nav_projects: "Projects",
        nav_contact: "Contact",
        footer_about: "Based in Lelystad, working across the Netherlands. Branch builds alongside entrepreneurs, from idea to growing business.",
        footer_quicklinks: "Quick Links",
        footer_services: "Services",
        service_1: "Business Development",
        service_2: "Digital Solutions",
        service_3: "Growth Strategy",
        footer_rights: "All rights reserved.",
        xmas_banner: "Happy holidays from the <span translate=\"no\">Branch</span> team!<span class=\"xmas-more\"> Start the new year with a <a href=\"gratis-website.html\">free website</a>.</span>",
        about_badge: "About Us",
        about_title: "We don't just build businesses. <br>\n<span class=\"italic font-normal text-branch-cyan\">We help people grow.</span>",
        about_desc: "<span class=\"font-semibold text-white\" translate=\"no\">Branch</span> helps entrepreneurs and businesses in Lelystad and across the Netherlands turn ideas into something real with the strategy, structure and execution to grow sustainably.",
        about_quote: "\"A <span class=\"font-bold not-italic\" translate=\"no\">Branch</span> never grows by itself. It grows because something beneath it keeps giving it life.\"",
        roots_title: "Our Roots",
        roots_p1: "Branch didn't start with a business plan. It started with people. A mother who gave everything so her children could grow. A sport that taught discipline long before it taught anything about winning. Mentors who shared hard truths at the right time. And a friend who planted a seed without ever knowing how big the tree would become.",
        roots_p2: "Basketball taught us that character matters more than talent, that discipline outlasts motivation, and that no one wins alone on the court you're never a collection of individuals, you're a team. We carried that mentality straight into entrepreneurship.",
        roots_p3: "Along the way we met founders with brilliant ideas that never grew. Not because the idea was weak or the work wasn't there, but because no one ever taught them how to build. How to turn scattered ideas into one system. How to create a brand people remember. How to keep something running even when you're not in the room. Those questions became <span class=\"font-semibold\" translate=\"no\"> Branch</span>.",
        mission_title: "Our Mission",
        mission_p1: "An entrepreneur needs a complete ecosystem to grow not just one strong Branch. So we help founders in Lelystad and across the Netherlands think, build strategy, develop brands, create content with purpose, and put the systems in place that let a business keep growing. We sell more than a service. We build trust, and trust creates growth.",
        mission_p2: "Building businesses is good. But helping people grow that's the mission.",
        code_title: "The <span translate=\"no\">Branch</span> Code",
        code_desc: "What we stand for every single day.",
        faith_title: "Faith before fear",
        faith_desc: "We start with belief, seeing and trusting your vision before we ever talk certainty.",
        character_title: "Character before money",
        character_desc: "Money follows character. Not the other way around.",
        people_title: "People before profit",
        people_desc: "People are never a means. People are the mission.",
        discipline_title: "Discipline before motivation",
        discipline_desc: "Motivation comes and goes. Discipline stays.",
        build_title: "Build together",
        build_desc: "Alone you may go faster. Together we go further, and we leave people better than we found them.",
        meeting_title: "Every meeting adds value",
        meeting_desc: "Not just to a business. To a person.",
        footer_quote: "\"Built for everyone who ever planted a seed in someone else's life, knowing they might never sit in the shade of the tree.\"",
        contact_badge: "Get In Touch",
        contact_title: "Let's Build Something Together",
        contact_desc: "We'd love to hear about your plans. Tell us about them: we reply within 24 hours and are happy to meet in person, in Lelystad, at your location or online.",
        info_title: "Contact Information",
        hours_title: "Business Hours",
        monday_friday: "Monday to Friday",
        message_title: "Send Us a Message",
        label_name: "Full Name",
        label_email: "Email",
        label_company: "Company (optional)",
        label_project: "Sector (optional)",
        project_select: "Select project type",
        label_message: "Message",
        btn_send: "Send Inquiry →",
        benefit1_title: "Quick Response",
        benefit1_desc: "We respond within 24 hours.",
        benefit2_title: "Tailored Solutions",
        benefit2_desc: "Every project is unique.",
        benefit3_title: "Long-Term Partnership",
        benefit3_desc: "Focused on sustainable growth, right here in the region.",
        cta_contact_title: "Have a project in mind?",
        cta_contact_desc: "We'd love to hear what you're working on. Let's meet, in Lelystad or wherever you are.",
        btn_conversation: "Start a Conversation →",
        pkg_eyebrow: "Pricing",
        pkg_title: "Our Packages",
        pkg_desc: "Pick the level of support that fits where your business is right now.",
        pkg_cta_btn: "Get in touch →",
        pkg_view_all: "View all features",
        pkg_period: "per month",
        pkg1_name: "Package 1",
        pkg1_f1: "Simple 2-page website, or upkeep and light optimization of your existing website (choose one during intake)",
        pkg1_f2: "12-month Plan of Action",
        pkg1_f3: "Revenue-generation calls (quarterly)",
        pkg1_f4: "Coaching throughout the program",
        pkg1_f5: "6 shoot days",
        pkg1_note: "Extra shoot day: +€100",
        pkg2_name: "Package 2",
        pkg2_f1: "12-month Plan of Action",
        pkg2_f2: "Revenue-generation calls (quarterly)",
        pkg2_f3: "Revenue-generation plans",
        pkg2_f4: "Monthly HR business check-up",
        pkg2_f5: "Coaching throughout the program",
        pkg2_f6: "Leads advice",
        pkg2_f7: "Access to the entrepreneurs' network",
        pkg2_f8: "20% discount on film and video/photo production projects",
        pkg2_f9: "Custom website",
        pkg2_f10: "Quarterly website updates",
        pkg3_name: "Package 3",
        pkg3_f1: "Full support take-over and build-up",
        pkg3_f2: "24-month Plan of Action",
        pkg3_f3: "12-month Plan of Action",
        pkg3_f4: "Objectives",
        pkg3_f5: "Monthly revenue-generation calls",
        pkg3_f6: "Revenue-generation plans",
        pkg3_f7: "Monthly HR business check-up",
        pkg3_f8: "Coaching throughout the program",
        pkg3_f9: "Leads advice",
        pkg3_f10: "Lead generation",
        pkg3_f11: "Google SEO",
        pkg3_f12: "Google Ads implementation (excluded from the subscription fee)",
        pkg3_f13: "Access to the entrepreneurs' network",
        pkg3_f14: "30% discount on film and video/photo production projects",
        pkg3_f15: "Custom website (monthly updates)",
        pkg3_f16: "Dedicated account manager with priority support (response within 24 hours)",
        pkg3_f17: "Weekly progress report",
        pkg4_name: "Package 4: Partnership",
        pkg4_badge: "Selected clients only",
        pkg4_intro: "Same commitment and services as Package 3, but without a fixed monthly fee. The terms of collaboration are agreed in a personal conversation.",
        pkg4_note: "Only available to clients who qualify, following an assessment by Branch.",
        pkg4_f1: "Full support take-over and build-up",
        pkg4_f2: "24-month Plan of Action",
        pkg4_f3: "12-month Plan of Action",
        pkg4_f4: "Objectives",
        pkg4_f5: "Monthly revenue-generation calls",
        pkg4_f6: "Revenue-generation plans",
        pkg4_f7: "Monthly HR business check-up",
        pkg4_f8: "Coaching throughout the program",
        pkg4_f9: "Leads advice",
        pkg4_f10: "Lead generation",
        pkg4_f11: "Google SEO",
        pkg4_f12: "Google Ads implementation",
        pkg4_f13: "Access to the entrepreneurs' network",
        pkg4_f14: "30% discount on film and video/photo production projects",
        pkg4_f15: "Custom website (monthly updates)",
        pkg4_f16: "24/7 access to Branch coaches",
        pkg5_name: "Package 5: Custom Package",
        pkg5_addons_title: "Add-ons",
        pkg5_addon1: "Client-focused",
        pkg5_addon2: "Content management",
        pkg5_addon3: "Marketing campaign",
        pkg5_addon4: "Business portal",
        pkg5_addon5: "Acquisition funnels",
        pkg5_dev_title: "In development (not yet available)",
        pkg5_dev1: "Accounting system (concept)",
        pkg5_dev2: "AI agent integration (concept)",
        hero_title: "Turn ideas into<br>\n<span class=\"italic font-normal text-branch-cyan\">successful projects</span>",
        hero_desc: "Lelystad grows because of entrepreneurs like you. We look for people with an idea and the drive to build, and bring the strategy, expertise and execution to match. Personal and close by.",
        hero_cta: "Start a Project &rarr;",
        hero_cta2: "View packages",
        why_title: "Why choose <span class=\"italic font-normal text-branch-blue\" translate=\"no\">Branch</span>",
        card1_title: "Find Opportunities",
        card1_desc: "We help find and seize the right opportunities for strategic growth, in Lelystad and across the Netherlands.",
        card2_title: "Expert Guidance",
        card2_desc: "End-to-end strategic planning and high-level project execution.",
        card3_title: "Real Growth",
        card3_desc: "Laser-focused on delivering measurable, long-term business success.",
        cta_title: "Ready to build something great?",
        cta_desc: "Branch only grows when our entrepreneurs grow. That's why we're looking for business owners across the Netherlands who want to build, whether that's a new business, a growing company or a fresh project.",
        cta_button: "Get Started Today",
        footer_legal: "Legal",
        legal_privacy: "Privacy Policy",
        legal_terms: "Terms and Conditions",
        legal_refund: "Refund Policy",
        legal_cookies: "Cookie Policy",
        biz_form: "Sole proprietorship",
        biz_vat: "VAT",
        pkg_vat_note: "All prices are per month, excluding 21% VAT. Our packages are for businesses and entrepreneurs.",
        form_privacy_note: "We only use your details to reply to your message and, if you ask for it, to prepare an offer. We keep them for up to 1 year. Read our <a href=\"privacy.html\" class=\"text-branch-blue-dark font-semibold underline underline-offset-4\">privacy policy</a>.",
        info_email: "Email",
        info_phone: "Phone",
        info_location: "Address",
        info_location_value: "<a href=\"https://www.google.com/maps/search/?api=1&query=Kustrif+115+8224+BJ+Lelystad\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"text-branch-blue-dark font-semibold underline decoration-branch-blue/30 decoration-2 underline-offset-4 hover:decoration-branch-blue\">Kustrif 115<br>8224 BJ Lelystad</a>",
        info_kvk: "KVK number",
        form_sending: "Sending…",
        form_success: "Thanks! Your message is on its way. We will get back to you within 24 hours.",
        form_missing: "Please fill in the highlighted fields.",
        form_error: "Your message could not be sent. Please try again, or email contact@infobranch.nl.",
        form_network: "No connection to our server. Check your internet connection and try again.",
        hero_eyebrow: "Business development in Lelystad",
        local_title: "From Lelystad, <span class=\"italic font-normal text-branch-blue\">across the Netherlands</span>",
        local_desc: "Branch is based in Lelystad and works with business owners across the Netherlands. Not a distant agency, but a partner you can simply talk to, wherever you are.",
        local1_title: "Face to face",
        local1_desc: "We visit you, meet in Lelystad or connect online, so we really get to know your business.",
        local2_title: "A strong network",
        local2_desc: "Our entrepreneurs' network connects you with other business owners, in Flevoland and beyond.",
        local3_title: "Local roots, national reach",
        local3_desc: "We know Flevoland inside out and put that experience to work for businesses across the country.",
        rev_eyebrow: "Reviews on Trustpilot",
        rev_title: "What business owners say about us",
        rev_score: "TrustScore on Trustpilot, based on 5 reviews",
        rev_all: "All reviews →",
        rev_write: "Write a review",
        rev_read_more: "Read more",
        skip_link: "Skip to content",
        projects_title: "Our Projects",
        projects_desc: "Explore our latest work and collaborations with entrepreneurs from Lelystad and across the Netherlands.",
        projects_loading: "Loading projects…",
        projects_empty: "No projects have been added yet.",
        projects_error: "Unable to load projects right now.",
        project_image: "Project image",
        project_untitled: "Untitled project",
        project_no_desc: "No project description available yet.",
        local_eyebrow: "Lelystad · Across the Netherlands",
        consent_text: "May we use Google Analytics? It sets cookies that show us how the website is used. You can change your choice at any time via “Cookie settings” at the bottom of the page. Read our <a href=\"cookies.html\" class=\"font-semibold underline underline-offset-4\">cookie policy</a>.",
        consent_accept: "Accept",
        consent_decline: "Decline",
        consent_settings: "Cookie settings",
        footer_trustpilot: "Review us on Trustpilot",
        hero_chip1: "Online booking",
        hero_chip2: "Prices &amp; hours",
        hero_chip3: "Your work on show",
        hero_chip4: "Reviews",
        hero_bonus: "<strong class=\"text-[#3FD49A] font-bold\">+ Bonus:</strong> for every client we make 1 free ad or a film day for an interview with you.",
        mock_built: "built by Branch",
        nav_free_site: "Free website",
        fw_eyebrow: "Free website · for beauty &amp; hair professionals",
        fw_title: "Booking through DMs?<br><span class=\"text-ad-gradient\">Get a free website.</span>",
        fw_desc: "With your prices, your work and <strong class=\"text-white font-bold\">online booking</strong>. We build it for you. You keep doing what you do best.",
        fw_bonus_pill: "<strong class=\"text-[#3FD49A]\">+ Bonus:</strong> 1 free ad or interview film day",
        fw_cta: "Get your free site &rarr;",
        fw_who_title: "Who is it for?",
        fw_who_desc: "For anyone who does great work but still handles bookings through Instagram, WhatsApp or TikTok.",
        fw_s1_eyebrow: "Hairdressers &amp; barbers",
        fw_s1_title: "Your cuts are top.<br><span class=\"text-ad-gradient\">Your website is free.</span>",
        fw_s2_eyebrow: "Braiders &amp; salons",
        fw_s2_title: "Booking through DMs?<br><span class=\"text-ad-gradient\">Get a free website.</span>",
        fw_s3_eyebrow: "Tattoo artists",
        fw_s3_title: "Your work speaks.<br><span class=\"text-ad-gradient\">Your website is free.</span>",
        fw_chip_booking: "Online booking",
        fw_chip_prices_times: "Prices &amp; hours",
        fw_chip_reviews: "Reviews",
        fw_chip_services: "Services &amp; prices",
        fw_chip_work: "Your work on show",
        fw_chip_portfolio: "Portfolio",
        fw_chip_requests: "Online requests",
        fw_chip_deposit: "Deposit",
        fw_who_more: "Nails, lashes, brows or something else? Sign up too: we'll see what we can build for you.",
        fw_how_title: "How it works",
        fw_how1_title: "Sign up",
        fw_how1_desc: "Fill in the form below. It takes 1 minute.",
        fw_how2_title: "We call you",
        fw_how2_desc: "We go over your services, prices and style, and build your site.",
        fw_how3_title: "Clients book themselves",
        fw_how3_desc: "Put the link in your bio. No more back-and-forth in your DMs.",
        fw_form_title: "Get your free site",
        fw_form_desc: "You'll get a confirmation email right away. We'll call you within 24 hours.",
        fw_label_email: "Email address",
        fw_email_hint: "We'll send your confirmation here.",
        fw_label_name: "Your name",
        fw_slow: "Hang on, your request is being sent…",
        form_slow: "Hang on, your message is being sent…",
        fw_label_company: "Business name",
        fw_label_sector: "Sector",
        fw_opt_choose: "Choose your sector",
        fw_opt_barber: "Hairdresser / barber",
        fw_opt_braids: "Braider / salon",
        fw_opt_tattoo: "Tattoo artist",
        fw_opt_nails: "Nail stylist",
        fw_opt_lashes: "Lashes / brows",
        fw_opt_other: "Other",
        fw_label_kvk: "Registered with the KvK (Chamber of Commerce)?",
        fw_yes: "Yes",
        fw_no: "No",
        fw_label_clients: "Average clients per month",
        fw_opt_choose_range: "Choose a range",
        fw_label_phone: "Phone number",
        fw_submit: "Get your free site →",
        fw_privacy_note: "We only use your details to contact you about your website. Read our <a href=\"privacy.html\" class=\"text-branch-blue-dark font-semibold underline underline-offset-4\">privacy policy</a>.",
        home_fw_eyebrow: "For hairdressers, barbers, braiders, nail techs, tattoo artists &amp; other craftspeople",
        home_fw_cta2: "Other business? View packages",
        home_fw_title: "Professional websites for craftspeople.<br><span class=\"text-ad-gradient\">Built to bring in&nbsp;bookings.</span>",
        home_fw_desc: "Clients book an appointment directly, instead of through DMs. We design and build the site for you.",
        home_fw_cta: "Get your free site &rarr;",
        home_fw_chip1: "Online booking",
        home_fw_chip2: "Prices &amp; hours",
        home_fw_chip3: "Your work on show",
        home_fw_chip4: "Reviews",
        home_fw_bonus: "<strong class=\"text-[#3FD49A] font-bold\">+ Bonus:</strong> for every client we make 1 free ad or a film day for an interview with you.",
      },
      nl: {
        nav_home: "Home",
        nav_about: "Over Ons",
        nav_projects: "Projecten",
        nav_contact: "Contact",
        footer_about: "Gevestigd in Lelystad, actief in heel Nederland. Branch bouwt mee met ondernemers, van idee tot groeiend bedrijf.",
        footer_quicklinks: "Snel naar",
        footer_services: "Diensten",
        service_1: "Bedrijfsontwikkeling",
        service_2: "Digitale oplossingen",
        service_3: "Groeistrategie",
        footer_rights: "Alle rechten voorbehouden.",
        xmas_banner: "Fijne feestdagen van het <span translate=\"no\">Branch</span>-team!<span class=\"xmas-more\"> Start het nieuwe jaar met een <a href=\"gratis-website.html\">gratis website</a>.</span>",
        about_badge: "Over ons",
        about_title: "We bouwen niet alleen bedrijven. <br>\n<span class=\"italic font-normal text-branch-cyan\">We helpen mensen groeien.</span>",
        about_desc: "<span class=\"font-semibold text-white\" translate=\"no\">Branch</span> helpt ondernemers en bedrijven in Lelystad en de rest van Nederland ideeën om te zetten in werkelijkheid, met de strategie, structuur en uitvoering om duurzaam te groeien.",
        about_quote: "\"Een <span class=\"font-bold not-italic\" translate=\"no\">Branch</span> (tak) groeit nooit vanzelf. Hij groeit omdat iets eronder hem leven blijft geven.\"",
        roots_title: "Onze wortels",
        roots_p1: "Branch begon niet met een bedrijfsplan. Het begon met mensen. Een moeder die alles gaf zodat haar kinderen konden groeien. Een sport die discipline leerde lang voordat het over winnen ging. Mentoren die op het juiste moment harde waarheden deelden. En een vriend die een zaadje plantte zonder ooit te weten hoe groot de boom zou worden.",
        roots_p2: "Basketbal leerde ons dat karakter belangrijker is dan talent, dat discipline langer meegaat dan motivatie, en dat niemand alleen wint op het veld ben je nooit een verzameling individuen, je bent een team. Die mentaliteit namen we rechtstreeks mee het ondernemerschap in.",
        roots_p3: "Onderweg ontmoetten we oprichters met briljante ideeën die nooit groeiden. Niet omdat het idee zwak was of het werk er niet was, maar omdat niemand hen ooit heeft geleerd hoe ze moesten bouwen. Hoe verspreide ideeën om te zetten in één systeem. Hoe een merk te creëren dat mensen onthouden. Hoe iets draaiende te houden, zelfs als je niet in de kamer bent. Die vragen werden <span class=\"font-semibold\" translate=\"no\"> Branch</span>.",
        mission_title: "Onze missie",
        mission_p1: "Een ondernemer heeft een compleet ecosysteem nodig om te groeien, niet slechts één sterke Branch. Daarom helpen we ondernemers in Lelystad en de rest van Nederland na te denken, strategie te bouwen, merken te ontwikkelen, content met een doel te maken en de systemen op te zetten waarmee een bedrijf kan blijven groeien. We verkopen meer dan een dienst. We bouwen vertrouwen, en vertrouwen creëert groei.",
        mission_p2: "Bedrijven bouwen is goed. Maar mensen helpen groeien, dat is de missie.",
        code_title: "De <span translate=\"no\">Branch</span> Code",
        code_desc: "Waar wij elke dag voor staan.",
        faith_title: "Geloof boven angst",
        faith_desc: "We beginnen met geloof: we zien en vertrouwen op jouw visie voordat we over zekerheden praten.",
        character_title: "Karakter voor geld",
        character_desc: "Geld volgt karakter. Niet andersom.",
        people_title: "Mensen boven winst",
        people_desc: "Mensen zijn nooit een middel. Mensen zijn de missie.",
        discipline_title: "Discipline voor motivatie",
        discipline_desc: "Motivatie komt en gaat. Discipline blijft.",
        build_title: "Samen bouwen",
        build_desc: "Alleen ga je misschien sneller. Samen komen we verder en laten we mensen beter achter dan we ze vonden.",
        meeting_title: "Elke ontmoeting voegt waarde toe",
        meeting_desc: "Niet alleen aan een bedrijf. Aan een persoon.",
        footer_quote: "\"Gebouwd voor iedereen die ooit een zaadje in andermans leven heeft geplant, wetende dat ze misschien nooit in de schaduw van de boom zullen zitten.\"",
        contact_badge: "Neem contact op",
        contact_title: "Laten we samen iets bouwen",
        contact_desc: "We zijn benieuwd naar je plannen. Vertel ons erover: we reageren binnen 24 uur en spreken graag persoonlijk af, in Lelystad, bij jou op locatie of online.",
        info_title: "Contactgegevens",
        hours_title: "Openingstijden",
        monday_friday: "Maandag t/m vrijdag",
        message_title: "Stuur ons een bericht",
        label_name: "Volledige naam",
        label_email: "E-mailadres",
        label_company: "Bedrijf (optioneel)",
        label_project: "Sector (optioneel)",
        project_select: "Selecteer projecttype",
        label_message: "Bericht",
        btn_send: "Aanvraag verzenden →",
        benefit1_title: "Snelle reactie",
        benefit1_desc: "Wij reageren binnen 24 uur.",
        benefit2_title: "Oplossingen op maat",
        benefit2_desc: "Elk project is uniek.",
        benefit3_title: "Langdurig partnerschap",
        benefit3_desc: "Gericht op duurzame groei, hier in de regio.",
        cta_contact_title: "Heb je een project in gedachten?",
        cta_contact_desc: "We horen graag waar je aan werkt. Laten we kennismaken, in Lelystad of waar je ook zit.",
        btn_conversation: "Start een gesprek →",
        pkg_eyebrow: "Tarieven",
        pkg_title: "Onze pakketten",
        pkg_desc: "Kies het niveau van ondersteuning dat past bij waar je bedrijf nu staat.",
        pkg_cta_btn: "Neem contact op →",
        pkg_view_all: "Bekijk alle onderdelen",
        pkg_period: "per maand",
        pkg1_name: "Pakket 1",
        pkg1_f1: "Eenvoudige website van 2 pagina's, óf onderhoud en lichte optimalisatie van je bestaande website (je kiest bij de intake)",
        pkg1_f2: "12 maanden Plan van Aanpak",
        pkg1_f3: "Gesprekken over omzetgroei (per kwartaal)",
        pkg1_f4: "Coaching tijdens het hele traject",
        pkg1_f5: "6 draaidagen",
        pkg1_note: "Extra draaidag: +€100",
        pkg2_name: "Pakket 2",
        pkg2_f1: "12 maanden Plan van Aanpak",
        pkg2_f2: "Gesprekken over omzetgroei (per kwartaal)",
        pkg2_f3: "Plannen voor omzetgroei",
        pkg2_f4: "Maandelijkse HR-check-up van je bedrijf",
        pkg2_f5: "Coaching tijdens het hele traject",
        pkg2_f6: "Advies over leads",
        pkg2_f7: "Toegang tot ondernemersnetwerk",
        pkg2_f8: "20% korting op film- en video-/fotoproductieprojecten",
        pkg2_f9: "Website op maat",
        pkg2_f10: "Website-updates per kwartaal",
        pkg3_name: "Pakket 3",
        pkg3_f1: "Volledige ondersteuning: overname en opbouw",
        pkg3_f2: "Plan van Aanpak voor 24 maanden",
        pkg3_f3: "Plan van Aanpak voor 12 maanden",
        pkg3_f4: "Doelstellingen",
        pkg3_f5: "Maandelijkse gesprekken over omzetgroei",
        pkg3_f6: "Plannen voor omzetgroei",
        pkg3_f7: "Maandelijkse HR-check-up van je bedrijf",
        pkg3_f8: "Coaching tijdens het hele traject",
        pkg3_f9: "Advies over leads",
        pkg3_f10: "Leadgeneratie",
        pkg3_f11: "Google SEO",
        pkg3_f12: "Implementatie van Google Ads (niet inbegrepen in het abonnementsbedrag)",
        pkg3_f13: "Toegang tot ondernemersnetwerk",
        pkg3_f14: "30% korting op film- en video-/fotoproductieprojecten",
        pkg3_f15: "Website op maat (maandelijkse aanpassingen)",
        pkg3_f16: "Vaste accountmanager met voorrang bij support (reactie binnen 24 uur)",
        pkg3_f17: "Wekelijkse voortgangsrapportage",
        pkg4_name: "Pakket 4: Partnership",
        pkg4_badge: "Alleen voor geselecteerde klanten",
        pkg4_intro: "Dezelfde inzet en diensten als Pakket 3, maar zonder vast maandbedrag. De samenwerkingsvoorwaarden bepalen we in een persoonlijk gesprek.",
        pkg4_note: "Alleen beschikbaar voor klanten die hiervoor in aanmerking komen, na beoordeling door Branch.",
        pkg4_f1: "Volledige ondersteuning: overname en opbouw",
        pkg4_f2: "Plan van Aanpak voor 24 maanden",
        pkg4_f3: "Plan van Aanpak voor 12 maanden",
        pkg4_f4: "Doelstellingen",
        pkg4_f5: "Maandelijkse gesprekken over omzetgroei",
        pkg4_f6: "Plannen voor omzetgroei",
        pkg4_f7: "Maandelijkse HR-check-up van je bedrijf",
        pkg4_f8: "Coaching tijdens het hele traject",
        pkg4_f9: "Advies over leads",
        pkg4_f10: "Leadgeneratie",
        pkg4_f11: "Google SEO",
        pkg4_f12: "Implementatie van Google Ads",
        pkg4_f13: "Toegang tot ondernemersnetwerk",
        pkg4_f14: "30% korting op film- en video-/fotoproductieprojecten",
        pkg4_f15: "Website op maat (maandelijkse aanpassingen)",
        pkg4_f16: "24/7 toegang tot Branch coaches",
        pkg5_name: "Pakket 5: Maatwerkpakket",
        pkg5_addons_title: "Add-ons",
        pkg5_addon1: "Klantgericht",
        pkg5_addon2: "Contentbeheer",
        pkg5_addon3: "Marketingcampagne",
        pkg5_addon4: "Bedrijfsportaal",
        pkg5_addon5: "Acquisitiefunnels",
        pkg5_dev_title: "In ontwikkeling (nog niet leverbaar)",
        pkg5_dev1: "Boekhoudsysteem (Concept)",
        pkg5_dev2: "AI Agent integratie (Concept)",
        hero_title: "Maak van ideeën<br>\n<span class=\"italic font-normal text-branch-cyan\">succesvolle projecten</span>",
        hero_desc: "Lelystad groeit door ondernemers zoals jij. Wij zoeken ondernemers met een idee en de wil om te bouwen, en zetten daar onze strategie, kennis en uitvoering naast. Persoonlijk en dichtbij.",
        hero_cta: "Start een project &rarr;",
        hero_cta2: "Bekijk pakketten",
        why_title: "Waarom kiezen voor <span class=\"italic font-normal text-branch-blue\" translate=\"no\">Branch</span>",
        card1_title: "Kansen vinden",
        card1_desc: "Wij helpen de juiste kansen te vinden en te benutten voor strategische groei, in Lelystad en de rest van Nederland.",
        card2_title: "Deskundige begeleiding",
        card2_desc: "Strategische planning van begin tot eind en projectuitvoering op hoog niveau.",
        card3_title: "Echte groei",
        card3_desc: "Volledig gericht op meetbaar, blijvend zakelijk succes.",
        cta_title: "Klaar om iets moois te bouwen?",
        cta_desc: "Branch groeit alleen als onze ondernemers groeien. Daarom zoeken we ondernemers in heel Nederland die willen bouwen, of het nu gaat om een nieuw bedrijf, een groeiende onderneming of een nieuw project.",
        cta_button: "Vandaag nog beginnen",
        footer_legal: "Juridisch",
        legal_privacy: "Privacybeleid",
        legal_terms: "Algemene voorwaarden",
        legal_refund: "Restitutiebeleid",
        legal_cookies: "Cookiebeleid",
        biz_form: "Eenmanszaak",
        biz_vat: "Btw-id",
        pkg_vat_note: "Alle prijzen zijn per maand, exclusief 21% btw. Onze pakketten zijn bedoeld voor bedrijven en ondernemers.",
        form_privacy_note: "We gebruiken je gegevens alleen om op je bericht te reageren en, als je daarom vraagt, een offerte te maken. We bewaren ze maximaal 1 jaar. Lees ons <a href=\"privacy.html\" class=\"text-branch-blue-dark font-semibold underline underline-offset-4\">privacybeleid</a>.",
        info_email: "E-mail",
        info_phone: "Telefoon",
        info_location: "Adres",
        info_location_value: "<a href=\"https://www.google.com/maps/search/?api=1&query=Kustrif+115+8224+BJ+Lelystad\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"text-branch-blue-dark font-semibold underline decoration-branch-blue/30 decoration-2 underline-offset-4 hover:decoration-branch-blue\">Kustrif 115<br>8224 BJ Lelystad</a>",
        info_kvk: "KVK-nummer",
        form_sending: "Verzenden…",
        form_success: "Bedankt, je bericht is verzonden. We nemen binnen 24 uur contact met je op.",
        form_missing: "Vul de gemarkeerde velden in.",
        form_error: "Je bericht kon niet worden verzonden. Probeer het opnieuw, of mail naar contact@infobranch.nl.",
        form_network: "Geen verbinding met onze server. Controleer je internetverbinding en probeer het opnieuw.",
        hero_eyebrow: "Bedrijfsontwikkeling in Lelystad",
        local_title: "Vanuit Lelystad, <span class=\"italic font-normal text-branch-blue\">voor heel Nederland</span>",
        local_desc: "Branch is gevestigd in Lelystad en werkt voor ondernemers in heel Nederland. Geen bureau op afstand, maar een partner die je gewoon kunt spreken, waar je ook zit.",
        local1_title: "Persoonlijk aan tafel",
        local1_desc: "We komen bij je langs, spreken af in Lelystad of schakelen online. Zo leren we je bedrijf echt kennen.",
        local2_title: "Een sterk netwerk",
        local2_desc: "Via ons ondernemersnetwerk kom je in contact met andere ondernemers, in Flevoland en daarbuiten.",
        local3_title: "Lokale wortels, landelijk bereik",
        local3_desc: "We kennen Flevoland van binnenuit en zetten die ervaring in voor ondernemers door het hele land.",
        rev_eyebrow: "Reviews op Trustpilot",
        rev_title: "Wat ondernemers over ons zeggen",
        rev_score: "TrustScore op Trustpilot, op basis van 5 reviews",
        rev_all: "Alle reviews →",
        rev_write: "Schrijf een review",
        rev_read_more: "Lees verder",
        skip_link: "Naar de inhoud",
        projects_title: "Onze projecten",
        projects_desc: "Bekijk ons recente werk en samenwerkingen met ondernemers uit Lelystad en de rest van Nederland.",
        projects_loading: "Projecten laden…",
        projects_empty: "Er zijn nog geen projecten toegevoegd.",
        projects_error: "De projecten kunnen nu niet worden geladen.",
        project_image: "Projectafbeelding",
        project_untitled: "Project zonder titel",
        project_no_desc: "Nog geen beschrijving beschikbaar.",
        local_eyebrow: "Lelystad · Heel Nederland",
        consent_text: "Mogen we Google Analytics gebruiken? Dat plaatst cookies waarmee we zien hoe de website wordt gebruikt. Je kunt je keuze altijd wijzigen via “Cookie-instellingen” onderaan de pagina. Lees ons <a href=\"cookies.html\" class=\"font-semibold underline underline-offset-4\">cookiebeleid</a>.",
        consent_accept: "Accepteren",
        consent_decline: "Weigeren",
        consent_settings: "Cookie-instellingen",
        footer_trustpilot: "Beoordeel ons op Trustpilot",
        hero_chip1: "Online boeken",
        hero_chip2: "Prijzen &amp; tijden",
        hero_chip3: "Je werk in beeld",
        hero_chip4: "Reviews",
        hero_bonus: "<strong class=\"text-[#3FD49A] font-bold\">+ Bonus:</strong> voor elke klant maken we 1 gratis ad of een draaidag voor een interview met jou.",
        mock_built: "gebouwd door Branch",
        nav_free_site: "Gratis website",
        fw_eyebrow: "Gratis website · voor de beauty- &amp; kappersbranche",
        fw_title: "Boeken via DM?<br><span class=\"text-ad-gradient\">Krijg een gratis website.</span>",
        fw_desc: "Met je prijzen, je werk en <strong class=\"text-white font-bold\">online boeken</strong>. Wij bouwen hem voor je. Jij gaat gewoon door met waar je goed in bent.",
        fw_bonus_pill: "<strong class=\"text-[#3FD49A]\">+ Bonus:</strong> 1 gratis ad of interview-draaidag",
        fw_cta: "Vraag je gratis site aan &rarr;",
        fw_who_title: "Voor wie is het?",
        fw_who_desc: "Voor iedereen die mooi werk maakt, maar afspraken nog via Instagram, WhatsApp of TikTok regelt.",
        fw_s1_eyebrow: "Kappers &amp; barbers",
        fw_s1_title: "Je knipt top.<br><span class=\"text-ad-gradient\">Je website is gratis.</span>",
        fw_s2_eyebrow: "Vlechters &amp; kapsalons",
        fw_s2_title: "Boeken via DM?<br><span class=\"text-ad-gradient\">Krijg een gratis website.</span>",
        fw_s3_eyebrow: "Tattoo-artiesten",
        fw_s3_title: "Je werk spreekt.<br><span class=\"text-ad-gradient\">Je website is gratis.</span>",
        fw_chip_booking: "Online boeken",
        fw_chip_prices_times: "Prijzen &amp; tijden",
        fw_chip_reviews: "Reviews",
        fw_chip_services: "Services &amp; prijzen",
        fw_chip_work: "Je werk in beeld",
        fw_chip_portfolio: "Portfolio",
        fw_chip_requests: "Online aanvragen",
        fw_chip_deposit: "Aanbetaling",
        fw_who_more: "Nagels, wimpers, brows of iets anders? Meld je ook aan: we kijken wat we voor je kunnen bouwen.",
        fw_how_title: "Zo werkt het",
        fw_how1_title: "Meld je aan",
        fw_how1_desc: "Vul het formulier hieronder in. Dat kost je 1 minuut.",
        fw_how2_title: "Wij bellen je",
        fw_how2_desc: "We bespreken je diensten, prijzen en stijl, en bouwen je site.",
        fw_how3_title: "Klanten boeken zelf",
        fw_how3_desc: "Zet de link in je bio. Geen heen-en-weer in je DM meer.",
        fw_form_title: "Vraag je gratis site aan",
        fw_form_desc: "Je krijgt meteen een bevestiging per e-mail. We bellen je binnen 24 uur.",
        fw_label_email: "E-mailadres",
        fw_email_hint: "Hier sturen we je bevestiging naartoe.",
        fw_label_name: "Je naam",
        fw_slow: "Nog even geduld, je aanvraag wordt verstuurd…",
        form_slow: "Nog even geduld, je bericht wordt verstuurd…",
        fw_label_company: "Naam bedrijf",
        fw_label_sector: "Werksector",
        fw_opt_choose: "Kies je sector",
        fw_opt_barber: "Kapper / barber",
        fw_opt_braids: "Vlechter / kapsalon",
        fw_opt_tattoo: "Tattoo-artiest",
        fw_opt_nails: "Nagelstylist",
        fw_opt_lashes: "Wimpers / brows",
        fw_opt_other: "Anders",
        fw_label_kvk: "Ingeschreven bij de KvK?",
        fw_yes: "Ja",
        fw_no: "Nee",
        fw_label_clients: "Gemiddeld aantal klanten per maand",
        fw_opt_choose_range: "Kies een aantal",
        fw_label_phone: "Telefoonnummer",
        fw_submit: "Vraag je gratis site aan →",
        fw_privacy_note: "We gebruiken je gegevens alleen om contact met je op te nemen over je website. Lees ons <a href=\"privacy.html\" class=\"text-branch-blue-dark font-semibold underline underline-offset-4\">privacybeleid</a>.",
        home_fw_eyebrow: "Voor kappers, barbers, vlechters, nagelstylisten, tattoo-artiesten &amp; andere vakmensen",
        home_fw_cta2: "Andere ondernemer? Bekijk pakketten",
        home_fw_title: "Professionele websites voor vakmensen.<br><span class=\"text-ad-gradient\">Gebouwd om afspraken binnen&nbsp;te&nbsp;halen.</span>",
        home_fw_desc: "Klanten boeken direct een afspraak, in plaats van via DM. Wij ontwerpen en bouwen de site voor je.",
        home_fw_cta: "Vraag je gratis site aan &rarr;",
        home_fw_chip1: "Online boeken",
        home_fw_chip2: "Prijzen &amp; tijden",
        home_fw_chip3: "Je werk in beeld",
        home_fw_chip4: "Reviews",
        home_fw_bonus: "<strong class=\"text-[#3FD49A] font-bold\">+ Bonus:</strong> voor elke klant maken we 1 gratis ad of een draaidag voor een interview met jou.",
      }
    };

    // 2. Safely grab DOM Elements
    const langBtn = document.getElementById('language-btn');
    const langMenu = document.getElementById('language-menu');
    const langArrow = document.getElementById('lang-arrow');
    const currentLangText = document.getElementById('current-lang-text');
    const langOptions = document.querySelectorAll('.lang-option');

    // Make sure elements exist before running logic
    if (!langBtn || !langMenu) {
      console.warn("Language dropdown elements not found on this page.");
      return; 
    }

    // 3. Setup Initial Language: Dutch unless the visitor picked another language.
    // The old 'branch_lang' key was written on every visit (always 'en'), so it says nothing about a real choice.
    const STORAGE_KEY = 'branch_language';
    let savedLang = null;
    try {
      localStorage.removeItem('branch_lang');
      savedLang = localStorage.getItem(STORAGE_KEY);
    } catch (e) {}
    applyLanguage(savedLang || 'nl');

    // 4. Dropdown Toggle Logic
    langBtn.addEventListener('click', (e) => {
      e.preventDefault(); // Prevents button from behaving weirdly
      e.stopPropagation(); // Stops click from bubbling up
      
      const isHidden = langMenu.classList.contains('hidden');
      if (isHidden) {
        langMenu.classList.remove('hidden');
        langBtn.setAttribute('aria-expanded', 'true');
        if (langArrow) langArrow.classList.add('rotate-180');
      } else {
        closeLangMenu();
      }
    });

    function closeLangMenu() {
      langMenu.classList.add('hidden');
      langBtn.setAttribute('aria-expanded', 'false');
      if (langArrow) langArrow.classList.remove('rotate-180');
    }

    // Escape closes the menu and returns focus to the button
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !langMenu.classList.contains('hidden')) {
        closeLangMenu();
        langBtn.focus();
      }
    });

    // Close menu when clicking outside of it
    document.addEventListener('click', (e) => {
      if (!langMenu.contains(e.target) && !langBtn.contains(e.target)) {
        closeLangMenu();
      }
    });

    // Handle Option Clicks
    langOptions.forEach(option => {
      option.addEventListener('click', (e) => {
        e.preventDefault();
        const selectedLang = option.getAttribute('data-lang');
        try { localStorage.setItem(STORAGE_KEY, selectedLang); } catch (err) {}
        applyLanguage(selectedLang);
        
        // Hide menu after selection
        closeLangMenu();
        langBtn.focus();
      });
    });

    // 5. Apply Language Function
    function applyLanguage(langCode) {
      if (!translations[langCode]) langCode = 'nl';
      window.branchT = (key) => translations[langCode][key];
      document.documentElement.lang = langCode;

      // Long-form pages (legal) carry one block per language instead of per-key strings
      document.querySelectorAll('[data-lang-block]').forEach((block) => {
        block.hidden = block.getAttribute('data-lang-block') !== langCode;
      });

      // Update Dropdown Selection UI
      let langName = "Nederlands"; // Default
      langOptions.forEach(opt => {
        const isMatch = opt.getAttribute('data-lang') === langCode;
        if (isMatch) langName = opt.querySelector('span').innerText;
        
        if (isMatch) {
          opt.classList.remove('text-gray-700');
          opt.classList.add('text-branch-blue', 'bg-blue-50/60');
          const check = opt.querySelector('.check-icon');
          if (check) check.classList.remove('hidden');
        } else {
          opt.classList.remove('text-branch-blue', 'bg-blue-50/60');
          opt.classList.add('text-gray-700');
          const check = opt.querySelector('.check-icon');
          if (check) check.classList.add('hidden');
        }
      });
      
      if (currentLangText) currentLangText.innerText = langName;

      // Swap Text Content globally
      document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        if (translations[langCode][key]) {
          if (element.tagName === 'INPUT' && element.type === 'submit') {
            element.value = translations[langCode][key];
          } else if (element.tagName === 'OPTION') {
            element.innerText = translations[langCode][key];
          } else {
            element.innerHTML = translations[langCode][key];
          }
        }
      });
    }
  }

  // Ensure script runs whether the DOM is still loading or already finished
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTranslations);
  } else {
    initTranslations();
  }
})();