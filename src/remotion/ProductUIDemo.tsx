import {
  useCurrentFrame,
  AbsoluteFill,
  spring,
  useVideoConfig,
  interpolate,
  Sequence,
  Easing,
  Img,
  staticFile,
} from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { useEffect } from "react";
import {
  Users,
  Pencil,
  ArrowUp,
  Search,
  ClipboardList,
  Sparkles,
  Plus,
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

// Colors matching the Electric Twin brand
const COLORS = {
  orange: "#E8A838",
  orangeLight: "#F5C969",
  background: "#1a1612",
  cardBg: "rgba(255, 255, 255, 0.85)",
  cardBorder: "rgba(255, 255, 255, 0.4)",
  cardBorderLight: "rgba(255, 255, 255, 0.15)",
  textDark: "#0A0A0A",
  textMuted: "#6B7280",
  textLight: "#FFFFFF",
  mention: "#D97706",
  glassBg: "rgba(255, 255, 255, 0.75)",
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

// iOS Liquid Glass Card wrapper - glass border with solid white interior
const GlassCard = ({
  children,
  style,
  width = 620,
  innerPadding = "24px 28px",
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
  width?: number;
  innerPadding?: string | number;
}) => {
  const BORDER_WIDTH = 10;

  return (
    <div
      style={{
        width,
        padding: BORDER_WIDTH,
        borderRadius: 24,
        backgroundColor: "rgba(255, 255, 255, 0.25)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        border: "1px solid rgba(255, 255, 255, 0.4)",
        boxShadow: `
          0 8px 32px rgba(0, 0, 0, 0.15),
          inset 0 1px 0 rgba(255, 255, 255, 0.5)
        `,
        ...style,
      }}
    >
      {/* Inner solid white container */}
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: 14,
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

  const question = "What do @times-readers want from our podcasts?";
  const CHAR_FRAMES = 2; // frames per character
  const visibleChars = getTypedText({ frame, fullText: question, charFrames: CHAR_FRAMES });
  const displayText = question.slice(0, visibleChars);

  // Split for styling the @mention
  const beforeMention = "What do ";
  const mention = "@times-readers";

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

  // Card height morph with easing
  const cardHeight = isLoading
    ? interpolate(loadingFrame, [0, 0.4 * fps], [140, 120], {
        easing: Easing.inOut(Easing.quad),
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 140;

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
      <GlassCard>
        <div style={{ minHeight: cardHeight }}>
          {/* Question Input Content */}
          <div style={{ opacity: contentOpacity }}>
            <div
              style={{
                fontFamily: interFont,
                fontSize: 22,
                color: COLORS.textDark,
                marginBottom: 20,
                minHeight: 32,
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

            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Plus size={18} color={COLORS.textMuted} strokeWidth={1.5} />
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "8px 16px",
                  border: `1px solid rgba(0,0,0,0.1)`,
                  borderRadius: 20,
                  backgroundColor: "rgba(255,255,255,0.5)",
                }}
              >
                <Users size={14} color={COLORS.textMuted} strokeWidth={1.5} />
                <span
                  style={{
                    fontFamily: interFont,
                    fontSize: 14,
                    color: COLORS.textMuted,
                  }}
                >
                  Audiences
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "8px 16px",
                  border: `1px solid rgba(0,0,0,0.1)`,
                  borderRadius: 20,
                  backgroundColor: "rgba(255,255,255,0.5)",
                }}
              >
                <Pencil size={14} color={COLORS.textMuted} strokeWidth={1.5} />
                <span
                  style={{
                    fontFamily: interFont,
                    fontSize: 14,
                    color: COLORS.textMuted,
                  }}
                >
                  Methods
                </span>
              </div>

              <div style={{ flex: 1 }} />

              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  backgroundColor: COLORS.orange,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 4px 12px rgba(232, 168, 56, 0.3)",
                }}
              >
                <ArrowUp size={20} color="white" strokeWidth={2.5} />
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
                  border: `3px solid rgba(232, 168, 56, 0.2)`,
                  borderTopColor: COLORS.orange,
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
                      color={COLORS.orange}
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

// Results Card with Bar Chart - using spring() for staggered bars
const ResultsCard = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const data = [
    { label: "A major story everyone is talking about", value: 10 },
    { label: "Journalists on a scoop they got", value: 40.1 },
    { label: "Analysis I can't get anywhere else", value: 10.5 },
    { label: "Breaking news as it happens", value: 12.3 },
    { label: "Opinion and debate", value: 5.5 },
  ];

  const maxValue = Math.max(...data.map((d) => d.value));
  const BAR_STAGGER = 5; // frames between each bar (from best practices)

  return (
    <GlassCard width={680} innerPadding="48px 32px">
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 20,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 28,
                height: 28,
                backgroundColor: "#000",
                borderRadius: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: "Georgia, serif",
                fontSize: 18,
                fontWeight: 700,
                color: "#fff",
              }}
            >
              T
            </div>
            <span
              style={{
                fontFamily: interFont,
                fontSize: 16,
                fontWeight: 500,
                color: COLORS.textDark,
              }}
            >
              Times Readers
            </span>
          </div>
          <span
            style={{
              fontFamily: interFont,
              fontSize: 14,
              color: COLORS.textMuted,
            }}
          >
            512 respondents
          </span>
        </div>

        {/* Question */}
        <div
          style={{
            fontFamily: interFont,
            fontSize: 20,
            fontWeight: 600,
            color: COLORS.textDark,
            marginBottom: 28,
            lineHeight: 1.4,
          }}
        >
          What would encourage you to explore content from The Times?
        </div>

        {/* Bar Chart with staggered spring animations */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {data.map((item, i) => {
            // Spring animation with stagger delay (from best practices)
            const barProgress = spring({
              frame,
              fps,
              delay: Math.round(0.5 * fps) + i * BAR_STAGGER, // Start after 0.5s, stagger each bar
              config: SPRING_CONFIGS.barChart,
            });

            // Bar width in pixels (max 180px)
            const maxBarWidth = 180;
            const barWidthPx = (item.value / maxValue) * maxBarWidth * barProgress;

            // Count up the percentage value
            const displayValue = (item.value * barProgress).toFixed(1);

            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                }}
              >
                <div
                  style={{
                    flex: 1,
                    fontFamily: interFont,
                    fontSize: 14,
                    color: COLORS.textMuted,
                    textAlign: "right",
                    minWidth: 200,
                  }}
                >
                  {item.label}
                </div>
                {/* Bar and percentage container */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    width: maxBarWidth + 60, // Space for bar + percentage
                  }}
                >
                  {/* Bar */}
                  <div
                    style={{
                      width: barWidthPx,
                      height: 24,
                      backgroundColor: COLORS.orange,
                      borderRadius: 4,
                    }}
                  />
                  {/* Percentage - moves with bar */}
                  <div
                    style={{
                      fontFamily: interFont,
                      fontSize: 14,
                      fontWeight: 500,
                      color: COLORS.textDark,
                      marginLeft: 16,
                      opacity: barProgress,
                    }}
                  >
                    {displayValue}%
                  </div>
                </div>
              </div>
            );
          })}
        </div>
    </GlassCard>
  );
};

