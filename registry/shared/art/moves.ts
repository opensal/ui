// How the figure stands, bends and lifts. Every pose is worked out from where the hips, hands and feet are, so feet stay
// on the floor and hands reach what they hold. Angles are in degrees: 0 hangs straight down, and -90 points forward.
export type Limb = readonly [upper: number, lower: number]
export type Pose = { hips: readonly [x: number, y: number]; /** 0 stands tall, 90 leans flat forward. */ lean: number; nearArm: Limb; farArm: Limb; nearLeg: Limb; farLeg: Limb }

export const BODY = { thigh: 44, shin: 44, back: 60, upperArm: 31, forearm: 29 }
const deg = (r: number) => (r * 180) / Math.PI, rad = (d: number) => (d * Math.PI) / 180, toward = (x: number, y: number) => deg(Math.atan2(-x, y)), mix = (a: number, b: number, k: number) => a + (b - a) * k

/** Bends two bones so the second one ends at a point. */
function reach(x: number, y: number, tx: number, ty: number, one: number, two: number, side: 1 | -1): Limb {
  const far = Math.min(Math.hypot(tx - x, ty - y), one + two - 0.01), line = toward(tx - x, ty - y), bend = deg(Math.acos((one * one + far * far - two * two) / (2 * one * far))), upper = line - bend * side
  return [upper, toward(tx - (x - one * Math.sin(rad(upper))), ty - (y + one * Math.cos(rad(upper))))]
}
const leg = (h: Pose["hips"], x: number, y = 0): Limb => reach(h[0], h[1], x, y, BODY.thigh, BODY.shin, 1)
const arm = (h: Pose["hips"], lean: number, x: number, y: number): Limb => reach(h[0] + 56 * Math.sin(rad(lean)), h[1] - 56 * Math.cos(rad(lean)), x, y, BODY.upperArm, BODY.forearm, -1)
const knee = (h: Pose["hips"], kx: number, ky: number, fx: number, fy: number): Limb => [toward(kx - h[0], ky - h[1]), toward(fx - kx, fy - ky)]
const STAND: Pose["hips"] = [0, -87]

/** Exercises that go from a start to an end and back. `k` is how far, from 0 to 1. */
export const MOVES = {
  squat: (k: number): Pose => { const hips = [mix(0, -24, k), mix(-86, -44, k)] as const, a: Limb = [mix(-8, -86, k), mix(-14, -90, k)]; return { hips, lean: 30 * k, nearArm: a, farArm: a, nearLeg: leg(hips, 4), farLeg: leg(hips, -6) } },
  chair: (k: number): Pose => { const hips = [mix(0, -30, k), mix(-86, -52, k)] as const, a: Limb = [mix(-8, -86, k), mix(-14, -90, k)]; return { hips, lean: 30 * k, nearArm: a, farArm: a, nearLeg: leg(hips, 4), farLeg: leg(hips, -6) } },
  press: (k: number): Pose => ({ hips: STAND, lean: 0, nearArm: [mix(-38, -168, k), mix(-172, -180, k)], farArm: [mix(-30, -172, k), mix(-168, -182, k)], nearLeg: leg(STAND, 5), farLeg: leg(STAND, -7) }),
  curl: (k: number): Pose => ({ hips: STAND, lean: 0, nearArm: [mix(-2, -14, k), mix(-8, -140, k)], farArm: [mix(4, -6, k), mix(-2, -130, k)], nearLeg: leg(STAND, 5), farLeg: leg(STAND, -7) }),
  fold: (k: number): Pose => { const hips = [-12 * k, -86] as const; return { hips, lean: mix(-6, 118, k), nearArm: [mix(-176, -14, k), mix(-180, -8, k)], farArm: [mix(-170, -8, k), mix(-176, -2, k)], nearLeg: leg(hips, 4), farLeg: leg(hips, -6) } },
  bridge: (k: number): Pose => { const y = mix(-13, -46, k), hips = [-62 + Math.sqrt(BODY.back ** 2 - (y + 13) ** 2), y] as const; return { hips, lean: deg(Math.atan2(-62 - hips[0], y + 13)), nearArm: [-80, -88], farArm: [-78, -88], nearLeg: leg(hips, 44), farLeg: leg(hips, 38) } },
  balance: (k: number): Pose => { const s = mix(-3, 3, k); return { hips: STAND, lean: s, nearArm: [178 - s, 184], farArm: [-172 - s, -186], nearLeg: [-62, 42], farLeg: leg(STAND, 0) } },
} as const
export type Move = keyof typeof MOVES

const still = (hips: Pose["hips"], lean: number, rest: (h: Pose["hips"]) => Omit<Pose, "hips" | "lean">): Pose => ({ hips, lean, ...rest(hips) })
/** Yoga poses. The figure can flow from any one to any other. */
export const POSES = {
  mountain: still(STAND, 0, (h) => ({ nearArm: [-180, -180], farArm: [-176, -184], nearLeg: leg(h, 5), farLeg: leg(h, -7) })),
  forwardFold: still([-12, -86], 118, (h) => ({ nearArm: [-14, -8], farArm: [-8, -2], nearLeg: leg(h, 4), farLeg: leg(h, -6) })),
  plank: still([-8, -38], 68, (h) => ({ nearArm: arm(h, 68, 47, -2), farArm: arm(h, 68, 40, -2), nearLeg: leg(h, -92, -8), farLeg: leg(h, -86, -6) })),
  cobra: still([-6, -13], 48, (h) => ({ nearArm: arm(h, 48, 46, -3), farArm: arm(h, 48, 40, -3), nearLeg: leg(h, -92, -8), farLeg: leg(h, -88, -6) })),
  downwardDog: still([-14, -80], 133, (h) => ({ nearArm: arm(h, 133, 66, -3), farArm: arm(h, 133, 60, -3), nearLeg: leg(h, -46, -2), farLeg: leg(h, -54, -2) })),
  warrior: still([0, -60], 0, (h) => ({ nearArm: [-90, -90], farArm: [90, 90], nearLeg: leg(h, 46), farLeg: leg(h, -62, -2) })),
  child: still([-38, -32], 103, (h) => ({ nearArm: arm(h, 103, 74, -3), farArm: arm(h, 103, 68, -3), nearLeg: knee(h, 2, -11, -40, -6), farLeg: knee(h, -2, -9, -44, -5) })),
  tree: still(STAND, 0, (h) => ({ nearArm: [-180, -182], farArm: [-176, -186], nearLeg: [-62, 42], farLeg: leg(h, 0) })),
} as const satisfies Record<string, Pose>
export type PoseName = keyof typeof POSES
