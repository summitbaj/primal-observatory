import { useEffect, useRef } from 'react';

export function useRollingSound(speed) {
    const audioContextRef = useRef(null);
    const servoOscRef = useRef(null);
    const servoGainRef = useRef(null);
    const nextBleepTimeRef = useRef(0);

    useEffect(() => {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;

        const ctx = new AudioContext();
        audioContextRef.current = ctx;

        // --- Servo Sound (Continuous, subtle) ---
        const servoOsc = ctx.createOscillator();
        servoOsc.type = 'sine'; // Sine is smoother/quieter than sawtooth
        servoOscRef.current = servoOsc;

        const servoGain = ctx.createGain();
        servoGain.gain.value = 0;
        servoGainRef.current = servoGain;

        servoOsc.connect(servoGain);
        servoGain.connect(ctx.destination);
        servoOsc.start();

        return () => {
            servoOsc.stop();
            ctx.close();
        };
    }, []);

    // Resume audio context on user interaction
    useEffect(() => {
        const handleInteraction = () => {
            if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
                audioContextRef.current.resume();
            }
        };
        window.addEventListener('click', handleInteraction);
        window.addEventListener('keydown', handleInteraction);
        return () => {
            window.removeEventListener('click', handleInteraction);
            window.removeEventListener('keydown', handleInteraction);
        };
    }, []);

    // Return a function to update speed without re-rendering
    return (speed) => {
        if (!audioContextRef.current || !servoOscRef.current) return;
        if (!Number.isFinite(speed)) return;

        const ctx = audioContextRef.current;
        const time = ctx.currentTime;

        // --- Update Servo (Movement Sound) ---
        const servoGain = servoGainRef.current;
        const servoOsc = servoOscRef.current;

        // Volume: Very low base, increases slightly with speed
        const targetVolume = Math.min(speed / 15, 1) * 0.15;
        // Pitch: Higher pitch for "whirring" (200Hz - 400Hz)
        const targetFreq = 200 + (speed * 15);

        try {
            servoGain.gain.setTargetAtTime(targetVolume, time, 0.1);
            servoOsc.frequency.setTargetAtTime(targetFreq, time, 0.1);
        } catch (e) { /* Ignore */ }


        // --- Random Bleeps (Chatter) ---
        // Only bleep if moving and enough time has passed
        if (speed > 1 && time > nextBleepTimeRef.current) {
            // Schedule next bleep (random interval 2-6 seconds)
            nextBleepTimeRef.current = time + 2 + Math.random() * 4;

            try {
                // Create a one-off oscillator for the bleep
                const bleepOsc = ctx.createOscillator();
                const bleepGain = ctx.createGain();

                bleepOsc.connect(bleepGain);
                bleepGain.connect(ctx.destination);

                // Randomize bleep type
                const types = ['sine', 'square', 'triangle'];
                bleepOsc.type = types[Math.floor(Math.random() * types.length)];

                // Randomize pitch (high pitched droid sounds: 800Hz - 2000Hz)
                const freq = 800 + Math.random() * 1200;
                bleepOsc.frequency.setValueAtTime(freq, time);

                // Short duration (0.1s - 0.3s)
                const duration = 0.1 + Math.random() * 0.2;

                // Envelope
                bleepGain.gain.setValueAtTime(0.1, time);
                bleepGain.gain.exponentialRampToValueAtTime(0.01, time + duration);

                bleepOsc.start(time);
                bleepOsc.stop(time + duration);

                // Double bleep chance (50%)
                if (Math.random() > 0.5) {
                    const bleep2Osc = ctx.createOscillator();
                    const bleep2Gain = ctx.createGain();
                    bleep2Osc.connect(bleep2Gain);
                    bleep2Gain.connect(ctx.destination);

                    bleep2Osc.type = 'sine';
                    bleep2Osc.frequency.setValueAtTime(freq * 1.5, time + duration); // Harmony-ish

                    bleep2Gain.gain.setValueAtTime(0.1, time + duration);
                    bleep2Gain.gain.exponentialRampToValueAtTime(0.01, time + duration + 0.1);

                    bleep2Osc.start(time + duration);
                    bleep2Osc.stop(time + duration + 0.1);
                }

            } catch (e) { /* Ignore */ }
        }
    };
}
