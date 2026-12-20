// Generate random spectrum data for the game
export const generateRandomSpectrum = () => {
    const objectTypes = [
        {
            type: 'star',
            name: 'Distant Star',
            description: 'A star similar to our Sun',
            temperature: 5000 + Math.random() * 3000,
            elements: ['H', 'He', 'Ca', 'Na'],
            velocity: (Math.random() - 0.5) * 1000,
            color: '#FFD700'
        },
        {
            type: 'hot_star',
            name: 'Hot Blue Star',
            description: 'A young, hot star',
            temperature: 8000 + Math.random() * 4000,
            elements: ['H', 'He'],
            velocity: (Math.random() - 0.5) * 1500,
            color: '#4169E1'
        },
        {
            type: 'cool_star',
            name: 'Cool Red Star',
            description: 'An older, cooler star',
            temperature: 3000 + Math.random() * 2000,
            elements: ['H', 'Ca', 'Fe', 'Mg'],
            velocity: (Math.random() - 0.5) * 800,
            color: '#FF6347'
        },
        {
            type: 'planet',
            name: 'Exoplanet Atmosphere',
            description: 'A planet orbiting a distant star',
            temperature: 200 + Math.random() * 300,
            elements: ['H', 'O', 'Na', 'K'],
            velocity: (Math.random() - 0.5) * 500,
            color: '#87CEEB'
        }
    ];

    const selectedType = objectTypes[Math.floor(Math.random() * objectTypes.length)];

    // Element spectral lines (wavelengths in nm)
    const elementLines = {
        'H': [
            { wavelength: 656.3, name: 'H-alpha', intensity: 0.9 },
            { wavelength: 486.1, name: 'H-beta', intensity: 0.7 },
            { wavelength: 434.0, name: 'H-gamma', intensity: 0.5 }
        ],
        'He': [
            { wavelength: 587.6, name: 'Helium D3', intensity: 0.8 },
            { wavelength: 501.6, name: 'Helium', intensity: 0.6 }
        ],
        'Ca': [
            { wavelength: 393.4, name: 'Calcium K', intensity: 0.7 },
            { wavelength: 396.8, name: 'Calcium H', intensity: 0.6 }
        ],
        'Na': [
            { wavelength: 589.0, name: 'Sodium D', intensity: 0.8 },
            { wavelength: 589.6, name: 'Sodium D', intensity: 0.7 }
        ],
        'O': [
            { wavelength: 630.0, name: 'Oxygen', intensity: 0.6 },
            { wavelength: 636.4, name: 'Oxygen', intensity: 0.5 }
        ],
        'Fe': [
            { wavelength: 438.4, name: 'Iron', intensity: 0.5 },
            { wavelength: 527.0, name: 'Iron', intensity: 0.4 }
        ],
        'Mg': [
            { wavelength: 518.4, name: 'Magnesium', intensity: 0.6 }
        ],
        'K': [
            { wavelength: 766.5, name: 'Potassium', intensity: 0.5 },
            { wavelength: 769.9, name: 'Potassium', intensity: 0.4 }
        ]
    };

    // Build spectrum with selected elements
    const spectralLines = [];
    selectedType.elements.forEach(element => {
        if (elementLines[element]) {
            elementLines[element].forEach(line => {
                // Apply Doppler shift
                const dopplerShift = (selectedType.velocity / 299792) * line.wavelength;
                spectralLines.push({
                    ...line,
                    element: element,
                    originalWavelength: line.wavelength,
                    wavelength: line.wavelength + dopplerShift,
                    color: getElementColor(element)
                });
            });
        }
    });

    return {
        id: `spectrum_${Date.now()}`,
        ...selectedType,
        spectralLines: spectralLines.sort((a, b) => a.wavelength - b.wavelength),
        distance: Math.floor(10 + Math.random() * 990), // 10-1000 light years
        mission: generateMission(selectedType)
    };
};

const getElementColor = (element) => {
    const colors = {
        'H': '#ff0000',
        'He': '#ffaa00',
        'Ca': '#6666ff',
        'Na': '#ffdd00',
        'O': '#00ff88',
        'Fe': '#ff8844',
        'Mg': '#88ff44',
        'K': '#ff44ff'
    };
    return colors[element] || '#ffffff';
};

const generateMission = (objectType) => {
    const missions = {
        star: {
            title: 'Identify the Star',
            objectives: [
                'Find which elements are present',
                'Determine if it\'s moving toward or away from us',
                'Estimate its temperature'
            ],
            hints: [
                'Look for the brightest lines in the spectrum',
                'Red lines shifted right = moving away',
                'Hotter stars have more blue light'
            ]
        },
        hot_star: {
            title: 'Analyze the Hot Star',
            objectives: [
                'Identify the main elements',
                'Check its motion',
                'Note its high temperature'
            ],
            hints: [
                'Hot stars show strong Hydrogen and Helium lines',
                'Blue shift means moving toward us',
                'Very hot stars appear blue-white'
            ]
        },
        cool_star: {
            title: 'Study the Cool Star',
            objectives: [
                'Find the elements present',
                'Measure its velocity',
                'Confirm it\'s a cool star'
            ],
            hints: [
                'Cool stars show many metal lines (Ca, Fe, Mg)',
                'Check if lines are shifted',
                'Cool stars appear red-orange'
            ]
        },
        planet: {
            title: 'Discover the Exoplanet',
            objectives: [
                'Identify atmospheric elements',
                'Determine orbital motion',
                'Look for signs of habitability'
            ],
            hints: [
                'Planets show elements like Oxygen, Sodium',
                'Orbital motion causes periodic shifts',
                'Oxygen might indicate life!'
            ]
        }
    };

    return missions[objectType.type] || missions.star;
};

// Simple element database for matching
export const elementDatabase = [
    { symbol: 'H', name: 'Hydrogen', color: '#ff0000', description: 'Most common element in the universe' },
    { symbol: 'He', name: 'Helium', color: '#ffaa00', description: 'Second most common element' },
    { symbol: 'Ca', name: 'Calcium', color: '#6666ff', description: 'Found in stars and planets' },
    { symbol: 'Na', name: 'Sodium', color: '#ffdd00', description: 'Creates bright yellow lines' },
    { symbol: 'O', name: 'Oxygen', color: '#00ff88', description: 'Essential for life as we know it' },
    { symbol: 'Fe', name: 'Iron', color: '#ff8844', description: 'Common in cooler stars' },
    { symbol: 'Mg', name: 'Magnesium', color: '#88ff44', description: 'Found in stellar atmospheres' },
    { symbol: 'K', name: 'Potassium', color: '#ff44ff', description: 'Creates infrared lines' }
];
