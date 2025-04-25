import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Set up scene
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Add camera controls
const controls = new OrbitControls(camera, renderer.domElement);
camera.position.z = 50;
controls.update();

// Create groups for different visualizers
const visualizerGroups = {
    main: new THREE.Group(),              // Original planet + bars
    supernova: new THREE.Group(),         // Exploding particles
    wormhole: new THREE.Group(),          // Tunnel effect
    galaxy: new THREE.Group(),            // Spiral galaxy
    nebula: new THREE.Group(),            // Cloud-like nebula
    meteorShower: new THREE.Group()       // Falling meteors
};

// Add all groups to the scene
Object.values(visualizerGroups).forEach(group => {
    scene.add(group);
    group.visible = false;  // Hide all initially
});

visualizerGroups.main.visible = true; // Main visualizer is visible by default

// Add stars background
function addStars() {
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.5,
        transparent: true
    });

    const starsVertices = [];
    for (let i = 0; i < 15000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        starsVertices.push(x, y, z);
    }

    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const stars = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(stars);
    
    // Enhanced nebula background
    const nebulaGeometry = new THREE.BufferGeometry();
    const nebulaColors = [];
    const nebulaVertices = [];
    
    // Create colorful nebula particles with more varied colors
    for (let i = 0; i < 2000; i++) {
        const x = (Math.random() - 0.5) * 800;
        const y = (Math.random() - 0.5) * 800;
        const z = (Math.random() - 0.5) * 800;
        nebulaVertices.push(x, y, z);
        
        // More varied cosmic colors
        const colorChoice = Math.random();
        let r, g, b;
        
        if (colorChoice < 0.33) {
            // Blue/purple hues
            r = Math.random() * 0.3;
            g = Math.random() * 0.3;
            b = 0.5 + Math.random() * 0.5;
        } else if (colorChoice < 0.66) {
            // Red/orange hues
            r = 0.5 + Math.random() * 0.5;
            g = Math.random() * 0.3;
            b = Math.random() * 0.2;
        } else {
            // Green/teal hues
            r = Math.random() * 0.2;
            g = 0.4 + Math.random() * 0.6;
            b = 0.3 + Math.random() * 0.3;
        }
        
        nebulaColors.push(r, g, b);
    }
    
    nebulaGeometry.setAttribute('position', new THREE.Float32BufferAttribute(nebulaVertices, 3));
    nebulaGeometry.setAttribute('color', new THREE.Float32BufferAttribute(nebulaColors, 3));
    
    const nebulaMaterial = new THREE.PointsMaterial({
        size: 4,
        transparent: true,
        opacity: 0.6,
        vertexColors: true,
        blending: THREE.AdditiveBlending
    });
    
    const nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
    scene.add(nebula);
}

// VISUALIZER 1: Original Planet and Bars
// Create planet
function createPlanet() {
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
    
    visualizerGroups.main.add(planetGroup);
    return planetGroup;
}

// Create audio frequency bars arranged in a spiral
function createAudioBars() {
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
        
        visualizerGroups.main.add(bar);
        bars.push(bar);
    }
    
    return bars;
}

// Create orbital paths (rings) to enhance space theme
function createOrbitalPaths() {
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
    
    visualizerGroups.main.add(orbitalGroup);
}

// VISUALIZER 2: Supernova explosion effect
function createSupernova() {
    const particles = [];
    const particleCount = 1500;
    const particleGeometry = new THREE.SphereGeometry(0.2, 8, 8);
    
    for (let i = 0; i < particleCount; i++) {
        // Create particles with various colors
        const hue = Math.random();
        const saturation = 0.7 + Math.random() * 0.3;
        const luminance = 0.6 + Math.random() * 0.4;
        const color = new THREE.Color().setHSL(hue, saturation, luminance);
        
        const particleMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.8
        });
        
        const particle = new THREE.Mesh(particleGeometry, particleMaterial);
        
        // Set initial positions close to center
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const radius = Math.random() * 5;
        
        particle.position.x = radius * Math.sin(phi) * Math.cos(theta);
        particle.position.y = radius * Math.sin(phi) * Math.sin(theta);
        particle.position.z = radius * Math.cos(phi);
        
        // Store direction for expansion
        particle.userData.dirX = particle.position.x;
        particle.userData.dirY = particle.position.y;
        particle.userData.dirZ = particle.position.z;
        particle.userData.speed = 0.2 + Math.random() * 0.8;
        particle.userData.delay = Math.random() * 100;
        particle.userData.hue = hue;
        
        visualizerGroups.supernova.add(particle);
        particles.push(particle);
    }
    
    return particles;
}

