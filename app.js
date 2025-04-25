// Main application file - loads all modules and orchestrates the application
import { setupScene, scene, camera, renderer, controls } from './js/sceneSetup.js';
import { setupVisualizerGroups, addLighting, addStars } from './js/environment.js';
import { setupAudioCapture, getFrequencyBandLevel, analyser, dataArray, audioInitialized } from './js/audio.js';
import { createPlanetBarsVisualizer, updatePlanetBarsVisualizer } from './js/visualizers/planetBars.js';
import { createSupernovaVisualizer, updateSupernovaVisualizer } from './js/visualizers/supernova.js';
import { createWormholeVisualizer, updateWormholeVisualizer } from './js/visualizers/wormhole.js';
import { createGalaxyVisualizer, updateGalaxyVisualizer } from './js/visualizers/galaxy.js';
import { createNebulaVisualizer, updateNebulaVisualizer } from './js/visualizers/nebula.js';
import { createMeteorShowerVisualizer, updateMeteorShowerVisualizer } from './js/visualizers/meteorShower.js';
import { setupVisualizerControls } from './js/controls.js';

// Initialize visualizer groups
const visualizerGroups = setupVisualizerGroups();

// Set up Three.js scene
setupScene();

// Set up environment
addStars();
addLighting();

// Create all visualizers
createPlanetBarsVisualizer(visualizerGroups.main);
createSupernovaVisualizer(visualizerGroups.supernova);
createWormholeVisualizer(visualizerGroups.wormhole);
createGalaxyVisualizer(visualizerGroups.galaxy);
createNebulaVisualizer(visualizerGroups.nebula);
createMeteorShowerVisualizer(visualizerGroups.meteorShower);

// Initialize UI controls
setupVisualizerControls(visualizerGroups);

// Set up audio capture
document.getElementById('startButton').addEventListener('click', setupAudioCapture);

// Audio analysis variables
let bassLevel = 0;
let midLevel = 0;
let trebleLevel = 0;
let beatDetected = false;

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    // Get audio data if available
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
    
    // Update all active visualizers
    if (visualizerGroups.main.visible) {
        updatePlanetBarsVisualizer(visualizerGroups.main, { bassLevel, midLevel, trebleLevel, dataArray });
    }
    
    if (visualizerGroups.supernova.visible) {
        updateSupernovaVisualizer(visualizerGroups.supernova, { bassLevel, midLevel, trebleLevel });
    }
    
    if (visualizerGroups.wormhole.visible) {
        updateWormholeVisualizer(visualizerGroups.wormhole, { bassLevel, midLevel, trebleLevel, beatDetected });
    }
    
    if (visualizerGroups.galaxy.visible) {
        updateGalaxyVisualizer(visualizerGroups.galaxy, { bassLevel, midLevel, trebleLevel, beatDetected });
    }
    
    if (visualizerGroups.nebula.visible) {
        updateNebulaVisualizer(visualizerGroups.nebula, { bassLevel, midLevel, trebleLevel });
    }
    
    if (visualizerGroups.meteorShower.visible) {
        updateMeteorShowerVisualizer(visualizerGroups.meteorShower, { bassLevel, midLevel, trebleLevel });
    }
    
    controls.update();
    renderer.render(scene, camera);
}

// Start animation
animate();

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});