export const sphereSize = 96;

export const liquidShader = `
  uniform float2 time;
  uniform float fillLevel;
  uniform float tilt;
  uniform float2 surfaceMotion;
  layout(color) uniform half4 liquidColor;
  layout(color) uniform half4 highlightColor;

  half4 main(float2 position) {
    float2 centered = position / ${sphereSize.toFixed(1)} - 0.5;
    float sine = sin(tilt);
    float cosine = cos(tilt);
    // Rotate the water around the circle's center to keep the fill proportion steady.
    float2 p = float2(cosine * centered.x - sine * centered.y,
                      sine * centered.x + cosine * centered.y) + 0.5;
    float fill = clamp(fillLevel, 0.01, 1.0);
    float level = 1.0 - fill;
    float waveFade = surfaceMotion.y * smoothstep(0.01, 0.16, min(fill, level));
    float frontRipple = surfaceMotion.x * sin(p.x * 9.0 - time.x * 3.4);
    float backRipple = 0.65 * surfaceMotion.x * sin(p.x * 10.0 - time.x * 2.7 + 1.6);
    float front = level + waveFade * (0.026 * sin(p.x * 7.0 - time.x * 1.05) + frontRipple);
    float back = level + waveFade * (0.018 * sin(p.x * 9.0 + time.x * 0.72 + 1.4) - 0.023 + backRipple);

    float surfaceAA = 0.004;
    float frontMask = smoothstep(-surfaceAA, surfaceAA, p.y - front);
    float backMask = smoothstep(-surfaceAA, surfaceAA, p.y - back);
    if (fill >= 1.0) {
      frontMask = 1.0;
    }

    float depth = max(p.y - front, 0.0);
    float surfaceGlow = exp(-depth * 27.0);
    float light = clamp(0.48 * surfaceGlow + 0.16 * (1.0 - p.x), 0.0, 1.0);
    half3 frontColor = mix(liquidColor.rgb * (1.0 - 0.32 * depth), highlightColor.rgb, light);
    half3 backColor = mix(liquidColor.rgb, highlightColor.rgb, 0.72);

    float bubbles = 0.0;
    for (int i = 0; i < 4; ++i) {
      float lane = float(i);
      float phase = fract(time.y * (0.14 + lane * 0.018) + lane * 0.29 + 0.09);
      float x = 0.24 + lane * 0.17 + 0.025 * sin(time.y * 0.88 + lane * 2.1);
      float bottom = 0.96 - abs(x - 0.5) * 0.28;
      float y = mix(bottom, min(bottom, level + 0.035), phase);
      float radius = 0.010 + 0.003 * mod(lane, 3.0);
      float distanceToBubble = length(p - float2(x, y));
      float edge = 1.0 - smoothstep(0.002, 0.006, abs(distanceToBubble - radius));
      float core = 1.0 - smoothstep(radius * 0.38, radius, distanceToBubble);
      float fade = smoothstep(0.0, 0.12, phase) * (1.0 - smoothstep(0.8, 1.0, phase));
      bubbles += (0.66 * edge + 0.24 * core) * fade;
    }
    float bubbleLight = clamp(bubbles, 0.0, 1.0) * smoothstep(0.07, 0.22, fill);
    frontColor = mix(frontColor, highlightColor.rgb, bubbleLight);

    float backAlpha = 0.76 * backMask * (1.0 - frontMask);
    return half4(frontColor * frontMask + backColor * backAlpha, frontMask + backAlpha);
  }
`;
