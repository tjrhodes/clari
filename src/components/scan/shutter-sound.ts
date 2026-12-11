/**
 * The camera's shutter click, made with the Web Audio API: two very short
 * bursts of filtered noise, like a shutter's two blades. No sound file to
 * download, and it plays at once.
 */

/** Made on the first click (browsers only allow sound after a tap), then reused. */
let audio: AudioContext | null = null;

/** The two blades, this far apart. */
const SECOND_BLADE_AFTER_SECONDS = 0.07;

/** How long each click lasts. */
const CLICK_SECONDS = 0.045;

/** Plays the click. Call it straight from the tap, before anything is awaited. */
export function playShutterSound(): void {
  audio ??= new AudioContext();
  void audio.resume(); // a context can start suspended, even inside a tap
  clickAt(audio, audio.currentTime);
  clickAt(audio, audio.currentTime + SECOND_BLADE_AFTER_SECONDS);
}

/** One click: noise through a band-pass filter, fading out fast. */
function clickAt(audio: AudioContext, when: number): void {
  const noise = new AudioBufferSourceNode(audio, { buffer: noiseOf(audio, CLICK_SECONDS) });
  const filter = new BiquadFilterNode(audio, { type: "bandpass", frequency: 2600, Q: 0.9 });
  const volume = new GainNode(audio, { gain: 0.7 });
  volume.gain.exponentialRampToValueAtTime(0.001, when + CLICK_SECONDS);
  noise.connect(filter).connect(volume).connect(audio.destination);
  noise.start(when);
}

/** `seconds` of white noise. */
function noiseOf(audio: AudioContext, seconds: number): AudioBuffer {
  const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * seconds), audio.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
  return buffer;
}
