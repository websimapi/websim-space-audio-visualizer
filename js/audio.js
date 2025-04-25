// Audio processing module
export let audioContext;
export let analyser;
export let dataArray = null; 
export let audioInitialized = false;
export let lastFrameAudioData = { bassLevel: 0, midLevel: 0, trebleLevel: 0 };
export let smoothingFactor = 0.2; // Lower = smoother transitions

// Helper function to get frequency band level
export function getFrequencyBandLevel(start, end) {
    if (!dataArray) return 0;
    
    let sum = 0;
    for (let i = start; i < end && i < dataArray.length; i++) {
        sum += dataArray[i];
    }
    return sum / (end - start) / 255;
}

// Get smoothed audio data
export function getSmoothAudioData(rawData) {
    const { bassLevel, midLevel, trebleLevel, beatDetected } = rawData;
    
    // Smoothly interpolate audio levels
    lastFrameAudioData.bassLevel = lastFrameAudioData.bassLevel * (1 - smoothingFactor) + bassLevel * smoothingFactor;
    lastFrameAudioData.midLevel = lastFrameAudioData.midLevel * (1 - smoothingFactor) + midLevel * smoothingFactor;
    lastFrameAudioData.trebleLevel = lastFrameAudioData.trebleLevel * (1 - smoothingFactor) + trebleLevel * smoothingFactor;
    
    return {
        bassLevel: lastFrameAudioData.bassLevel,
        midLevel: lastFrameAudioData.midLevel, 
        trebleLevel: lastFrameAudioData.trebleLevel,
        beatDetected,
        rawBass: bassLevel,
        rawMid: midLevel,
        rawTreble: trebleLevel
    };
}

// Capture audio from selected tab
export async function setupAudioCapture() {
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