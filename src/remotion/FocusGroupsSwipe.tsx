import {
  useCurrentFrame,
  AbsoluteFill,
  spring,
  useVideoConfig,
  interpolate,
  staticFile,
  Img,
} from "remotion";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { useEffect } from "react";
import { ChevronDown } from "lucide-react";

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

// Colors
const COLORS = {
  purple: "#6E42F7",
  purpleDark: "#2a0698",
  purpleLight: "#e5defe",
  purpleLighter: "#e4ddfd",
  black: "#000000",
  white: "#FFFFFF",
  gray: "#f5f5f5",
  textDark: "#313131",
  textMuted: "#78716c",
  p1Badge: "#F5D5D0",
  p1BadgeText: "#8B6B66",
  p2Badge: "#C5C9A4",
  p2BadgeText: "#5C5F4A",
  cardBorder: "#e4e4e7",
  glassBg: "rgba(255, 255, 255, 0.2)",
};

// UI Scale factor for 2160x2160 canvas
const UI_SCALE = 2.4;

// Scene durations (in frames at 30fps)
const SLIDE_DURATION = 180; // 6 seconds per slide (default) - includes 2s rest
const SLIDE_4_DURATION = 460; // ~15.3 seconds for Slide 4 with all interactions + 2s rest
const SLIDE_5_DURATION = 960; // 32 seconds for Slide 5 to show bar animations + 2s rest
const SLIDE_6_DURATION = 240; // 8 seconds for Slide 6 with cursor animation + 2s rest
const TRANSITION_DURATION = 20; // ~0.67 seconds for swipe

// Spring configurations
const SPRING_CONFIGS = {
  smooth: { damping: 200 },
  snappy: { damping: 20, stiffness: 200 },
  swipe: { damping: 30, stiffness: 150 },
};

