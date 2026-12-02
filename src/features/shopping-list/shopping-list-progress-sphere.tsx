import {
  Canvas,
  Circle,
  RadialGradient,
  Shader,
  Skia,
  vec,
  type SkRuntimeEffect,
} from '@shopify/react-native-skia';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import {
  ReduceMotion,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

import { ShoppingLiquidMotion, burstDuration } from './shopping-liquid-motion';
import { liquidShader, sphereSize } from './shopping-liquid-shader';

type ProgressProps = { checked: number; total: number; completionEvents: number };

const radius = sphereSize / 2;
const minimumFill = 0.01;

function compileLiquidShader() {
  try {
    const effect = Skia.RuntimeEffect.Make(liquidShader);
    if (effect) return effect;
    console.warn('Shopping list liquid shader failed to compile.');
  } catch (error) {
    console.warn('Shopping list liquid shader failed to compile.', error);
  }
  return null;
}

const liquidEffect = compileLiquidShader();

function useSystemReducedMotion() {
  const initialPreference = useReducedMotion();
  const [reducedMotion, setReducedMotion] = useState(initialPreference);

  useEffect(() => {
    let readInitialPreference = true;
    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      readInitialPreference = false;
      setReducedMotion(enabled);
    });
    void AccessibilityInfo.isReduceMotionEnabled().then(
      (enabled) => {
        if (readInitialPreference) setReducedMotion(enabled);
      },
      () => undefined
    );
    return () => {
      readInitialPreference = false;
      subscription.remove();
    };
  }, []);

  return reducedMotion;
}

function LiquidSphere({ checked, total, completionEvents, effect }: ProgressProps & { effect: SkRuntimeEffect }) {
  const theme = useTheme();
  const reducedMotion = useSystemReducedMotion();
  const progress = total === 0 ? 0 : checked / total;
  const target = minimumFill + (1 - minimumFill) * progress;
  const fillLevel = useSharedValue(target);
  const time = useSharedValue<[number, number]>([0, 0]);
  const slosh = useSharedValue<[number, number, number]>([0, 0, 0]);
  const burstRemaining = useSharedValue(0);
  const previousCompletionEvents = useRef(completionEvents);
  const liquidColor = useMemo(() => Skia.Color(theme.progressLiquid), [theme.progressLiquid]);
  const highlightColor = useMemo(() => Skia.Color(theme.progressHighlight), [theme.progressHighlight]);

  useEffect(() => {
    if (reducedMotion) {
      fillLevel.set(target);
    } else {
      fillLevel.set(
        withSpring(target, {
          duration: 400,
          dampingRatio: 1,
          overshootClamping: true,
          reduceMotion: ReduceMotion.Never,
        })
      );
    }
  }, [fillLevel, reducedMotion, target]);

  useEffect(() => {
    if (reducedMotion) {
      burstRemaining.set(0);
      slosh.set([0, 0, 0]);
    } else if (completionEvents > previousCompletionEvents.current) {
      burstRemaining.set(burstDuration);
    }
    previousCompletionEvents.current = completionEvents;
  }, [burstRemaining, completionEvents, reducedMotion, slosh]);

  const uniforms = useDerivedValue(() => {
    const [tilt, ripple, waveAmount] = slosh.get();
    return {
      time: time.get(),
      fillLevel: fillLevel.get(),
      tilt,
      surfaceMotion: [ripple, waveAmount],
      liquidColor,
      highlightColor,
    };
  });

  return (
    <>
      {!reducedMotion && (
        <ShoppingLiquidMotion time={time} slosh={slosh} burstRemaining={burstRemaining} />
      )}
      <Canvas style={styles.canvas} accessible={false}>
        <Circle cx={radius} cy={radius} r={radius}>
          <RadialGradient
            c={vec(radius * 0.64, radius * 0.46)}
            r={sphereSize * 0.79}
            colors={[theme.background, theme.backgroundElement, theme.backgroundSelected]}
          />
        </Circle>
        <Circle cx={radius} cy={radius} r={radius}>
          <Shader source={effect} uniforms={uniforms} />
        </Circle>
      </Canvas>
    </>
  );
}

export function ShoppingListProgressSphere(props: ProgressProps) {
  const theme = useTheme();
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`${props.checked} of ${props.total} ticked off`}
      style={[styles.sphere, { backgroundColor: theme.backgroundElement }]}>
      {liquidEffect && <LiquidSphere {...props} effect={liquidEffect} />}
    </View>
  );
}

const styles = StyleSheet.create({
  sphere: {
    alignSelf: 'center',
    width: sphereSize,
    height: sphereSize,
    borderRadius: radius,
  },
  canvas: { flex: 1 },
});
