export function playWinnerSound() {
  if (typeof window === 'undefined' || typeof window.AudioContext !== 'function') {
    return Promise.resolve(false)
  }

  const context = new window.AudioContext()
  const playChime = () => {
    const notes = [
      { frequency: 523.25, start: 0, duration: 0.2 },
      { frequency: 659.25, start: 0.16, duration: 0.2 },
      { frequency: 783.99, start: 0.32, duration: 0.42 },
    ]

    notes.forEach(({ frequency, start, duration }) => {
      const oscillator = context.createOscillator()
      const gain = context.createGain()
      const startsAt = context.currentTime + start
      const endsAt = startsAt + duration

      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      gain.gain.setValueAtTime(0.001, startsAt)
      gain.gain.exponentialRampToValueAtTime(0.16, startsAt + 0.025)
      gain.gain.exponentialRampToValueAtTime(0.001, endsAt)
      oscillator.connect(gain)
      gain.connect(context.destination)
      oscillator.start(startsAt)
      oscillator.stop(endsAt)
    })

    window.setTimeout(() => { void context.close() }, 1200)
    return true
  }

  if (context.state === 'suspended') {
    return context.resume().then(playChime, () => {
      void context.close()
      return false
    })
  }

  return Promise.resolve(playChime())
}
