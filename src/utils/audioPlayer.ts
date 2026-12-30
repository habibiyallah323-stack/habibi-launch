// Web Audio Synthesizer for serene Islamic soundscapes, Adhan chimes, and Tasbih feedback

class SereneAudioController {
  private ctx: AudioContext | null = null;
  private isAmbientPlaying: boolean = false;
  private ambientGain: GainNode | null = null;
  private ambientOscillators: OscillatorNode[] = [];

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public unlock() {
    try {
      this.initContext();
    } catch {
      // Ignore if AudioContext is unavailable
    }
  }

  // Soft spiritual bell/tasbih click feedback
  public playClickSound() {
    try {
      this.initContext();
      if (!this.ctx) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, this.ctx.currentTime); // A5
      osc.frequency.exponentialRampToValueAtTime(440, this.ctx.currentTime + 0.08);

      gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc.stop(this.ctx.currentTime + 0.08);
    } catch {
      // Ignore audio failure if user hasn't interacted
    }
  }

  // Serene Adhan / Prayer reminder chime (Warm harmonic bells)
  public playPrayerChime() {
    try {
      this.initContext();
      if (!this.ctx) return;

      const freqs = [392.00, 523.25, 659.25, 783.99]; // G4, C5, E5, G5 - serene harmonic major
      freqs.forEach((freq, index) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        const startTime = this.ctx.currentTime + (index * 0.28);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, startTime);

        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(0.18, startTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.4);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 2.5);
      });
    } catch {
      // Audio fallback
    }
  }

  // Toggle relaxing ambient meditation / spiritual atmosphere (calming warm drone)
  public toggleAmbientSoundscape(): boolean {
    try {
      this.initContext();
      if (!this.ctx) return false;

      if (this.isAmbientPlaying) {
        this.stopAmbient();
        return false;
      } else {
        this.startAmbient();
        return true;
      }
    } catch {
      return false;
    }
  }

  private startAmbient() {
    if (!this.ctx) return;

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0.01, this.ctx.currentTime);
    this.ambientGain.gain.linearRampToValueAtTime(0.07, this.ctx.currentTime + 2.0);
    this.ambientGain.connect(this.ctx.destination);

    // Warm pentatonic harmonic foundation (D2, A2, D3, F#3, A3)
    const pitches = [73.42, 110.00, 146.83, 185.00, 220.00];

    this.ambientOscillators = pitches.map(pitch => {
      const osc = this.ctx!.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, this.ctx!.currentTime);
      osc.connect(this.ambientGain!);
      osc.start();
      return osc;
    });

    this.isAmbientPlaying = true;
  }

  private stopAmbient() {
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 1.0);
      setTimeout(() => {
        this.ambientOscillators.forEach(osc => {
          try {
            osc.stop();
            osc.disconnect();
          } catch {}
        });
        this.ambientOscillators = [];
        this.isAmbientPlaying = false;
      }, 1050);
    } else {
      this.isAmbientPlaying = false;
    }
  }

  public getIsPlaying(): boolean {
    return this.isAmbientPlaying;
  }
}

export const sereneAudio = new SereneAudioController();
