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

// Create a group for all visualization elements
const visualizerGroup = new THREE.Group();
scene.add(visualizerGroup);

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
    
    // Add some colored nebula-like particles
    const nebulaGeometry = new THREE.BufferGeometry();
    const nebulaColors = [];
    const nebulaVertices = [];
    
    // Create colorful nebula particles
    for (let i = 0; i < 1000; i++) {
        const x = (Math.random() - 0.5) * 500;
        const y = (Math.random() - 0.5) * 500;
        const z = (Math.random() - 0.5) * 500;
        nebulaVertices.push(x, y, z);
        
        // Random colors with preference for blues and purples
        const r = Math.random() * 0.3;
        const g = Math.random() * 0.3;
        const b = 0.5 + Math.random() * 0.5;
        nebulaColors.push(r, g, b);
    }
    
    nebulaGeometry.setAttribute('position', new THREE.Float32BufferAttribute(nebulaVertices, 3));
    nebulaGeometry.setAttribute('color', new THREE.Float32BufferAttribute(nebulaColors, 3));
    
    const nebulaMaterial = new THREE.PointsMaterial({
        size: 3,
        transparent: true,
        opacity: 0.8,
        vertexColors: true,
        blending: THREE.AdditiveBlending
    });
    
    const nebula = new THREE.Points(nebulaGeometry, nebulaMaterial);
    scene.add(nebula);
}

// Create planet
function createPlanet() {
    const planetGroup = new THREE.Group();
    
    // Create the main planet
    const planetGeometry = new THREE.SphereGeometry(10, 64, 64);
    const planetMaterial = new THREE.MeshPhongMaterial({
        color: 0x1a55cb,
        emissive: 0x072534,
        specular: 0x555555,
        shininess: 30
    });
    
    const planet = new THREE.Mesh(planetGeometry, planetMaterial);
    planetGroup.add(planet);
    
    // Create ring around planet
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
    
    visualizerGroup.add(planetGroup);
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
        
        visualizerGroup.add(bar);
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
    
    visualizerGroup.add(orbitalGroup);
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
    const pointLight = new THREE.PointLight(0x3366ff, 1, 100);
    pointLight.position.set(0, 0, 0);
    scene.add(pointLight);
}

// Set up audio context and analyzer
let audioContext;
let analyser;
let dataArray;

// Capture audio from selected tab
async function captureTabAudio() {
    try {
        // Prompt user to select a tab for capture
        const stream = await navigator.mediaDevices.getDisplayMedia({ 
            video: true, // We need this to be true to show tab selection UI
            audio: true
            // Removed preferCurrentTab to allow selecting any tab freely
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
        
        // Create a new stream with only audio
        const audioStream = new MediaStream(audioTracks);
        
        // Hide the start button after tab selection
        document.getElementById('startButton').classList.add('hidden');
        document.querySelector('.instructions').classList.add('hidden');
        
        // Create audio context and connect to stream
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const source = audioContext.createMediaStreamSource(audioStream);
        
        // Create analyzer
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        
        // Create data array for frequency data
        const bufferLength = analyser.frequencyBinCount;
        dataArray = new Uint8Array(bufferLength);
        
        // Start the animation
        animate();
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
const planet = createPlanet();
const audioBars = createAudioBars();
createOrbitalPaths();
addLighting();

// Add event listener to start button
document.getElementById('startButton').addEventListener('click', captureTabAudio);

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    // Rotate the visualizer group slowly
    visualizerGroup.rotation.y += 0.001;
    
    // Update audio visualization if analyser is available
    if (analyser) {
        analyser.getByteFrequencyData(dataArray);
        
        // Update bars based on frequency data
        audioBars.forEach(bar => {
            const index = bar.userData.index;
            const value = dataArray[index % dataArray.length];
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
            bar.material.emissive.setHSL(
                (index / audioBars.length + intensityFactor * 0.2) % 1.0, 
                0.8, 
                0.2 + intensityFactor * 0.5
            );
        });
        
        // Make the planet pulse with lower frequencies
        const bassAvg = (dataArray[0] + dataArray[1] + dataArray[2] + dataArray[3]) / 4;
        const bassScale = 1 + (bassAvg / 255) * 0.2;
        planet.scale.set(bassScale, bassScale, bassScale);
    }
    
    controls.update();
    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});