// Main Component using Sequence for timeline organization
export const ProductUIDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Load Cabinet Grotesk on mount
  useEffect(() => {
    loadCabinetGrotesk();
  }, []);

  // Timeline in seconds (converted to frames internally)
  const TIMING = {
    HEADLINE_1_START: Math.round(0.67 * fps),      // ~0.67s
    CARD_START: Math.round(2 * fps),               // 2s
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

  // Logo entrance spring
  const logoEntrance = spring({
    frame,
    fps,
    delay: Math.round(0.33 * fps),
    config: SPRING_CONFIGS.smooth,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#1a1612",
      }}
    >
      {/* ========== SEQUENCE 1: Background Image (always visible) ========== */}
      <Img
        src={staticFile("background-train.png")}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />

      {/* Main content area */}
      <div
        style={{
          position: "absolute",
          top: 80,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `scale(${UI_SCALE})`,
          transformOrigin: "top center",
        }}
      >
        {/* ========== SEQUENCE 2: Headline 1 "Ask anyone, anything." (0.67s - 12s) ========== */}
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
                justifyContent: "center",
                gap: 8,
                marginBottom: 16,
                opacity: statusEntrance,
                transform: `translateY(${interpolate(statusEntrance, [0, 1], [10, 0])}px)`,
              }}
            >
              <Img
                src={staticFile("electric-twin-logo-square.png")}
                style={{ height: 20, width: "auto" }}
              />
              <span
                style={{
                  fontFamily: interFont,
                  fontSize: 14,
                  color: COLORS.textLight,
                  opacity: 0.9,
                }}
              >
                Report completed in 15 seconds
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
