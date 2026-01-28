import { RemotionExample } from "./index";

export const electricTwinIntroCode = `import { useCurrentFrame, AbsoluteFill, spring, useVideoConfig, interpolate } from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";

// Load Inter font
const { fontFamily: interFont } = loadInter();

// Cabinet Grotesk font (loaded via CSS)
const TITLE_FONT = "'Cabinet Grotesk', sans-serif";

export const MyAnimation = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Content
  const TITLE = "Electric Twin";
  const TAGLINE = "Ask Them Anything";

  // Colors - Clean minimal palette
  const BG_COLOR = "#FAFAFA";
  const TITLE_COLOR = "#0A0A0A";
  const TAGLINE_COLOR = "#525252";

  // Typography (sized for 1080x1080 with 32px margins)
  const TITLE_SIZE = 145;
  const TAGLINE_SIZE = 38;

  // Animation timing
  const LETTER_STAGGER = 3; // frames between each letter
  const TAGLINE_START = 60; // when tagline begins

  // Animate each letter of the title
  const titleLetters = TITLE.split("").map((letter, i) => {
    const delay = i * LETTER_STAGGER;

    const progress = spring({
      frame: frame - delay,
      fps,
      config: {
        damping: 12,
        stiffness: 100,
        mass: 0.8,
      },
    });

    const y = interpolate(progress, [0, 1], [80, 0]);
    const opacity = interpolate(progress, [0, 1], [0, 1]);
    const rotateX = interpolate(progress, [0, 1], [-90, 0]);

    return (
      <span
        key={i}
        style={{
          display: "inline-block",
          transform: \`translateY(\${y}px) perspective(400px) rotateX(\${rotateX}deg)\`,
          opacity,
          transformOrigin: "center bottom",
        }}
      >
        {letter === " " ? "\\u00A0" : letter}
      </span>
    );
  });

  // Tagline animation
  const taglineProgress = spring({
    frame: frame - TAGLINE_START,
    fps,
    config: {
      damping: 20,
      stiffness: 80,
      mass: 1,
    },
  });

  const taglineY = interpolate(taglineProgress, [0, 1], [30, 0]);
  const taglineOpacity = interpolate(taglineProgress, [0, 1], [0, 1]);

  // Subtle line animation
  const lineWidth = interpolate(
    taglineProgress,
    [0, 1],
    [0, 120],
    { extrapolateRight: "clamp" }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: BG_COLOR,
        justifyContent: "center",
        alignItems: "center",
        padding: 32,
      }}
    >
      {/* Title - Cabinet Grotesk */}
      <div
        style={{
          fontSize: TITLE_SIZE,
          fontWeight: 800,
          fontFamily: TITLE_FONT,
          color: TITLE_COLOR,
          letterSpacing: "-0.02em",
          lineHeight: 1,
        }}
      >
        {titleLetters}
      </div>

      {/* Decorative line */}
      <div
        style={{
          width: lineWidth,
          height: 2,
          backgroundColor: TITLE_COLOR,
          marginTop: 32,
          marginBottom: 24,
          opacity: taglineOpacity,
        }}
      />

      {/* Tagline - Inter */}
      <div
        style={{
          fontSize: TAGLINE_SIZE,
          fontWeight: 400,
          fontFamily: interFont,
          color: TAGLINE_COLOR,
          letterSpacing: "0.08em",
          textTransform: "none",
          transform: \`translateY(\${taglineY}px)\`,
          opacity: taglineOpacity,
        }}
      >
        {TAGLINE}
      </div>
    </AbsoluteFill>
  );
};`;

export const electricTwinIntroExample: RemotionExample = {
  id: "electric-twin-intro",
  name: "Electric Twin Intro",
  description: "Clean kinetic typography intro with spring animations",
  category: "Text",
  durationInFrames: 150,
  fps: 30,
  code: electricTwinIntroCode,
};
