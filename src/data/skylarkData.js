export const LOGO_SRC = './images/skylark-logo.png';

export const CONTACT_INFO = {
  address: 'JP Nagar 9th Phase, Bangalore 560062',
  email: 'skylarkstructures@gmail.com',
  emailHref: 'mailto:skylarkstructures@gmail.com',
  phoneDisplay: '+91 91870 68778',
  phoneHref: 'tel:+919187068778',
  altPhoneDisplay: '+91 95356 15068',
  altPhoneHref: 'tel:+919535615068',
  whatsappHref: 'https://wa.me/919187068778',
  instagramHandle: '@skylark_structures',
  instagramHref: 'https://www.instagram.com/skylark_structures?igsh=MWNsbWZ5ZWtoeHliNg%3D%3D',
  threadsHandle: '@skylark_structures',
  threadsHref: 'https://www.threads.com/@skylark_structures?xmt=AQG0hbMNBya_c5O5hyUbGodoXowK9EofbO_X2VLTWq6MVoo',
};

export const MEGA_MENU_CATEGORIES = [
  { icon: 'foundation', label: 'Construction Materials', num: '01' },
  { icon: 'format_paint', label: 'Paints & Waterproofing', num: '02' },
  { icon: 'construction', label: 'Hardware & Tools', num: '03' },
  { icon: 'bolt', label: 'Electrical Solutions', num: '04' },
  { icon: 'water_drop', label: 'Plumbing Solutions', num: '05' },
  { icon: 'grid_view', label: 'Flooring & Tiles', num: '06' },
  { icon: 'layers', label: 'Ceiling Solutions', num: '07' },
  { icon: 'shower', label: 'Bathroom Fittings', num: '08' },
  { icon: 'chair', label: 'Interior Products', num: '09' },
  { icon: 'apartment', label: 'Exterior Products', num: '10' },
];

export const FEATURED_SHOWROOM_IMG = './images/showroom-banner.webp';

export const FOOTER_LOGO_IMG = './images/skylark-logo.png';

export const PROJECT_PREVIEW_IMG = './images/projects/project-residential.webp';

export const PROJECT_SHOWCASES = {
  'All Projects': {
    title: 'Contemporary Villa at Sunset',
    category: 'Residential',
    subtitle: 'Architectural Showcase — Turnkey Villa Concept',
    img: './images/projects/project-residential.webp',
  },
  Residential: {
    title: 'Contemporary Villa at Sunset',
    category: 'Residential',
    subtitle: 'Private Residence — Golden Hour Elevation',
    img: './images/projects/project-residential.webp',
  },
  Commercial: {
    title: 'Skylark Design Showroom',
    category: 'Commercial',
    subtitle: 'Commercial Flagship — Twilight Facade',
    img: './images/projects/project-commercial.webp',
  },
  Interiors: {
    title: 'Warm Luxury Living & Dining',
    category: 'Interiors',
    subtitle: 'Bespoke Interiors — Stone, Timber & Soft Lighting',
    img: './images/projects/project-interiors.webp',
  },
  Renovation: {
    title: 'Modern Penthouse Transformation',
    category: 'Renovation',
    subtitle: 'Structural Remodeling — Open-Plan Living Space',
    img: './images/projects/project-renovation.webp',
  },
};

export const HERO_SECTIONS = [
  { id: '01', start: 0, end: 0.3333, label: '01 / Foundation & Structure', targetProgress: 0 },
  { id: '02', start: 0.3333, end: 0.6667, label: '02 / Systems & Exterior', targetProgress: 0.45 },
  { id: '03', start: 0.6667, end: 1.0, label: '03 / Interior & Villa Reveal', targetProgress: 0.96 },
];

