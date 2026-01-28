import {
  useCurrentFrame,
  AbsoluteFill,
  spring,
  useVideoConfig,
  interpolate,
  Sequence,
  Easing,
  Img,
  Video,
  staticFile,
} from "remotion";

// ============ BACKGROUND TOGGLE ============
// Set to true to use video background, false for image background
const USE_VIDEO_BACKGROUND = false;
// ===========================================
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { useEffect } from "react";
import {
  ArrowUp,
  Search,
  ClipboardList,
  Sparkles,
  Users,
  Plus,
  SquareSlash,
} from "lucide-react";

const { fontFamily: interFont } = loadInter();

// Load Cabinet Grotesk from CDN
const loadCabinetGrotesk = () => {
  if (typeof document !== "undefined") {
    const linkId = "cabinet-grotesk-font";
    if (!document.getElementById(linkId)) {
      const link = document.createElement("link");
      link.id = linkId;
      link.href = "https://fonts.cdnfonts.com/css/cabinet-grotesk";
      link.rel = "stylesheet";
      document.head.appendChild(link);
    }
  }
};

const CABINET_FONT = "'Cabinet Grotesk', sans-serif";

// Colors matching the Electric Twin brand (from Figma specs)
const COLORS = {
  orange: "#E8A838",
  orangeLight: "#F5C969",
  red: "#dc3b15", // Submit button red from Figma
  redChart: "#E54D3D", // Coral red for bar charts
  background: "#1a1612",
  cardBg: "rgba(255, 255, 255, 0.85)",
  cardBorder: "rgba(255, 255, 255, 0.4)",
  cardBorderLight: "rgba(255, 255, 255, 0.15)",
  textDark: "#313131", // From Figma
  textMuted: "#78716c", // stone-500 from Figma
  textLight: "#FFFFFF",
  mention: "#78716c", // @mention color from Figma (stone-500)
  tagBorder: "#d9d9d9", // Tag border from Figma
  glassBg: "rgba(255, 255, 255, 0.2)", // Glass background from Figma
  glassHighlight: "rgba(255, 255, 255, 0.9)",
};

// UI Scale factor - 2.4 = 120% size at 2x resolution (1.2 * 2)
const UI_SCALE = 2.4;

// Spring configurations (from Remotion best practices)
const SPRING_CONFIGS = {
  smooth: { damping: 200 }, // Smooth, no bounce
  snappy: { damping: 20, stiffness: 200 }, // Snappy UI elements
  barChart: { damping: 18, stiffness: 80 }, // Bar chart growth
  headline: { damping: 15, stiffness: 120, mass: 0.8 }, // Headline reveal
};

