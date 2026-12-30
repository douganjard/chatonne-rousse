export type MovementInput = { heading: number; strength: number };

export function createMovementInput(): MovementInput {
  return { heading: 0, strength: 0 };
}

export function joystickInput(x: number, y: number): MovementInput {
  const distance = Math.hypot(x, y);
  return {
    heading: Math.atan2(-x, -y),
    strength: Math.max(0, Math.min(1, (distance - 0.12) / 0.78)),
  };
}

export function headingError(target: number, facing: number) {
  const delta = target - facing;
  return Math.atan2(Math.sin(delta), Math.cos(delta));
}
