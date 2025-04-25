import * as THREE from 'three';

// Storage for visualizer components
let planet;
let audioBars = [];

// VISUALIZER 1: Original Planet and Bars
export function createPlanetBarsVisualizer(group) {
    // Create planet
    planet = createPlanet(group);
    
    // Create audio bars
    audioBars = createAudioBars(group);
    
    // Create orbital paths
    createOrbitalPaths(group);
    
    return { planet, audioBars };
}

// Create planet
function createPlanet(group) {
    const planetGroup = new THREE.Group();
    
    // Create the main planet with more interesting material
    const planetGeometry = new THREE.SphereGeometry(10, 64, 64);
    const planetMaterial = new THREE.MeshPhongMaterial({
        color: 0x1a55cb,
        emissive: 0x072534,
        specular: 0x555555,
        shininess: 30
    });
    
    const planet = new THREE.Mesh(planetGeometry, planetMaterial);
    planetGroup.add(planet);
    
    // Create ring around planet with better appearance
    const ringGeometry = new THREE.RingGeometry(15, 25, 64);
    const ringMaterial = new THREE.MeshPhongMaterial({
        color: 0x3388ff,
        emissive: 0x112244,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7
    });
    
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    planetGroup.add(ring);
    
    group.add(planetGroup);
    return planetGroup;
}

// Create audio frequency bars arranged in a spiral
function createAudioBars(group) {
    const bars = [];
    const barCount = 128; // Number of frequency bars
    
    for (let i = 0; i < barCount; i++) {
        const barGeometry = new THREE.BoxGeometry(0.5, 1, 0.5);
        
        // Color based on position in the spectrum
        const hue = i / barCount;
        const color = new THREE.Color().setHSL(hue, 0.8, 0.5);
        
        const barMaterial = new THREE.MeshPhongMaterial({
            color: color,
            emissive: new THREE.Color().setHSL(hue, 0.9, 0.25)
        });
        
        const bar = new THREE.Mesh(barGeometry, barMaterial);
        
        // Position bars in a spiral around the planet
        const angle = (i / barCount) * Math.PI * 8; // 4 full rotations
        const radius = 30 + (i / barCount) * 20; // Increasing radius
        
        bar.position.x = Math.cos(angle) * radius;
        bar.position.z = Math.sin(angle) * radius;
        bar.position.y = (i / barCount) * 40 - 20; // Vertical spread
        
        // Store original position for animation
        bar.userData.baseX = bar.position.x;
        bar.userData.baseY = bar.position.y;
        bar.userData.baseZ = bar.position.z;
        bar.userData.angle = angle;
        bar.userData.radius = radius;
        bar.userData.index = i;
        
        group.add(bar);
        bars.push(bar);
    }
    
    return bars;
}

// Create orbital paths (rings) to enhance space theme
function createOrbitalPaths(group) {
    const orbitalGroup = new THREE.Group();
    
    for (let i = 0; i < 3; i++) {
        const radius = 30 + i * 15;
        const orbitalGeometry = new THREE.RingGeometry(radius, radius + 0.5, 128);
        const orbitalMaterial = new THREE.MeshBasicMaterial({
            color: 0x3366ff,
            transparent: true,
            opacity: 0.2,
            side: THREE.DoubleSide
        });
        
        const orbital = new THREE.Mesh(orbitalGeometry, orbitalMaterial);
        orbital.rotation.x = Math.PI / 2;
        orbitalGroup.add(orbital);
    }
    
    group.add(orbitalGroup);
}

// Update the Planet Bars visualizer
export function updatePlanetBarsVisualizer(group, audioData) {
    const { bassLevel, midLevel, trebleLevel, dataArray } = audioData;
    
    // Rotate the visualizer group slowly
    group.rotation.y += 0.001;
    
    // Update bars based on frequency data
    if (dataArray) {
        audioBars.forEach(bar => {
            if (!bar || !bar.userData) return;
            
            const index = bar.userData.index;
            const value = (index < dataArray.length) ? dataArray[index] : 0;
            const scale = 1 + (value / 256) * 15; // Amplify the visualization
            
            // Update bar height
            bar.scale.y = scale < 0.1 ? 0.1 : scale;
            
            // Position adjustment for the increased height
            const heightOffset = (bar.scale.y - 1) / 2;
            bar.position.y = bar.userData.baseY + heightOffset;
            
            // Make bars move slightly outward based on intensity
            const intensityFactor = value / 256;
            const newRadius = bar.userData.radius * (1 + intensityFactor * 0.2);
            bar.position.x = Math.cos(bar.userData.angle) * newRadius;
            bar.position.z = Math.sin(bar.userData.angle) * newRadius;
            
            // Update color based on intensity
            if (bar.material && bar.material.emissive) {
                bar.material.emissive.setHSL(
                    (index / audioBars.length + intensityFactor * 0.2) % 1.0, 
                    0.8, 
                    0.2 + intensityFactor * 0.5
                );
            }
        });
    }
    
    // Make the planet pulse with lower frequencies
    if (planet) {
        const bassScale = 1 + bassLevel * 0.3;
        planet.scale.set(bassScale, bassScale, bassScale);
    }
}