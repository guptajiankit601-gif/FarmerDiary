import { DiseaseCase } from './types';

export const DISEASE_CASES: DiseaseCase[] = [
  {
    id: 'dis_onion_purple_blotch',
    crop: 'Onion',
    diseaseName: 'Purple Blotch (Alternaria porri)',
    localName: 'करपा / जांभळा करपा (Karpa)',
    pathogenType: 'Fungal',
    severity: 'High',
    confidenceLevel: 'High',
    confidencePercent: 89,
    symptoms: [
      'Small sunken whitish lesions on leaves turning purplish-brown with concentric rings',
      'Yellow halo extending upward and downward from leaf lesions',
      'Premature leaf tip dieback reducing bulb sizing by 20–35%',
    ],
    possibleCauses: [
      'Prolonged morning dew and >75% relative humidity trapping spores on leaf blades',
      'Overhead sprinkler irrigation splashing fungal conidia between adjacent rows',
      'Excessive nitrogen top-dressing creating soft, susceptible foliage',
    ],
    immediateAction:
      'Stop overhead sprinkler irrigation immediately; switch to morning drip cycles and remove heavily infected outer tips.',
    organicTreatment:
      'Spray Trichoderma viride (5 g/L) + Neem oil 1500 ppm (3 ml/L) with silicon spreader in early morning.',
    chemicalTreatment:
      'Spray Mancozeb 75% WP (2.5 g/L) or Tebuconazole 25.9% EC (1 ml/L) in calm wind (<10 km/h).',
    preventionGuidance: [
      'Follow 3-year crop rotation with non-Allium crops like Maize or Soybean',
      'Maintain wider 15×10 cm spacing and raised beds for rapid drainage',
      'Dip seedlings in Carbendazim + Trichoderma slurry before transplanting',
    ],
    preHarvestIntervalDays: 14,
    estimatedYieldLossIfIgnored: '22% – 35% bulb weight loss',
    visualPattern: 'spots',
  },
  {
    id: 'dis_tomato_early_blight',
    crop: 'Tomato',
    diseaseName: 'Early Blight (Alternaria solani)',
    localName: 'अगेती झुलसा / लवकर येणारा करपा',
    pathogenType: 'Fungal',
    severity: 'Moderate',
    confidenceLevel: 'High',
    confidencePercent: 86,
    symptoms: [
      'Dark brown target-board concentric rings on older lower leaves first',
      'Yellowing around spots causing progressive lower defoliation',
      'Dark sunken leathery spots near stem end of developing fruits',
    ],
    possibleCauses: [
      'Warm humid days (24°C–29°C) followed by heavy overnight dew',
      'Soil splash onto lower leaves in unmulched furrows',
      'Infected previous-season crop debris left along field bunds',
    ],
    immediateAction:
      'Prune lowest 15 cm leaves touching soil/mulch and sanitize pruning shears between rows.',
    organicTreatment:
      'Bacillus subtilis foliar spray (5 ml/L) + Copper-based bio-fungicide every 7 days.',
    chemicalTreatment:
      'Azoxystrobin 23% SC (1 ml/L) or Chlorothalonil 75% WP (2 g/L); alternate mode of action next cycle.',
    preventionGuidance: [
      'Use silver-black plastic mulch and bamboo trellising to keep foliage off wet soil',
      'Irrigate strictly via drip in morning hours so leaves dry before dusk',
      'Apply balanced Potash (0:0:50) to strengthen cell walls during fruiting',
    ],
    preHarvestIntervalDays: 5,
    estimatedYieldLossIfIgnored: '18% – 28% marketable crate loss',
    visualPattern: 'rot',
  },
  {
    id: 'dis_wheat_yellow_rust',
    crop: 'Wheat',
    diseaseName: 'Yellow / Stripe Rust (Puccinia striiformis)',
    localName: 'पीला रतुआ (Peela Ratua)',
    pathogenType: 'Fungal',
    severity: 'High',
    confidenceLevel: 'High',
    confidencePercent: 91,
    symptoms: [
      'Bright yellow-orange pustules arranged in narrow parallel stripes along leaf veins',
      'Yellow powdery dust rubs off easily onto fingers when touched',
      'Spreads rapidly in cool, foggy morning pockets (10°C–18°C)',
    ],
    possibleCauses: [
      'Cool foggy mornings (8°C–16°C) with persistent leaf wetness',
      'Wind-borne uredospore drift from neighboring early-sown wheat fields',
      'Susceptible older wheat varieties grown in shaded poplar/bund edges',
    ],
    immediateAction:
      'Isolate infected hotspot patches and spray boundary buffer immediately to prevent wind-borne spore drift.',
    organicTreatment:
      'Wettable Sulphur 80% WDG (2 g/L) on initial mild border patches only.',
    chemicalTreatment:
      'Propiconazole 25% EC (1 ml/L) — 200 ml in 200 L water per acre; repeat after 15 days if cool fog persists.',
    preventionGuidance: [
      'Prefer rust-resistant varieties (HD-3086, DBW-187, WH-1105) next Rabi season',
      'Scout lower leaves twice weekly whenever morning fog lasts past 10 AM',
      'Avoid excessive urea top-dressing after tillering stage',
    ],
    preHarvestIntervalDays: 21,
    estimatedYieldLossIfIgnored: '30% – 50% grain shriveling',
    visualPattern: 'rust',
  },
  {
    id: 'dis_soybean_mosaic_low_conf',
    crop: 'Soybean',
    diseaseName: 'Possible Yellow Mosaic Virus OR Nitrogen/Iron Chlorosis',
    localName: 'पीला मोज़ेक / पोषक तत्व कमी (अनिश्चित)',
    pathogenType: 'Uncertain / Stress',
    severity: 'Moderate',
    confidenceLevel: 'Low',
    confidencePercent: 46,
    symptoms: [
      'Patchy pale-yellow mottling across upper trifoliate leaves',
      'Mild curling without clear necrotic rings or insect chewing marks',
      'Overlaps visually with zinc/iron deficiency and early whitefly-borne mosaic',
    ],
    possibleCauses: [
      'Whitefly (Bemisia tabaci) transmission of Mungbean Yellow Mosaic Virus (MYMV)',
      'Waterlogged black cotton soil locking out Iron (Fe) and Zinc uptake',
      'Low-resolution or backlit leaf photo hiding underside whitefly nymphs',
    ],
    immediateAction:
      'Do NOT spray heavy systemic fungicides yet—inspect leaf undersides for whiteflies and consult your nearest KVK agronomist before treatment.',
    organicTreatment:
      'If whiteflies are visible under leaves, install 8 yellow sticky traps/acre and spray Neem Oil 1500 ppm (3 ml/L) cautiously.',
    chemicalTreatment:
      'Hold chemical sprays until KVK/agronomy verification confirms viral vector vs micronutrient chlorosis (ZnSO4 / FeSO4).',
    preventionGuidance: [
      'Take close-up photo of both upper and lower leaf surfaces in diffused morning light',
      'Check field drainage furrows if yellowing sits in low-lying water pockets',
      'Consult KVK Toll-Free Kisan Call Centre (1800-180-1551) with leaf sample',
    ],
    preHarvestIntervalDays: 10,
    estimatedYieldLossIfIgnored: '12% – 25% pod fill reduction if viral',
    visualPattern: 'curl',
  },
  {
    id: 'dis_potato_late_blight',
    crop: 'Potato',
    diseaseName: 'Late Blight (Phytophthora infestans)',
    localName: 'पछेती झुलसा (Pachheti Jhulsa)',
    pathogenType: 'Fungal',
    severity: 'High',
    confidenceLevel: 'Medium',
    confidencePercent: 74,
    symptoms: [
      'Water-soaked dark green to black lesions along leaf margins',
      'White cottony fungal growth visible on leaf underside in morning dew',
      'Rapid blackening of stems and foul odor in severe patches',
    ],
    possibleCauses: [
      'Cool cloudy nights (10°C–16°C) with >85% humidity',
      'Infected seed tubers carrying latent mycelium',
      'Dense canopy retaining moisture after evening irrigation',
    ],
    immediateAction:
      'Stop irrigation for 3–4 days and inspect neighboring ridges for white underside sporulation.',
    organicTreatment:
      'Copper Hydroxide bio-protectant spray on healthy surrounding rows as a preventive barrier.',
    chemicalTreatment:
      'Cymoxanil 8% + Mancozeb 64% WP (2.5 g/L) or Metalaxyl-M + Mancozeb at first symptom appearance.',
    preventionGuidance: [
      'Use certified disease-free seed tubers and hill up soil ridges cleanly',
      'Avoid evening sprinkler irrigation during foggy winter weeks',
      'Destroy volunteer potato plants and cull piles near field borders',
    ],
    preHarvestIntervalDays: 14,
    estimatedYieldLossIfIgnored: '35% – 65% tuber rot risk',
    visualPattern: 'rot',
  },
  {
    id: 'dis_gram_pod_borer',
    crop: 'Gram',
    diseaseName: 'Gram Pod Borer (Helicoverpa armigera)',
    localName: 'चना इल्ली / फली छेदक',
    pathogenType: 'Pest',
    severity: 'Moderate',
    confidenceLevel: 'Medium',
    confidencePercent: 78,
    symptoms: [
      'Circular bore holes on green chickpea pods with hollowed-out seeds',
      'Greenish-brown caterpillars feeding on flowers and young pods',
      'White chewed leaf margins during early vegetative stage',
    ],
    possibleCauses: [
      'Mild winter temperatures (20°C–26°C) accelerating moth egg-laying at flowering',
      'Absence of bird perches and pheromone monitoring traps in the plot',
      'Delayed scouting past 50% pod formation stage',
    ],
    immediateAction:
      'Install 5 Helicoverpa pheromone traps and 15 T-shaped bird perches per acre immediately.',
    organicTreatment:
      'Spray HaNPV 250 LE/acre + Neem Seed Kernel Extract (5%) during evening hours.',
    chemicalTreatment:
      'Emamectin Benzoate 5% SG (0.4 g/L) or Chlorantraniliprole 18.5% SC (0.3 ml/L) if >2 larvae/meter row.',
    preventionGuidance: [
      'Deep summer ploughing to expose resting pupae to sunlight and birds',
      'Intercrop 1 row of Coriander or Marigold per 8 rows of Gram to attract beneficial insects',
      'Start pheromone trap monitoring from flower initiation stage',
    ],
    preHarvestIntervalDays: 7,
    estimatedYieldLossIfIgnored: '20% – 32% pod grain loss',
    visualPattern: 'bollworm',
  },
  {
    id: 'dis_garlic_stemphylium',
    crop: 'Garlic',
    diseaseName: 'Stemphylium Blight & Thrips Complex',
    localName: 'पत्ती झुलसा व थ्रिप्स',
    pathogenType: 'Fungal',
    severity: 'Medium' as 'Moderate',
    confidenceLevel: 'Low',
    confidencePercent: 52,
    symptoms: [
      'Silvery streaks combined with tan-orange tip necrosis on older leaves',
      'Tip drying progressing downward during dry-warm afternoon shifts',
      'Overlaps with early nitrogen deficiency and thrips rasping injury',
    ],
    possibleCauses: [
      'Thrips feeding wounds allowing Stemphylium spores to enter leaf tissue',
      'Alternating humid nights and dry windy afternoons',
      'Dense planting reducing air circulation between garlic leaves',
    ],
    immediateAction:
      'Tap 5 garlic shoots onto white paper to count thrips; verify with KVK before mixing fungicide + insecticide.',
    organicTreatment:
      'Blue sticky traps (12/acre) + Neem Oil 1500 ppm (3 ml/L) with sticker in calm morning.',
    chemicalTreatment:
      'Only after confirming thrips/blight threshold: Fipronil 5% SC (1.5 ml/L) + Mancozeb (2 g/L) separately.',
    preventionGuidance: [
      'Treat garlic cloves with Trichoderma before planting',
      'Maintain regular light drip intervals to prevent water-stress tip burn',
      'Consult KVK specialist if leaf yellowing lacks clear concentric lesions',
    ],
    preHarvestIntervalDays: 15,
    estimatedYieldLossIfIgnored: '15% – 25% clove size reduction',
    visualPattern: 'spots',
  },
];
