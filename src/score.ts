// Four eight-beat phrases in D major pentatonic. Empty slots leave room for
// wind and pickups. The board answers on the offbeat.
const phrases = [
  [0, 7, 12, 16],
  [14, 7, 9, 4],
  [7, 12, 19, 16],
  [14, 12, 7, null],
  [9, null, 4, 7],
  [2, 4, 9, 14],
  [16, 19, 21, null],
  [12, 9, 7, 0],
]
const verses = [
  [0, 1, 2, 3],
  [4, 5, 2, 7],
  [0, 5, 6, 3],
  [4, 1, 6, 7],
]

export function melody(beat: number, biome: number, surf: boolean, flow: number) {
  const verse = verses[(Math.floor(beat / 32) + biome + Number(surf)) % verses.length]
  const phrase = phrases[verse[Math.floor(beat / 8) % 4]]
  const j = beat % 8
  const index = Math.floor(j / 2)
  const note = phrase[index]
  if (note === null) return null
  const delay = surf && index === 1 ? 1 : 0
  if (j % 2 === delay) return note
  if (flow <= 0.7 || j % 4 !== 1) return null
  const answer = phrase[index + 1]
  return answer === null ? null : answer - 12
}
