import * as THREE from 'three'
import { scrollState, smooth } from './scrollState'

/**
 * The continuous "dive" from The Pour into the drink and back out.
 *
 *   pour  0.00 → 0.45  powder goes in (Flow clip or the 3D tin)
 *         0.45 → 0.70  camera rises over the glass: stir it
 *         0.78 → 1.00  camera dives into the surface; the liquid veil covers the screen
 *   inside / activgo   we are INSIDE the drink (a separate little world far below)
 *   activgo 0.86 → 1   the veil rises again and we surface for the factory line
 *
 * CameraRig recomputes this once per frame, before anything else draws.
 */
export const INSIDE = new THREE.Vector3(0, -60, 0)

export const immersion = {
  /** 0 → 1: camera above the glass looking down. */
  overhead: 0,
  /** 0 → 1: camera sinking into the drink. */
  dive: 0,
  /** 0 → 1: full-screen liquid that hides the jump between worlds. */
  veil: 0,
  /** Camera is inside the drink world. */
  inDrink: false,
  /** 0 → 1: how much the stir surface listens to the pointer. */
  stir: 0,
  /** World position of the centre of the drink's surface (written by Pour). */
  surface: new THREE.Vector3(),
  /** How fast the drink is turning (written by Pour, used for the spoon clinks). */
  spin: 0,
  /** Glass radius in world units (written by Pour). */
  surfaceR: 0.5,
}

export function updateImmersion() {
  const S = scrollState.sections
  const pour = S.pour.pin
  const inside = S.inside.pin
  const ag = S.activgo.pin
  const grain = S.grain

  // Once we've surfaced (end of Activ-Go), the pour's camera moves no longer apply.
  const before = ag < 0.97 ? 1 : 0
  immersion.overhead = smooth((pour - 0.42) / 0.14) * before
  immersion.dive = smooth((pour - 0.78) / 0.2) * before
  immersion.stir = smooth((pour - 0.54) / 0.06) * (1 - smooth((pour - 0.8) / 0.06)) * before

  const enter = smooth((pour - 0.84) / 0.12) * (1 - smooth(inside / 0.16))
  const surfacing = grain.p < 0.45 ? 1 - smooth(grain.w * 1.4) : 0
  const exit = smooth((ag - 0.86) / 0.12) * surfacing
  immersion.veil = Math.max(enter, exit)
  immersion.inDrink = pour >= 0.97 && ag < 0.97
}
