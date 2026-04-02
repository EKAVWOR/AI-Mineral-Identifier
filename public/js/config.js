/* ═══════════════════════════════════════════════════════════
   CONFIG — RRUFF mineral database + model / spectrum settings
   ═══════════════════════════════════════════════════════════ */

export const MINERALS = [
  {
    name:"Quartz",formula:"SiO₂",rruffId:"R040031",system:"Trigonal",
    color:"#d4c5a9",
    peaks:[[128,.35],[206,.55],[265,.30],[355,.20],[395,.25],[464,1]]
  },
  {
    name:"Calcite",formula:"CaCO₃",rruffId:"R040070",system:"Trigonal",
    color:"#f5f0e1",
    peaks:[[156,.40],[282,.55],[712,.35],[1087,1]]
  },
  {
    name:"Aragonite",formula:"CaCO₃",rruffId:"R040078",system:"Orthorhombic",
    color:"#e8e0d0",
    peaks:[[152,.50],[206,.45],[705,.40],[1085,1]]
  },
  {
    name:"Dolomite",formula:"CaMg(CO₃)₂",rruffId:"R040030",system:"Trigonal",
    color:"#e8dcc8",
    peaks:[[176,.40],[300,.50],[724,.35],[1098,1]]
  },
  {
    name:"Siderite",formula:"FeCO₃",rruffId:"R040034",system:"Trigonal",
    color:"#b8a88a",
    peaks:[[185,.35],[289,.50],[731,.30],[1090,1]]
  },
  {
    name:"Magnesite",formula:"MgCO₃",rruffId:"R040114",system:"Trigonal",
    color:"#e0d8c8",
    peaks:[[212,.35],[329,.45],[738,.30],[1094,1]]
  },
  {
    name:"Rhodochrosite",formula:"MnCO₃",rruffId:"R040113",system:"Trigonal",
    color:"#e8a0a0",
    peaks:[[183,.35],[289,.45],[724,.30],[1086,1]]
  },
  {
    name:"Gypsum",formula:"CaSO₄·2H₂O",rruffId:"R040029",system:"Monoclinic",
    color:"#ffffff",
    peaks:[[415,.30],[493,.35],[620,.25],[670,.20],[1008,1]]
  },
  {
    name:"Anhydrite",formula:"CaSO₄",rruffId:"R040038",system:"Orthorhombic",
    color:"#d8d0e0",
    peaks:[[417,.30],[500,.25],[611,.35],[629,.30],[1018,1]]
  },
  {
    name:"Barite",formula:"BaSO₄",rruffId:"R040036",system:"Orthorhombic",
    color:"#e0ddd5",
    peaks:[[453,.40],[462,.45],[617,.30],[648,.25],[988,1]]
  },
  {
    name:"Celestine",formula:"SrSO₄",rruffId:"R040040",system:"Orthorhombic",
    color:"#c8d8e8",
    peaks:[[453,.35],[620,.30],[1000,1]]
  },
  {
    name:"Pyrite",formula:"FeS₂",rruffId:"R050190",system:"Cubic",
    color:"#c5b358",
    peaks:[[344,.80],[379,1],[430,.30]]
  },
  {
    name:"Hematite",formula:"Fe₂O₃",rruffId:"R040024",system:"Trigonal",
    color:"#8b0000",
    peaks:[[225,.85],[245,.40],[293,1],[411,.55],[500,.30],[612,.50]]
  },
  {
    name:"Magnetite",formula:"Fe₃O₄",rruffId:"R040086",system:"Cubic",
    color:"#2a2a2a",
    peaks:[[306,.40],[540,.60],[670,1]]
  },
  {
    name:"Goethite",formula:"FeOOH",rruffId:"R040085",system:"Orthorhombic",
    color:"#8B6914",
    peaks:[[244,.40],[299,.50],[385,1],[480,.35],[550,.30]]
  },
  {
    name:"Rutile",formula:"TiO₂",rruffId:"R040049",system:"Tetragonal",
    color:"#8b4513",
    peaks:[[143,.40],[235,.25],[447,.85],[612,1]]
  },
  {
    name:"Anatase",formula:"TiO₂",rruffId:"R060277",system:"Tetragonal",
    color:"#4682B4",
    peaks:[[144,1],[197,.20],[399,.30],[513,.25],[519,.25],[639,.35]]
  },
  {
    name:"Fluorite",formula:"CaF₂",rruffId:"R040070",system:"Cubic",
    color:"#7b68ee",
    peaks:[[322,1]]
  },
  {
    name:"Apatite",formula:"Ca₅(PO₄)₃(OH,F,Cl)",rruffId:"R040098",system:"Hexagonal",
    color:"#90ee90",
    peaks:[[430,.30],[590,.25],[962,1],[1050,.35]]
  },
  {
    name:"Forsterite",formula:"Mg₂SiO₄",rruffId:"R040057",system:"Orthorhombic",
    color:"#6b8e23",
    peaks:[[305,.20],[430,.25],[545,.15],[824,.85],[856,1],[920,.40]]
  },
  {
    name:"Fayalite",formula:"Fe₂SiO₄",rruffId:"R040059",system:"Orthorhombic",
    color:"#556B2F",
    peaks:[[280,.20],[380,.25],[810,.90],[840,1]]
  },
  {
    name:"Garnet",formula:"Fe₃Al₂(SiO₄)₃",rruffId:"R040076",system:"Cubic",
    color:"#800020",
    peaks:[[350,.45],[480,.35],[560,.30],[630,.25],[870,.75],[920,1]]
  },
  {
    name:"Zircon",formula:"ZrSiO₄",rruffId:"R040063",system:"Tetragonal",
    color:"#DAA520",
    peaks:[[202,.25],[357,.35],[439,.40],[974,.80],[1008,1]]
  },
  {
    name:"Orthoclase",formula:"KAlSi₃O₈",rruffId:"R040055",system:"Monoclinic",
    color:"#f0d6b4",
    peaks:[[285,.40],[455,.70],[475,.65],[515,1]]
  },
  {
    name:"Albite",formula:"NaAlSi₃O₈",rruffId:"R040068",system:"Triclinic",
    color:"#e8e0d0",
    peaks:[[290,.45],[480,.80],[507,1]]
  },
  {
    name:"Muscovite",formula:"KAl₂(AlSi₃O₁₀)(OH)₂",rruffId:"R040104",system:"Monoclinic",
    color:"#C0B283",
    peaks:[[265,.40],[410,.60],[700,.50],[910,1]]
  },
  {
    name:"Talc",formula:"Mg₃Si₄O₁₀(OH)₂",rruffId:"R040060",system:"Monoclinic",
    color:"#b8c8b0",
    peaks:[[195,.60],[360,.50],[465,.40],[678,1]]
  },
  {
    name:"Diamond",formula:"C",rruffId:"R040009",system:"Cubic",
    color:"#E8E8E8",
    peaks:[[1332,1]]
  },
  {
    name:"Graphite",formula:"C",rruffId:"R040047",system:"Hexagonal",
    color:"#444444",
    peaks:[[1350,.60],[1580,1]]
  },
  {
    name:"Sulfur",formula:"S₈",rruffId:"R040135",system:"Orthorhombic",
    color:"#E8D44D",
    peaks:[[153,.40],[219,.85],[248,.45],[437,.50],[473,1]]
  }
];

export const SPECTRUM = {
  MIN:100, MAX:1650, LENGTH:256,
  get STEP(){ return (this.MAX - this.MIN) / (this.LENGTH - 1); }
};

export const MODEL = {
  SAMPLES_PER_MINERAL: 120,
  TRAIN_SPLIT:         0.80,
  EPOCHS:              35,
  BATCH_SIZE:          32,
  LEARNING_RATE:       0.001,
  CONV_FILTERS:        [32,64,128],
  CONV_KERNELS:        [7,5,3],
  DENSE_UNITS:         64,
  DROPOUT:             0.3
};

export const SYNTH = {
  NOISE_MIN:         0.02,
  NOISE_MAX:         0.06,
  PEAK_SHIFT_MAX:    5,
  PEAK_AMP_MIN:      0.70,
  PEAK_AMP_MAX:      1.30,
  FWHM_MIN:          8,
  FWHM_MAX:          20,
  MINOR_PEAK_DROP:   0.10,
  MINOR_PEAK_THRESH: 0.30
};