// VISUALIZER 3: Wormhole tunnel
function createWormhole() {
    const wormholeGroup = new THREE.Group();
    const rings = [];
    const ringCount = 50;
    
    for (let i = 0; i < ringCount; i++) {
        const progress = i / ringCount;
        const radius = 50 - progress * 30;
        const ringGeometry = new THREE.TorusGeometry(radius, 0.5, 16, 100);
        
        // Color gradient from blue to purple
        const hue = 0.6 + progress * 0.1; 
        const color = new THREE.Color().setHSL(hue, 0.8, 0.5);
        
        const ringMaterial = new THREE.MeshBasicMaterial({
            color: color,
            transparent: true,
            opacity: 0.7,
            side: THREE.DoubleSide
        });
        
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.position.z = -100 + i * 4;
        ring.userData.baseZ = ring.position.z;
        ring.userData.speed = 2 + Math.random();
        ring.userData.rotSpeed = 0.01 + Math.random() * 0.02;
        
        wormholeGroup.add(ring);
        rings.push(ring);
    }
    
    visualizerGroups.wormhole.add(wormholeGroup);
    return rings;
}

// VISUALIZER 4: Spiral galaxy
function createGalaxy() {
    const galaxyGroup = new THREE.Group();
    const particles = [];
    const particleCount = 10000;
    
    // Create galaxy geometry
    const galaxyGeometry = new THREE.BufferGeometry();
    const galaxyVertices = [];
    const galaxyColors = [];
    
    for (let i = 0; i < particleCount; i++) {
        // Spiral distribution
        const armCount = 3;
        const armIndex = Math.floor(Math.random() * armCount);
        const armAngle = (2 * Math.PI / armCount) * armIndex;
        
        const progress = Math.random();
        const distance = 5 + progress * 80;
        const spread = 5 * Math.pow(progress, 0.5);
        const spiralFactor = 4;
        
        const angle = armAngle + progress * spiralFactor;
        
        const x = Math.cos(angle) * distance + (Math.random() - 0.5) * spread;
        const y = (Math.random() - 0.5) * spread * 0.3;
        const z = Math.sin(angle) * distance + (Math.random() - 0.5) * spread;
        
        galaxyVertices.push(x, y, z);
        
        // Color based on distance from center
        let r, g, b;
        if (progress < 0.3) {
            // Yellowish in the center
            r = 0.9 + Math.random() * 0.1;
            g = 0.8 + Math.random() * 0.2;
            b = 0.3 + Math.random() * 0.2;
        } else if (progress < 0.6) {
            // Bluish in the middle
            r = 0.2 + Math.random() * 0.4;
            g = 0.4 + Math.random() * 0.4;
            b = 0.8 + Math.random() * 0.2;
        } else {
            // Reddish on the outer arms
            r = 0.8 + Math.random() * 0.2;
            g = 0.2 + Math.random() * 0.2;
            b = 0.3 + Math.random() * 0.3;
        }
        
        galaxyColors.push(r, g, b);
    }
    
    galaxyGeometry.setAttribute('position', new THREE.Float32BufferAttribute(galaxyVertices, 3));
    galaxyGeometry.setAttribute('color', new THREE.Float32BufferAttribute(galaxyColors, 3));
    
    const galaxyMaterial = new THREE.PointsMaterial({
        size: 0.8,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending
    });
    
    const galaxy = new THREE.Points(galaxyGeometry, galaxyMaterial);
    galaxyGroup.add(galaxy);
    
    // Store the original positions for animation
    galaxy.userData.origPositions = new Float32Array(galaxyVertices);
    
    visualizerGroups.galaxy.add(galaxyGroup);
    return galaxyGroup;
}

