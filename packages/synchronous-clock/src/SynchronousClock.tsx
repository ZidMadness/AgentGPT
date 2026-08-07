import { useCurrentFrame, useVideoConfig, AbsoluteFill } from "remotion";

// Design tokens matching the AgentGPT dark palette from packages/hyperframes/src/render.ts
const COLOR_BG = "#18181b";
const COLOR_SURFACE = "#27272a";
const COLOR_BORDER = "rgba(255,255,255,0.12)";
const COLOR_TEXT = "#f4f4f5";
const COLOR_MUTED = "#a1a1aa";
const COLOR_ACCENT = "#f59e0b"; // amber — second hand + pivot
const COLOR_TICK = "rgba(255,255,255,0.3)";

export const CLOCK_FPS = 30;
export const CLOCK_DURATION_IN_FRAMES = 900; // 30 seconds

function frameToTime(frame: number, fps: number) {
  const totalSeconds = frame / fps;
  const hours = Math.floor(totalSeconds / 3600) % 12;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const seconds = Math.floor(totalSeconds) % 60;
  const millis = Math.round((totalSeconds % 1) * 1000);

  // Compound angular positions so hands creep continuously
  const hourDeg = (hours / 12) * 360 + (minutes / 60) * 30 + (seconds / 3600) * 30;
  const minuteDeg = (minutes / 60) * 360 + (seconds / 60) * 6;
  // Smooth sweep — uses floating-point totalSeconds, not integer seconds
  const secondDeg = ((totalSeconds % 60) / 60) * 360;

  return { hours, minutes, seconds, millis, hourDeg, minuteDeg, secondDeg };
}

interface HandProps {
  angleDeg: number;
  length: number;
  width: number;
  color: string;
  cx: number;
  cy: number;
  radius: number;
}

const ClockHand: React.FC<HandProps> = ({ angleDeg, length, width, color, cx, cy, radius }) => {
  const rad = (angleDeg - 90) * (Math.PI / 180);
  const tipX = cx + radius * length * Math.cos(rad);
  const tipY = cy + radius * length * Math.sin(rad);
  const tailLen = radius * 0.12;
  const tailX = cx - tailLen * Math.cos(rad);
  const tailY = cy - tailLen * Math.sin(rad);

  return (
    <line
      x1={tailX}
      y1={tailY}
      x2={tipX}
      y2={tipY}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
    />
  );
};

const pad = (n: number, digits: number) => String(n).padStart(digits, "0");

interface DigitalReadoutProps {
  hours: number;
  minutes: number;
  seconds: number;
  millis: number;
}

const DigitalReadout: React.FC<DigitalReadoutProps> = ({ hours, minutes, seconds, millis }) => {
  const hms = `${pad(hours, 2)}:${pad(minutes, 2)}:${pad(seconds, 2)}`;
  const ms = `.${pad(millis, 3)}`;

  return (
    <text
      x="50%"
      y="82%"
      textAnchor="middle"
      fill={COLOR_TEXT}
      fontSize="28"
      fontFamily="'Courier New', Courier, monospace"
      letterSpacing="2"
    >
      <tspan fill={COLOR_TEXT}>{hms}</tspan>
      <tspan fill={COLOR_MUTED}>{ms}</tspan>
    </text>
  );
};

export const SynchronousClock: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { hours, minutes, seconds, millis, hourDeg, minuteDeg, secondDeg } = frameToTime(
    frame,
    fps
  );

  const CX = 250,
    CY = 250,
    R = 200;

  const ticks = Array.from({ length: 60 }, (_, i) => {
    const isMajor = i % 5 === 0;
    const tickRad = (i / 60) * 2 * Math.PI - Math.PI / 2;
    const outerR = R;
    const innerR = isMajor ? R - 20 : R - 10;
    return {
      x1: CX + outerR * Math.cos(tickRad),
      y1: CY + outerR * Math.sin(tickRad),
      x2: CX + innerR * Math.cos(tickRad),
      y2: CY + innerR * Math.sin(tickRad),
      isMajor,
    };
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLOR_BG,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg viewBox="0 0 500 500" width={500} height={500}>
        {/* Bezel */}
        <circle cx={CX} cy={CY} r={R + 8} fill="none" stroke={COLOR_BORDER} strokeWidth={3} />

        {/* Face */}
        <circle cx={CX} cy={CY} r={R} fill={COLOR_SURFACE} />

        {/* Tick marks */}
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={t.isMajor ? COLOR_TEXT : COLOR_TICK}
            strokeWidth={t.isMajor ? 2.5 : 1}
            strokeLinecap="round"
          />
        ))}

        {/* Cardinal numerals */}
        {([12, 3, 6, 9] as const).map((num, i) => {
          const angle = (i / 4) * 2 * Math.PI - Math.PI / 2;
          return (
            <text
              key={num}
              x={CX + (R - 38) * Math.cos(angle)}
              y={CY + (R - 38) * Math.sin(angle)}
              textAnchor="middle"
              dominantBaseline="central"
              fill={COLOR_MUTED}
              fontSize="22"
              fontFamily="'Courier New', Courier, monospace"
              fontWeight="700"
            >
              {num}
            </text>
          );
        })}

        {/* Hands */}
        <ClockHand angleDeg={hourDeg} length={0.45} width={8} color={COLOR_TEXT} cx={CX} cy={CY} radius={R} />
        <ClockHand angleDeg={minuteDeg} length={0.65} width={5} color={COLOR_TEXT} cx={CX} cy={CY} radius={R} />
        <ClockHand angleDeg={secondDeg} length={0.8} width={2} color={COLOR_ACCENT} cx={CX} cy={CY} radius={R} />

        {/* Center pivot */}
        <circle cx={CX} cy={CY} r={6} fill={COLOR_ACCENT} />
        <circle cx={CX} cy={CY} r={3} fill={COLOR_BG} />

        {/* Digital readout */}
        <DigitalReadout hours={hours} minutes={minutes} seconds={seconds} millis={millis} />

        {/* Label */}
        <text
          x={CX}
          y={CY + R + 30}
          textAnchor="middle"
          fill={COLOR_MUTED}
          fontSize="13"
          fontFamily="'Courier New', Courier, monospace"
          letterSpacing="3"
        >
          SYNC · AgentGPT
        </text>
      </svg>
    </AbsoluteFill>
  );
};
