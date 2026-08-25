import confetti from 'canvas-confetti'
import { CONFETTI_COLORS } from './colors'
import type { WinEffect } from '../store/useWheelStore'

export function fireConfetti() {
  confetti({ particleCount: 130, spread: 78, origin: { y: 0.62 }, colors: CONFETTI_COLORS })
  setTimeout(
    () => confetti({ particleCount: 70, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: CONFETTI_COLORS }),
    260,
  )
  setTimeout(
    () => confetti({ particleCount: 70, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: CONFETTI_COLORS }),
    430,
  )
}

export function fireFireworks() {
  const colors = ['#7c3aed', '#9333ea', '#fbbf24', '#f87171', '#34d399']
  for (let i = 0; i < 6; i++) {
    setTimeout(() => {
      confetti({
        particleCount: 90,
        spread: 360,
        startVelocity: 38,
        gravity: 0.9,
        ticks: 220,
        scalar: 1.1,
        origin: { x: 0.2 + Math.random() * 0.6, y: 0.15 + Math.random() * 0.4 },
        colors: [colors[i % colors.length], '#ffffff'],
      })
    }, i * 220)
  }
}

export function fireStars() {
  const star = confetti.shapeFromText({ text: '⭐', scalar: 2 })
  for (let i = 0; i < 4; i++) {
    setTimeout(() => {
      confetti({
        particleCount: 30,
        spread: 110,
        startVelocity: 26,
        gravity: 0.55,
        ticks: 190,
        scalar: 1.7,
        shapes: [star],
        colors: ['#fbbf24', '#fde047', '#f59e0b'],
        origin: { x: 0.25 + Math.random() * 0.5, y: 0.35 + Math.random() * 0.25 },
      })
    }, i * 280)
  }
}

export function fireWinEffect(effect: WinEffect) {
  if (effect === 'confetti') fireConfetti()
  else if (effect === 'fireworks') fireFireworks()
  else fireStars()
}
