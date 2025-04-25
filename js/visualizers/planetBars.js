import * as THREE from 'three';

// Storage for visualizer components
let planet;
let audioBars = [];
let auroras = [];
let orbitalParticles = [];

// VISUALIZER 1: Enhanced Planet and Bars
export function createPlanetBarsVisualizer(group) {
    // Create planet
    planet = createPlanet(group);
    
    // Create audio bars
    audioBars = createAudioBars(group);
    
    // Create orbital paths
    createOrbitalPaths(group);
    
    // Create orbital particles
    orbitalParticles = createOrbitalParticles(group);
    
    // Create auroras
    auroras = createAuroras(group);
    
    return { planet, audioBars, orbitalParticles, auroras };
}

// Create planet with more details
function createPlanet(group) {
    const planetGroup = new THREE.Group();
    
    // Create the planet with texture and detail
    const planetGeometry = new THREE.SphereGeometry(10, 64, 64);
    
    // Create detailed planet material
    const planetMaterial = new THREE.MeshPhongMaterial({
        color: 0x1a55cb,
        emissive: 0x072534,
        specular: 0x77aaff,
        shininess: 30,
        displacementScale: 0.2,
        bumpScale: 0.1
    });
    
    const planet = new THREE.Mesh(planetGeometry, planetMaterial);
    planetGroup.add(planet);
    
    // Create atmosphere glow
    const atmosphereGeometry = new THREE.SphereGeometry(10.5, 32, 32);
    const atmosphereMaterial = new THREE.MeshPhongMaterial({
        color: 0x44aaff,
        transparent: true,
        opacity: 0.2,
        side: THREE.BackSide
    });
    
    const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
    planetGroup.add(atmosphere);
    
    // Add polar caps
    const polarCapGeometry = new THREE.SphereGeometry(10.1, 32, 16, 0, Math.PI * 2, 0, Math.PI / 6);
    const polarCapMaterial = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.9
    });
    
    const northCap = new THREE.Mesh(polarCapGeometry, polarCapMaterial);
    northCap.rotation.x = Math.PI;
    planetGroup.add(northCap);
    
    const southCap = new THREE.Mesh(polarCapGeometry, polarCapMaterial);
    planetGroup.add(southCap);
    
    // Create rings with improved appearance
    const ringGeometry = new THREE.RingGeometry(15, 25, 128);
    const ringMaterial = new THREE.MeshPhongMaterial({
        color: 0x3388ff,
        emissive: 0x112244,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7
    });
    
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.rotation.x = Math.PI / 2;
    
    // Create secondary rings
    const innerRingGeometry = new THREE.RingGeometry(12, 14, 128);
    const innerRingMaterial = new THREE.MeshPhongMaterial({
        color: 0xaaddff,
        emissive: 0x112244,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.4
    });
    
    const innerRing = new THREE.Mesh(innerRingGeometry, innerRingMaterial);
    innerRing.rotation.x = Math.PI / 2;
    innerRing.rotation.y = Math.PI / 10;
    
    planetGroup.add(ring);
    planetGroup.add(innerRing);
    
    group.add(planetGroup);
    return planetGroup;
}

// Create aurora effects around the planet
function createAuroras(group) {
    const auroras = [];
    
    for (let i = 0; i < 2; i++) {
        const isNorth = i === 0;
        
        // Create curve points for the aurora shape
        const auroraPoints = [];
        const segments = 100;
        const radius = 12;
        const height = isNorth ? 14 : -14;
        const baseY = isNorth ? 5 : -5;
        
        for (let j = 0; j <= segments; j++) {
            const angle = (j / segments) * Math.PI * 2;
            const x = Math.cos(angle) * radius;
            const z = Math.sin(angle) * radius;
            const wave = Math.sin(angle * 8) * 1.5;
            
            auroraPoints.push(new THREE.Vector3(x, baseY + wave, z));
        }
        
        const auroraGeometry = new THREE.BufferGeometry().setFromPoints(auroraPoints);
        
        // Color based on position - green for north, blue for south
        const auroraColor = isNorth ? 0x44ff77 : 0x4477ff;
        const auroraMaterial = new THREE.LineBasicMaterial({
            color: auroraColor,
            transparent: true,
            opacity: 0.7,
            linewidth: 2
        });
        
        const aurora = new THREE.Line(auroraGeometry, auroraMaterial);
        aurora.userData = {
            isNorth,
            phase: Math.random() * Math.PI * 2,
            speed: 0.01 + Math.random() * 0.01,
            originalPoints: auroraPoints.map(p => p.clone()),
            waveAmplitude: 1 + Math.random()
        };
        
        group.add(aurora);
        auroras.push(aurora);
    }
    
    return auroras;
}

