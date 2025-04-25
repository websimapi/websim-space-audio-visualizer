// Main application file - loads all modules and orchestrates the application
import { setupScene, scene, camera, renderer, controls } from './js/sceneSetup.js';
import { setupVisualizerGroups, addLighting, addStars } from './js/environment.js';
import { setupAudioCapture, getFrequencyBandLevel, analyser, dataArray, audioInitialized, getSmoothAudioData } from './js/audio.js';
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

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    // Raw audio data
    let rawAudioData = { bassLevel: 0, midLevel: 0, trebleLevel: 0, beatDetected: false };
    
    // Get audio data if available
    if (audioInitialized && analyser && dataArray) {
        try {
            analyser.getByteFrequencyData(dataArray);
            
            // Calculate levels for different frequency bands
            rawAudioData.bassLevel = getFrequencyBandLevel(0, 4);
            rawAudioData.midLevel = getFrequencyBandLevel(5, 20);
            rawAudioData.trebleLevel = getFrequencyBandLevel(21, 40);
            
            // Simple beat detection
            const instantEnergy = getFrequencyBandLevel(0, 8);
            rawAudioData.beatDetected = instantEnergy > 0.5;
        } catch (error) {
            console.error("Error processing audio data:", error);
        }
    }
    
    // Get smoothed audio data
    const audioData = getSmoothAudioData(rawAudioData);
    
    // Update all active visualizers with smoothed data
    if (visualizerGroups.main.visible) {
        updatePlanetBarsVisualizer(visualizerGroups.main, { ...audioData, dataArray });
    }
    
    if (visualizerGroups.supernova.visible) {
        updateSupernovaVisualizer(visualizerGroups.supernova, audioData);
    }
    
    if (visualizerGroups.wormhole.visible) {
        updateWormholeVisualizer(visualizerGroups.wormhole, audioData);
    }
    
    if (visualizerGroups.galaxy.visible) {
        updateGalaxyVisualizer(visualizerGroups.galaxy, audioData);
    }
    
    if (visualizerGroups.nebula.visible) {
        updateNebulaVisualizer(visualizerGroups.nebula, audioData);
    }
    
    if (visualizerGroups.meteorShower.visible) {
        updateMeteorShowerVisualizer(visualizerGroups.meteorShower, audioData);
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