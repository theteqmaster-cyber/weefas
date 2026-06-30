const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize a 8x8 farm grid
const GRID_SIZE = 8;
let farmSectors = [];

// Base optimal values
const OPTIMAL = { temp: 24, moisture: 60, ph: 6.5, yield: 100 };

const WEED_SPECIES = ['Striga (Witchweed)', 'Pigweed', 'Nutgrass', 'Morning Glory'];
const PEST_SPECIES = [
    { name: 'Fall Armyworm', treatment: 'Apply Emamectin Benzoate' },
    { name: 'Locusts', treatment: 'Aerial Spraying of Deltamethrin' },
    { name: 'Maize Stalk Borer', treatment: 'Apply Carbaryl 85 WP' }
];
const CROP_SPECIES = 'Maize'; // Common in Zimbabwe

function initFarm() {
    farmSectors = [];
    for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
            const isProblemArea = Math.random() > 0.8;
            const hasWeeds = Math.random() > 0.6;
            const hasPests = Math.random() > 0.85; // Less frequent but devastating
            
            let biolife = [
                { type: 'Crop', name: CROP_SPECIES, status: isProblemArea ? 'Stressed' : 'Healthy', action: 'None' }
            ];
            
            if (hasWeeds) {
                const weedName = WEED_SPECIES[Math.floor(Math.random() * WEED_SPECIES.length)];
                const isHarmful = Math.random() > 0.2; 
                biolife.push({ 
                    type: 'Weed', 
                    name: weedName, 
                    status: 'Thriving',
                    action: isHarmful ? 'Eradicate' : 'Monitor'
                });
            }

            if (hasPests) {
                const pest = PEST_SPECIES[Math.floor(Math.random() * PEST_SPECIES.length)];
                biolife.push({
                    type: 'Pest',
                    name: pest.name,
                    status: 'Multiplying',
                    action: pest.treatment
                });
            }

            farmSectors.push({
                id: `S-${r}-${c}`,
                row: r,
                col: c,
                temperature: OPTIMAL.temp + (Math.random() * 4 - 2),
                moisture: isProblemArea ? 30 + Math.random() * 10 : OPTIMAL.moisture + (Math.random() * 10 - 5),
                ph: OPTIMAL.ph + (Math.random() * 1 - 0.5),
                baseYield: isProblemArea ? 60 : 100,
                biolife: biolife
            });
        }
    }
}

initFarm();

function simulateFuture(sectors, weeksAhead) {
    return sectors.map(sector => {
        let simulatedSector = JSON.parse(JSON.stringify(sector)); // Deep copy
        
        for (let w = 0; w < weeksAhead; w++) {
            if (simulatedSector.moisture < 40) {
                simulatedSector.baseYield -= 5;
            }
            if (simulatedSector.temperature > 26) {
                simulatedSector.moisture -= 2;
            }
            
            // Weed simulation
            const weed = simulatedSector.biolife.find(b => b.type === 'Weed');
            if (weed && weed.action === 'Eradicate') {
                simulatedSector.baseYield -= 3;
                weed.status = 'Aggressively Spreading';
            }

            // Pest simulation
            const pest = simulatedSector.biolife.find(b => b.type === 'Pest');
            if (pest) {
                simulatedSector.baseYield -= 8; // Pests cause rapid yield drop
                pest.status = 'Swarming';
            }
        }
        
        // Determine status and final yield
        let status = 'healthy';
        if (simulatedSector.baseYield < 50) status = 'critical';
        else if (simulatedSector.baseYield < 80) status = 'warning';

        // Update crop status in biolife based on yield
        const crop = simulatedSector.biolife.find(b => b.type === 'Crop');
        if (crop) {
            if (status === 'critical') crop.status = 'Dying';
            else if (status === 'warning') crop.status = 'Stressed';
            else crop.status = 'Healthy';
        }

        return {
            ...simulatedSector,
            status,
            yieldPrediction: Math.max(0, simulatedSector.baseYield)
        };
    });
}

app.get('/api/farm', (req, res) => {
    const weeksAhead = parseInt(req.query.weekOffset) || 0;
    const simulatedData = simulateFuture(farmSectors, weeksAhead);
    
    // Overall stats
    const totalYield = simulatedData.reduce((sum, s) => sum + s.yieldPrediction, 0);
    const avgMoisture = simulatedData.reduce((sum, s) => sum + s.moisture, 0) / simulatedData.length;
    
    let criticalWeedsCount = 0;
    let pestAlertsCount = 0;

    simulatedData.forEach(sector => {
        const hasBadWeed = sector.biolife.some(b => b.type === 'Weed' && b.action === 'Eradicate');
        if (hasBadWeed) criticalWeedsCount++;

        const hasPest = sector.biolife.some(b => b.type === 'Pest');
        if (hasPest) pestAlertsCount++;
    });

    res.json({
        timestamp: Date.now(),
        weeksAhead,
        totalYield: totalYield.toFixed(1),
        avgMoisture: avgMoisture.toFixed(1),
        criticalWeedsCount,
        pestAlertsCount,
        roverStatus: {
            battery: 100, 
            sensors: 100, 
            state: 'STANDBY (Docked)',
            lastScan: '2 hours ago',
            nextScan: 'In 7 days'
        },
        sectors: simulatedData
    });
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Weefas Brain running on http://localhost:${PORT}`);
});
