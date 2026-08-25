export type PaletteName = 'pastel' | 'candy' | 'ocean'

export const PALETTES: Record<PaletteName, string[]> = {
  pastel: [
    '#FFADAD', '#FFD6A5', '#FDFFB6', '#CAFFBF', '#9BF6FF', '#A0C4FF',
    '#BDB2FF', '#FFC6FF', '#FFE066', '#B5EAD7', '#FFB7B2', '#C7CEEA',
  ],
  candy: [
    '#FF8FA3', '#FFC66B', '#7BD88F', '#6FB7FF', '#C79BF2', '#FF9EC0',
    '#FFE066', '#66D9C2', '#8FA8FF', '#F49BC4', '#A5E88B', '#6FD6E0',
  ],
  ocean: [
    '#A8DADC', '#BDE0FE', '#A2D2FF', '#B9F3E4', '#C1F0DC', '#AEE2FF',
    '#9AD0EC', '#B8E8E0', '#C4E3E8', '#AFD8F0', '#BEE7E8', '#A6D9E8',
  ],
}

export const optionColor = (i: number, palette: PaletteName = 'pastel') => {
  const p = PALETTES[palette]
  return p[((i % p.length) + p.length) % p.length]
}

export const CONFETTI_COLORS = ['#ffadad', '#ffd6a5', '#caffbf', '#9bf6ff', '#a0c4ff', '#bdb2ff', '#ffc6ff']
