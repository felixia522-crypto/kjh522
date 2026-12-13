import type { ReadingPassage } from '../types';

export const CURATED_PASSAGES: ReadingPassage[] = [
  {
    id: 'antikythera-gears',
    title: 'Clockwork Beneath the Aegean',
    category: 'History of Science',
    difficulty: 'standard',
    readMinutes: 1,
    wordCount: 164,
    sourceNote: 'Adapted from Mediterranean archaeometry surveys',
    paragraphs: [
      'In 1900, sponge divers sheltering off the Greek island of Antikythera discovered a Roman shipwreck containing a shoebox-sized lump of corroded bronze initially mistaken for an ordinary astrolabe. Decades later, three-dimensional X-ray tomography revealed thirty interlocking bronze gears with triangular teeth, proving the second-century BCE artifact was actually a mechanical analog computer. Turning a single hand crank drove pointers that tracked the solar calendar, lunar phases, and the Moon’s variable speed along its elliptical orbit. Because the Moon accelerates near perigee and slows near apogee, Hellenistic artisans mounted a pin-and-slot coupling slightly off-center between two gears to reproduce this celestial anomaly mechanically, translating Hipparchus’s geometric astronomy into brass centuries before European clockmakers mastered comparable trains. Although bronze was routinely melted down in antiquity for coins and weapons, the surviving Antikythera mechanism demonstrates that Hellenistic workshops possessed both the theoretical mathematics and metalworking tolerances to model cosmic cycles—an engineering tradition underestimated for nearly two millennia.'
    ],
    questions: [
      {
        id: 'ak-1',
        type: 'Main Idea',
        prompt: 'Which statement best captures the central idea of the passage?',
        options: [
          'The Antikythera mechanism reveals that ancient Hellenistic engineers built sophisticated mechanical computers to model celestial motion.',
          'Roman sponge divers accidentally damaged the world’s oldest surviving astrolabe during a storm in 1900.',
          'European clockmakers of the Renaissance learned epicyclic gear design directly from Hipparchus’s manuscripts.',
          'Bronze scarcity in antiquity prevented Greek workshops from constructing accurate astronomical instruments.'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correct. The passage explains how X-ray tomography uncovered an ancient analog computer that modeled solar and lunar cycles with remarkable Hellenistic precision.',
          'Incorrect. The divers discovered the wreck in 1900, and scholars initially mistook the device for an astrolabe, not that divers damaged one.',
          'Incorrect. The passage states the mechanism preceded European clockmakers by centuries, not that Renaissance craftsmen learned directly from Hipparchus.',
          'Incorrect. Although bronze was often melted down later, the artifact proves Hellenistic workshops did build highly accurate instruments.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'the surviving Antikythera mechanism demonstrates that Hellenistic workshops possessed both the theoretical mathematics and metalworking tolerances to model cosmic cycles'
      },
      {
        id: 'ak-2',
        type: 'Detail',
        prompt: 'What physical feature inside the mechanism allowed it to account for the Moon’s changing apparent speed?',
        options: [
          'Thirty separate bronze pointers attached to the outer casing',
          'A pin-and-slot coupling mounted slightly off-center between two gears',
          'A dual-crank solar calendar calibrated to Roman ship cargo',
          'An internal liquid chamber that regulated friction near perigee'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorrect. Thirty is the number of interlocking bronze gears, not thirty outer pointers.',
          'Correct. The passage explicitly identifies an off-center pin-and-slot coupling between two gears as the component that replicated the Moon’s variable speed.',
          'Incorrect. The device was operated by turning a single hand crank.',
          'Incorrect. No liquid chamber is mentioned anywhere in the passage.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'Hellenistic artisans mounted a pin-and-slot coupling slightly off-center between two gears to reproduce this celestial anomaly mechanically'
      },
      {
        id: 'ak-3',
        type: 'Vocabulary',
        prompt: 'In the passage, the word "anomaly" most nearly refers to a:',
        options: [
          'catastrophic mechanical failure inside the bronze casing',
          'deliberate forgery added during salvage operations',
          'measurable departure from uniform circular motion',
          'misreading caused by early X-ray imaging'
        ],
        correctIndex: 2,
        optionExplanations: [
          'Incorrect. In astronomy and in this context, "anomaly" describes orbital behavior rather than damage or breakage.',
          'Incorrect. Nothing in the text suggests a forgery.',
          'Correct. The preceding clause notes that the Moon accelerates near perigee and slows near apogee along an ellipse, which is the "celestial anomaly" modeled by the gears.',
          'Incorrect. Three-dimensional X-ray tomography is credited with revealing the gears accurately.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'Because the Moon accelerates near perigee and slows near apogee, Hellenistic artisans mounted a pin-and-slot coupling slightly off-center between two gears to reproduce this celestial anomaly mechanically'
      },
      {
        id: 'ak-4',
        type: 'Inference',
        prompt: 'What can most reasonably be inferred from the note that bronze was routinely melted down in antiquity?',
        options: [
          'The Antikythera mechanism was probably the only bronze object made in Greece.',
          'Similar ancient mechanical devices may have existed but were lost when their metal was reused.',
          'Hellenistic metalworkers preferred carving stone astrolabes over casting bronze gears.',
          'Written treatises about gear trains were burned at the same time bronze was melted.'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorrect. Recycling explains scarcity of survivors rather than proving only one device was ever built.',
          'Correct. Because bronze was routinely melted down for coins and weapons, comparable instruments could easily have vanished before reaching modern archaeologists.',
          'Incorrect. The passage highlights bronze gear-making as a real Hellenistic engineering tradition.',
          'Incorrect. The passage mentions bronze melting without claiming manuscripts were burned.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'Although bronze was routinely melted down in antiquity for coins and weapons, the surviving Antikythera mechanism demonstrates that Hellenistic workshops possessed both the theoretical mathematics and metalworking tolerances to model cosmic cycles'
      },
      {
        id: 'ak-5',
        type: 'Purpose',
        prompt: 'Why does the author mention "thirty interlocking bronze gears with triangular teeth"?',
        options: [
          'To contrast modern tomographic imaging with underwater photography',
          'To show the intricate internal evidence that proved the object was more than a simple astrolabe',
          'To argue that triangular teeth are superior to modern gear profiles',
          'To indicate that the shipwreck occurred during a Roman naval battle'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorrect. Underwater photography is not compared here.',
          'Correct. Those X-ray findings proved the corroded bronze lump was a sophisticated mechanical analog computer rather than an ordinary astrolabe.',
          'Incorrect. The passage never compares ancient triangle teeth to modern gear shapes.',
          'Incorrect. The gear geometry illustrates engineering precision, not a naval battle.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'three-dimensional X-ray tomography revealed thirty interlocking bronze gears with triangular teeth, proving the second-century BCE artifact was actually a mechanical analog computer.'
      }
    ]
  },
  {
    id: 'deep-sea-bioluminescence',
    title: 'Signals in the Midnight Zone',
    category: 'Marine Biology',
    difficulty: 'foundational',
    readMinutes: 1,
    wordCount: 155,
    sourceNote: 'Adapted from pelagic ecology field notes',
    paragraphs: [
      'Below two hundred meters of ocean surface, sunlight fades so rapidly that photosynthesis ceases, yet low-light submersibles reveal that over three-quarters of open-water animals generate their own light through bioluminescence, a reaction in which the enzyme luciferase oxidizes a compound called luciferin. Unlike incandescent bulbs that waste energy as heat, this reaction emits cold blue-green photons near 475 nanometers—wavelengths that travel farther through clear seawater than red or yellow light, which explains why most deep-sea fish have eyes tuned to blue and remain functionally blind to red. Predatory dragonfish exploit this blind spot with suborbital photophores that project narrow beams of far-red light, illuminating nearby crustaceans like a covert sniper scope without alerting prey or rivals. Meanwhile, hatchetfish use bioluminescence defensively through counterillumination, lining their bellies with downward-facing photophores calibrated to match faint overhead sunlight and erase their dark silhouettes from hunters below.'
    ],
    questions: [
      {
        id: 'db-1',
        type: 'Detail',
        prompt: 'According to the passage, what is the chemical role of luciferase in bioluminescence?',
        options: [
          'It absorbs stray red photons from deep-sea currents.',
          'It acts as an enzyme that oxidizes luciferin to produce light.',
          'It stores solar energy collected near the ocean surface.',
          'It coats the eyes of hatchetfish to improve night vision.'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorrect. The passage does not describe luciferase absorbing red photons.',
          'Correct. The opening sentence defines bioluminescence as a reaction in which the enzyme luciferase oxidizes luciferin.',
          'Incorrect. Bioluminescence is produced chemically by organisms, not by storing sunlight.',
          'Incorrect. Hatchetfish use belly photophores for camouflage, not luciferase eye coatings.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'a reaction in which the enzyme luciferase oxidizes a compound called luciferin.'
      },
      {
        id: 'db-2',
        type: 'Detail',
        prompt: 'Why is blue-green light predominant among open-ocean bioluminescent species?',
        options: [
          'Blue-green photons generate more heat than red or yellow light.',
          'Crustaceans prefer gathering around blue-green photophores.',
          'Blue-green wavelengths travel farther through clear seawater than red or yellow light.',
          'Luciferin cannot react chemically above 475 nanometers.'
        ],
        correctIndex: 2,
        optionExplanations: [
          'Incorrect. The passage notes that bioluminescent reactions emit cold photons without wasting energy as heat.',
          'Incorrect. Crustaceans are preyed upon by dragonfish; they are not described as seeking out blue-green light.',
          'Correct. The passage states that wavelengths near 475 nanometers travel farther through clear seawater than red or yellow light.',
          'Incorrect. Dragonfish emit far-red light too, showing other wavelengths are biologically produced.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'wavelengths that travel farther through clear seawater than red or yellow light'
      },
      {
        id: 'db-3',
        type: 'Inference',
        prompt: 'How does the dragonfish’s suborbital photophore give it an advantage over typical deep-sea predators?',
        options: [
          'It lets the dragonfish spot prey using a wavelength that most deep-sea animals cannot perceive.',
          'It blinds upward-looking hatchetfish by flooding the ocean with bright white light.',
          'It produces a glowing decoy cloud that distracts larger predators.',
          'It restarts photosynthesis in the twilight zone below two hundred meters.'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correct. Since most deep-sea fish and prey have eyes tuned to blue and are blind to red, the dragonfish can illuminate crustaceans covertly.',
          'Incorrect. Dragonfish emit narrow beams of far-red light, not bright white light.',
          'Incorrect. Decoy clouds are not mentioned in this passage.',
          'Incorrect. The passage notes photosynthesis ceases below two hundred meters.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'Predatory dragonfish exploit this blind spot with suborbital photophores that project narrow beams of far-red light, illuminating nearby crustaceans like a covert sniper scope without alerting prey or rivals.'
      },
      {
        id: 'db-4',
        type: 'Vocabulary',
        prompt: 'In the passage, "covert" most nearly means:',
        options: [
          'unusually bright',
          'hidden from detection',
          'chemically unstable',
          'temporarily blinded'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorrect. The dragonfish’s beam works because prey and rivals cannot see it, not because it looks bright to them.',
          'Correct. Because prey and rivals are blind to far-red light, the beam functions secretly without alerting them.',
          'Incorrect. Chemical instability is not implied.',
          'Incorrect. "Covert" modifies "sniper scope," describing stealth rather than blindness.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'illuminating nearby crustaceans like a covert sniper scope without alerting prey or rivals.'
      },
      {
        id: 'db-5',
        type: 'Purpose',
        prompt: 'Why does the author include the hatchetfish example at the end of the passage?',
        options: [
          'To show that bioluminescence can also conceal an animal rather than just help predators hunt',
          'To prove that counterillumination consumes less energy than swimming rapidly',
          'To argue that hatchetfish evolved earlier than dragonfish',
          'To illustrate how upward-looking hunters generate red light'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correct. After describing predatory lighting in dragonfish, the author closes with hatchetfish using downward light defensively to erase their silhouettes.',
          'Incorrect. Energy expenditure relative to swimming is never discussed.',
          'Incorrect. No evolutionary timeline comparing hatchetfish and dragonfish is presented.',
          'Incorrect. The hatchetfish uses belly photophores to hide from hunters below, not to hunt with red light.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'hatchetfish use bioluminescence defensively through counterillumination, lining their bellies with downward-facing photophores calibrated to match faint overhead sunlight and erase their dark silhouettes from hunters below.'
      }
    ]
  },
  {
    id: 'urban-albedo',
    title: 'The Reflective City Canopy',
    category: 'Climate & Urbanism',
    difficulty: 'analytical',
    readMinutes: 1,
    wordCount: 162,
    sourceNote: 'Adapted from urban climatology reviews',
    paragraphs: [
      'Thermal satellite images of major cities on summer afternoons consistently reveal urban heat islands—pockets where dark asphalt boulevards and tar roofs run ten to fifteen degrees Celsius warmer than surrounding woodlands because low-albedo materials absorb shortwave sunlight and re-emit it long after sunset. Climatologists measure albedo from zero, a surface absorbing all sunlight, to one, a flawless mirror; freshly paved asphalt sits near 0.05, retaining roughly ninety-five percent of incoming solar energy, whereas pale elastomeric roof coatings reflect sixty to eighty percent back skyward. Yet raising urban reflectivity requires careful geometry: coating narrow street corridors with bright sealants can bounce solar rays horizontally onto adjacent brick facades and shaded sidewalks, elevating thermal discomfort at pedestrian eye level even as pavement temperatures fall. Consequently, planners pair high-albedo rooftops on broad warehouses—which bounce radiation straight into space—with shade trees that cool streetscapes through evapotranspiration while avoiding winter heating penalties in colder latitudes.'
    ],
    questions: [
      {
        id: 'ua-1',
        type: 'Detail',
        prompt: 'Based on the passage, what does an albedo value of 0.05 indicate about freshly paved asphalt?',
        options: [
          'It reflects 95 percent of incoming solar radiation back into space.',
          'It retains roughly 95 percent of the solar energy that strikes it.',
          'It cools down faster after sunset than surrounding woodlands.',
          'It radiates five percent more heat than an elastomeric roof coating.'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorrect. An albedo of 0.05 means only 5 percent is reflected, not 95 percent.',
          'Correct. The passage explicitly states that freshly paved asphalt sits near 0.05, retaining roughly ninety-five percent of incoming solar energy.',
          'Incorrect. Dark materials re-emit absorbed sunlight long after sunset.',
          'Incorrect. That comparison does not match the definition of albedo given in the passage.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'freshly paved asphalt sits near 0.05, retaining roughly ninety-five percent of incoming solar energy'
      },
      {
        id: 'ua-2',
        type: 'Inference',
        prompt: 'Why do planners distinguish between broad warehouse rooftops and narrow street corridors when applying reflective coatings?',
        options: [
          'Rooftops bounce sunlight straight upward, whereas reflective street coatings in narrow corridors can redirect heat onto nearby walls and pedestrians.',
          'Elastomeric coatings peel off asphalt streets when exposed to summer traffic.',
          'Narrow street corridors naturally possess higher albedo values than pale roofs.',
          'Warehouse roofs are already shaded by street trees throughout the afternoon.'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correct. Coating narrow street corridors can bounce solar rays horizontally onto adjacent facades and sidewalks, increasing eye-level heat discomfort.',
          'Incorrect. Mechanical wear from traffic is not mentioned as the reason.',
          'Incorrect. Asphalt streets have very low albedo (~0.05).',
          'Incorrect. Shade trees are paired at street level, whereas broad rooftops are exposed to the sky.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'coating narrow street corridors with bright sealants can bounce solar rays horizontally onto adjacent brick facades and shaded sidewalks, elevating thermal discomfort at pedestrian eye level'
      },
      {
        id: 'ua-3',
        type: 'Vocabulary',
        prompt: 'In the final sentence, "winter heating penalties" most likely refers to:',
        options: [
          'municipal fines levied on warehouse owners who fail to insulate roofs',
          'extra heating demand caused when reflective surfaces bounce away helpful winter sunlight',
          'structural cracks formed when elastomeric sealants freeze',
          'loss of tree canopy during autumn months'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorrect. "Penalties" refers to an energy trade-off in colder latitudes, not legal fines.',
          'Correct. In colder latitudes, reflecting sunlight year-round reduces passive solar warming during winter months.',
          'Incorrect. Freeze damage to sealants is not mentioned.',
          'Incorrect. Autumn leaf loss is unrelated to the albedo trade-off described.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'while avoiding winter heating penalties in colder latitudes.'
      },
      {
        id: 'ua-4',
        type: 'Main Idea',
        prompt: 'Which choice best summarizes the author’s overall perspective on high-albedo urban materials?',
        options: [
          'They should replace urban tree planting programs because pale roofs reflect up to 80 percent of sunlight.',
          'They are ineffective in major cities because woodlands are too far from downtown boulevards.',
          'They are effective cooling tools when targeted to rooftops alongside street-level shade trees and climate context.',
          'They only function reliably in colder latitudes with narrow brick streets.'
        ],
        correctIndex: 2,
        optionExplanations: [
          'Incorrect. The passage explains planners pair high-albedo rooftops with shade trees rather than replacing them.',
          'Incorrect. Woodlands are mentioned only as a thermal baseline in satellite images.',
          'Correct. The passage balances the cooling value of reflective roofs with street-canyon geometry, tree evapotranspiration, and winter trade-offs.',
          'Incorrect. Colder latitudes are noted as a caution regarding winter heating penalties.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'planners pair high-albedo rooftops on broad warehouses—which bounce radiation straight into space—with shade trees that cool streetscapes through evapotranspiration'
      },
      {
        id: 'ua-5',
        type: 'Purpose',
        prompt: 'Why does the author note that dark materials "re-emit it long after sunset"?',
        options: [
          'To explain why urban heat islands stay warm well into the evening after peak daylight',
          'To argue that satellite thermal images are inaccurate during summer afternoons',
          'To prove that woodlands absorb more shortwave radiation than asphalt',
          'To contrast vehicle exhaust with evapotranspiration from trees'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correct. Absorbing shortwave sunlight and releasing it slowly explains why cities remain elevated in temperature even after the sun goes down.',
          'Incorrect. Satellite imagery is cited as consistent evidence of the heat island effect.',
          'Incorrect. Woodlands run 10 to 15 degrees cooler than dark asphalt.',
          'Incorrect. Vehicle exhaust is not mentioned in this passage.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'low-albedo materials absorb shortwave sunlight and re-emit it long after sunset.'
      }
    ]
  },
  {
    id: 'polynesian-wayfinding',
    title: 'Reading the Swells of the Pacific',
    category: 'Anthropology & Navigation',
    difficulty: 'standard',
    readMinutes: 1,
    wordCount: 158,
    sourceNote: 'Adapted from Pacific maritime ethnography',
    paragraphs: [
      'Long before magnetic compasses reached European shipyards, Polynesian navigators guided double-hulled voyaging canoes across thousands of kilometers of open Pacific Ocean through non-instrument wayfinding, an empirical discipline rooted in night watches and acute bodily attention to sea motion. Central to this practice is the star compass, a mental horizon divided into directional houses where stars rise and set; because each star drifts steadily westward, a navigator tracks a sequence of stars along the same path rather than fixating on a single point. When storm clouds obscure the sky, the navigator turns to the hull itself, distinguishing up to four overlapping deep-ocean swell trains through subtle pitch and roll to detect unseen islands whose underwater slopes refract and rebound passing swells dozens of kilometers away. By day, homing seabirds returning to island roosts at dusk and faint green hues beneath cumulus clouds—reflected upward from shallow turquoise lagoons—confirm that traditional wayfinding was a portable environmental science encoded in memory.'
    ],
    questions: [
      {
        id: 'pw-1',
        type: 'Detail',
        prompt: 'According to the passage, why do wayfinders track a sequence of rising or setting stars instead of relying on a single star?',
        options: [
          'Only one star in the Pacific sky aligns with deep-ocean swells.',
          'Each star drifts steadily westward across the night sky.',
          'The star compass can only store four directional houses at once.',
          'Double-hulled canoes spin continuously during night watches.'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorrect. Multiple stars rise and set along directional houses on the mental horizon.',
          'Correct. The passage states that because each star drifts steadily westward, navigators follow a sequence of stars along the same directional path.',
          'Incorrect. Four refers to overlapping deep-ocean swell trains, not star houses.',
          'Incorrect. Canoe spinning is not mentioned.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'because each star drifts steadily westward, a navigator tracks a sequence of stars along the same path rather than fixating on a single point.'
      },
      {
        id: 'pw-2',
        type: 'Detail',
        prompt: 'What physical interaction allows a navigator to sense an unseen island through ocean swells?',
        options: [
          'Trade winds stop blowing within two miles of a coral lagoon.',
          'Underwater slopes refract and rebound passing deep-ocean swells.',
          'Volcanic islands warm the ocean surface, halting storm clouds.',
          'Double-hulled canoes amplify local wind waves against the horizon.'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorrect. Trade wind reversal is not mentioned.',
          'Correct. The passage explains that unseen islands’ underwater slopes refract and rebound passing swells, creating subtle pitch and roll felt inside the hull.',
          'Incorrect. Surface warming is not discussed.',
          'Incorrect. The navigator distinguishes overlapping deep-ocean swell trains, not amplified wind waves.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'detect unseen islands whose underwater slopes refract and rebound passing swells dozens of kilometers away.'
      },
      {
        id: 'pw-3',
        type: 'Vocabulary',
        prompt: 'In the context of the passage, the word "empirical" indicates that wayfinding was based on:',
        options: [
          'systematic observation and sensory experience rather than guesswork',
          'written European navigation manuals translated into chants',
          'magnetic compasses concealed beneath the canoe hull',
          'luck and unpredictable ocean currents'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correct. Throughout the passage, wayfinding relies on measurable observation of star paths, swell refraction, seabirds, and cloud reflections.',
          'Incorrect. Wayfinding preceded magnetic compasses in European shipyards.',
          'Incorrect. It is explicitly described as "non-instrument wayfinding."',
          'Incorrect. The closing line reinforces that it was a portable environmental science, not luck.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'non-instrument wayfinding, an empirical discipline rooted in night watches and acute bodily attention to sea motion.'
      },
      {
        id: 'pw-4',
        type: 'Inference',
        prompt: 'What does a faint green hue on the underside of cumulus clouds indicate to a wayfinder?',
        options: [
          'An approaching storm likely to obscure the star compass',
          'A shallow coral lagoon reflecting light upward from below the horizon',
          'A dense flock of seabirds foraging over deep water',
          'A rising star house along the western horizon'
        ],
        correctIndex: 1,
        optionExplanations: [
          'Incorrect. Storm clouds obscure the sky, whereas green underlighting is a daytime sign of shallow water.',
          'Correct. The passage states that faint green hues beneath cumulus clouds are reflected upward from shallow turquoise lagoons.',
          'Incorrect. Seabirds are a separate daytime indicator returning to roosts at dusk.',
          'Incorrect. Star houses are tracked at night, not via daytime cloud hues.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'faint green hues beneath cumulus clouds—reflected upward from shallow turquoise lagoons'
      },
      {
        id: 'pw-5',
        type: 'Purpose',
        prompt: 'Why does the author conclude by calling wayfinding "a portable environmental science encoded in memory"?',
        options: [
          'To emphasize that traditional navigation combined rigorous natural observation into a reliable system',
          'To argue that oral memory is less accurate than European sextants',
          'To explain why double-hulled canoes required four separate navigators',
          'To show that lagoon reflections only work during winter storms'
        ],
        correctIndex: 0,
        optionExplanations: [
          'Correct. The closing phrase unifies star tracking, swell reading, bird flight, and cloud reflection as disciplined environmental science.',
          'Incorrect. The passage presents memorized wayfinding as remarkably effective across thousands of kilometers.',
          'Incorrect. Four refers to swell trains, not four navigators.',
          'Incorrect. Lagoon reflections are daytime cues, not winter storm phenomena.'
        ],
        evidenceParagraphIndex: 0,
        evidenceQuote: 'confirm that traditional wayfinding was a portable environmental science encoded in memory.'
      }
    ]
  }
];