export const EXPLORER_LAYERS = {
  Foundation: {
    code: 'LAYER 01',
    desc: 'High-strength structural foundations engineered for load stability, moisture protection, and multi-decade durability.',
    items: [
      'Structural Cement & Concrete',
      'River Sand & Crushed Aggregates',
      'High-Ductility TMT Steel Bars',
    ],
  },
  Walls: {
    code: 'LAYER 02',
    desc: 'Precision masonry, blocks, plasters, and protective primers engineered for thermal and acoustic performance.',
    items: ['AAC Blocks & Bricks', 'Wall Putty & Primers', 'Interior & Exterior Emulsions'],
  },
  Doors: {
    code: 'LAYER 03',
    desc: 'Architectural door systems paired with precision-machined brass and stainless steel hardware.',
    items: ['Architectural Door Handles', 'Mortise & Smart Locks', 'Heavy-Duty Hinges'],
  },
  Windows: {
    code: 'LAYER 04',
    desc: 'Weather-sealed fenestration systems and high-grade fasteners built for natural light and insulation.',
    items: ['Structural Fasteners', 'Weatherproof Sealants', 'Architectural Glazing Hardware'],
  },
  Flooring: {
    code: 'LAYER 05',
    desc: 'Curated natural stone, large-format vitrified slabs, and engineered timber flooring.',
    items: [
      'Vitrified & Ceramic Tiles',
      'Honed Marble & Granite',
      'Engineered Wooden Flooring',
    ],
  },
  Ceiling: {
    code: 'LAYER 06',
    desc: 'Clean architectural ceiling planes integrating acoustic control and recessed linear lighting.',
    items: [
      'Gypsum Boards & Channels',
      'False Ceiling Systems',
      'Decorative PVC & Acoustic Panels',
    ],
  },
  Electrical: {
    code: 'LAYER 07',
    desc: 'Safe power distribution, flame-retardant cabling, and minimalist architectural switchgear.',
    items: [
      'Wires & Armored Cables',
      'Modular Switches & Sockets',
      'Distribution Equipment & Lighting',
    ],
  },
  Plumbing: {
    code: 'LAYER 08',
    desc: 'Leak-proof water supply, silent drainage networks, and precision pressure valves.',
    items: [
      'CPVC & uPVC Pipes',
      'Brass Valves & Connectors',
      'Drainage & Water Supply Systems',
    ],
  },
  Bathroom: {
    code: 'LAYER 09',
    desc: 'Sculptural sanitaryware, thermostatic showers, and precision-finished faucets.',
    items: [
      'Architectural Faucets & Mixers',
      'Rain Showers & Concealed Systems',
      'Washbasins & Sanitaryware',
    ],
  },
  Exterior: {
    code: 'LAYER 10',
    desc: 'Weather-resistant architectural cladding, textured coatings, and outdoor paving.',
    items: [
      'Stone & HPL Facade Cladding',
      'Elastomeric Exterior Coatings',
      'Outdoor Anti-Slip Tiles',
    ],
  },
  Roof: {
    code: 'LAYER 11',
    desc: 'Multi-layer waterproofing membranes, thermal insulation, and architectural roofing systems.',
    items: [
      'Waterproofing Membranes',
      'Heat-Reflective Coatings',
      'Architectural Roofing Solutions',
    ],
  },
};

export const PRODUCT_COLLECTIONS = [
  {
    num: '01',
    title: 'Construction Materials',
    desc: 'Cement, Sand, Aggregates, TMT Bars, Bricks and Blocks',
    img: './images/collections/01-construction-materials.webp',
  },
  {
    num: '02',
    title: 'Paints & Waterproofing',
    desc: 'Interior & Exterior Paints, Primers, Putty, Protective Coatings',
    img: './images/collections/02-paints-waterproofing.webp',
  },
  {
    num: '03',
    title: 'Hardware & Tools',
    desc: 'Door Handles, Locks, Hinges, Fasteners, Construction Tools',
    img: './images/collections/03-hardware-tools.webp',
  },
  {
    num: '04',
    title: 'Electrical Solutions',
    desc: 'Wires & Cables, Switches, Sockets, Lighting, Distribution',
    img: './images/collections/04-electrical-solutions.webp',
  },
  {
    num: '05',
    title: 'Plumbing Solutions',
    desc: 'Pipes, Valves, Connectors, Water Supply, Drainage Products',
    img: './images/collections/05-plumbing-solutions.webp',
  },
  {
    num: '06',
    title: 'Flooring & Tiles',
    desc: 'Ceramic Tiles, Vitrified Tiles, Marble, Granite, Wooden Flooring',
    img: './images/collections/06-flooring-tiles.webp',
  },
  {
    num: '07',
    title: 'Ceiling Solutions',
    desc: 'False Ceiling, Gypsum Products, PVC Panels, Decorative Systems',
    img: './images/collections/07-ceiling-solutions.webp',
  },
  {
    num: '08',
    title: 'Bathroom Fittings',
    desc: 'Faucets, Showers, Washbasins, Sanitaryware, Accessories',
    img: './images/collections/08-bathroom-fittings.webp',
  },
  {
    num: '09',
    title: 'Interior Products',
    desc: 'Laminates, Decorative Panels, Plywood, Wall Finishes',
    img: './images/collections/09-interior-products.webp',
  },
  {
    num: '10',
    title: 'Exterior Products',
    desc: 'Cladding, Facade Materials, Exterior Coatings, Outdoor Tiles, Roofing',
    img: './images/collections/10-exterior-products.webp',
  },
];