// VISUALIZER 5: Nebula cloud
function createNebulaCloud() {
    const nebulaGroup = new THREE.Group();
    const particles = [];
    
    // Create several cloud clusters
    for (let c = 0; c < 5; c++) {
        const clusterSize = 300 + Math.random() * 300;
        const baseX = (Math.random() - 0.5) * 100;
        const baseY = (Math.random() - 0.5) * 100;
        const baseZ = (Math.random() - 0.5) * 100;
        
        // Choose a color theme for this cluster
        const baseHue = Math.random();
        
        // Create a particle system for each cluster
        const cloudGeometry = new THREE.BufferGeometry();
        const cloudVertices = [];
        const cloudColors = [];
        
        const particleCount = 500;
        
        for (let i = 0; i < particleCount; i++) {
            // Random position within cluster
            const offset = Math.random() * clusterSize;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.random() * Math.PI;
            
            const x = baseX + offset * Math.sin(phi) * Math.cos(theta);
            const y = baseY + offset * Math.sin(phi) * Math.sin(theta);
            const z = baseZ + offset * Math.cos(phi);
            
            cloudVertices.push(x, y, z);
            
            // Varied colors based on cluster theme
            const hue = (baseHue + Math.random() * 0.1) % 1.0;
            const saturation = 0.6 + Math.random() * 0.4;
            const lightness = 0.5 + Math.random() * 0.5;
            
            const color = new THREE.Color().setHSL(hue, saturation, lightness);
            cloudColors.push(color.r, color.g, color.b);
        }
        
        cloudGeometry.setAttribute('position', new THREE.Float32BufferAttribute(cloudVertices, 3));
        cloudGeometry.setAttribute('color', new THREE.Float32BufferAttribute(cloudColors, 3));
        
        const cloudMaterial = new THREE.PointsMaterial({
            size: 2 + Math.random() * 3,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });
        
        const cloud = new THREE.Points(cloudGeometry, cloudMaterial);
        cloud.userData.positions = cloudVertices;
        cloud.userData.baseX = baseX;
        cloud.userData.baseY = baseY;
        cloud.userData.baseZ = baseZ;
        cloud.userData.pulseFactor = 0.2 + Math.random() * 0.3;
        cloud.userData.pulseSpeed = 0.01 + Math.random() * 0.02;
        cloud.userData.pulseOffset = Math.random() * Math.PI * 2;
        cloud.userData.rotSpeed = (Math.random() - 0.5) * 0.003;
        
        nebulaGroup.add(cloud);
        particles.push(cloud);
    }
    
    visualizerGroups.nebula.add(nebulaGroup);
    return particles;
}

// VISUALIZER 6: Meteor shower
function createMeteorShower() {
    const meteorGroup = new THREE.Group();
    const meteors = [];
    
    for (let i = 0; i < 200; i++) {
        // Create meteor trail
        const trailLength = 5 + Math.random() * 15;
        const trailGeometry = new THREE.CylinderGeometry(0.1, 0.3, trailLength, 8, 1);
        
        // Rotate to align with movement direction
        trailGeometry.rotateX(Math.PI / 2);
        
        // Color from white-hot to colorful tail
        const meteorMaterial = new THREE.MeshBasicMaterial({
            color: new THREE.Color().setHSL(Math.random(), 0.8, 0.6),
            transparent: true,
            opacity: 0.7
        });
        
        const meteor = new THREE.Mesh(trailGeometry, meteorMaterial);
        
        // Random starting position high up
        meteor.position.x = (Math.random() - 0.5) * 400;
        meteor.position.y = 200 + Math.random() * 200;
        meteor.position.z = (Math.random() - 0.5) * 400;
        
        // Setup movement parameters
        meteor.userData.speed = 1 + Math.random() * 3;
        meteor.userData.active = false;
        meteor.userData.activationThreshold = Math.random() * 0.7;
        meteor.userData.directionX = (Math.random() - 0.5) * 0.3;
        meteor.userData.directionZ = (Math.random() - 0.5) * 0.3;
        
        meteorGroup.add(meteor);
        meteors.push(meteor);
    }
    
    visualizerGroups.meteorShower.add(meteorGroup);
    return meteors;
}

