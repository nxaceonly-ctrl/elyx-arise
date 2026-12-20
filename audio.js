// Ambiance et signaux originaux. Aucun son n'est chargé depuis le réseau.
(() => {
  'use strict';
  const Audio = window.AudioContext || window.webkitAudioContext;
  const voices = new Set();
  let ctx, mix, volume, air, timer, sleep, active = false;
  let bar = 0, next = 0;
  const gain = value => {
    const node = ctx.createGain();
    node.gain.value = value;
    return node;
  };

  function init() {
    ctx = new Audio();
    volume = gain(0);
    mix = gain(1);
    mix.connect(volume);
    volume.connect(ctx.destination);

    // Réverbération stéréo de la crypte et écho plus lointain.
    const size = Math.floor(ctx.sampleRate * 2.4);
    const hall = ctx.createConvolver();
    const impulse = ctx.createBuffer(2, size, ctx.sampleRate);
    air = ctx.createBuffer(1, size, ctx.sampleRate);
    const noise = air.getChannelData(0);
    const left = impulse.getChannelData(0), right = impulse.getChannelData(1);
    for (let i = 0; i < size; i++) {
      const fall = (1 - i / size) ** 3;
      left[i] = (2 * Math.random() - 1) * fall;
      right[i] = (2 * Math.random() - 1) * fall;
      noise[i] = 2 * Math.random() - 1;
    }
    hall.buffer = impulse;
    const echo = ctx.createDelay();
    echo.delayTime.value = 0.34;
    const highCut = ctx.createBiquadFilter();
    highCut.frequency.value = 3200;
    mix.connect(highCut);
    highCut.connect(hall).connect(gain(0.44)).connect(volume);
    highCut.connect(echo).connect(gain(0.16)).connect(volume);
    ctx.onstatechange = () => {
      if (ctx.state === 'running' && active && !document.hidden && !timer) score();
    };
  }

  function sound(source, output, start, duration, attack, level, pan) {
    const envelope = gain(0);
    const end = start + duration;
    envelope.gain.setValueAtTime(0, start);
    envelope.gain.linearRampToValueAtTime(level, start + attack);
    envelope.gain.exponentialRampToValueAtTime(0.00005, end);
    output.connect(envelope);
    if (pan && ctx.createStereoPanner) {
      const space = ctx.createStereoPanner();
      space.pan.value = pan;
      envelope.connect(space).connect(mix);
    } else envelope.connect(mix);
    voices.add(source);
    source.onended = () => voices.delete(source);
    source.start(start);
    source.stop(end + 0.01);
  }

  function note(t, hz, duration, level, attack = 0.009, to = hz, pan = 0) {
    const wave = ctx.createOscillator();
    wave.frequency.setValueAtTime(hz, t);
    wave.frequency.exponentialRampToValueAtTime(to, t + duration * 0.72);
    sound(wave, wave, t, duration, attack, level, pan);
  }

  function wind(t, hz, to, duration, level, attack) {
    const source = ctx.createBufferSource();
    source.buffer = air;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(hz, t);
    filter.frequency.exponentialRampToValueAtTime(to, t + duration);
    source.connect(filter);
    sound(source, filter, t, duration, attack, level, 0);
  }

  // Accords suspendus et carillons espacés, au rythme de l'horloge audio.
  const chords = [
    [73.42, 110, 164.81, 440], [58.27, 87.31, 146.83, 349.23],
    [65.41, 98, 146.83, 392], [55, 110, 130.81, 293.66],
    [73.42, 110, 174.61, 523.25], [58.27, 87.31, 130.81, 440],
    [49, 98, 146.83, 349.23], [55, 110, 164.81, 329.63]
  ];
  function score() {
    timer = 0;
    if (!active || document.hidden || ctx.state !== 'running') return;
    const t = Math.max(next, ctx.currentTime + 0.02);
    const [root, fifth, color, bell] = chords[bar++ % chords.length];
    note(t, root, 13, 0.057, 3.2);
    note(t, fifth, 13, 0.028, 4.5, fifth * 1.003, -0.5);
    note(t, color, 12, 0.018, 4.9, color * 0.998, 0.5);
    wind(t, 270, 950, 12, 0.046, 5);
    if (bar % 3) note(t + 2.7, bell, 4.5, 0.016, 0.08, bell, 0.35);
    if (bar % 2) note(t + 5.3, 587.33, 5, 0.011, 0.09, 587.33, -0.45);
    next = t + 7.6;
    timer = setTimeout(score, (next - ctx.currentTime - 0.45) * 1000);
  }

  const melodies = {
    open: [293.66, 440, 659.25],
    accept: [293.66, 440, 587.33, 880],
    decline: [293.66, 220, 146.83],
    quest: [440, 659.25, 880],
    level: [293.66, 440, 587.33, 698.46, 880, 1174.66],
    loot: [659.25, 880, 1046.5, 1318.51]
  };
  function play(name) {
    if (!active || !ctx || document.hidden) return;
    const t = ctx.currentTime + 0.01;
    if (name === 'click') {
      note(t, 1200, 0.085, 0.047, 0.003, 830);
    } else if (name === 'hit') {
      wind(t, 3600, 110, 0.24, 0.28, 0.013);
      note(t, 200, 0.33, 0.23, 0.007, 44);
    } else if (name === 'summon') {
      wind(t, 140, 3200, 1.45, 0.14, 0.63);
      note(t, 36, 1.6, 0.13, 0.55, 110);
      note(t + 0.58, 147, 2.4, 0.105, 0.015, 73);
      note(t + 0.62, 587.33, 2.2, 0.055);
    } else if (Object.hasOwn(melodies, name)) {
      const step = name === 'loot' ? 0.064 : name === 'decline' ? 0.17 : 0.102;
      if (['open', 'accept', 'level'].includes(name)) {
        wind(t, 400, 2700, 0.75, 0.095, 0.18);
        note(t, 130, 1.15, 0.125, 0.02, 52);
      }
      melodies[name].forEach((hz, i) => {
        const time = t + i * step;
        note(time, hz, 1.48, 0.072, 0.008, hz, i % 2 ? 0.26 : -0.26);
        note(time, hz * 2.005, 0.61, 0.017);
      });
    }
  }

  function pause() {
    if (!ctx) return;
    clearTimeout(timer);
    clearTimeout(sleep);
    timer = next = 0;
    volume.gain.setTargetAtTime(0, ctx.currentTime, 0.009);
    for (const voice of voices) voice.stop(ctx.currentTime + 0.05);
    voices.clear();
    sleep = setTimeout(() => {
      ctx.suspend().then(() => {
        if (active && !document.hidden && !sleep) resume();
      }).catch(() => {});
    }, 70);
  }
  function resume() {
    if (!active || document.hidden) return;
    clearTimeout(sleep);
    sleep = 0;
    volume.gain.setTargetAtTime(0.78, ctx.currentTime, 0.015);
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    else if (!timer) score();
  }
  function set(on) {
    if (!on) {
      active = false;
      pause();
      return false;
    }
    if (!Audio) return false;
    try {
      if (!ctx) init();
      active = true;
      resume();
      return true;
    } catch {
      active = false;
      ctx?.close().catch(() => {});
      ctx = null;
      return false;
    }
  }

  document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', resume);
  for (const event of ['pointerdown', 'keydown', 'touchend']) {
    window.addEventListener(event, () => {
      if (active && ctx.state !== 'running') resume();
    }, { passive: true });
  }
  window.Sonorite = { set, play };
})();
