/**
 * Self-contained Web Audio API Christmas Music Box & Warm Winter Pad
 * Plays a gentle, dreamy celesta/music-box medley of:
 *   1. "We Wish You a Merry Christmas"
 *   2. "Silent Night"
 * Zero external audio dependencies — works 100% offline & smoothly on click.
 */

(function () {
  const NOTE_FREQ = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, "F#4": 369.99, G4: 392.0, "G#4": 415.3, A4: 440.0, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, "F#5": 739.99, G5: 783.99, A5: 880.0, B5: 987.77,
    C6: 1046.5,
  };

  // [note, durationBeats, harmonyNote?]
  const MEDLEY = [
    // --- We Wish You a Merry Christmas (3/4, warm music-box feel) ---
    ["D5", 1, "G3"],
    ["G5", 1, "B3"], ["G5", 0.5], ["A5", 0.5], ["G5", 0.5], ["F#5", 0.5],
    ["E5", 1, "C4"], ["E5", 1], ["E5", 1],
    ["A5", 1, "D4"], ["A5", 0.5], ["B5", 0.5], ["A5", 0.5], ["G5", 0.5],
    ["F#5", 1, "D3"], ["D5", 1], ["D5", 1],
    ["B5", 1, "G3"], ["B5", 0.5], ["C6", 0.5], ["B5", 0.5], ["A5", 0.5],
    ["G5", 1, "E3"], ["E5", 1], ["D5", 0.5], ["D5", 0.5],
    ["E5", 1, "C4"], ["A5", 1, "D4"], ["F#5", 1],
    ["G5", 2.5, "G3"], [null, 0.5],

    // Verse B
    ["D5", 1, "G3"],
    ["G5", 1, "B3"], ["G5", 1], ["G5", 1],
    ["F#5", 2, "D4"], ["F#5", 1],
    ["G5", 1, "E4"], ["F#5", 1], ["E5", 1],
    ["D5", 2, "D3"], ["A5", 1],
    ["B5", 1, "G3"], ["A5", 0.5], ["A5", 0.5], ["G5", 0.5], ["G5", 0.5],
    ["D6", 1, "D4"], ["D5", 1], ["D5", 0.5], ["D5", 0.5],
    ["E5", 1, "C4"], ["A5", 1, "D4"], ["F#5", 1],
    ["G5", 2.5, "G3"], [null, 1.5],

    // --- Silent Night (gentle lullaby cadence) ---
    ["G5", 1.5, "C4"], ["A5", 0.5], ["G5", 1],
    ["E5", 3, "G3"],
    ["G5", 1.5, "C4"], ["A5", 0.5], ["G5", 1],
    ["E5", 3, "G3"],
    ["D6", 2, "G3"], ["D6", 1],
    ["B5", 3, "G3"],
    ["C6", 2, "C4"], ["C6", 1],
    ["G5", 3, "E3"],
    ["A5", 2, "F3"], ["A5", 1],
    ["C6", 1.5, "F3"], ["B5", 0.5], ["A5", 1],
    ["G5", 1.5, "C4"], ["A5", 0.5], ["G5", 1],
    ["E5", 3, "G3"],
    ["D6", 2, "G3"], ["D6", 1],
    ["F5", 1.5, "G3"], ["D5", 0.5], ["B4", 1],
    ["C5", 3, "C3"],
    ["E5", 3, "C4"],
    ["C5", 1.5, "G3"], ["G4", 0.5], ["E4", 1],
    ["G4", 1.5, "G3"], ["F4", 0.5], ["D4", 1],
    ["C4", 3.5, "C3"], [null, 1.5],
  ];

  // Add D6 to frequency map
  NOTE_FREQ.D6 = 1174.66;

  let audioCtx = null;
  let masterGain = null;
  let isPlaying = false;
  let timerId = null;
  let stepIndex = 0;

  const BEAT_MS = 460; // Warm, relaxed winter tempo

  function ensureContext() {
    if (!audioCtx) {
      const AudioContextCtor = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContextCtor();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 0.42;

      // Subtle delay echo for dreamy music-box reverb
      const delay = audioCtx.createDelay(1.0);
      delay.delayTime.value = 0.28;
      const feedback = audioCtx.createGain();
      feedback.gain.value = 0.24;
      const wetGain = audioCtx.createGain();
      wetGain.gain.value = 0.28;

      masterGain.connect(audioCtx.destination);
      masterGain.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wetGain);
      wetGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  function playMusicBoxNote(freq, durationSec, volume = 0.28) {
    if (!audioCtx || !freq) return;
    const now = audioCtx.currentTime;

    // Pure crystalline fundamental + shimmering overtone (celesta/music box)
    const osc1 = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    const osc2Gain = audioCtx.createGain();
    osc2Gain.gain.setValueAtTime(0.14, now);
    osc2Gain.gain.exponentialRampToValueAtTime(0.001, now + Math.min(durationSec, 0.9));

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(durationSec * 1.45, 0.85));

    osc1.connect(gain);
    osc2.connect(osc2Gain);
    osc2Gain.connect(gain);
    gain.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    const stopAt = now + Math.max(durationSec * 1.6, 1.0);
    osc1.stop(stopAt);
    osc2.stop(stopAt);
  }

  function playWarmPadNote(freq, durationSec) {
    if (!audioCtx || !freq) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(620, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec * 1.65);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);

    osc.start(now);
    osc.stop(now + durationSec * 1.75);
  }

  function scheduleNext() {
    if (!isPlaying) return;
    const [melody, beats, harmony] = MEDLEY[stepIndex];
    const durSec = (beats * BEAT_MS) / 1000;

    if (melody && NOTE_FREQ[melody]) {
      playMusicBoxNote(NOTE_FREQ[melody], durSec, 0.27);
    }
    if (harmony && NOTE_FREQ[harmony]) {
      playWarmPadNote(NOTE_FREQ[harmony], durSec * 1.5);
    }

    stepIndex = (stepIndex + 1) % MEDLEY.length;
    timerId = window.setTimeout(scheduleNext, beats * BEAT_MS);
  }

  window.ChristmasMusic = {
    start() {
      ensureContext();
      if (isPlaying) return true;
      isPlaying = true;
      scheduleNext();
      return true;
    },
    stop() {
      isPlaying = false;
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
      return false;
    },
    toggle() {
      return isPlaying ? this.stop() : this.start();
    },
    isPlaying() {
      return isPlaying;
    },
    playTapChime(index = 0) {
      try {
        ensureContext();
        const scale = [523.25, 587.33, 659.25, 783.99, 880.0];
        playMusicBoxNote(scale[index % scale.length], 0.22, 0.16);
      } catch (_) {
        // ignore audio errors
      }
    },
    playErrorTone() {
      try {
        ensureContext();
        playMusicBoxNote(246.94, 0.25, 0.16);
        window.setTimeout(() => playMusicBoxNote(220.0, 0.3, 0.14), 110);
      } catch (_) {
        // ignore audio errors
      }
    },
    playUnlockChime() {
      try {
        ensureContext();
        const chord = [523.25, 659.25, 783.99, 1046.5];
        chord.forEach((f, idx) => {
          window.setTimeout(() => playMusicBoxNote(f, 0.55, 0.22), idx * 90);
        });
      } catch (_) {
        // ignore audio errors
      }
    },
  };
})();