// Add lighting to the scene
function addLighting() {
    // Ambient light for base illumination
    const ambientLight = new THREE.AmbientLight(0x222244, 0.5);
    scene.add(ambientLight);
    
    // Main directional light (like a sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(100, 100, 100);
    scene.add(directionalLight);
    
    // Point light in the center
    const pointLight = new THREE.PointLight(0x3366ff, 1.5, 100);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);
    
    // Add some colored lights for atmosphere
    const redLight = new THREE.PointLight(0xff3333, 0.8, 100);
    redLight.position.set(-50, -20, -30);
    scene.add(redLight);
    
    const blueLight = new THREE.PointLight(0x3333ff, 0.8, 100);
    blueLight.position.set(50, 20, 30);
    scene.add(blueLight);
}

// Set up audio context and analyzer
let audioContext;
let analyser;
let dataArray = null; 
let audioInitialized = false;

// Visualizer data
let planet;
let audioBars = [];
let supernovaParticles = [];
let wormholeRings = [];
let galaxySystem;
let nebulaClouds = [];
let meteors = [];

// Capture audio from selected tab
async function captureTabAudio() {
    try {
        // Prompt user to select a tab for capture
        const stream = await navigator.mediaDevices.getDisplayMedia({ 
            video: true, 
            audio: true
        });
        
        // Check if we have an audio track
        const audioTracks = stream.getAudioTracks();
        if (audioTracks.length === 0) {
            // Stop any video tracks if no audio was selected
            stream.getTracks().forEach(track => track.stop());
            
            throw new Error('No audio track found in the selected source');
        }
        
        // If there's video, turn it off
        stream.getVideoTracks().forEach(track => track.stop());
        
        // Hide the start button after tab selection
        document.getElementById('startButton').classList.add('hidden');
        document.querySelector('.instructions').classList.add('hidden');
        document.querySelector('.visualizer-controls').style.display = 'block';
        
        // Create audio context and connect to stream
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const source = audioContext.createMediaStreamSource(stream);
        
        // Create analyzer
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        
        // Create data array for frequency data
        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
        
        audioInitialized = true;
        
        // Start the animation now that audio is initialized
        if (!animationStarted) {
            animationStarted = true;
            animate();
        }
    } catch (error) {
        console.error('Error capturing tab audio:', error);
        
        // Provide more specific error message based on the error type
        let errorMessage = 'Failed to capture audio. ';
        
        if (error.name === 'NotAllowedError') {
            errorMessage += 'Access denied. Please grant permission to capture audio.';
        } else if (error.name === 'NotFoundError') {
            errorMessage += 'No audio sources found. Please select a tab with audio playing.';
        } else {
            errorMessage += 'Please try again and make sure to select a tab with audio playing.';
        }
        
        alert(errorMessage);
        
        // Allow user to try again by keeping the button visible
        document.getElementById('startButton').classList.remove('hidden');
    }
}

// Initialize scene elements
addStars();
planet = createPlanet();
audioBars = createAudioBars();
createOrbitalPaths();
supernovaParticles = createSupernova();
wormholeRings = createWormhole();
galaxySystem = createGalaxy();
nebulaClouds = createNebulaCloud();
meteors = createMeteorShower();
addLighting();

// Add event listener to start button
document.getElementById('startButton').addEventListener('click', captureTabAudio);

// Setup visualizer selection controls
function setupVisualizerControls() {
    // Define visualizer buttons
    const buttons = {
        'visualizer1': 'main',
        'visualizer2': 'supernova',
        'visualizer3': 'wormhole',
        'visualizer4': 'galaxy',
        'visualizer5': 'nebula',
        'visualizer6': 'meteorShower'
    };
    
    // Add event listeners to buttons
    Object.entries(buttons).forEach(([buttonId, groupName]) => {
        const button = document.getElementById(buttonId);
        button.addEventListener('click', () => {
            // Hide all visualizers
            Object.values(visualizerGroups).forEach(group => {
                group.visible = false;
            });
            
            // Show the selected visualizer
            visualizerGroups[groupName].visible = true;
            
            // Update button styles
            document.querySelectorAll('.visualizer-controls button').forEach(btn => {
                btn.classList.remove('active');
            });
            button.classList.add('active');
        });
    });
    
    // Show all button
    document.getElementById('showAll').addEventListener('click', () => {
        Object.values(visualizerGroups).forEach(group => {
            group.visible = true;
        });
        
        document.querySelectorAll('.visualizer-controls button').forEach(btn => {
            btn.classList.remove('active');
        });
        document.getElementById('showAll').classList.add('active');
    });
}

