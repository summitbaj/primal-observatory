export const BUILDING_COUNT = 2000;
export const CITY_SIZE = 2000;

// Deterministic random number generator (simple linear congruential generator)
// to ensure the city is the same for both rendering and collision detection
class LCG {
    constructor(seed) {
        this.seed = seed;
    }
    next() {
        this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
        return this.seed / 4294967296;
    }
}

export function generateCityData() {
    const rng = new LCG(12345); // Fixed seed
    const buildings = [];

    for (let i = 0; i < BUILDING_COUNT; i++) {
        const x = (rng.next() - 0.5) * CITY_SIZE;
        const z = (rng.next() - 0.5) * CITY_SIZE;

        const height = 20 + rng.next() * 150;
        const width = 10 + rng.next() * 20;
        const depth = 10 + rng.next() * 20;

        buildings.push({
            position: [x, height / 2, z],
            scale: [width, height, depth],
            // Store bounding box data for collision
            bounds: {
                minX: x - width / 2,
                maxX: x + width / 2,
                minZ: z - depth / 2,
                maxZ: z + depth / 2,
                height: height
            }
        });
    }
    return buildings;
}
