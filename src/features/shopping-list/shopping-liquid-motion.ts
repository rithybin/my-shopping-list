import { isDevice } from 'expo-device';
import { useFocusEffect } from 'expo-router';
import { DeviceMotion, type DeviceMotionMeasurement } from 'expo-sensors';
import { useCallback } from 'react';
import { AppState, Platform } from 'react-native';
import {
  useFrameCallback,
  useSharedValue,
  type FrameInfo,
  type SharedValue,
} from 'react-native-reanimated';

type Pair = [number, number];
type SurfaceMotion = [tilt: number, ripple: number, waveAmount: number];
type MotionReading = { tilt: number; ripple: number; receivedAt: number };
type MotionProps = {
  time: SharedValue<Pair>;
  slosh: SharedValue<SurfaceMotion>;
  burstRemaining: SharedValue<number>;
};

export const burstDuration = 1.1;
const canReadMotion = isDevice && (Platform.OS === 'ios' || Platform.OS === 'android');
const updateInterval = 40;
const staleAfter = 300;

function readMotion({ acceleration, accelerationIncludingGravity }: DeviceMotionMeasurement) {
  if (!accelerationIncludingGravity) return null;

  const { x: ax = 0, y: ay = 0, z: az = 0 } = acceleration ?? {};
  const gx = accelerationIncludingGravity.x - ax;
  const gy = accelerationIncludingGravity.y - ay;
  const gz = accelerationIncludingGravity.z - az;
  const gravity = Math.hypot(gx, gy, gz);
  if (!(gravity > 3 && gravity < 18)) return null;

  // The list is portrait. Project gravity into the screen plane and ignore noise near face-up.
  const tilt = Math.hypot(gx, gy) < 1.8 ? 0 : Math.atan2(gx, -gy);
  const impulse = 0.005 * (ax + ay + 0.65 * az);
  return { tilt, ripple: Math.max(-0.045, Math.min(0.045, impulse)), receivedAt: Date.now() };
}

function dampedStep(position: number, velocity: number, target: number, dt: number): Pair {
  'worklet';
  const nextVelocity = (velocity + (target - position) * 190 * dt) * Math.exp(-19 * dt);
  return [position + nextVelocity * dt, nextVelocity];
}

export function ShoppingLiquidMotion({ time, slosh, burstRemaining }: MotionProps) {
  const reading = useSharedValue<MotionReading | null>(null);
  const velocity = useSharedValue<Pair>([0, 0]);

  const tick = useCallback(
    (frame: FrameInfo) => {
      'worklet';
      const dt = Math.min(frame.timeSincePreviousFrame ?? 0, 32) / 1000;
      if (dt === 0) return;

      const sample = reading.get();
      const [tilt, ripple, waveAmount] = slosh.get();
      if (sample && Date.now() - sample.receivedAt < staleAfter) {
        const [tiltVelocity, rippleVelocity] = velocity.get();
        const difference = sample.tilt - tilt;
        // Follow the shortest rotation across the -π/π boundary.
        const angle = Math.atan2(Math.sin(difference), Math.cos(difference));
        const targetStep = Math.abs(angle) < 0.008 ? 0 : angle;
        const [step, nextTiltVelocity] = dampedStep(0, tiltVelocity, targetStep, dt);
        const [nextRipple, nextRippleVelocity] = dampedStep(ripple, rippleVelocity, sample.ripple, dt);
        slosh.set([tilt + step, nextRipple, 1 - (1 - waveAmount) * Math.exp(-12 * dt)]);
        velocity.set([nextTiltVelocity, nextRippleVelocity]);
      } else if (waveAmount > 0) {
        slosh.set([0, 0, 0]);
        velocity.set([0, 0]);
      }

      // The completion boost changes the bubble clock while leaving wave speed steady.
      const [waveTime, bubbleTime] = time.get();
      const remaining = burstRemaining.get();
      const bubbleSpeed = 1 + 3.2 * (remaining / burstDuration);
      time.set([waveTime + dt, bubbleTime + dt * bubbleSpeed]);
      if (remaining > 0) burstRemaining.set(Math.max(0, remaining - dt));
    },
    [burstRemaining, reading, slosh, time, velocity]
  );
  const frame = useFrameCallback(tick, false);

  useFocusEffect(useCallback(() => {
    let visible = false;
    let generation = 0;
    let subscription: ReturnType<typeof DeviceMotion.addListener> | undefined;

    function stopListening() {
      generation += 1;
      subscription?.remove();
      subscription = undefined;
      reading.set(null);
      slosh.set([0, 0, 0]);
      velocity.set([0, 0]);
    }

    async function startListening(request: number) {
      try {
        if (!(await DeviceMotion.isAvailableAsync()) || request !== generation) return;
        DeviceMotion.setUpdateInterval(updateInterval);
        subscription = DeviceMotion.addListener((measurement) => {
          if (request !== generation) return;
          const sample = readMotion(measurement);
          if (sample) reading.set(sample);
        });
      } catch {
        // The sphere stays level when the platform cannot provide motion data.
      }
    }

    function updateVisibility(active: boolean) {
      if (active === visible) return;
      visible = active;
      frame.setActive(active);
      if (!active) stopListening();
      else if (canReadMotion) void startListening(++generation);
    }

    const appState = AppState.addEventListener('change', (state) => updateVisibility(state === 'active'));
    updateVisibility(AppState.currentState === 'active');

    return () => {
      appState.remove();
      frame.setActive(false);
      stopListening();
    };
  }, [frame, reading, slosh, velocity]));

  return null;
}
