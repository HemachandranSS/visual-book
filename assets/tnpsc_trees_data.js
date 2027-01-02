/* TNPSC syllabus topic trees — aligned to recent notification annexures */
(function () {
    var APTITUDE = {
        summary: "Unit I: Aptitude (15 Questions)",
        clusters: [{
            tree: [
                ["Arithmetic", "Simplification", "Percentage", "HCF", "LCM", "Ratio and proportion"],
                ["Commercial maths", "Simple interest", "Compound interest"],
                ["Mensuration & work", "Area", "Volume", "Time and work"],
            ],
        }],
    };
    var REASONING = {
        summary: "Unit II: Reasoning (10 Questions)",
        clusters: [{
            tree: [
                ["Logical reasoning"],
                ["Puzzles"],
                ["Dice"],
                ["Visual reasoning"],
                ["Alpha numeric reasoning"],
                ["Number series"],
            ],
        }],
    };

    var G4_GS_UNITS = [
        {
            summary: "Unit I: General Science (5 Questions)",
            clusters: [{
                tree: [
                    ["Nature of universe", "Measurement of physical quantities", "Laws of motion", "Force, pressure, energy"],
                    ["Applied physics", "Mechanics", "Electricity and magnetism", "Light", "Sound", "Heat", "Nuclear physics — daily-life applications"],
                    ["Chemistry", "Elements and compounds", "Acids, bases, salts", "Petroleum products", "Fertilizers and pesticides", "Metallurgy", "Food adulterants"],
                    ["Life science", "Classification of organisms", "Evolution", "Genetics", "Physiology", "Nutrition", "Health, hygiene, human diseases"],
                    ["Environment", "Environmental science"],
                    ["Current", "Latest inventions in S&T", "Current affairs"],
                ],
            }],
        },
        {
            summary: "Unit II: Geography (5 Questions)",
            clusters: [{
                tree: [
                    ["Earth", "Location", "Physical features", "Monsoon, rainfall, weather and climate"],
                    ["Resources", "Water resources and rivers", "Soil, minerals, natural resources", "Forest and wildlife", "Agriculture pattern"],
                    ["Human & economic", "Transport", "Communication", "Population density and distribution (TN and India)"],
                    ["Risks & environment", "Calamities", "Disaster management", "Environment", "Climate change", "Geographical landmarks"],
                    ["Current affairs"],
                ],
            }],
        },
        {
            summary: "Unit III: History, Culture & National Movement (10 Questions)",
            clusters: [{
                tree: [
                    ["Ancient & medieval", "Indus Valley Civilization", "Guptas", "Delhi Sultans", "Mughals", "Marathas", "South Indian history"],
                    ["National movement", "National renaissance", "Early uprisings", "Indian National Congress", "Leaders: Ambedkar, Bhagat Singh, Bharathiar, VOC, Periyar, Nehru, Tagore, Kamarajar, Gandhi, Azad, Rajaji, Bose, Muthulakshmi Ammaiyar, Muvalur Ramamirtham, others"],
                    ["Agitation in TN", "Modes of agitation and movements"],
                    ["Culture", "Characteristics of Indian culture", "Unity in diversity — race, language, custom", "India as a secular state"],
                ],
            }],
        },
        {
            summary: "Unit IV: Indian Polity (15 Questions)",
            clusters: [{
                tree: [
                    ["Constitution", "Preamble", "Salient features", "Union, State, Union Territory"],
                    ["Rights & duties", "Citizenship", "Fundamental Rights", "Fundamental Duties", "Directive Principles of State Policy"],
                    ["Executive & legislature", "Union Executive and Legislature", "State Executive and Legislature", "Local governments", "Panchayat Raj"],
                    ["Federalism & institutions", "Centre–State relations", "Elections", "Judiciary", "Rule of law"],
                    ["Governance themes", "Corruption and anti-corruption", "Lokpal and Lokayukta", "RTI", "Women empowerment", "Consumer forums", "Human Rights Charter"],
                    ["Political system", "Parties and political system in TN and India", "Current affairs"],
                ],
            }],
        },
        {
            summary: "Unit V: Indian Economy & TN Development (20 Questions)",
            clusters: [{
                tree: [
                    ["Indian economy", "Nature of economy", "Five-year plans", "Planning Commission and NITI Aayog"],
                    ["Fiscal themes", "Revenue sources", "RBI", "Finance Commission", "Union–State resource sharing", "GST"],
                    ["Sectors", "Employment", "Land reforms and agriculture", "S&T in agriculture", "Industrial growth", "Rural welfare programmes"],
                    ["Social issues", "Population", "Education", "Health", "Employment", "Poverty"],
                    ["Tamil Nadu", "Social justice and harmony", "Education and health systems", "Geography and economic growth", "Government welfare schemes", "Current socio-economic issues", "Current affairs"],
                ],
            }],
        },
        {
            summary: "Unit VI: Tamil Nadu Heritage & Movements (20 Questions)",
            clusters: [{
                tree: [
                    ["Tamil society & literature", "Archaeological discoveries", "Literature from Sangam to contemporary times"],
                    ["Thirukkural", "Secular literature", "Everyday relevance", "Impact on humanity", "Universal values", "Socio-politico-economic affairs", "Philosophical content"],
                    ["Freedom struggle", "Early agitations against British rule", "Role of women"],
                    ["Reform movements", "Social reformers", "Social reform movements", "Social transformation of Tamil Nadu"],
                ],
            }],
        },
    ];

    var G1_PRELIMS_GS = [
        {
            summary: "Unit I: General Science (10 Questions)",
            clusters: [{
                tree: [
                    ["Scientific temper", "Reasoning power", "Conceptual vs rote learning", "Science as tool for past, present, future"],
                    ["Physical science", "Nature of universe", "Mechanics", "Matter, force, motion, energy", "Electricity, magnetism, light, sound, heat", "Nuclear physics, laser, electronics, communications"],
                    ["Chemistry & materials", "Elements and compounds", "Acids, bases, salts", "Petroleum, fertilizers, pesticides"],
                    ["Biology & environment", "Life science concepts", "Classification, evolution, genetics", "Physiology, nutrition, health, diseases", "Environment and ecology"],
                    ["Current", "Latest S&T inventions", "Current affairs"],
                ],
            }],
        },
        {
            summary: "Unit II: Geography of India (10 Questions)",
            clusters: [{
                tree: [
                    ["Physical", "Location", "Physical features", "Monsoon, rainfall, climate"],
                    ["Resources & economy", "Water and rivers", "Soils, minerals, natural resources", "Forest and wildlife", "Agricultural pattern", "Transport and communication"],
                    ["Social geography", "Population density and distribution", "Races, linguistic groups, major tribes"],
                    ["Disasters & climate", "Natural calamities", "Disaster management", "Pollution — causes and prevention", "Climate change", "Green energy", "Landmarks"],
                    ["Current affairs"],
                ],
            }],
        },
        {
            summary: "Unit III: India History, Culture & National Movement (25 Questions)",
            clusters: [{
                tree: [
                    ["History arcs", "IVC", "Guptas, Sultans, Mughals, Marathas", "Vijayanagara and Bahmani", "South Indian history", "Socio-cultural continuity"],
                    ["Freedom struggle", "National renaissance", "Early uprisings", "INC", "Leaders and modes of agitation", "Satyagraha and militant movements", "Communalism and Partition"],
                    ["Culture", "Indian culture", "Unity in diversity", "Secular state", "Social harmony"],
                    ["Personalities & news", "Arts, science, literature, philosophy", "National symbols", "Sports, books, places in news", "Current affairs"],
                ],
            }],
        },
        {
            summary: "Unit IV: Indian Polity (40 Questions)",
            clusters: [{
                tree: [
                    ["Constitutional frame", "Constitution", "Preamble", "Salient features", "Union, State, UT"],
                    ["Rights", "Citizenship", "Fundamental Rights, Duties, DPSP"],
                    ["Government", "Union and State executive and legislature", "Local government and Panchayat Raj"],
                    ["Federal & electoral", "Federal spirit", "Centre–State relations", "Elections", "Judiciary", "Rule of law"],
                    ["Accountability", "Corruption", "Anti-corruption", "Lokpal, Lokayukta", "RTI", "Women", "Consumer protection", "Human rights"],
                    ["Party system & current affairs"],
                ],
            }],
        },
        {
            summary: "Unit V: Indian Economy & TN Development (50 Questions)",
            clusters: [{
                tree: [
                    ["Macro", "Nature of Indian economy", "Five-year plans", "Planning Commission and NITI Aayog"],
                    ["Fiscal", "Revenue", "RBI", "Fiscal and monetary policy", "Finance Commission", "Resource sharing", "GST"],
                    ["Sectors & welfare", "Employment", "Land reforms and agriculture", "S&T in agriculture", "Industrial growth", "Rural programmes", "Population, education, health, poverty"],
                    ["Tamil Nadu focus", "HD indicators vs India", "Social reform movements", "Parties and welfare schemes", "Reservation rationale", "Economic trends", "Social justice and harmony", "E-governance", "Public delivery issues"],
                    ["Current socio-economic issues and affairs"],
                ],
            }],
        },
        {
            summary: "Unit VI: TN History, Culture & Movements (40 Questions)",
            clusters: [{
                tree: [
                    ["Tamil society", "Archaeology", "Tamil literature through ages"],
                    ["Thirukkural", "Secular literature", "Everyday life", "Humanity", "Universal values", "Socio-politico-economic relevance", "Philosophy"],
                    ["Freedom", "TN in freedom struggle", "Women in struggle"],
                    ["Movements", "Justice Party", "Rationalism", "Self Respect", "Dravidian movement", "Periyar and Anna"],
                ],
            }],
        },
    ];

    var G2_PRELIMS_GS = G1_PRELIMS_GS.map(function (u) {
        return {
            summary: u.summary.replace(/\(10 Questions\)/, "(5 Q)").replace(/\(25 Questions\)/, "(10 Q)").replace(/\(40 Questions\)/, "(15 Q)").replace(/\(50 Questions\)/, "(20 Q)").replace(/\(40 Questions\)/, "(20 Q)"),
            clusters: u.clusters,
        };
    });
    G2_PRELIMS_GS[0].summary = "Unit I: General Science (5 Questions)";
    G2_PRELIMS_GS[1].summary = "Unit II: Geography of India (5 Questions)";
    G2_PRELIMS_GS[2].summary = "Unit III: History, Culture & National Movement (10 Questions)";
    G2_PRELIMS_GS[3].summary = "Unit IV: Indian Polity (15 Questions)";
    G2_PRELIMS_GS[4].summary = "Unit V: Indian Economy & TN Development (20 Questions)";
    G2_PRELIMS_GS[5].summary = "Unit VI: TN History, Culture & Movements (20 Questions)";

    window.TNPSC_SYLLABUS_TREES = {
        group1: {
            label: "Group 1",
            blocks: [
                {
                    id: "g1-prelims",
                    label: "Prelims",
                    parts: [
                        { partTitle: "General Studies (175 Q)", branches: G1_PRELIMS_GS },
                        { partTitle: "Aptitude & Mental Ability (25 Q)", branches: [APTITUDE, REASONING] },
                    ],
                },
                {
                    id: "g1-mains-1",
                    label: "Mains GS I",
                    parts: [{
                        partTitle: "Paper II — General Studies I (250 marks)",
                        branches: [
                            { summary: "Unit I: Modern India & Culture (100)", clusters: [{ tree: [["European expansion and British rule", "1857 and early revolts", "INC phases", "Leaders and TN role", "Partition", "Post-1947", "Renaissance and reform", "Justice Party lineage", "Culture and unity"]] }] },
                            { summary: "Unit II: Social Issues (100)", clusters: [{ tree: [["Population and education", "Women and sanitation", "Child labour and abuse", "Violence and minorities", "Human rights", "Regional disparities", "Health policy", "Current affairs"]] }] },
                            { summary: "Unit III: Ethics & Integrity (50)", clusters: [{ tree: [["Ethics and Thirukkural", "Attitude and moral judgement", "Public administration ethics", "RTI, corruption, citizen charter"]] }] },
                        ],
                    }],
                },
                {
                    id: "g1-mains-2",
                    label: "Mains GS II",
                    parts: [{
                        partTitle: "Paper III — General Studies II (250 marks)",
                        branches: [
                            { summary: "Unit I: Polity & world trends (100)", clusters: [{ tree: [["Constitution deep dive", "Union, State, local, judiciary", "Federalism and Centre–State", "Parties, media, NGOs", "Vigilance, Lokpal, reforms", "Foreign policy and security", "Current affairs"]] }] },
                            { summary: "Unit II: Science & Technology (100)", clusters: [{ tree: [["S&T development", "Energy, space, nano", "IT, AI, robotics", "Agriculture biotech", "Health and genetics", "DRDO and institutions", "Current affairs"]] }] },
                            { summary: "Unit III: Tamil society & heritage (50)", clusters: [{ tree: [["Archaeology and literature", "Dravidian movements", "Diaspora and modern media"]] }] },
                        ],
                    }],
                },
                {
                    id: "g1-mains-3",
                    label: "Mains GS III",
                    parts: [{
                        partTitle: "Paper IV — General Studies III (250 marks)",
                        branches: [
                            { summary: "Unit I: Geography & TN (75)", clusters: [{ tree: [["Earth systems", "India and TN geography", "GIS/RS", "Maps", "Current affairs"]] }] },
                            { summary: "Unit II: Environment & disasters (75)", clusters: [{ tree: [["Ecosystems and biodiversity", "Pollution control", "Climate and SDGs", "Disaster management", "Current affairs"]] }] },
                            { summary: "Unit III: Economy & TN (100)", clusters: [{ tree: [["Indian economy structure", "Agriculture, industry, banking", "GST, poverty, globalisation", "IMF, World Bank, BRICS", "TN economy and welfare", "Current affairs"]] }] },
                        ],
                    }],
                },
            ],
        },
        group2: {
            label: "Group 2 / 2A",
            blocks: [
                {
                    id: "g2-prelims",
                    label: "Prelims",
                    parts: [
                        {
                            partTitle: "Part A — General Tamil (100 Q, SSLC)",
                            branches: [{
                                summary: "Language paper outline",
                                clusters: [{ tree: [["Grammar and usage", "Vocabulary", "Writing skills", "Comprehension", "Translation", "Literary works (SSLC texts)"]] }],
                            }],
                        },
                        {
                            partTitle: "Part A — General English (100 Q, alternative)",
                            branches: [{
                                summary: "Same structure as Tamil paper",
                                clusters: [{ tree: [["Grammar (25)", "Vocabulary (15)", "Writing (10)", "Technical terms (10)", "Comprehension (20)", "Translation (5)", "Literature (15)"]] }],
                            }],
                        },
                        { partTitle: "Part B — General Studies (75 Q)", branches: G2_PRELIMS_GS },
                        { partTitle: "Part C — Aptitude (25 Q)", branches: [APTITUDE, REASONING] },
                    ],
                },
                {
                    id: "g2-mains",
                    label: "Group II Mains",
                    parts: [{
                        partTitle: "Paper II — General Studies (300 marks, descriptive)",
                        branches: [
                            { summary: "Unit I: Modern TN/India history (40)", clusters: [{ tree: [["Modern India with TN emphasis", "Culture and heritage"]] }] },
                            { summary: "Unit II: Tamil society & heritage (30)", clusters: [{ tree: [["Answer in Tamil or English", "Society, culture, heritage themes"]] }] },
                            { summary: "Unit III: Social issues in TN (50)", clusters: [{ tree: [["Education, health, gender, vulnerable sections", "TN-specific social issues"]] }] },
                            { summary: "Unit IV: Science & technology (40)", clusters: [{ tree: [["S&T for development", "IT and applications"]] }] },
                            { summary: "Unit V: Constitution & governance in TN (60)", clusters: [{ tree: [["Constitution", "Union and State", "TN legislature", "PRIs", "Federal issues", "Judiciary"]] }] },
                            { summary: "Unit VI: Geography & environment (40)", clusters: [{ tree: [["India and TN geography", "Environment, biodiversity, disasters"]] }] },
                            { summary: "Unit VII: Economy & TN (40)", clusters: [{ tree: [["Indian and TN economy", "Welfare and schemes"]] }] },
                        ],
                    }],
                },
                {
                    id: "g2a-mains",
                    label: "Group IIA Mains",
                    parts: [{
                        partTitle: "Paper II — CBT (300 marks)",
                        branches: [
                            { summary: "General Studies (150 Q)", clusters: [{ tree: [["Modern TN history & society", "State administration", "Science & technology", "TN economy & social issues", "TN geography & disasters"]] }] },
                            { summary: "General Intelligence & Reasoning (50 Q)", clusters: [{ tree: [["SSLC reasoning", "Paired with GS on computer-based test"]] }] },
                        ],
                    }],
                },
            ],
        },
        group3: {
            label: "Group 3",
            blocks: [
                {
                    id: "g3-part-a",
                    label: "Part A",
                    parts: [{
                        partTitle: "Compulsory Tamil (default)",
                        branches: [{
                            summary: "Tamil proficiency & scoring (100 Q)",
                            clusters: [{ tree: [["SSLC Tamil grammar", "Proverbs and usage", "Authors and literature", "Comprehension", "Policy-oriented Tamil assessment"]] }],
                        }],
                    }],
                },
                {
                    id: "g3-part-b",
                    label: "Part B",
                    parts: [
                        {
                            partTitle: "General Studies — HSC standard (75 Q)",
                            branches: [
                                { summary: "1. General Science", clusters: [{ tree: [["Universe and motion", "Chemistry and biology basics", "Environment", "Current events"]] }] },
                                { summary: "2. Current events", clusters: [{ tree: [["National diary", "Welfare schemes", "Parties", "S&T and landmarks"]] }] },
                                { summary: "3. Geography", clusters: [{ tree: [["Earth, climate, resources", "Population", "Disasters and climate change"]] }] },
                                { summary: "4. History & culture of India", clusters: [{ tree: [["IVC to modern outline", "Unity in diversity", "Secular state"]] }] },
                                { summary: "5. Indian Polity", clusters: [{ tree: [["Constitution", "Rights and government structures", "Federalism", "Judiciary", "RTI and Lokpal"]] }] },
                                { summary: "6. Indian Economy", clusters: [{ tree: [["Plans and NITI Aayog", "Revenue and GST", "Employment and agriculture"]] }] },
                                { summary: "7. National Movement", clusters: [{ tree: [["Leaders", "TN agitation modes"]] }] },
                                { summary: "8. Tamil Nadu heritage", clusters: [{ tree: [["Sangam to modern", "Thirukkural themes", "Reformers"]] }] },
                                { summary: "9. Development administration in TN", clusters: [{ tree: [["Social justice", "Education and health", "Geography and growth"]] }] },
                            ],
                        },
                        { partTitle: "Aptitude & mental ability (25 Q)", branches: [APTITUDE, REASONING] },
                    ],
                },
            ],
        },
        group4: {
            label: "Group 4",
            blocks: [
                {
                    id: "g4-part-a-tamil",
                    label: "Part A — Tamil",
                    parts: [{
                        partTitle: "Tamil Eligibility-cum-Scoring Test (regular candidates)",
                        branches: [{
                            summary: "Tamil only · 100 Q · 150 marks",
                            clusters: [{ tree: [["SSLC Tamil grammar and usage", "Comprehension", "Literature from school texts", "Marks count toward rank", "Qualifying bar: 40% before Part B/C"]] }],
                        }],
                    }],
                },
                {
                    id: "g4-part-a-en",
                    label: "Part A — English (PwBD)",
                    parts: [{
                        partTitle: "General English — eligible PwBD only",
                        branches: [{
                            summary: "Unit I: Grammar (25 Q)",
                            clusters: [{ tree: [["Parts of speech", "Tenses", "Sentence correction", "SSLC standard patterns"]] }],
                        }, {
                            summary: "Unit II: Vocabulary (15 Q)",
                            clusters: [{ tree: [["Synonyms and antonyms", "Idioms", "Word formation"]] }],
                        }, {
                            summary: "Unit III: Writing skills (10 Q)",
                            clusters: [{ tree: [["Sentence and paragraph skills", "Formal usage"]] }],
                        }, {
                            summary: "Unit IV: Technical terms (10 Q)",
                            clusters: [{ tree: [["Administrative and official terms", "Office correspondence basics"]] }],
                        }, {
                            summary: "Unit V: Reading comprehension (20 Q)",
                            clusters: [{ tree: [["Passage-based questions"]] }],
                        }, {
                            summary: "Unit VI: Translation (5 Q)",
                            clusters: [{ tree: [["EN↔TN or prescribed pattern per notification"]] }],
                        }, {
                            summary: "Unit VII: Literary works (15 Q)",
                            clusters: [{ tree: [["SSLC textbook poems and prose", "Authors per annexure"]] }],
                        }],
                    }],
                },
                {
                    id: "g4-part-bc",
                    label: "Parts B & C",
                    parts: [
                        { partTitle: "Part B — General Studies (75 Q, SSLC)", branches: G4_GS_UNITS },
                        { partTitle: "Part C — Aptitude (25 Q)", branches: [APTITUDE, REASONING] },
                    ],
                },
            ],
        },
    };
})();