setupVisualizerControls();

// Helper function to get frequency band level
function getFrequencyBandLevel(start, end) {
    if (!dataArray) return 0;
    
    let sum = 0;
    for (let i = start; i < end && i < dataArray.length; i++) {
        sum += dataArray[i];
    }
    return sum / (end - start) / 255;
}

// Flag to track if animation has started
let animationStarted = false;

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    // Get audio data if available
    let bassLevel = 0;
    let midLevel = 0;
    let trebleLevel = 0;
    let beatDetected = false;
    
    if (audioInitialized && analyser && dataArray) {
        try {
            analyser.getByteFrequencyData(dataArray);
            
            // Calculate levels for different frequency bands
            bassLevel = getFrequencyBandLevel(0, 4);
            midLevel = getFrequencyBandLevel(5, 20);
            trebleLevel = getFrequencyBandLevel(21, 40);
            
            // Simple beat detection
            const instantEnergy = getFrequencyBandLevel(0, 8);
            beatDetected = instantEnergy > 0.5;
        } catch (error) {
            console.error("Error processing audio data:", error);
        }
    }
    
    // VISUALIZER 1: Update the original planet and bars
    if (visualizerGroups.main && visualizerGroups.main.visible) {
        // Rotate the visualizer group slowly
        visualizerGroups.main.rotation.y += 0.001;
        
        if (audioInitialized && dataArray && audioBars && audioBars.length > 0) {
            // Update bars based on frequency data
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
            
            // Make the planet pulse with lower frequencies
            if (planet) {
                const bassScale = 1 + bassLevel * 0.3;
                planet.scale.set(bassScale, bassScale, bassScale);
            }
        }
    }
    
    // VISUALIZER 2: Supernova explosion effect
    if (visualizerGroups.supernova && visualizerGroups.supernova.visible && supernovaParticles && supernovaParticles.length > 0) {
        visualizerGroups.supernova.rotation.y += 0.002;
        visualizerGroups.supernova.rotation.x = Math.sin(Date.now() / 5000) * 0.2;
        
        supernovaParticles.forEach(particle => {
            if (!particle || !particle.userData) return;
            
            // Contract/expand based on bass
            let expansionFactor = 1;
            if (audioInitialized) {
                expansionFactor = 0.1 + bassLevel * 80;
            } else {
                expansionFactor = 10 + Math.sin(Date.now() / 1000) * 10;
            }
            
            // Calculate position
            const targetX = particle.userData.dirX * expansionFactor;
            const targetY = particle.userData.dirY * expansionFactor;
            const targetZ = particle.userData.dirZ * expansionFactor;
            
            // Smooth movement
            particle.position.x += (targetX - particle.position.x) * 0.05;
            particle.position.y += (targetY - particle.position.y) * 0.05;
            particle.position.z += (targetZ - particle.position.z) * 0.05;
            
            // Update color with audio
            if (audioInitialized && particle.material) {
                const intensity = bassLevel * 0.5 + trebleLevel * 0.5;
                particle.material.opacity = 0.2 + intensity * 0.8;
                
                const hue = (particle.userData.hue + Date.now() / 10000) % 1.0;
                const saturation = 0.5 + midLevel * 0.5;
                const lightness = 0.5 + intensity * 0.5;
                
                if (particle.material.color) {
                    particle.material.color.setHSL(hue, saturation, lightness);
                }
            }
        });
    }
    
    // VISUALIZER 3: Wormhole tunnel
    if (visualizerGroups.wormhole && visualizerGroups.wormhole.visible && wormholeRings && wormholeRings.length > 0) {
        visualizerGroups.wormhole.rotation.z += 0.002;
        
        wormholeRings.forEach(ring => {
            if (!ring || !ring.userData) return;
            
            // Move rings forward
            ring.position.z += ring.userData.speed;
            
            // Reset position when it gets too close
            if (ring.position.z > 100) {
                ring.position.z = -100;
            }
            
            // Rotate the ring
            ring.rotation.z += ring.userData.rotSpeed;
            
            // Modulate with audio
            if (audioInitialized && ring.material) {
                const scaleFactor = 1 + midLevel * 0.5;
                ring.scale.set(scaleFactor, scaleFactor, 1);
                
                // Color change based on frequencies
                const hue = 0.6 + trebleLevel * 0.2;
                const saturation = 0.7 + bassLevel * 0.3;
                const lightness = 0.4 + midLevel * 0.6;
                
                if (ring.material.color) {
                    ring.material.color.setHSL(hue, saturation, lightness);
                }
                ring.material.opacity = 0.5 + midLevel * 0.5;
                
                // Speed changes with beat
                ring.userData.speed = 2 + bassLevel * 8;
            }
        });
    }
    
    // VISUALIZER 4: Galaxy system 
    if (visualizerGroups.galaxy && visualizerGroups.galaxy.visible && galaxySystem) {
        // Make rotation respond to audio
        const baseRotationSpeed = 0.001;
        let rotationSpeed = baseRotationSpeed;
        
        if (audioInitialized) {
            // Increase rotation on bass hits
            rotationSpeed = baseRotationSpeed + bassLevel * 0.01;
            
            // Add a sudden rotation boost on beat detection
            if (beatDetected) {
                visualizerGroups.galaxy.rotation.y += 0.02 * bassLevel;
            }
        }
        
        visualizerGroups.galaxy.rotation.y += rotationSpeed;
        
        // Tilt based on mid frequencies
        if (audioInitialized) {
            visualizerGroups.galaxy.rotation.x = midLevel * 0.5;
        } else {
            visualizerGroups.galaxy.rotation.x = Math.sin(Date.now() / 10000) * 0.2;
        }
        
        // Get the galaxy points
        if (galaxySystem.children && galaxySystem.children.length > 0) {
            const galaxy = galaxySystem.children[0];
            if (galaxy && galaxy.geometry && galaxy.geometry.attributes && 
                galaxy.geometry.attributes.position && galaxy.userData && galaxy.userData.origPositions) {
                
                const positions = galaxy.geometry.attributes.position.array;
                const origPositions = galaxy.userData.origPositions;
                
                // Color attribute for dynamic color change
                let colors = galaxy.geometry.attributes.color;
                if (colors && colors.array) {
                    // Create wave effect
                    let wavePhase = Date.now() * 0.001;
                    if (audioInitialized && beatDetected) {
                        // Reset wave phase on beat for ripple effect
                        wavePhase = 0;
                    }
                    
                    // Animate points with audio
                    for (let i = 0; i < positions.length && i < origPositions.length; i += 3) {
                        const index = Math.floor(i/3) % (dataArray ? dataArray.length : 1);
                        let distortFactor;
                        
                        // Calculate distance from center for wave effect
                        const x = origPositions[i];
                        const y = origPositions[i+1];
                        const z = origPositions[i+2];
                        const distFromCenter = Math.sqrt(x*x + y*y + z*z);
                        
                        // Apply audio distortion if available with more sensitivity
                        if (audioInitialized && dataArray && index < dataArray.length) {
                            // Get value from corresponding frequency bin with more emphasis
                            const rawValue = dataArray[index] / 255;
                            
                            // Emphasize the effect by applying a power function
                            distortFactor = Math.pow(rawValue, 1.5) * 1.5;
                            
                            // Add wave effect based on distance from center and bass
                            const waveFactor = Math.sin(distFromCenter * 0.1 - wavePhase) * bassLevel * 0.3;
                            distortFactor += waveFactor;
                            
                            // Update colors based on frequency bands and distance
                            const normDist = Math.min(1, distFromCenter / 100);
                            
                            // Map different frequency bands to RGB components
                            const r = 0.5 + bassLevel * 0.5 + (normDist * 0.5);
                            const g = 0.5 + midLevel * 0.5 - (normDist * 0.3);
                            const b = 0.5 + trebleLevel * 0.5 + (Math.sin(distFromCenter * 0.2) * 0.3);
                            
                            colors.array[i] = Math.max(0, Math.min(1, r));
                            colors.array[i+1] = Math.max(0, Math.min(1, g));
                            colors.array[i+2] = Math.max(0, Math.min(1, b));
                        } else {
                            // Gentle pulse if no audio
                            distortFactor = 0.1 + Math.sin(Date.now() / 1000 + distFromCenter * 0.1) * 0.1;
                        }
                        
                        // Calculate new position with more pronounced effect
                        positions[i] = origPositions[i] * (1 + distortFactor * 0.5);
                        positions[i+1] = origPositions[i+1] * (1 + distortFactor * 0.3);
                        positions[i+2] = origPositions[i+2] * (1 + distortFactor * 0.5);
                    }
                    
                    // Update the geometry
                    galaxy.geometry.attributes.position.needsUpdate = true;
                    colors.needsUpdate = true;
                    
                    // Update particle size based on average audio level
                    if (audioInitialized && galaxy.material) {
                        const avgLevel = (bassLevel + midLevel + trebleLevel) / 3;
                        galaxy.material.size = 0.8 + avgLevel * 1.5;
                        
                        // Make particles brighter on loud parts
                        galaxy.material.opacity = 0.6 + avgLevel * 0.4;
                    }
                }
            }
        }
    }
    
    // VISUALIZER 5: Nebula cloud
    if (visualizerGroups.nebula && visualizerGroups.nebula.visible && nebulaClouds && nebulaClouds.length > 0) {
        nebulaClouds.forEach(cloud => {
            if (!cloud || !cloud.userData || !cloud.material) return;
            
            // Gentle rotation
            cloud.rotation.y += cloud.userData.rotSpeed;
            cloud.rotation.x += cloud.userData.rotSpeed * 0.5;
            
            // Pulsating effect
            let pulseFactor;
            if (audioInitialized) {
                pulseFactor = 1 + (bassLevel * 0.5 + midLevel * 0.5) * cloud.userData.pulseFactor;
            } else {
                pulseFactor = 1 + Math.sin(Date.now() * cloud.userData.pulseSpeed + cloud.userData.pulseOffset) * cloud.userData.pulseFactor;
            }
            
            cloud.scale.set(pulseFactor, pulseFactor, pulseFactor);
            
            // Update colors with audio
            if (audioInitialized) {
                cloud.material.size = 2 + trebleLevel * 8;
                cloud.material.opacity = 0.3 + bassLevel * 0.7;
            }
        });
    }
    
    // VISUALIZER 6: Meteor shower
    if (visualizerGroups.meteorShower && visualizerGroups.meteorShower.visible && meteors && meteors.length > 0) {
        meteors.forEach(meteor => {
            if (!meteor || !meteor.userData || !meteor.material) return;
            
            // Only activate some meteors based on audio threshold or randomly
            if (audioInitialized) {
                if (!meteor.userData.active && bassLevel > meteor.userData.activationThreshold) {
                    meteor.userData.active = true;
                    
                    // Reset to top position
                    meteor.position.x = (Math.random() - 0.5) * 400;
                    meteor.position.y = 200 + Math.random() * 200;
                    meteor.position.z = (Math.random() - 0.5) * 400;
                }
            } else {
                // Random activation without audio
                if (!meteor.userData.active && Math.random() < 0.01) {
                    meteor.userData.active = true;
                    
                    // Reset to top position
                    meteor.position.x = (Math.random() - 0.5) * 400;
                    meteor.position.y = 200 + Math.random() * 200;
                    meteor.position.z = (Math.random() - 0.5) * 400;
                }
            }
            
            // Move active meteors
            if (meteor.userData.active) {
                meteor.position.y -= meteor.userData.speed;
                meteor.position.x += meteor.userData.directionX * meteor.userData.speed;
                meteor.position.z += meteor.userData.directionZ * meteor.userData.speed;
                
                // Deactivate when out of view
                if (meteor.position.y < -200) {
                    meteor.userData.active = false;
                }
                
                // Modulate meteor properties with audio
                if (audioInitialized && meteor.material) {
                    meteor.userData.speed = 1 + bassLevel * 10;
                    meteor.material.opacity = 0.5 + trebleLevel * 0.5;
                    
                    // Color based on audio intensity
                    if (meteor.material.color) {
                        const hue = (midLevel + 0.2) % 1.0;
                        meteor.material.color.setHSL(hue, 0.8, 0.6);
                    }
                }
            }
        });
    }
    
    if (controls) controls.update();
    if (renderer) renderer.render(scene, camera);
}

// Start animation for non-audio visualizations right away
animationStarted = true;
animate();

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});