// iOS Liquid Glass Card wrapper
const GlassCard = ({
  children,
  width = 644,
  innerPadding = "24px 22px",
  outerRadius = 30,
  innerRadius = 20,
}: {
  children: React.ReactNode;
  width?: number;
  innerPadding?: string | number;
  outerRadius?: number;
  innerRadius?: number;
}) => {
  const BORDER_WIDTH = 10;

  return (
    <div
      style={{
        width,
        padding: BORDER_WIDTH,
        borderRadius: outerRadius,
        backgroundColor: COLORS.glassBg,
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        boxShadow: `
          0px 3.446px 3.446px rgba(0, 0, 0, 0.12),
          0px 8.614px 31.872px rgba(0, 0, 0, 0.12)
        `,
        isolation: "isolate",
        willChange: "transform",
        transform: "translateZ(0)",
      }}
    >
      <div
        style={{
          backgroundColor: "#FFFFFF",
          borderRadius: innerRadius,
          boxShadow: "0px 1.378px 2.757px rgba(0, 0, 0, 0.05)",
          padding: innerPadding,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Get badge colors based on participant number
const getBadgeColors = (label: string) => {
  if (label === "P1") return { bg: COLORS.p1Badge, text: COLORS.p1BadgeText };
  if (label === "P2") return { bg: COLORS.p2Badge, text: COLORS.p2BadgeText };
  return { bg: COLORS.p2Badge, text: COLORS.p2BadgeText };
};

// Participant Badge
const ParticipantBadge = ({
  label,
  size = 32,
}: {
  label: string;
  size?: number;
}) => {
  const colors = getBadgeColors(label);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: colors.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: interFont,
        fontSize: size * 0.45,
        fontWeight: 600,
        color: colors.text,
        flexShrink: 0,
      }}
    >
      {label}
    </div>
  );
};

// Animated headline with fade in + upward movement
const AnimatedHeadline = ({
  text,
  color = COLORS.white,
  highlightWords = [],
  highlightColor = COLORS.purple,
  fontSize = 72,
  width = 908,
  delay = 0,
}: {
  text: string;
  color?: string;
  highlightWords?: string[];
  highlightColor?: string;
  fontSize?: number;
  width?: number;
  delay?: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");

  const progress = spring({
    frame: Math.max(0, frame - delay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });
  const y = interpolate(progress, [0, 1], [20, 0]);

  return (
    <div
      style={{
        fontFamily: CABINET_FONT,
        fontSize,
        fontWeight: 700,
        color,
        letterSpacing: "-0.03em",
        lineHeight: 0.9,
        width,
        opacity: progress,
        transform: `translateY(${y}px)`,
        whiteSpace: "pre-wrap",
      }}
    >
      {words.map((word, i) => {
        const isHighlighted = highlightWords.some(
          (hw) => word.toLowerCase().includes(hw.toLowerCase())
        );
        return (
          <span
            key={i}
            style={{ color: isHighlighted ? highlightColor : color }}
          >
            {word}{i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </div>
  );
};

// Discussion Card Component
const DiscussionCard = ({
  showFollowUp = false,
  animationDelay = 0,
  highlightProgress = 0,
}: {
  showFollowUp?: boolean;
  animationDelay?: number;
  highlightProgress?: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Frame and tabs enter together
  const cardEntrance = spring({
    frame: Math.max(0, frame - animationDelay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });
  const cardY = interpolate(cardEntrance, [0, 1], [30, 0]);

  // Question appears after frame
  const questionDelay = animationDelay + 15;
  const questionProgress = spring({
    frame: Math.max(0, frame - questionDelay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // P1 appears after question
  const p1Delay = questionDelay + 12;
  const p1Progress = spring({
    frame: Math.max(0, frame - p1Delay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // P2 appears after P1
  const p2Delay = p1Delay + 15;
  const p2Progress = spring({
    frame: Math.max(0, frame - p2Delay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // Q2 appears after P2
  const q2Delay = p2Delay + 18;
  const q2Progress = spring({
    frame: Math.max(0, frame - q2Delay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // P2 Q2 response
  const p2q2Delay = q2Delay + 12;
  const p2q2Progress = spring({
    frame: Math.max(0, frame - p2q2Delay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // Q3 appears
  const q3Delay = p2q2Delay + 15;
  const q3Progress = spring({
    frame: Math.max(0, frame - q3Delay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // P2 Q3 response
  const p2q3Delay = q3Delay + 12;
  const p2q3Progress = spring({
    frame: Math.max(0, frame - p2q3Delay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  return (
    <div
      style={{
        transform: `translateY(${cardY}px)`,
        opacity: Math.min(cardEntrance, 0.9999),
      }}
    >
      <GlassCard width={720} innerPadding="0" outerRadius={24} innerRadius={16}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 24px",
            borderBottom: `1px solid ${COLORS.cardBorder}`,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                backgroundColor: COLORS.purpleLight,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke={COLORS.purple} strokeWidth="2" strokeLinecap="round" />
                <circle cx="9" cy="7" r="4" stroke={COLORS.purple} strokeWidth="2" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke={COLORS.purple} strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <span style={{ fontFamily: interFont, fontSize: 18, fontWeight: 600, color: COLORS.textDark }}>
              Dry January Focus Group
            </span>
          </div>
          <button
            style={{
              padding: "8px 16px",
              backgroundColor: COLORS.textDark,
              color: COLORS.white,
              borderRadius: 8,
              fontFamily: interFont,
              fontSize: 14,
              fontWeight: 500,
              border: "none",
            }}
          >
            Done
          </button>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            gap: 24,
            padding: "14px 24px",
            borderBottom: `1px solid ${COLORS.cardBorder}`,
          }}
        >
          {["Discussion", "Summary", "Panel Participants"].map((tab, i) => (
            <span
              key={tab}
              style={{
                fontFamily: interFont,
                fontSize: 15,
                fontWeight: i === 0 ? 600 : 400,
                color: i === 0 ? COLORS.textDark : COLORS.textMuted,
                borderBottom: i === 0 ? `2px solid ${COLORS.textDark}` : "none",
                paddingBottom: 6,
              }}
            >
              {tab}
            </span>
          ))}
        </div>

        {/* Content */}
        <div style={{ padding: "32px 32px" }}>
          {!showFollowUp ? (
            <>
              {/* Question */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 18,
                  opacity: questionProgress,
                  transform: `translateY(${interpolate(questionProgress, [0, 1], [10, 0])}px)`,
                }}
              >
                <span style={{ fontFamily: interFont, fontSize: 15, fontWeight: 500, color: COLORS.textDark }}>
                  Q1. Are you doing Dry January?
                </span>
                <span style={{ fontFamily: interFont, fontSize: 13, color: COLORS.textMuted }}>
                  Copy responses
                </span>
              </div>

              {/* P1 Response */}
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  marginBottom: 18,
                  opacity: p1Progress,
                  transform: `translateY(${interpolate(p1Progress, [0, 1], [10, 0])}px)`,
                }}
              >
                <ParticipantBadge label="P1" size={32} />
                <p style={{ fontFamily: interFont, fontSize: 15, color: COLORS.textDark, lineHeight: 1.5, margin: 0 }}>
                  No, I'm not. I have a glass of wine with dinner most evenings and I don't see any reason to change that.
                </p>
              </div>

              {/* P2 Response */}
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  marginBottom: 18,
                  opacity: p2Progress,
                  transform: `translateY(${interpolate(p2Progress, [0, 1], [10, 0])}px)`,
                }}
              >
                <ParticipantBadge label="P2" size={32} />
                <p style={{ fontFamily: interFont, fontSize: 15, color: COLORS.textDark, lineHeight: 1.5, margin: 0 }}>
                  I'm giving it a go this year, actually. At my age, I think it's important to look after yourself where you can. I've been reading about the health benefits – better sleep, liver function, all that. Even just a month off can make a real difference. It's tougher than I expected, mind you, but I'm sticking with it.
                </p>
              </div>

              {/* Q2 */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 18,
                  opacity: q2Progress,
                  transform: `translateY(${interpolate(q2Progress, [0, 1], [10, 0])}px)`,
                }}
              >
                <span style={{ fontFamily: interFont, fontSize: 15, fontWeight: 500, color: COLORS.textDark }}>
                  Q2. What made you decide to try it this year?
                </span>
              </div>

              {/* P2 Q2 Response */}
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  marginBottom: 18,
                  opacity: p2q2Progress,
                  transform: `translateY(${interpolate(p2q2Progress, [0, 1], [10, 0])}px)`,
                }}
              >
                <ParticipantBadge label="P2" size={32} />
                <p style={{ fontFamily: interFont, fontSize: 15, color: COLORS.textDark, lineHeight: 1.5, margin: 0 }}>
                  My doctor mentioned it at my last check-up. Plus I've noticed I don't sleep as well after a few drinks, and at my age, good sleep is important.
                </p>
              </div>

              {/* Q3 */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: 18,
                  opacity: q3Progress,
                  transform: `translateY(${interpolate(q3Progress, [0, 1], [10, 0])}px)`,
                }}
              >
                <span style={{ fontFamily: interFont, fontSize: 15, fontWeight: 500, color: COLORS.textDark }}>
                  Q3. How are you finding it so far?
                </span>
              </div>

              {/* P2 Q3 Response */}
              <div
                style={{
                  display: "flex",
                  gap: 12,
                  opacity: p2q3Progress,
                  transform: `translateY(${interpolate(p2q3Progress, [0, 1], [10, 0])}px)`,
                }}
              >
                <ParticipantBadge label="P2" size={32} />
                <p style={{ fontFamily: interFont, fontSize: 15, color: COLORS.textDark, lineHeight: 1.5, margin: 0 }}>
                  Challenging but worthwhile. The first week was hardest – breaking that evening routine. But I'm sleeping better already, and I feel more alert in the mornings. My wife's been very supportive, which helps enormously.
                </p>
              </div>
            </>
          ) : (
            <>
              <div style={{ marginBottom: 18 }}>
                <span style={{ fontFamily: interFont, fontSize: 15, fontWeight: 500, color: COLORS.textDark }}>
                  Q2. How are you managing to stick to it?
                </span>
              </div>

              <div style={{ display: "flex", gap: 12, marginBottom: 22 }}>
                <ParticipantBadge label="P2" size={32} />
                <p style={{ fontFamily: interFont, fontSize: 15, color: COLORS.textDark, lineHeight: 1.5, margin: 0 }}>
                  <HighlightedText
                    text="I've been replacing the evening drink with herbal tea"
                    highlightProgress={highlightProgress}
                  />
                  , which sounds dull but it helps with the routine. Having my wife's support makes a difference too - she's been encouraging. I've also been tracking how I feel each day, writing it down. Seeing the improvements in black and white keeps me motivated when the cravings hit.
                </p>
              </div>

              {/* Q3 */}
              <div style={{ marginBottom: 14 }}>
                <span style={{ fontFamily: interFont, fontSize: 15, fontWeight: 500, color: COLORS.textDark }}>
                  Q3. What about if you go out with your mates?
                </span>
              </div>

              <div style={{ display: "flex", gap: 12, marginBottom: 22 }}>
                <ParticipantBadge label="P2" size={32} />
                <p style={{ fontFamily: interFont, fontSize: 15, color: COLORS.textDark, lineHeight: 1.5, margin: 0 }}>
                  I just order a tonic water or soft drink. Most of my friends don't make a fuss about it. A couple have even said they're impressed. Makes you realise how much drinking is just habit rather than actual enjoyment sometimes.
                </p>
              </div>

              {/* Ask bar */}
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10 }}>
                <span style={{ fontFamily: interFont, fontSize: 15, color: COLORS.textMuted }}>Ask:</span>
                <div style={{ display: "flex", gap: 8 }}>
                  <span
                    style={{
                      fontFamily: interFont,
                      fontSize: 14,
                      fontWeight: 500,
                      color: COLORS.textDark,
                      border: `1px solid ${COLORS.cardBorder}`,
                      padding: "6px 14px",
                      borderRadius: 20,
                    }}
                  >
                    Everyone
                  </span>
                  {["P1", "P2"].map((p) => (
                    <span
                      key={p}
                      style={{
                        fontFamily: interFont,
                        fontSize: 14,
                        fontWeight: 500,
                        color: COLORS.textDark,
                        backgroundColor: p === "P2" ? COLORS.p2Badge : "transparent",
                        border: `1px solid ${COLORS.cardBorder}`,
                        padding: "6px 14px",
                        borderRadius: 20,
                      }}
                    >
                      {p}
                    </span>
                  ))}
                </div>
              </div>

              {/* Input field */}
              <div
                style={{
                  marginTop: 14,
                  padding: "14px 18px",
                  border: `1px solid ${COLORS.cardBorder}`,
                  borderRadius: 14,
                }}
              >
                <span style={{ fontFamily: interFont, fontSize: 15, color: COLORS.textMuted }}>
                  Ask the group follow up questions
                </span>
              </div>
            </>
          )}
        </div>
      </GlassCard>
    </div>
  );
};

// Session Setup Modal
const SessionSetupModal = ({
  animationDelay = 0,
  cursorFrame,
  firstClickFrame,
  secondClickFrame,
  hoverStartFrame,
}: {
  animationDelay?: number;
  cursorFrame?: number;
  firstClickFrame?: number;
  secondClickFrame?: number;
  hoverStartFrame?: number;
}) => {
  const frame = cursorFrame ?? useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame: Math.max(0, frame - animationDelay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  const dropdownOpenDuration = 15;
  const dropdownCloseDuration = 12;

  // Dropdown is open between first click and after second click + close duration
  const dropdownOpen = firstClickFrame !== undefined && secondClickFrame !== undefined &&
    frame >= firstClickFrame && frame < secondClickFrame + dropdownCloseDuration;

  // Dropdown opening animation
  const dropdownProgress = spring({
    frame: Math.max(0, frame - (firstClickFrame ?? 0)),
    fps,
    config: SPRING_CONFIGS.snappy,
    durationInFrames: dropdownOpenDuration,
  });

  // Dropdown closing animation (ease-out for smooth close)
  const dropdownCloseProgress = secondClickFrame !== undefined && frame >= secondClickFrame
    ? interpolate(
        frame,
        [secondClickFrame, secondClickFrame + dropdownCloseDuration],
        [1, 0],
        {
          extrapolateRight: "clamp",
          easing: (t) => 1 - Math.pow(1 - t, 3), // ease-out-cubic
        }
      )
    : 1;

  const finalDropdownOpacity = Math.min(dropdownProgress, dropdownCloseProgress);

  // Option 5 is hovered before clicking
  const isHovering5 = hoverStartFrame !== undefined &&
    secondClickFrame !== undefined &&
    frame >= hoverStartFrame &&
    frame < secondClickFrame;

  // Selected value changes after second click
  const selectedValue = secondClickFrame !== undefined && frame >= secondClickFrame ? 5 : 3;
  const clicking = frame === firstClickFrame || frame === secondClickFrame;

  return (
    <div style={{ opacity: entrance, padding: 28, position: "relative" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            backgroundColor: COLORS.purpleLight,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke={COLORS.purple} strokeWidth="2" strokeLinecap="round" />
            <circle cx="9" cy="7" r="4" stroke={COLORS.purple} strokeWidth="2" />
            <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke={COLORS.purple} strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
        <span style={{ fontFamily: interFont, fontSize: 18, fontWeight: 600, color: COLORS.textDark }}>
          Session Setup
        </span>
      </div>

      {/* Form fields */}
      <div style={{ display: "flex", gap: 16, marginBottom: 20 }}>
        <div style={{ flex: 1 }}>
          <label style={{ fontFamily: interFont, fontSize: 13, fontWeight: 500, color: COLORS.textDark, display: "block", marginBottom: 8 }}>
            Dataset
          </label>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 14px",
              border: `1px solid ${COLORS.cardBorder}`,
              borderRadius: 8,
            }}
          >
            <span style={{ fontFamily: interFont, fontSize: 14, color: COLORS.textDark }}>Health Consumer Test</span>
            <ChevronDown size={16} color={COLORS.textMuted} />
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <label style={{ fontFamily: interFont, fontSize: 13, fontWeight: 500, color: COLORS.textDark }}>Segments</label>
            <span style={{ fontFamily: interFont, fontSize: 12, color: COLORS.textMuted }}>1 / 1 selected</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 14px",
              border: `1px solid ${COLORS.cardBorder}`,
              borderRadius: 8,
            }}
          >
            <span style={{ fontFamily: interFont, fontSize: 14, color: COLORS.textDark }}>Sleep quality concerned</span>
            <ChevronDown size={16} color={COLORS.textMuted} />
          </div>
        </div>
      </div>

      {/* Panel size with dropdown */}
      <div style={{ marginBottom: 20, position: "relative" }}>
        <label style={{ fontFamily: interFont, fontSize: 13, fontWeight: 500, color: COLORS.textDark, display: "block", marginBottom: 8 }}>
          Panel size
        </label>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "10px 14px",
            border: `1px solid ${COLORS.cardBorder}`,
            borderRadius: 8,
            width: 80,
            backgroundColor: clicking && frame === firstClickFrame ? "#f9f9f9" : COLORS.white,
            transition: "background-color 100ms ease",
          }}
        >
          <span style={{ fontFamily: interFont, fontSize: 14, color: COLORS.textDark }}>{selectedValue}</span>
          <ChevronDown size={16} color={COLORS.textMuted} />
        </div>

        {/* Dropdown menu */}
        {dropdownOpen && (
          <div
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              marginTop: 4,
              backgroundColor: COLORS.white,
              border: `1px solid ${COLORS.cardBorder}`,
              borderRadius: 8,
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              width: 80,
              overflow: "hidden",
              opacity: finalDropdownOpacity,
              transform: `translateY(${interpolate(Math.min(dropdownProgress, dropdownCloseProgress), [0, 1], [-8, 0])}px)`,
            }}
          >
            {[1, 2, 3, 4, 5].map((n) => {
              // Determine background color with proper precedence
              let bgColor = "transparent";
              if (n === selectedValue) {
                bgColor = "#f5f5f5"; // Already selected
              } else if (n === 5 && isHovering5) {
                bgColor = "#f0f0f0"; // Hovering over 5
              } else if (n === 5 && clicking && frame === secondClickFrame) {
                bgColor = "#e5e5e5"; // Clicking 5
              }

              return (
                <div
                  key={n}
                  style={{
                    padding: "8px 14px",
                    fontFamily: interFont,
                    fontSize: 14,
                    color: COLORS.textDark,
                    backgroundColor: bgColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    transition: "background-color 150ms ease", // Using Emil's recommendation
                  }}
                >
                  {n}
                  {n === selectedValue && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                      <path d="M20 6L9 17l-5-5" stroke={COLORS.textDark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Opening question hint */}
      <div style={{ padding: "12px 16px", border: `1px solid ${COLORS.cardBorder}`, borderRadius: 8, marginTop: 40 }}>
        <span style={{ fontFamily: interFont, fontSize: 13, color: COLORS.textMuted }}>
          Enter a question that kicks off the chat.
        </span>
      </div>

      <p style={{ fontFamily: interFont, fontSize: 12, color: COLORS.textMuted, marginTop: 8, textAlign: "center" }}>
        Enter an opening question to continue
      </p>

      {/* Additional info section */}
      <div style={{ marginTop: 24, padding: "16px", backgroundColor: "#f9f9f9", borderRadius: 8 }}>
        <h4 style={{ fontFamily: interFont, fontSize: 14, fontWeight: 600, color: COLORS.textDark, margin: "0 0 12px 0" }}>
          Tips for effective focus groups
        </h4>
        <ul style={{ fontFamily: interFont, fontSize: 13, color: COLORS.textDark, lineHeight: 1.6, margin: 0, paddingLeft: 20 }}>
          <li>Start with broad, open-ended questions</li>
          <li>Allow participants to build on each other's responses</li>
          <li>Use follow-ups to dig deeper into interesting points</li>
          <li>Keep the conversation natural and flowing</li>
        </ul>
      </div>
    </div>
  );
};

// Ask Why Card
const InteractiveAskCard = ({
  animationDelay = 0,
  cursorFrame = 0,
  clickP2Frame = 0,
  clickInputFrame = 0,
  startTypingFrame = 0,
  typingDuration = 50,
  thinkingStartFrame = 0,
  thinkingDuration = 40,
  typingIndicatorStartFrame = 0,
  typingIndicatorDuration = 60,
  answerStreamStartFrame = 0,
  answerStreamDuration = 90,
}: {
  animationDelay?: number;
  cursorFrame?: number;
  clickP2Frame?: number;
  clickInputFrame?: number;
  startTypingFrame?: number;
  typingDuration?: number;
  thinkingStartFrame?: number;
  thinkingDuration?: number;
  typingIndicatorStartFrame?: number;
  typingIndicatorDuration?: number;
  answerStreamStartFrame?: number;
  answerStreamDuration?: number;
}) => {
  const frame = cursorFrame;
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame: Math.max(0, frame - animationDelay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // P2 badge is clicked
  const p2Selected = frame >= clickP2Frame;

  // Input field is focused
  const inputFocused = frame >= clickInputFrame;

  // Typing animation - character by character
  const typingProgress = interpolate(
    frame,
    [startTypingFrame, startTypingFrame + typingDuration],
    [0, 1],
    { extrapolateRight: "clamp" }
  );
  const questionText = "Why did you stop using the sleep tracker?";
  const typedLength = Math.floor(typingProgress * questionText.length);
  const typedText = questionText.substring(0, typedLength);
  const isTyping = frame >= startTypingFrame && frame < startTypingFrame + typingDuration;

  // Question has been sent
  const questionSent = frame >= startTypingFrame + typingDuration;

  // Thinking indicator (pause before typing)
  const showThinkingIndicator = frame >= thinkingStartFrame && frame < typingIndicatorStartFrame;
  const thinkingProgress = spring({
    frame: Math.max(0, frame - thinkingStartFrame),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // Typing indicator (Messages/WhatsApp style)
  const showTypingIndicator = frame >= typingIndicatorStartFrame && frame < answerStreamStartFrame;
  const typingIndicatorProgress = spring({
    frame: Math.max(0, frame - typingIndicatorStartFrame),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // Answer streaming in character by character
  const showAnswer = frame >= answerStreamStartFrame;
  const answerProgress = spring({
    frame: Math.max(0, frame - answerStreamStartFrame),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // Character-by-character streaming
  const answerText = "It kept telling me I slept badly. Now I sleep badly and I have proof. Honestly, it just made me more anxious about sleep, which made the problem worse.";
  const streamProgress = interpolate(
    frame,
    [answerStreamStartFrame, answerStreamStartFrame + answerStreamDuration],
    [0, 1],
    { extrapolateRight: "clamp" }
  );
  const streamedLength = Math.floor(streamProgress * answerText.length);
  const streamedText = answerText.substring(0, streamedLength);
  const isStreaming = frame >= answerStreamStartFrame && frame < answerStreamStartFrame + answerStreamDuration;

  return (
    <div
      style={{
        opacity: entrance,
        transform: `translateY(${interpolate(entrance, [0, 1], [20, 0])}px)`,
        backgroundColor: COLORS.white,
        borderRadius: 20,
        padding: 28,
        boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
        width: 620,
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Conversation area - grows with content */}
      <div style={{ display: "flex", flexDirection: "column", gap: 24, marginBottom: 24 }}>
        {/* Q1 */}
        <div style={{ backgroundColor: "#f5f5f5", borderRadius: 14, padding: "18px 22px" }}>
          <span style={{ fontFamily: interFont, fontSize: 17, fontWeight: 500, color: COLORS.textDark }}>
            Q1. Are you doing Dry January?
          </span>
        </div>

        {/* P2's first response */}
        <div style={{ display: "flex", gap: 14 }}>
          <ParticipantBadge label="P2" size={42} />
          <p style={{ fontFamily: interFont, fontSize: 17, color: COLORS.textDark, lineHeight: 1.6, margin: 0 }}>
            I'm giving it a go this year, actually. At my age, I think it's important to look after yourself where you can.
          </p>
        </div>

        {/* Q2 appears after question is sent */}
        {questionSent && (
          <div
            style={{
              backgroundColor: "#f5f5f5",
              borderRadius: 14,
              padding: "18px 22px",
              opacity: interpolate(frame, [startTypingFrame + typingDuration, startTypingFrame + typingDuration + 10], [0, 1], {
                extrapolateRight: "clamp",
              }),
            }}
          >
            <span style={{ fontFamily: interFont, fontSize: 17, fontWeight: 500, color: COLORS.textDark }}>
              Q2. Why did you stop using the sleep tracker?
            </span>
          </div>
        )}

        {/* Thinking indicator - "P2 is thinking..." */}
        {showThinkingIndicator && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 14,
              opacity: thinkingProgress,
              transform: `translateY(${interpolate(thinkingProgress, [0, 1], [10, 0])}px)`,
            }}
          >
            <ParticipantBadge label="P2" size={42} />
            <div
              style={{
                backgroundColor: "#f9f9f9",
                borderRadius: 18,
                padding: "12px 16px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span style={{ fontFamily: interFont, fontSize: 15, color: COLORS.textMuted, fontStyle: "italic" }}>
                thinking...
              </span>
            </div>
          </div>
        )}

        {/* Typing indicator - Messages/WhatsApp style with animated dots */}
        {showTypingIndicator && (
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: 14,
              opacity: typingIndicatorProgress,
              transform: `translateY(${interpolate(typingIndicatorProgress, [0, 1], [10, 0])}px)`,
            }}
          >
            <ParticipantBadge label="P2" size={42} />
            <div
              style={{
                backgroundColor: "#f0f0f0",
                borderRadius: 18,
                padding: "12px 16px",
                display: "flex",
                alignItems: "center",
                gap: 4,
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Shimmer effect background */}
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: -100,
                  right: 0,
                  bottom: 0,
                  background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%)",
                  transform: `translateX(${interpolate(frame % 60, [0, 60], [0, 200])}px)`,
                }}
              />
              {/* Three animated dots */}
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: "#999",
                  opacity: interpolate(frame % 30, [0, 10], [0.4, 1], { extrapolateRight: "clamp" }),
                }}
              />
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: "#999",
                  opacity: interpolate((frame + 10) % 30, [0, 10], [0.4, 1], { extrapolateRight: "clamp" }),
                }}
              />
              <div
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: "50%",
                  backgroundColor: "#999",
                  opacity: interpolate((frame + 20) % 30, [0, 10], [0.4, 1], { extrapolateRight: "clamp" }),
                }}
              />
            </div>
          </div>
        )}

        {/* P2's answer streaming in character by character */}
        {showAnswer && (
          <div
            style={{
              display: "flex",
              gap: 14,
              opacity: answerProgress,
              transform: `translateY(${interpolate(answerProgress, [0, 1], [10, 0])}px)`,
            }}
          >
            <ParticipantBadge label="P2" size={42} />
            <p style={{ fontFamily: interFont, fontSize: 17, color: COLORS.textDark, lineHeight: 1.6, margin: 0 }}>
              {streamedText}
              {isStreaming && (
                <span
                  style={{
                    display: "inline-block",
                    width: 2,
                    height: 20,
                    backgroundColor: COLORS.textDark,
                    marginLeft: 2,
                    opacity: 0.6,
                    animation: "blink 1s step-end infinite",
                  }}
                />
              )}
            </p>
          </div>
        )}
      </div>

      {/* Bottom input area - stays at bottom */}
      <div style={{ marginTop: "auto" }}>
        {/* Ask bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "14px 20px",
            backgroundColor: "#f9f9f9",
            borderRadius: 14,
            marginBottom: 14,
          }}
        >
          <span style={{ fontFamily: interFont, fontSize: 16, color: COLORS.textMuted }}>Ask:</span>
          <div style={{ display: "flex", gap: 8 }}>
            {["Everyone", "P1", "P2", "P3"].map((p, i) => {
              const isP2 = p === "P2";
              const isSelected = isP2 && p2Selected;
              return (
                <span
                  key={p}
                  style={{
                    fontFamily: interFont,
                    fontSize: 15,
                    fontWeight: 500,
                    color: isSelected ? COLORS.white : i === 0 && !p2Selected ? COLORS.white : COLORS.textDark,
                    backgroundColor: isSelected
                      ? COLORS.p2Badge
                      : i === 0 && !p2Selected
                      ? COLORS.textDark
                      : "transparent",
                    border: isSelected || (i === 0 && !p2Selected) ? "none" : `1px solid ${COLORS.cardBorder}`,
                    padding: "8px 16px",
                    borderRadius: 20,
                    transition: "all 150ms ease",
                  }}
                >
                  {p}
                </span>
              );
            })}
          </div>
        </div>

        {/* Input field */}
        <div
          style={{
            padding: "14px 18px",
            border: `1px solid ${inputFocused && !questionSent ? COLORS.purple : COLORS.cardBorder}`,
            borderRadius: 14,
            minHeight: 48,
            transition: "border-color 200ms ease",
          }}
        >
          {typedText && !questionSent ? (
            <span style={{ fontFamily: interFont, fontSize: 15, color: COLORS.textDark }}>
              {typedText}
              {isTyping && (
                <span
                  style={{
                    display: "inline-block",
                    width: 2,
                    height: 18,
                    backgroundColor: COLORS.textDark,
                    marginLeft: 2,
                    animation: "blink 1s step-end infinite",
                  }}
                />
              )}
            </span>
          ) : (
            <span style={{ fontFamily: interFont, fontSize: 15, color: COLORS.textMuted }}>
              Ask the group follow up questions
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

// Text Highlight Effect Component
const HighlightedText = ({
  text,
  highlightProgress,
}: {
  text: string;
  highlightProgress: number; // 0 to 1
}) => {
  return (
    <span style={{ position: "relative", display: "inline" }}>
      {/* Background highlight */}
      <span
        style={{
          position: "absolute",
          left: 0,
          top: -2,
          bottom: -2,
          width: `${highlightProgress * 100}%`,
          backgroundColor: COLORS.purple,
          borderRadius: 4,
          zIndex: 0,
        }}
      />
      {/* Text with color transition */}
      {text.split("").map((char, i) => {
        const charProgress = i / text.length;
        const isHighlighted = charProgress < highlightProgress;
        return (
          <span
            key={i}
            style={{
              position: "relative",
              zIndex: 1,
              color: isHighlighted ? COLORS.white : "inherit",
              transition: "color 100ms ease",
            }}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
};

// Mac OS Cursor Component - Large accessibility cursor
const MacCursor = ({
  x,
  y,
  clicking,
  type = "arrow",
}: {
  x: number;
  y: number;
  clicking?: boolean;
  type?: "arrow" | "hand";
}) => {
  // Hand cursor (pointer) for interactive elements - pointing index finger
  if (type === "hand") {
    return (
      <div
        style={{
          position: "absolute",
          left: x - 40, // Position for pointing finger tip
          top: y - 20,
          pointerEvents: "none",
          transform: clicking ? "scale(0.95)" : "scale(1)",
          transition: "transform 100ms ease",
          zIndex: 1000,
          filter: "drop-shadow(0px 4px 12px rgba(0,0,0,0.4))",
        }}
      >
        <svg width="96" height="96" viewBox="0 0 24 24" fill="none">
          {/* Classic pointer hand - index finger pointing up */}
          <path
            d="M13.5 3C13.5 3 13 3 13 3.5V9.5M13 9.5V10.5C13 11 12.5 11 12 11C11.5 11 11 10.5 11 10V6C11 5.5 10.5 5 10 5C9.5 5 9 5.5 9 6V10M13 9.5C13 9.5 13.5 9 14 9C14.5 9 15 9.5 15 10V11M9 10V14C9 14 9 14.5 8.5 14.5C8 14.5 7.5 14.5 7 14C6.5 13.5 6 13 6 12.5C6 12 6 11.5 6.5 11C7 10.5 8 10.5 8.5 11C8.5 11 9 11 9 10.5V10M15 11V13.5C15 15.5 14.5 17.5 12.5 18.5C11.5 19 10 19 9 18.5C7.5 17.5 7 16 7 14.5V14"
            fill="black"
            stroke="white"
            strokeWidth="1.2"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        </svg>
      </div>
    );
  }

  // Default arrow cursor
  return (
    <div
      style={{
        position: "absolute",
        left: x - 15, // Offset for cursor tip to be at exact position
        top: y - 15,
        pointerEvents: "none",
        transform: clicking ? "scale(0.9)" : "scale(1)",
        transition: "transform 100ms ease-out",
        zIndex: 1000,
        filter: "drop-shadow(0px 4px 12px rgba(0,0,0,0.4))",
      }}
    >
      <svg width="96" height="96" viewBox="0 0 24 24" fill="none">
        {/* Mac cursor shape - black version, 75% of previous size */}
        <path
          d="M5.5 3.5L5.5 18.5L9.5 14.5L12.5 20.5L15.5 19.5L12.5 13.5L18.5 13.5L5.5 3.5Z"
          fill="black"
          stroke="white"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

// Electric Twin Logo
const ElectricTwinLogo = ({ color = COLORS.white }: { color?: string }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
      <path d="M8 8L8 16L16 8L16 24L8 16" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M16 8L16 16L24 8L24 24L16 16" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
    <span style={{ fontFamily: interFont, fontSize: 20, fontWeight: 600, color }}>Electric Twin</span>
  </div>
);

// Individual Slide Components
const Slide1 = ({ animationDelay = 0 }: { animationDelay?: number }) => (
  <AbsoluteFill style={{ backgroundColor: COLORS.purpleDark }}>

    {/* Headline */}
    <div
      style={{
        position: "absolute",
        top: 96 * UI_SCALE,
        left: 48 * UI_SCALE,
        transform: `scale(${UI_SCALE})`,
        transformOrigin: "top left",
      }}
    >
      <AnimatedHeadline
        text="I ran a focus group on Dry January. It took me 60 seconds."
        color={COLORS.purpleLighter}
        delay={animationDelay}
      />
    </div>

    {/* Discussion Card */}
    <div
      style={{
        position: "absolute",
        top: 800,
        left: "50%",
        transform: `translateX(-50%) scale(${UI_SCALE})`,
        transformOrigin: "top center",
      }}
    >
      <DiscussionCard showFollowUp={false} animationDelay={animationDelay + 10} />
    </div>
  </AbsoluteFill>
);

const Slide2 = ({ animationDelay = 0 }: { animationDelay?: number }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  // Slide 2 starts at 120 frames
  const slideStartFrame = SLIDE_DURATION;
  const localFrame = frame - slideStartFrame;

  // Cursor and highlight animation timing (relative to slide start)
  const cursorAppearDelay = 35; // Cursor appears earlier
  const cursorApproachDuration = 20; // Time to move from below to text start
  const highlightStartDelay = cursorAppearDelay + cursorApproachDuration; // Start highlighting at frame 55
  const highlightDuration = 50; // Slower highlight for more human feel
  const cursorHoverAwayDelay = highlightStartDelay + highlightDuration + 10;

  // Modal is centered
  const modalLeft = (2160 - 720 * UI_SCALE) / 2;
  const modalTop = 700;

  // Calculate accurate text position for "I've been replacing the evening drink with herbal tea"
  // The text to highlight: "I've been replacing the evening drink with herbal tea"
  const highlightText = "I've been replacing the evening drink with herbal tea";
  const fontSize = 15;

  // For Inter font at size 15, we need accurate character width calculation
  // Inter Regular's average character width is approximately 0.47x of font size for typical English text
  // (not 0.53x which was too wide and caused accumulating error)
  //
  // This accounts for the mix of narrow letters (i, l, t), wide letters (w, m), and spaces
  // Formula: text.length * fontSize * 0.47 gives us the unscaled width
  const avgCharWidthMultiplier = 0.47;
  const textWidthUnscaled = highlightText.length * fontSize * avgCharWidthMultiplier;
  const estimatedTextWidth = textWidthUnscaled * UI_SCALE;

  // For "I've been replacing the evening drink with herbal tea" (55 chars):
  // 55 * 15 * 0.47 = 387.75px unscaled → 930.6px scaled
  // vs old calculation: 55 * 15 * 0.53 = 437.25px unscaled → 1,049.4px scaled
  // Difference: ~119px scaled, which matches the 50-100px error reported!

  // Card is centered, width 720 * UI_SCALE = 1728
  // Card padding: 32px * UI_SCALE on each side
  // P2 badge: 32px * UI_SCALE
  // Gap after badge: 12px * UI_SCALE
  const cardPadding = 32 * UI_SCALE;
  const badgeWidth = 32 * UI_SCALE;
  const gapAfterBadge = 12 * UI_SCALE;

  const textStartX = modalLeft + cardPadding + badgeWidth + gapAfterBadge;

  // Text Y position calculation (in unscaled units inside the DiscussionCard):
  // From DiscussionCard top to the highlighted text:
  // - Header section: padding 18px + icon 32px + padding 18px = 68px
  // - Tabs section: padding 14px + text ~20px + padding 14px = 48px
  // - Content padding top: 32px
  // - Q2 question: text ~20px + marginBottom 18px = 38px
  // - P2 response div starts here
  // Total unscaled offset: 68 + 48 + 32 + 38 = 186px
  const headerHeight = 68;
  const tabsHeight = 48;
  const contentPaddingTop = 32;
  const q2Height = 38;
  const textOffsetUnscaled = headerHeight + tabsHeight + contentPaddingTop + q2Height;
  const textOffsetFromModalTop = textOffsetUnscaled * UI_SCALE;
  const textTopY = modalTop + textOffsetFromModalTop;

  // The cursor should be at the BOTTOM of the highlight bar
  // Text has fontSize 15 and lineHeight 1.5, so height is ~22.5px in unscaled units
  // The highlight bar extends from top: -2 to bottom: -2 (adds 4px total in unscaled units)
  const textHeightUnscaled = fontSize * 1.5;
  const textStartY = textTopY + (textHeightUnscaled * UI_SCALE); // Bottom of text in canvas coordinates
  const textEndX = textStartX + estimatedTextWidth;
  const textEndY = textStartY;

  // Cursor starts from below and to the left
  const cursorStartX = textStartX - 150;
  const cursorStartY = textStartY + 200;

  // Cursor animation
  const cursorVisible = localFrame >= cursorAppearDelay && localFrame < cursorHoverAwayDelay + 20;

  // Approach movement (ease-in-out for natural human movement)
  const approachProgress = interpolate(
    localFrame,
    [cursorAppearDelay, highlightStartDelay],
    [0, 1],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: (t) => {
        // ease-in-out-cubic for natural human movement
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      },
    }
  );

  const highlightProgress = spring({
    frame: Math.max(0, localFrame - highlightStartDelay),
    fps,
    config: { damping: 35, stiffness: 80 }, // Softer spring for slower, more human feel
    durationInFrames: highlightDuration,
  });

  const hoverAwayProgress = spring({
    frame: Math.max(0, localFrame - cursorHoverAwayDelay),
    fps,
    config: { damping: 25, stiffness: 150 },
    durationInFrames: 15,
  });

  // Helper function: Calculate cursor X position based on character progress
  // This matches the HighlightedText component's percentage-based approach
  const getCursorXForProgress = (progress: number): number => {
    // The background in HighlightedText uses: width: ${highlightProgress * 100}%
    // So the cursor should be at: textStartX + (progress * total text width)
    const highlightedWidth = progress * estimatedTextWidth;
    return textStartX + highlightedWidth;
  };

  let cursorX = textStartX;
  let cursorY = textStartY;

  if (localFrame >= cursorHoverAwayDelay) {
    // Cursor moves away
    const finalCursorX = getCursorXForProgress(1.0);
    cursorX = interpolate(hoverAwayProgress, [0, 1], [finalCursorX, finalCursorX + 100]);
    cursorY = interpolate(hoverAwayProgress, [0, 1], [textEndY, textEndY - 50]);
  } else if (localFrame >= highlightStartDelay) {
    // Cursor tip positioned at the right edge of the highlight
    // Calculate based on actual character position
    cursorX = getCursorXForProgress(highlightProgress);
    cursorY = textStartY;
  } else if (localFrame >= cursorAppearDelay) {
    // Cursor approaches text from below
    cursorX = interpolate(approachProgress, [0, 1], [cursorStartX, textStartX]);
    cursorY = interpolate(approachProgress, [0, 1], [cursorStartY, textStartY]);
  }

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.purpleLight }}>
      {/* Headline */}
      <div
        style={{
          position: "absolute",
          top: 112 * UI_SCALE,
          left: 50 * UI_SCALE,
          right: 50 * UI_SCALE,
          transform: `scale(${UI_SCALE})`,
          transformOrigin: "top left",
        }}
      >
        <AnimatedHeadline
          text="Only one person was sticking to it. I wanted to know how..."
          color={COLORS.purpleDark}
          delay={animationDelay}
          width={820}
        />
      </div>

      {/* Discussion Card with follow-up */}
      <div
        style={{
          position: "absolute",
          top: 700,
          left: "50%",
          transform: `translateX(-50%) scale(${UI_SCALE})`,
          transformOrigin: "top center",
        }}
      >
        <DiscussionCard
          showFollowUp={true}
          animationDelay={animationDelay + 10}
          highlightProgress={highlightProgress}
        />
      </div>

      {/* Animated cursor for highlighting */}
      {cursorVisible && <MacCursor x={cursorX} y={cursorY} clicking={false} />}
    </AbsoluteFill>
  );
};

const Slide3 = ({ animationDelay = 0 }: { animationDelay?: number }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  // Slide 3 starts at 240 frames (2 * 120)
  const slideStartFrame = 2 * SLIDE_DURATION;
  const localFrame = frame - slideStartFrame; // Frame relative to slide start

  // Cursor animation timing (relative to slide start)
  // Slide transition takes TRANSITION_DURATION (20 frames), so start cursor right after
  const cursorStartDelay = TRANSITION_DURATION + 5; // Start 5 frames after slide stops moving
  const cursorMoveToDropdown = 25;
  const firstClickFrame = cursorStartDelay + cursorMoveToDropdown;
  const dropdownOpenDuration = 20;
  const cursorMoveToFive = 25;
  const hoverOnFiveDelay = 12; // Hover on 5 before clicking (showing highlight)
  const hoverStartFrame = firstClickFrame + dropdownOpenDuration + cursorMoveToFive;
  const secondClickFrame = hoverStartFrame + hoverOnFiveDelay;
  const dropdownCloseDuration = 12;
  const pauseAfterInteraction = 20; // Pause before next scene transition

  // Modal is centered at 50%, scaled by UI_SCALE
  // Modal width is 720, so after scaling it's 720 * 2.4 = 1728
  // Centered: (2160 - 1728) / 2 = 216 left margin
  const modalLeft = (2160 - 720 * UI_SCALE) / 2;
  const modalTop = 650;

  // Cursor positions on the canvas (accounting for scale)
  const cursorStartX = width - 400;
  const cursorStartY = 500;

  // Calculate dropdown position more accurately:
  // Modal padding: 28px
  // Header section (icon + title): ~32px + 24px margin = 56px
  // Form fields (2 columns): ~70px
  // Panel size label: ~21px
  // Panel size dropdown starts: 28 + 56 + 70 + 21 = ~175px from modal top
  const dropdownOffsetFromModalTop = 175;
  const dropdownX = modalLeft + (42 * UI_SCALE); // Center of the dropdown field
  const dropdownY = modalTop + (dropdownOffsetFromModalTop * UI_SCALE);

  // Each dropdown option is ~30px tall (8px padding top + 14px text + 8px padding bottom)
  // Option 5 is the 5th item (index 4), so: dropdown top + 4px margin + (4 * 30px) = +124px
  const option5OffsetFromDropdown = 4 + (4 * 30); // 4px marginTop + 4 options * 30px each
  const option5X = modalLeft + (42 * UI_SCALE);
  const option5Y = dropdownY + (option5OffsetFromDropdown * UI_SCALE);

  const cursorVisible = localFrame >= cursorStartDelay;

  // Cursor movement to dropdown
  const moveToDropdownProgress = spring({
    frame: Math.max(0, localFrame - cursorStartDelay),
    fps,
    config: { damping: 25, stiffness: 180 },
    durationInFrames: cursorMoveToDropdown,
  });

  // Cursor movement to "5"
  const moveToFiveProgress = spring({
    frame: Math.max(0, localFrame - (firstClickFrame + dropdownOpenDuration)),
    fps,
    config: { damping: 25, stiffness: 180 },
    durationInFrames: cursorMoveToFive,
  });

  // Determine cursor position and type
  let cursorX = cursorStartX;
  let cursorY = cursorStartY;
  let clicking = false;
  let cursorType: "arrow" | "hand" = "arrow";

  if (localFrame < firstClickFrame) {
    // Moving to dropdown
    cursorX = interpolate(moveToDropdownProgress, [0, 1], [cursorStartX, dropdownX]);
    cursorY = interpolate(moveToDropdownProgress, [0, 1], [cursorStartY, dropdownY]);
    // Change to hand cursor when getting close to dropdown
    cursorType = moveToDropdownProgress > 0.8 ? "hand" : "arrow";
  } else if (localFrame === firstClickFrame) {
    // Clicking dropdown
    cursorX = dropdownX;
    cursorY = dropdownY;
    clicking = true;
    cursorType = "hand";
  } else if (localFrame < firstClickFrame + dropdownOpenDuration) {
    // Waiting for dropdown to open
    cursorX = dropdownX;
    cursorY = dropdownY;
    cursorType = "hand";
  } else if (localFrame < hoverStartFrame) {
    // Moving to option 5
    cursorX = interpolate(moveToFiveProgress, [0, 1], [dropdownX, option5X]);
    cursorY = interpolate(moveToFiveProgress, [0, 1], [dropdownY, option5Y]);
    // Change to hand cursor when getting close to option 5
    cursorType = moveToFiveProgress > 0.7 ? "hand" : "arrow";
  } else if (localFrame < secondClickFrame) {
    // Hovering over option 5 (showing highlight)
    cursorX = option5X;
    cursorY = option5Y;
    cursorType = "hand";
  } else if (localFrame === secondClickFrame) {
    // Clicking option 5
    cursorX = option5X;
    cursorY = option5Y;
    clicking = true;
    cursorType = "hand";
  } else if (localFrame < secondClickFrame + dropdownCloseDuration + pauseAfterInteraction) {
    // Staying on option 5 while dropdown closes and pause
    cursorX = option5X;
    cursorY = option5Y;
    cursorType = "hand";
  }

  const showCursor = cursorVisible && localFrame < secondClickFrame + dropdownCloseDuration + pauseAfterInteraction;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.gray }}>
      {/* Headline */}
      <div
        style={{
          position: "absolute",
          top: 112 * UI_SCALE,
          left: 50 * UI_SCALE,
          transform: `scale(${UI_SCALE})`,
          transformOrigin: "top left",
        }}
      >
        <AnimatedHeadline
          text="Focus Groups. Synthetic audiences. Ask anything."
          color={COLORS.textDark}
          highlightWords={["Focus", "Groups"]}
          highlightColor={COLORS.purple}
          delay={animationDelay}
          fontSize={68}
          width={850}
        />
      </div>

      {/* Session Setup Modal */}
      <div
        style={{
          position: "absolute",
          top: 650,
          left: "50%",
          transform: `translateX(-50%) scale(${UI_SCALE})`,
          transformOrigin: "top center",
        }}
      >
        <GlassCard width={720} innerPadding={0} outerRadius={24} innerRadius={16}>
          <SessionSetupModal
            animationDelay={-20}
            cursorFrame={localFrame}
            firstClickFrame={firstClickFrame}
            secondClickFrame={secondClickFrame}
            hoverStartFrame={hoverStartFrame}
          />
        </GlassCard>
      </div>

      {/* Animated cursor - rendered at canvas level */}
      {showCursor && <MacCursor x={cursorX} y={cursorY} clicking={clicking} type={cursorType} />}
    </AbsoluteFill>
  );
};

const Slide4 = ({ animationDelay = 0 }: { animationDelay?: number }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  // Slide 4 starts at 360 frames (3 * 120)
  const slideStartFrame = 3 * SLIDE_DURATION;
  const localFrame = frame - slideStartFrame;

  // Animation timing - cursor appears after slide transition
  const cursorAppearDelay = TRANSITION_DURATION + 10;
  const cursorMoveToP2Duration = 25;
  const clickP2Frame = cursorAppearDelay + cursorMoveToP2Duration;
  const pauseAfterClickDuration = 8;
  const moveToInputDuration = 25;
  const clickInputFrame = clickP2Frame + pauseAfterClickDuration + moveToInputDuration;
  const startTypingFrame = clickInputFrame + 5; // Small delay after clicking input
  const typingDuration = 60; // Typing the question duration
  const thinkingStartFrame = startTypingFrame + typingDuration + 10; // P2 thinks after question is sent
  const thinkingDuration = 45; // Thinking time
  const typingIndicatorStartFrame = thinkingStartFrame + thinkingDuration; // Then starts typing
  const typingIndicatorDuration = 50; // Show typing indicator
  const answerStreamStartFrame = typingIndicatorStartFrame + typingIndicatorDuration; // Then answer streams in
  const answerStreamDuration = 120; // Streaming answer duration (longer for character-by-character)

  // Card positioning (more centered vertically)
  const cardTop = 550;
  const modalLeft = (2160 - 720 * UI_SCALE) / 2;

  // Calculate cursor positions
  const cursorStartX = width - 400;
  const cursorStartY = 500;

  // P2 badge position in the "Ask:" bar
  // Card structure: padding 28 + Q1 (60) + margin 24 + P2 response (70) + margin 28 + Ask bar starts
  // Inside Ask bar: padding 14 + "Ask:" label ~60 + P2 badge position
  const askBarOffsetFromCardTop = 28 + 60 + 24 + 70 + 28 + 14; // ~224px to Ask bar content
  const p2BadgeInAskBarX = modalLeft + (28 + 70 + 60 + 90) * UI_SCALE; // Left padding + "Ask:" + "Everyone" + gap + P2 center
  const p2BadgeY = cardTop + (askBarOffsetFromCardTop * UI_SCALE);

  // Input field position
  const inputOffsetFromCardTop = 28 + 60 + 24 + 70 + 28 + 60 + 14; // ~284px unscaled
  const inputX = modalLeft + (310 * UI_SCALE); // Center of input field
  const inputY = cardTop + (inputOffsetFromCardTop * UI_SCALE);

  // Cursor movement animations
  const moveToP2Progress = spring({
    frame: Math.max(0, localFrame - cursorAppearDelay),
    fps,
    config: { damping: 25, stiffness: 180 },
    durationInFrames: cursorMoveToP2Duration,
  });

  const moveToInputProgress = spring({
    frame: Math.max(0, localFrame - (clickP2Frame + pauseAfterClickDuration)),
    fps,
    config: { damping: 25, stiffness: 180 },
    durationInFrames: moveToInputDuration,
  });

  // Determine cursor state
  let cursorX = cursorStartX;
  let cursorY = cursorStartY;
  let cursorType: "arrow" | "hand" = "arrow";
  let clicking = false;
  let cursorVisible = localFrame >= cursorAppearDelay && localFrame < startTypingFrame + typingDuration + 10;

  if (localFrame < clickP2Frame) {
    // Moving to P2 badge in Ask bar
    cursorX = interpolate(moveToP2Progress, [0, 1], [cursorStartX, p2BadgeInAskBarX]);
    cursorY = interpolate(moveToP2Progress, [0, 1], [cursorStartY, p2BadgeY]);
    cursorType = moveToP2Progress > 0.7 ? "hand" : "arrow";
  } else if (localFrame === clickP2Frame) {
    // Clicking P2 badge
    cursorX = p2BadgeInAskBarX;
    cursorY = p2BadgeY;
    cursorType = "hand";
    clicking = true;
  } else if (localFrame < clickP2Frame + pauseAfterClickDuration) {
    // Pause on P2 badge after click
    cursorX = p2BadgeInAskBarX;
    cursorY = p2BadgeY;
    cursorType = "hand";
  } else if (localFrame < clickInputFrame) {
    // Moving to input field
    cursorX = interpolate(moveToInputProgress, [0, 1], [p2BadgeInAskBarX, inputX]);
    cursorY = interpolate(moveToInputProgress, [0, 1], [p2BadgeY, inputY]);
    cursorType = moveToInputProgress > 0.6 ? "hand" : "arrow";
  } else if (localFrame === clickInputFrame) {
    // Clicking input field
    cursorX = inputX;
    cursorY = inputY;
    cursorType = "hand";
    clicking = true;
  } else if (localFrame < startTypingFrame + typingDuration + 10) {
    // At input field (typing and after)
    cursorX = inputX;
    cursorY = inputY;
    cursorType = "arrow";
  }

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.purpleLight }}>
      {/* Headline */}
      <div
        style={{
          position: "absolute",
          top: 112 * UI_SCALE,
          left: 50 * UI_SCALE,
          transform: `scale(${UI_SCALE})`,
          transformOrigin: "top left",
        }}
      >
        <AnimatedHeadline
          text="Ask them why..."
          color={COLORS.purpleDark}
          delay={animationDelay}
        />
      </div>

      {/* Interactive Card */}
      <div
        style={{
          position: "absolute",
          top: cardTop,
          left: "50%",
          transform: `translateX(-50%) scale(${UI_SCALE})`,
          transformOrigin: "top center",
        }}
      >
        <InteractiveAskCard
          animationDelay={-20}
          cursorFrame={localFrame}
          clickP2Frame={clickP2Frame}
          clickInputFrame={clickInputFrame}
          startTypingFrame={startTypingFrame}
          typingDuration={typingDuration}
          thinkingStartFrame={thinkingStartFrame}
          thinkingDuration={thinkingDuration}
          typingIndicatorStartFrame={typingIndicatorStartFrame}
          typingIndicatorDuration={typingIndicatorDuration}
          answerStreamStartFrame={answerStreamStartFrame}
          answerStreamDuration={answerStreamDuration}
        />
      </div>

      {/* Animated cursor */}
      {cursorVisible && <MacCursor x={cursorX} y={cursorY} clicking={clicking} type={cursorType} />}
    </AbsoluteFill>
  );
};

// Slide 5: Bar Chart Comparison (from Figma: node-id=524-5952)
const Slide5 = ({ animationDelay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slideStartFrame = 3 * SLIDE_DURATION + SLIDE_4_DURATION; // Slide 5 starts after Slide 4 (720 frames)
  const localFrame = frame - slideStartFrame;

  // Animation timing - bars start soon after headline and stagger quickly
  const headlineDelay = animationDelay; // Headline animates in immediately with slide
  const bar1Delay = headlineDelay + 20; // Start bars almost immediately after headline
  const bar2Delay = bar1Delay + 25; // Quick stagger
  const bar3Delay = bar2Delay + 25;
  const logoDelay = bar3Delay + 60; // Logo appears after last bar starts

  // Spring animations
  const headlineProgress = spring({
    frame: Math.max(0, localFrame - headlineDelay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  const bar1Progress = spring({
    frame: Math.max(0, localFrame - bar1Delay),
    fps,
    config: { damping: 35, stiffness: 70 },
    durationInFrames: 90, // Longer, more impressive animation
  });

  const bar2Progress = spring({
    frame: Math.max(0, localFrame - bar2Delay),
    fps,
    config: { damping: 35, stiffness: 70 },
    durationInFrames: 90,
  });

  const bar3Progress = spring({
    frame: Math.max(0, localFrame - bar3Delay),
    fps,
    config: { damping: 35, stiffness: 70 },
    durationInFrames: 90,
  });

  const logoProgress = spring({
    frame: Math.max(0, localFrame - logoDelay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // Bar data with exact Figma measurements (unscaled)
  const bars = [
    {
      label: "ChatGPT",
      subtitle: "in seconds",
      displayValue: "55%",
      color: "#e4ddfd",
      textColor: "#2a0698",
      progress: bar1Progress,
      hasIcon: true,
      barWidth: 244.676,
      barHeight: 116.082,
      percentLeft: 21.68,
      percentTop: 19.97,
    },
    {
      label: "Traditional Research",
      subtitle: "in 6-8 weeks",
      displayValue: "~94.5%*",
      color: "#e5defe",
      textColor: "#2a0698",
      progress: bar2Progress,
      hasIcon: false,
      barWidth: 277.622,
      barHeight: 259.114,
      percentLeft: 13.24,
      percentTop: 15,
    },
    {
      label: "Electric Twin",
      subtitle: "In seconds",
      displayValue: "95%",
      color: "#2a0698",
      textColor: COLORS.white,
      progress: bar3Progress,
      hasIcon: false,
      barWidth: 272.48,
      barHeight: 263.444,
      percentLeft: 20.85,
      percentTop: 19.33,
    },
  ];

  // Chart dimensions from Figma (unscaled)
  const chartContainerWidth = 880;
  const chartContainerHeight = 403.16;
  const barsTop = 32.67;
  const barsLeft = 56.3;
  const maxBarHeight = 270; // Visual height for bar container

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.white }}>
      {/* Headline - from Figma */}
      <div
        style={{
          position: "absolute",
          top: 96 * UI_SCALE,
          left: 48 * UI_SCALE,
          transform: `scale(${UI_SCALE})`,
          transformOrigin: "top left",
          width: 1000,
          opacity: headlineProgress,
        }}
      >
        <div
          style={{
            fontFamily: CABINET_FONT,
            fontSize: 72,
            fontWeight: 700,
            color: COLORS.purpleDark,
            lineHeight: 0.9,
            letterSpacing: "-2.16px",
            transform: `translateY(${interpolate(headlineProgress, [0, 1], [20, 0])}px)`,
          }}
        >
          <p style={{ margin: 0, marginBottom: 0 }}>Not ChatGPT guessing.</p>
          <p style={{ margin: 0 }}>
            Real data.{" "}
            <br />
            Validated accuracy.
          </p>
        </div>
      </div>

      {/* Chart Container - Exact Figma layout */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: `translate(-50%, calc(-50% + ${55.58 * UI_SCALE}px)) scale(${UI_SCALE})`,
          transformOrigin: "center center",
          width: chartContainerWidth,
          height: chartContainerHeight,
        }}
      >
        {/* Y-axis labels */}
        <p
          style={{
            position: "absolute",
            left: 15.5,
            top: 1.39,
            fontFamily: interFont,
            fontSize: 12.139,
            fontWeight: 400,
            color: "#000000",
            opacity: 0.5,
            textAlign: "center",
            lineHeight: 1.25,
            margin: 0,
          }}
        >
          100%
        </p>
        <p
          style={{
            position: "absolute",
            left: 24.99,
            top: 296.11,
            fontFamily: interFont,
            fontSize: 12.139,
            fontWeight: 400,
            color: "#000000",
            opacity: 0.5,
            textAlign: "center",
            lineHeight: 1.25,
            margin: 0,
          }}
        >
          0%
        </p>

        {/* Grid lines */}
        <div
          style={{
            position: "absolute",
            left: 57,
            top: 0,
            width: 801.453,
            height: 1,
            backgroundColor: "#000000",
            opacity: 0.2,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 56.3,
            top: 136.24,
            width: 823.697,
            height: 1,
            backgroundColor: "#000000",
            opacity: 0.1,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 56.3,
            top: 303.76,
            width: 823.697,
            height: 1,
            backgroundColor: "#000000",
            opacity: 0.1,
          }}
        />

        {/* Bars container */}
        <div
          style={{
            position: "absolute",
            left: barsLeft,
            top: barsTop,
            display: "flex",
            alignItems: "flex-end",
            gap: 14,
            height: maxBarHeight,
          }}
        >
          {bars.map((bar) => {
            const animatedHeight = bar.barHeight * bar.progress;

            return (
              <div
                key={bar.label}
                style={{
                  width: bar.barWidth,
                  height: maxBarHeight,
                  position: "relative",
                  display: "flex",
                  alignItems: "flex-end",
                }}
              >
                {/* Bar */}
                <div
                  style={{
                    width: "100%",
                    height: animatedHeight,
                    backgroundColor: bar.color,
                    borderRadius: 5.202,
                    position: "relative",
                  }}
                >
                  {/* Percentage inside bar */}
                  {bar.progress > 0.3 && (
                    <p
                      style={{
                        position: "absolute",
                        left: bar.percentLeft,
                        top: bar.percentTop,
                        fontFamily: interFont,
                        fontSize: 44.487,
                        fontWeight: 500,
                        color: bar.textColor,
                        lineHeight: 1,
                        letterSpacing: "-1.3346px",
                        margin: 0,
                        opacity: interpolate(bar.progress, [0.3, 0.6], [0, 1], {
                          extrapolateRight: "clamp",
                        }),
                      }}
                    >
                      {bar.displayValue}
                    </p>
                  )}
                </div>

                {/* Labels below bar */}
                <div
                  style={{
                    position: "absolute",
                    top: maxBarHeight + 16,
                    left: 0,
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  {/* Label with optional icon */}
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      justifyContent: "center",
                    }}
                  >
                    {bar.hasIcon && (
                      <svg width="35" height="35" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="#000000" strokeWidth="1.5" />
                        <path
                          d="M12 6v6l4 4"
                          stroke="#000000"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                    <p
                      style={{
                        fontFamily: interFont,
                        fontSize: 22.243,
                        fontWeight: 400,
                        color: "#000000",
                        letterSpacing: "-0.6673px",
                        lineHeight: 1,
                        margin: 0,
                        textAlign: "center",
                      }}
                    >
                      {bar.label}
                    </p>
                  </div>

                  {/* Subtitle */}
                  <p
                    style={{
                      fontFamily: interFont,
                      fontSize: 22.243,
                      fontWeight: 500,
                      color: "#000000",
                      letterSpacing: "-0.6673px",
                      opacity: 0.5,
                      lineHeight: 1,
                      margin: 0,
                      textAlign: "center",
                    }}
                  >
                    {bar.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Electric Twin Logo - from public folder */}
      <div
        style={{
          position: "absolute",
          bottom: 96,
          left: "50%",
          transform: `translateX(-50%)`,
          opacity: logoProgress,
        }}
      >
        <Img
          src={staticFile("ET-logo-indigo.png")}
          alt="Electric Twin"
          style={{
            height: 37.857 * UI_SCALE,
            width: "auto",
          }}
          onLoad={() => {
            console.log('Slide 5 Logo - UI_SCALE:', UI_SCALE, 'Calculated height:', 37.857 * UI_SCALE);
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// Slide 6: End Slide with CTA (from Figma: node-id=524-5991)
const Slide6 = ({ animationDelay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slideStartFrame = 3 * SLIDE_DURATION + SLIDE_4_DURATION + SLIDE_5_DURATION;
  const localFrame = frame - slideStartFrame;

  // Animation timing
  const logoDelay = animationDelay;
  const headlineDelay = animationDelay + 15;
  const urlDelay = headlineDelay + 10;
  const cursorAppearDelay = urlDelay + 20;
  const cursorMoveDuration = 30;
  const clickFrame = cursorAppearDelay + cursorMoveDuration + 10;

  // Spring animations for content
  const logoProgress = spring({
    frame: Math.max(0, localFrame - logoDelay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  const headlineProgress = spring({
    frame: Math.max(0, localFrame - headlineDelay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  const urlProgress = spring({
    frame: Math.max(0, localFrame - urlDelay),
    fps,
    config: SPRING_CONFIGS.smooth,
  });

  // Cursor animation
  const cursorVisible = localFrame >= cursorAppearDelay;
  const cursorStartX = 1080 * UI_SCALE - 200;
  const cursorStartY = 800 * UI_SCALE;
  const urlCenterX = 1080 * UI_SCALE; // Center of screen
  const urlCenterY = (1080 / 2 + 70.5) * UI_SCALE; // ElectricTwin.com position

  const cursorMoveProgress = spring({
    frame: Math.max(0, localFrame - cursorAppearDelay),
    fps,
    config: { damping: 20, stiffness: 60 },
    durationInFrames: cursorMoveDuration,
  });

  const cursorX = interpolate(cursorMoveProgress, [0, 1], [cursorStartX, urlCenterX]);
  const cursorY = interpolate(cursorMoveProgress, [0, 1], [cursorStartY, urlCenterY]);
  const clicking = localFrame >= clickFrame && localFrame < clickFrame + 8;

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.purpleDark }}>
        {/* "Try it now" headline */}
        <div
          style={{
            position: "absolute",
            top: 406 * UI_SCALE,
            left: "50%",
            transform: `translateX(-50%) scale(${UI_SCALE}) translateY(${interpolate(headlineProgress, [0, 1], [20, 0])}px)`,
            transformOrigin: "center center",
            opacity: headlineProgress,
            width: 875,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: CABINET_FONT,
              fontSize: 90,
              fontWeight: 800,
              color: COLORS.white,
              lineHeight: 0.9,
              letterSpacing: "-1.8px",
            }}
          >
            Try it now
          </div>
        </div>

        {/* "ElectricTwin.com" URL */}
        <div
          style={{
            position: "absolute",
            top: 508 * UI_SCALE,
            left: "50%",
            transform: `translateX(-50%) scale(${UI_SCALE}) translateY(${interpolate(urlProgress, [0, 1], [20, 0])}px)`,
            transformOrigin: "center center",
            opacity: urlProgress,
            width: 875,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: CABINET_FONT,
              fontSize: 90,
              fontWeight: 400,
              color: COLORS.purpleLighter,
              lineHeight: 0.9,
              letterSpacing: "-2.7px",
            }}
          >
            ElectricTwin.com
          </div>
        </div>

        {/* Electric Twin logo at bottom */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            bottom: 96,
            opacity: logoProgress,
          }}
        >
          <Img
            src={staticFile("electric-twin-logo-lilac.png")}
            alt="Electric Twin"
            style={{
              height: 37.857 * UI_SCALE,
              width: "auto",
            }}
          />
        </div>

      {/* Animated cursor */}
      {cursorVisible && <MacCursor x={cursorX} y={cursorY} clicking={clicking} />}
    </AbsoluteFill>
  );
};

// Main Component with Swipe Transitions
export const FocusGroupsSwipe: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();

  useEffect(() => {
    loadCabinetGrotesk();
  }, []);

  const slides = [Slide1, Slide2, Slide3, Slide4, Slide5, Slide6];

  // Helper to get slide start frame accounting for custom durations
  const getSlideStartFrame = (slideIndex: number) => {
    if (slideIndex === 0) return 0;
    if (slideIndex === 1) return SLIDE_DURATION;
    if (slideIndex === 2) return 2 * SLIDE_DURATION;
    if (slideIndex === 3) return 3 * SLIDE_DURATION;
    if (slideIndex === 4) return 3 * SLIDE_DURATION + SLIDE_4_DURATION;
    if (slideIndex === 5) return 3 * SLIDE_DURATION + SLIDE_4_DURATION + SLIDE_5_DURATION;
    return 0;
  };

  // Helper to get slide duration
  const getSlideDuration = (slideIndex: number) => {
    if (slideIndex === 3) return SLIDE_4_DURATION;
    if (slideIndex === 4) return SLIDE_5_DURATION;
    if (slideIndex === 5) return SLIDE_6_DURATION;
    return SLIDE_DURATION;
  };

  // Calculate current slide and transition progress
  const getSlideProgress = (slideIndex: number) => {
    const slideStart = getSlideStartFrame(slideIndex);
    const slideDuration = getSlideDuration(slideIndex);
    const slideEnd = slideStart + slideDuration;

    // Before this slide
    if (frame < slideStart - TRANSITION_DURATION) {
      return { visible: false, x: width, animationDelay: 0 };
    }

    // Entering (coming from right)
    if (frame < slideStart) {
      const enterProgress = spring({
        frame: frame - (slideStart - TRANSITION_DURATION),
        fps,
        config: SPRING_CONFIGS.swipe,
        durationInFrames: TRANSITION_DURATION,
      });
      return { visible: true, x: interpolate(enterProgress, [0, 1], [width, 0]), animationDelay: 0 };
    }

    // Active (stationary)
    if (frame < slideEnd - TRANSITION_DURATION) {
      const animationDelay = slideIndex === 0 ? 0 : TRANSITION_DURATION;
      return { visible: true, x: 0, animationDelay };
    }

    // Exiting (leaving to left)
    if (frame < slideEnd) {
      const exitProgress = spring({
        frame: frame - (slideEnd - TRANSITION_DURATION),
        fps,
        config: SPRING_CONFIGS.swipe,
        durationInFrames: TRANSITION_DURATION,
      });
      return { visible: true, x: interpolate(exitProgress, [0, 1], [0, -width]), animationDelay: 0 };
    }

    // After this slide
    return { visible: false, x: -width, animationDelay: 0 };
  };

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {slides.map((SlideComponent, index) => {
        const { visible, x, animationDelay } = getSlideProgress(index);

        if (!visible) return null;

        return (
          <div
            key={index}
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              transform: `translateX(${x}px)`,
              willChange: "transform",
            }}
          >
            <SlideComponent animationDelay={animationDelay} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