export const SHOWCASE_DIVISIONS = [
  {
    key: 'paint',
    tab: 'Paints',
    label: 'A / PAINTS & COATINGS',
    heading: 'Colour Changes Everything.',
    desc: 'Architectural interior emulsions, weather-resistant exterior coatings, primers, and mineral finishes engineered for lasting colour fidelity.',
  },
  {
    key: 'hardware',
    tab: 'Hardware',
    label: 'B / HARDWARE & TOOLS',
    heading: 'Precision in Every Touch.',
    desc: 'Solid brass levers, concealed hinges, architectural locks, and site-grade fastening systems built for daily tactile permanence.',
  },
  {
    key: 'flooring',
    tab: 'Flooring',
    label: 'C / FLOORING & TILES',
    heading: 'The Foundation of Style.',
    desc: 'Large-format vitrified slabs, natural marble, granite, and engineered timber flooring that anchor every room.',
  },
  {
    key: 'electrical',
    tab: 'Electrical',
    label: 'D / ELECTRICAL SOLUTIONS',
    heading: 'Powering Possibilities.',
    desc: 'Flame-retardant cabling, minimalist modular switchgear, and architectural lighting systems engineered for safety.',
  },
  {
    key: 'plumbing',
    tab: 'Plumbing',
    label: 'E / PLUMBING SOLUTIONS',
    heading: 'Engineered to Flow.',
    desc: 'High-pressure supply piping, precision valves, and acoustic drainage networks concealed cleanly behind every wall.',
  },
  {
    key: 'bathroom',
    tab: 'Bathroom',
    label: 'F / BATHROOM FITTINGS',
    heading: 'Everyday Luxury.',
    desc: 'Sculptural faucets, thermostatic rain showers, and monolithic sanitaryware crafted for serene daily rituals.',
  },
];

export const SERVICES = [
  {
    num: '01',
    title: 'Residential Construction',
    desc: 'Bespoke private residences built with structural precision from excavation to handover.',
  },
  {
    num: '02',
    title: 'Commercial Construction',
    desc: 'High-specification offices, retail showrooms, and institutional spaces engineered for scale.',
  },
  {
    num: '03',
    title: 'Architectural Planning',
    desc: 'Spatial masterplanning, structural engineering drawings, and regulatory documentation.',
  },
  {
    num: '04',
    title: 'Interior Design',
    desc: 'Curated material palettes, bespoke joinery, lighting design, and acoustic spatial craft.',
  },
  {
    num: '05',
    title: 'Exterior Design',
    desc: 'Architectural facades, stone cladding, weatherproof envelopes, and landscape integration.',
  },
  {
    num: '06',
    title: 'Renovation and Remodeling',
    desc: 'Structural retrofitting, spatial reconfiguration, and contemporary finish upgrades.',
  },
  {
    num: '07',
    title: 'Turnkey Construction',
    desc: 'Single-point accountability combining architecture, procurement, execution, and finishing.',
  },
  {
    num: '08',
    title: 'Material Supply',
    desc: 'Direct site delivery of verified structural materials, finishes, and MEP systems.',
  },
];

export const PROCESS_STEPS = [
  {
    num: '01',
    title: 'Consultation',
    desc: 'Site assessment, scope alignment, and budget framework.',
  },
  {
    num: '02',
    title: 'Planning & Design',
    desc: 'Architectural blueprints, structural engineering, and 3D visualization.',
  },
  {
    num: '03',
    title: 'Material Selection',
    desc: 'Curated structural, MEP, and interior finishes from Skylark collections.',
  },
  {
    num: '04',
    title: 'Construction & Execution',
    desc: 'Disciplined site engineering, quality audits, and milestone tracking.',
  },
  {
    num: '05',
    title: 'Finishing & Handover',
    desc: 'Precision detailing, final commissioning, and turnkey delivery.',
  },
];

export const PROJECT_FILTERS = ['All Projects', 'Residential', 'Commercial', 'Interiors', 'Renovation'];

export const STATS = [
  { value: '35+', label: 'Projects Completed' },
  { value: '60+', label: 'Happy Clients' },
  { value: '6+', label: 'Operating in Cities' },
  { value: '15+', label: 'Years of Experience' },
];
