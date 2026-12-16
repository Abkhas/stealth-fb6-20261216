// The things you can throw or set down: a brass lure that clinks, a smoke puff that masks you,
// and the signal lamp you steal.

export function makeLure(x, y) {
  return { x, y, age: 0 };
}

export function makeSmoke(x, y) {
  return { x, y, life: 5 };
}

/** The lootable lamp: its worth, and whether it has been taken this visit. */
export function makeLamp(id, x, y) {
  return { id, x, y, taken: false, name: `signal lamp ${id + 1}`, worth: 60 };
}
