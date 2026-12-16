// The fixed logical layout of the window, in one place: the header band on top, the playfield,
// the right rail, and the footer. Everything else places itself from these numbers.

export const LAYOUT = {
  width: 1280,
  height: 720,
  margin: 10,
  header: { x: 10, y: 8, w: 1260, h: 40 },
  field: { x: 10, y: 52, w: 800, h: 520 },
  rail: { x: 818, y: 52, w: 452, h: 520 },
  footer: { x: 10, y: 578, w: 1260, h: 132 },
};

export const COLORS = {
  ink: '#e9e2cf',
  muted: '#9a927f',
  faint: '#5f594c',
  amber: '#f2b33d',
  amberDim: '#8a6420',
  red: '#e0553f',
  green: '#7fd18a',
  blue: '#8fb8d8',
  panel: '#12161b',
  panelRaised: '#181d24',
  border: '#2a3038',
  fieldFloor: '#0d1114',
  wall: '#232a31',
  wallTop: '#39424c',
  cover: '#2e3740',
  lamp: '#ffd27a',
  guard: '#d06a4a',
  cone: 'rgba(230,190,90,0.16)',
  coneAlert: 'rgba(230,80,60,0.28)',
  player: '#8fd7c4',
  exit: '#7fd18a',
};

export const FONT = '"Segoe UI", system-ui, -apple-system, sans-serif';
export const MONO = 'Consolas, "Cascadia Mono", monospace';