// Create orbital particles like dust or small asteroids
function createOrbitalParticles(group) {
    const particles = [];
    const particleCount = 2000;
    
    const particleGeometry = new THREE.BufferGeometry();
    const particlePositions = [];
    const particleColors = [];
    const particleSizes = [];
    
    for (let i = 0; i < particleCount; i++) {
        // Create particles in rings
        const ringIndex = Math.floor(Math.random() * 3);
        const radius = 30 + ringIndex * 15 + (Math.random() - 0.5) * 3;
        
        const angle = Math.random() * Math.PI * 2;
        const heightVariation = (Math.random() - 0.5) * 4;
        
        const x = Math.cos(angle) * radius;
        const y = heightVariation;
        const z = Math.sin(angle) * radius;
        
        particlePositions.push(x, y, z);
        
        // Varied colors based on ring
        if (ringIndex === 0) {
            // Inner ring - bluish
            particleColors.push(0.6, 0.8, 1.0);
        } else if (ringIndex === 1) {
            // Middle ring - white/yellow
            particleColors.push(1.0, 0.9, 0.7);
        } else {
            // Outer ring - reddish
            particleColors.push(1.0, 0.7, 0.6);
        }
        
        // Varied particle sizes
        particleSizes.push(0.5 + Math.random());
    }
    
    particleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(particlePositions, 3));
    particleGeometry.setAttribute('color', new THREE.Float32BufferAttribute(particleColors, 3));
    particleGeometry.setAttribute('size', new THREE.Float32BufferAttribute(particleSizes, 1));
    
    const particleMaterial = new THREE.PointsMaterial({
        size: 0.6,
        vertexColors: true,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending
    });
    
    const particleSystem = new THREE.Points(particleGeometry, particleMaterial);
    particleSystem.userData = {
        originalPositions: particlePositions.slice(),
        rotationSpeed: 0.0005,
        time: 0
    };
    
    group.add(particleSystem);
    particles.push(particleSystem);
    
    return particles;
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
            emissive: new THREE.Color().setHSL(hue, 0.9, 0.25),
            specular: 0xffffff,
            shininess: 50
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
        bar.userData.phase = Math.random() * Math.PI * 2;
        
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
        const orbitalGeometry = new THREE.RingGeometry(radius, radius + 0.5, 256);
        
        // Gradient colors for orbits
        const orbitColor = new THREE.Color().setHSL(0.6 - i * 0.1, 0.8, 0.5);
        
        const orbitalMaterial = new THREE.MeshBasicMaterial({
            color: orbitColor,
            transparent: true,
            opacity: 0.3,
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
    
    // Rotate the visualizer group with smoothed speed
    group.rotation.y += 0.001 + bassLevel * 0.002;
    
    // Update bars based on frequency data
    if (dataArray) {
        audioBars.forEach(bar => {
            if (!bar || !bar.userData) return;
            
            const index = bar.userData.index;
            const value = (index < dataArray.length) ? dataArray[index] : 0;
            const normalizedValue = value / 256;
            
            // Smoothly interpolate bar height
            const targetScale = 1 + normalizedValue * 15;
            bar.scale.y += (targetScale - bar.scale.y) * 0.2;
            if (bar.scale.y < 0.1) bar.scale.y = 0.1;
            
            // Position adjustment for the increased height
            const heightOffset = (bar.scale.y - 1) / 2;
            bar.position.y = bar.userData.baseY + heightOffset;
            
            // Make bars move slightly outward based on intensity
            const intensityFactor = normalizedValue;
            const newRadius = bar.userData.radius * (1 + intensityFactor * 0.2);
            const targetX = Math.cos(bar.userData.angle) * newRadius;
            const targetZ = Math.sin(bar.userData.angle) * newRadius;
            
            // Smooth movement
            bar.position.x += (targetX - bar.position.x) * 0.1;
            bar.position.z += (targetZ - bar.position.z) * 0.1;
            
            // Add subtle wave motion
            const time = Date.now() * 0.001;
            const wave = Math.sin(time + bar.userData.phase) * 0.2 * (1 + midLevel);
            bar.position.y += wave;
            
            // Update color based on intensity
            if (bar.material && bar.material.emissive) {
                const hue = (index / audioBars.length + normalizedValue * 0.2 + time * 0.05) % 1.0;
                const saturation = 0.8 + normalizedValue * 0.2;
                const lightness = 0.3 + normalizedValue * 0.5;
                
                bar.material.emissive.setHSL(hue, saturation, lightness * 0.5);
                bar.material.color.setHSL(hue, saturation, lightness);
            }
        });
    }
    
    // Make the planet pulse with lower frequencies
    if (planet) {
        const targetScale = 1 + bassLevel * 0.3;
        planet.scale.x += (targetScale - planet.scale.x) * 0.1;
        planet.scale.y += (targetScale - planet.scale.y) * 0.1;
        planet.scale.z += (targetScale - planet.scale.z) * 0.1;
        
        // Rotate the planet slowly
        planet.rotation.y += 0.002;
        
        // Animate the planet's atmosphere with treble
        if (planet.children && planet.children.length > 1) {
            const atmosphere = planet.children[1];
            if (atmosphere && atmosphere.material) {
                atmosphere.material.opacity = 0.2 + trebleLevel * 0.3;
                atmosphere.material.color.setHSL(0.6 + midLevel * 0.2, 0.8, 0.5);
            }
        }
    }
    
    // Update orbital particles
    orbitalParticles.forEach(particles => {
        if (!particles || !particles.userData) return;
        
        // Rotate the particles
        particles.rotation.y += particles.userData.rotationSpeed * (1 + bassLevel * 5);
        particles.userData.time += 0.01;
        
        // Update particle positions with audio reactivity
        if (particles.geometry && particles.geometry.attributes && particles.geometry.attributes.position) {
            const positions = particles.geometry.attributes.position.array;
            const originalPositions = particles.userData.originalPositions;
            
            for (let i = 0; i < positions.length; i += 3) {
                const particleIndex = i / 3;
                const angle = Math.atan2(originalPositions[i+2], originalPositions[i]) + particles.userData.time * (1 + bassLevel);
                const radius = Math.sqrt(originalPositions[i]**2 + originalPositions[i+2]**2);
                
                // Apply wave effect based on audio
                const wave = 1 + Math.sin(angle * 10 + particles.userData.time) * midLevel * 2;
                
                positions[i] = Math.cos(angle) * radius * wave;
                positions[i+2] = Math.sin(angle) * radius * wave;
                
                // Vertical oscillation
                positions[i+1] = originalPositions[i+1] + Math.sin(angle * 5 + particles.userData.time * 2) * trebleLevel * 5;
            }
            
            particles.geometry.attributes.position.needsUpdate = true;
        }
    });
    
    // Update auroras
    auroras.forEach(aurora => {
        if (!aurora || !aurora.userData || !aurora.geometry) return;
        
        const { isNorth, phase, speed, originalPoints, waveAmplitude } = aurora.userData;
        const time = Date.now() * 0.001;
        
        // Get position attribute
        if (aurora.geometry.attributes && aurora.geometry.attributes.position) {
            const positions = aurora.geometry.attributes.position.array;
            
            for (let i = 0, j = 0; i < positions.length; i += 3, j++) {
                const originalPoint = originalPoints[j];
                const angle = (j / (positions.length/3)) * Math.PI * 2;
                
                // Create moving waves
                const wave = Math.sin(angle * 8 + time * speed + phase) * waveAmplitude;
                const audioDriven = (bassLevel + midLevel) * 3 * (isNorth ? 1 : -1);
                
                positions[i] = originalPoint.x;
                positions[i+1] = originalPoint.y + wave + audioDriven;
                positions[i+2] = originalPoint.z;
            }
            
            aurora.geometry.attributes.position.needsUpdate = true;
        }
        
        // Update color and opacity based on audio
        if (aurora.material) {
            const intensity = isNorth ? bassLevel : midLevel;
            aurora.material.opacity = 0.5 + intensity * 0.5;
            
            const hue = isNorth ? 0.3 + intensity * 0.1 : 0.6 + intensity * 0.1;
            aurora.material.color.setHSL(hue, 0.8, 0.5 + intensity * 0.5);
        }
    });
}