// iOS Liquid Glass Card wrapper - glass border with solid white interior (from Figma specs)
const GlassCard = ({
  children,
  style,
  width = 644,
  innerPadding = "24px 22px",
  showBorder = false,
  outerRadius = 30,
  innerRadius = 20,
  innerBorder = "1px solid #e4e4e7",
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
  width?: number;
  innerPadding?: string | number;
  showBorder?: boolean;
  outerRadius?: number;
  innerRadius?: number;
  innerBorder?: string;
}) => {
  const BORDER_WIDTH = 10; // From Figma: padding 10px

  return (
    <div
      style={{
        width,
        padding: BORDER_WIDTH,
        borderRadius: outerRadius,
        backgroundColor: COLORS.glassBg, // rgba(255,255,255,0.2) from Figma
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        boxShadow: `
          0px 3.446px 3.446px rgba(0, 0, 0, 0.12),
          0px 8.614px 31.872px rgba(0, 0, 0, 0.12)
        `, // From Figma
        ...style,
      }}
    >
      {/* Inner solid white container */}
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: innerRadius,
          border: innerBorder,
          boxShadow: "0px 1.378px 2.757px rgba(0, 0, 0, 0.05)", // From Figma
          padding: innerPadding,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Electric Twin Logo from public folder
const ElectricTwinLogo = ({ height = 32 }: { height?: number }) => (
  <Img
    src={staticFile("Electric-Twin-logo.png")}
    style={{ height, width: "auto" }}
  />
);

// Animated headline with word-by-word reveal using spring delay
const AnimatedHeadline = ({ text }: { text: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");
  const WORD_STAGGER = 6; // frames between each word

  return (
    <div
      style={{
        fontFamily: CABINET_FONT,
        fontSize: 72,
        fontWeight: 800,
        color: COLORS.textLight,
        letterSpacing: "-0.02em",
        lineHeight: 1.1,
      }}
    >
      {words.map((word, i) => {
        const progress = spring({
          frame,
          fps,
          delay: i * WORD_STAGGER,
          config: SPRING_CONFIGS.headline,
        });
        const y = interpolate(progress, [0, 1], [40, 0]);

        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              transform: `translateY(${y}px)`,
              opacity: progress,
              marginRight: "0.3em",
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

// Typewriter effect helper (from Remotion best practices)
const getTypedText = ({
  frame,
  fullText,
  charFrames,
}: {
  frame: number;
  fullText: string;
  charFrames: number;
}): number => {
  return Math.min(Math.floor(frame / charFrames), fullText.length);
};

// Morphing Question Input Card with Loading State
const MorphingInputCard = ({
  isLoading,
}: {
  isLoading: boolean;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const question = "Would @commuters pay £2 more for a guaranteed seat on the Tube?";
  const CHAR_FRAMES = 2; // frames per character
  const visibleChars = getTypedText({ frame, fullText: question, charFrames: CHAR_FRAMES });
  const displayText = question.slice(0, visibleChars);

  // Split for styling the @mention
  const beforeMention = "Would ";
  const mention = "@commuters";

  const getStyledText = () => {
    if (visibleChars <= beforeMention.length) {
      return <span>{displayText}</span>;
    } else if (visibleChars <= beforeMention.length + mention.length) {
      return (
        <>
          <span>{beforeMention}</span>
          <span style={{ color: COLORS.mention }}>
            {displayText.slice(beforeMention.length)}
          </span>
        </>
      );
    } else {
      return (
        <>
          <span>{beforeMention}</span>
          <span style={{ color: COLORS.mention }}>{mention}</span>
          <span>{displayText.slice(beforeMention.length + mention.length)}</span>
        </>
      );
    }
  };

  // Card entrance with spring
  const cardEntrance = spring({
    frame,
    fps,
    config: SPRING_CONFIGS.snappy,
  });
  const cardY = interpolate(cardEntrance, [0, 1], [30, 0]);

  // Loading transition timing (in seconds)
  const LOADING_START = 3.7 * fps; // When loading begins relative to card appearance
  const loadingFrame = Math.max(0, frame - LOADING_START);

  // Loading morphing animations with easing
  const contentOpacity = isLoading
    ? interpolate(loadingFrame, [0, 0.3 * fps], [1, 0], {
        easing: Easing.out(Easing.quad),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 1;

  const loadingOpacity = isLoading
    ? interpolate(loadingFrame, [0.2 * fps, 0.5 * fps], [0, 1], {
        easing: Easing.in(Easing.quad),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  // Card height - stays constant during loading
  const cardHeight = 140;

  // Loading steps
  const steps = [
    { Icon: Search, text: "Planning research..." },
    { Icon: ClipboardList, text: "Creating survey..." },
    { Icon: Users, text: "Recruiting respondents..." },
    { Icon: Sparkles, text: "Synthesizing findings..." },
  ];

  const STEP_DURATION = 1.2 * fps; // Each step lasts 1.2 seconds
  const rawStep = isLoading ? Math.floor(loadingFrame / STEP_DURATION) : 0;
  // Clamp to valid index (safety check for edge cases)
  const currentStep = Math.max(0, Math.min(
    Number.isFinite(rawStep) ? rawStep : 0,
    steps.length - 1
  ));

  // Cursor blink (from best practices)
  const CURSOR_BLINK_FRAMES = 16;
  const cursorOpacity = interpolate(
    frame % CURSOR_BLINK_FRAMES,
    [0, CURSOR_BLINK_FRAMES / 2, CURSOR_BLINK_FRAMES],
    [1, 0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        transform: `translateY(${cardY}px)`,
        opacity: cardEntrance,
      }}
    >
      <GlassCard width={624} innerPadding="24px">
        <div style={{ minHeight: cardHeight, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          {/* Question Input Content */}
          <div style={{ opacity: contentOpacity, display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
            <div
              style={{
                fontFamily: interFont,
                fontSize: 21,
                color: COLORS.textDark,
                lineHeight: 1.2,
              }}
            >
              {getStyledText()}
              <span
                style={{
                  opacity: !isLoading ? cursorOpacity : 0,
                  color: COLORS.textMuted,
                }}
              >
                |
              </span>
            </div>

            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              {/* Left buttons group */}
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {/* Plus button - 40x40 transparent container */}
                <div
                  style={{
                    width: 40,
                    height: 40,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "transparent",
                  }}
                >
                  <Plus size={16} color={COLORS.textMuted} strokeWidth={1.5} />
                </div>

                {/* Audience pill button */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 12px",
                    border: "1px solid #e4e4e7",
                    borderRadius: 9999,
                    backgroundColor: "#FFFFFF",
                    height: 36,
                  }}
                >
                  <Users size={16} color={COLORS.textMuted} strokeWidth={1.5} />
                  <span
                    style={{
                      fontFamily: interFont,
                      fontSize: 14,
                      fontWeight: 500,
                      color: COLORS.textMuted,
                      lineHeight: "20px",
                    }}
                  >
                    Audiences
                  </span>
                </div>

                {/* Methods pill button */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "8px 12px",
                    border: "1px solid #e4e4e7",
                    borderRadius: 9999,
                    backgroundColor: "#FFFFFF",
                    height: 36,
                  }}
                >
                  <SquareSlash size={16} color={COLORS.textMuted} strokeWidth={1.5} />
                  <span
                    style={{
                      fontFamily: interFont,
                      fontSize: 14,
                      fontWeight: 500,
                      color: COLORS.textMuted,
                      lineHeight: "20px",
                    }}
                  >
                    Methods
                  </span>
                </div>
              </div>

              {/* Submit button */}
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12.5,
                  backgroundColor: COLORS.red,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <ArrowUp size={16} color="white" strokeWidth={2} />
              </div>
            </div>
          </div>

          {/* Loading State Content */}
          {isLoading && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                opacity: loadingOpacity,
                padding: 24,
              }}
            >
              {/* Spinner */}
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  border: `3px solid rgba(229, 77, 61, 0.2)`,
                  borderTopColor: COLORS.red,
                  transform: `rotate(${frame * 8}deg)`,
                  marginBottom: 16,
                }}
              />

              {/* Current step */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontFamily: interFont,
                  fontSize: 16,
                  color: COLORS.textDark,
                }}
              >
                {(() => {
                  const step = steps[currentStep];
                  if (!step) return null;
                  const StepIcon = step.Icon;
                  return (
                    <StepIcon
                      size={18}
                      color={COLORS.red}
                      strokeWidth={2}
                    />
                  );
                })()}
                <span>{steps[currentStep].text}</span>
              </div>
            </div>
          )}
        </div>
      </GlassCard>
    </div>
  );
};

// Bar Chart Component - calculates bar widths proportionally and normalizes to 100%
const BarChart = ({
  data,
  maxBarWidth = 200,
  barHeight = 24,
  barColor = "#dd241d",
  barRadius = 4,
  rowGap = 16,
  labelWidth = 287,
}: {
  data: { label: string; value: number }[];
  maxBarWidth?: number;
  barHeight?: number;
  barColor?: string;
  barRadius?: number;
  rowGap?: number;
  labelWidth?: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const BAR_STAGGER = 5;

  // Normalize values to sum to 100%
  const totalValue = data.reduce((sum, item) => sum + item.value, 0);
  const normalizedData = data.map(item => ({
    ...item,
    normalizedValue: totalValue > 0 ? (item.value / totalValue) * 100 : 0,
  }));

  // Find max value for proportional bar widths
  const maxValue = Math.max(...normalizedData.map(d => d.normalizedValue));

  return (
    <div style={{ display: "flex", gap: 16 }}>
      {/* Labels column (left) */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: rowGap,
        alignItems: "flex-end",
        width: labelWidth,
      }}>
        {normalizedData.map((item, i) => {
          const barProgress = spring({
            frame,
            fps,
            delay: Math.round(0.5 * fps) + i * BAR_STAGGER,
            config: SPRING_CONFIGS.barChart,
          });

          return (
            <div
              key={i}
              style={{
                fontFamily: interFont,
                fontSize: 18,
                fontWeight: 400,
                color: "#000000",
                opacity: 0.7 * barProgress,
                textAlign: "right",
                letterSpacing: "-0.18px",
                lineHeight: 0.9,
                height: barHeight,
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
              }}
            >
              {item.label}
            </div>
          );
        })}
      </div>

      {/* Bars + Percentages column (right) */}
      <div style={{
        display: "flex",
        flexDirection: "column",
        gap: rowGap,
      }}>
        {normalizedData.map((item, i) => {
          // Bar grows smoothly
          const barProgress = spring({
            frame,
            fps,
            delay: Math.round(0.5 * fps) + i * BAR_STAGGER,
            config: SPRING_CONFIGS.barChart,
          });

          // Percentage fades in when bar is nearly complete (no counting)
          const percentageOpacity = interpolate(
            barProgress,
            [0.85, 1],
            [0, 0.7],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
          );

          // Calculate bar width proportionally (max value = max width)
          const barWidthPx = (item.normalizedValue / maxValue) * maxBarWidth * barProgress;

          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                height: barHeight,
              }}
            >
              {/* Bar */}
              <div
                style={{
                  width: barWidthPx,
                  height: barHeight,
                  backgroundColor: barColor,
                  borderRadius: barRadius,
                }}
              />
              {/* Percentage - fades in when bar completes */}
              <span
                style={{
                  fontFamily: interFont,
                  fontSize: 18,
                  fontWeight: 600,
                  color: "#000000",
                  opacity: percentageOpacity,
                  letterSpacing: "-0.18px",
                  lineHeight: 0.9,
                  minWidth: 60,
                }}
              >
                {item.normalizedValue.toFixed(1)}%
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Results Card with Bar Chart - using spring() for staggered bars (from Figma specs)
const ResultsCard = () => {
  // Raw survey data - will be normalized to 100%
  const surveyData = [
    { label: "Yes", value: 23.6 },
    { label: "No, I don't mind standing", value: 40.1 },
    { label: "No, I just leave earlier to get one", value: 10.5 },
    { label: "No, I avoid peak hours entirely", value: 12.3 },
    { label: "Not sure", value: 5.5 },
  ];

  return (
    <GlassCard
      width={664}
      innerPadding="32px 32px 64px 32px"
      outerRadius={40}
      innerRadius={32}
      innerBorder="1.391px solid #e4e4e4"
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 51,
        }}
      >
        <span
          style={{
            fontFamily: interFont,
            fontSize: 17.137,
            fontWeight: 400,
            color: COLORS.textMuted,
          }}
        >
          @commuters
        </span>
        <span
          style={{
            fontFamily: interFont,
            fontSize: 17.137,
            fontWeight: 400,
            color: COLORS.textMuted,
          }}
        >
          512 Respondents
        </span>
      </div>

      {/* Question */}
      <div
        style={{
          fontFamily: interFont,
          fontSize: 24,
          fontWeight: 500,
          color: "#000000",
          marginBottom: 48,
          lineHeight: "normal",
        }}
      >
        Would you pay £2 extra for a guaranteed seat on the Tube?
      </div>

      {/* Bar Chart - automatically normalizes to 100% and calculates proportional widths */}
      <BarChart
        data={surveyData}
        maxBarWidth={200}
        barHeight={24}
        barColor="#dd241d"
        barRadius={4}
        rowGap={16}
        labelWidth={287}
      />
    </GlassCard>
  );
};

// Main Component using Sequence for timeline organization
export const ProductUIDemoV2: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Load Cabinet Grotesk on mount
  useEffect(() => {
    loadCabinetGrotesk();
  }, []);

  // Timeline in seconds (converted to frames internally)
  const INTRO_START = Math.round(0.33 * fps);      // All initial elements start together at 0.33s
  const TIMING = {
    HEADLINE_1_START: INTRO_START,                 // Headline, card, and logo all start together
    CARD_START: INTRO_START,                       // Same as headline
    LOGO_START: INTRO_START,                       // Same as headline
    LOADING_START: Math.round(6.67 * fps),         // 6.67s
    HEADLINE_2_START: Math.round(12 * fps),        // 12s
    RESULTS_START: Math.round(12 * fps),           // 12s (same as headline 2, right after loading)
  };

  // Phase calculations
  const isInPhase1 = frame < TIMING.HEADLINE_2_START;
  const isLoading = frame >= TIMING.LOADING_START && frame < TIMING.HEADLINE_2_START;
  const showResults = frame >= TIMING.RESULTS_START;

  // Headline crossfade with easing
  const headline1Opacity = interpolate(
    frame,
    [TIMING.LOADING_START, TIMING.HEADLINE_2_START - Math.round(1 * fps)],
    [1, 0],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  const headline2Opacity = interpolate(
    frame,
    [TIMING.HEADLINE_2_START, TIMING.HEADLINE_2_START + Math.round(1 * fps)],
    [0, 1],
    {
      easing: Easing.in(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Card morph transition - input fades out BEFORE results, no overlap
  const MORPH_DURATION = Math.round(0.8 * fps); // 0.8 seconds for morph
  const morphStart = TIMING.RESULTS_START;
  const morphFrame = Math.max(0, frame - morphStart);

  // Input card fades out BEFORE 12s (during end of loading phase)
  const inputCardOpacity = interpolate(
    frame,
    [TIMING.HEADLINE_2_START - Math.round(0.5 * fps), TIMING.HEADLINE_2_START],
    [1, 0],
    {
      easing: Easing.out(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Results card fades in starting at 12s
  const resultsCardOpacity = interpolate(
    frame,
    [morphStart, morphStart + Math.round(0.4 * fps)],
    [0, 1],
    {
      easing: Easing.in(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Scale animation for the morph
  const morphScale = interpolate(
    morphFrame,
    [0, MORPH_DURATION / 2, MORPH_DURATION],
    [1, 0.98, 1],
    {
      easing: Easing.inOut(Easing.quad),
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }
  );

  // Status text spring animation
  const statusEntrance = spring({
    frame: frame - TIMING.RESULTS_START,
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // Logo entrance spring - starts with headline and card
  const logoEntrance = spring({
    frame,
    fps,
    delay: TIMING.LOGO_START,
    config: SPRING_CONFIGS.smooth,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#1a1612",
      }}
    >
      {/* ========== SEQUENCE 1: Background (Video or Image) with blur and overlay ========== */}
      {(() => {
        // Subtle zoom effect: scale from 1.0 to 1.05 over the video duration
        const bgZoom = interpolate(frame, [0, 540], [1, 1.05], {
          extrapolateRight: "clamp",
        });

        return USE_VIDEO_BACKGROUND ? (
          <Video
            src={staticFile("tube-station-video-v02.mp4")}
            loop
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "left center", // Left-aligned with canvas
              filter: "blur(6px)", // Increased blur for video background
              transform: `scale(${bgZoom})`,
              transformOrigin: "left center",
            }}
          />
        ) : (
          <Img
            src={staticFile("tube-station.jpg")}
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "left center", // Left-aligned with canvas
              filter: "blur(6px)", // Increased blur for video background
              transform: `scale(${bgZoom})`,
              transformOrigin: "left center",
            }}
          />
        );
      })()}
      {/* Dark overlay */}
      <div
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          backgroundColor: "rgba(0, 0, 0, 0.4)", // From Figma
        }}
      />

      {/* Headline area - 48px from top and left, left-aligned */}
      <div
        style={{
          position: "absolute",
          top: 48 * UI_SCALE,
          left: 48 * UI_SCALE,
          transform: `scale(${UI_SCALE})`,
          transformOrigin: "top left",
        }}
      >
        {/* ========== SEQUENCE 2: Headline 1 "Ask anyone, anything." ========== */}
        <Sequence from={TIMING.HEADLINE_1_START} layout="none">
          {isInPhase1 && (
            <div style={{ opacity: headline1Opacity }}>
              <AnimatedHeadline text="Ask anyone, anything." />
            </div>
          )}
        </Sequence>

        {/* ========== SEQUENCE 3: Headline 2 "Get answers in seconds." (12s onwards) ========== */}
        <Sequence from={TIMING.HEADLINE_2_START} layout="none">
          <div style={{ opacity: headline2Opacity }}>
            <AnimatedHeadline text="Get answers in seconds." />
          </div>
        </Sequence>
      </div>

      {/* Center content - Morphing container */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: `translate(-50%, -50%) scale(${UI_SCALE * (showResults ? morphScale : 1)})`,
          marginTop: showResults ? 60 : 40,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        {/* ========== SEQUENCE 5: Input Card → Loading (2s onwards, fades at morph) ========== */}
        <Sequence from={TIMING.CARD_START} layout="none">
          <div
            style={{
              opacity: inputCardOpacity,
              position: showResults ? "absolute" : "relative",
            }}
          >
            <MorphingInputCard isLoading={isLoading} />
          </div>
        </Sequence>

        {/* ========== SEQUENCE 6: Results Card with Bar Chart (12s onwards, morphs in) ========== */}
        <Sequence from={TIMING.RESULTS_START} layout="none">
          <div style={{ opacity: resultsCardOpacity }}>
            {/* Status label above card */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 16,
                opacity: statusEntrance,
                transform: `translateY(${interpolate(statusEntrance, [0, 1], [10, 0])}px)`,
              }}
            >
              {/* Dark icon box with ET logo */}
              <div
                style={{
                  width: 24,
                  height: 24,
                  backgroundColor: "#1d1d1a",
                  borderRadius: 3.75,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Img
                  src={staticFile("electric-twin-logo-square.png")}
                  style={{ height: 18, width: 18, objectFit: "contain" }}
                />
              </div>
              <span
                style={{
                  fontFamily: interFont,
                  fontSize: 20,
                  fontWeight: 400,
                  color: COLORS.textLight,
                  opacity: 0.9,
                  lineHeight: 1.2,
                }}
              >
                512 responses in 15 seconds
              </span>
            </div>
            <ResultsCard />
          </div>
        </Sequence>
      </div>

      {/* ========== SEQUENCE 7: Bottom Logo (0.33s onwards) ========== */}
      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          opacity: logoEntrance,
          transform: `scale(${UI_SCALE})`,
          transformOrigin: "bottom center",
        }}
      >
        <ElectricTwinLogo />
      </div>
    </AbsoluteFill>
  );
};
