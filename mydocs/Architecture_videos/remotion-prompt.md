\# \*\*AUTORAG ARCHITECT --- REMOTION ANIMATION PRODUCTION GUIDE\*\*

\## Complete Scene-by-Scene Specification Document

\*\*Duration:\*\* 10 minutes (600 seconds)

\*\*Frame Rate:\*\* 30 fps

\*\*Total Frames:\*\* 18,000 frames

\*\*Resolution:\*\* 1920×1080 (Full HD)

\*\*Format:\*\* Remotion (React-based video framework)

\-\--

\## \*\*TABLE OF CONTENTS\*\*

1\. Global Configuration & Design System

2\. Scene 1: Opening Vision (0:00--0:40)

3\. Scene 2: Platform Reveal (0:40--1:20)

4\. Scene 3: Ingestion Architecture (1:20--2:10)

5\. Scene 4: Retrieval Engine (2:10--3:20)

6\. Scene 5: Evaluation System (3:20--4:20)

7\. Scene 6: Self-Improvement Loop (4:20--5:40)

8\. Scene 7: Deployment Architecture (5:40--6:40)

9\. Scene 8: Security and Governance (6:40--7:30)

10\. Scene 9: Observability and Monitoring (7:30--8:20)

11\. Scene 10: Live Product Experience (8:20--9:10)

12\. Scene 11: Final Ending (9:10--10:00)

13\. Remotion Component Library

14\. Audio & Voiceover Specifications

\-\--

\## \*\*1. GLOBAL CONFIGURATION & DESIGN SYSTEM\*\*

\### \*\*Remotion Configuration\*\*

\`\`\`typescript

// remotion.config.ts

import { Config } from \'@remotion/cli/config\';

Config.setVideoImageFormat(\'jpeg\');

Config.setOverwriteOutput(true);

Config.setConcurrency(4);

export const CONFIG = {

fps: 30,

width: 1920,

height: 1080,

durationInFrames: 18000, // 10 minutes

audioCodec: \'aac\',

videoCodec: \'h264\',

quality: 100,

scale: 1,

enforceAudioTrack: true,

} as const;

\`\`\`

\### \*\*Design System\*\*

\`\`\`typescript

// src/design-system.ts

// Typography

export const TYPOGRAPHY = {

fontFamily: \'\"Inter\", \"SF Pro Display\", -apple-system,
sans-serif\',

heading: {

fontSize: 72,

fontWeight: 700,

lineHeight: 1.1,

letterSpacing: \'-0.02em\',

},

subheading: {

fontSize: 48,

fontWeight: 600,

lineHeight: 1.2,

},

body: {

fontSize: 36,

fontWeight: 400,

lineHeight: 1.5,

},

code: {

fontFamily: \'\"Fira Code\", \"Cascadia Code\", monospace\',

fontSize: 32,

fontWeight: 500,

},

caption: {

fontSize: 28,

fontWeight: 300,

opacity: 0.9,

},

label: {

fontSize: 24,

fontWeight: 600,

textTransform: \'uppercase\' as const,

letterSpacing: \'0.1em\',

},

} as const;

// Color Palette

export const COLORS = {

// Background

bg: \'#0a1628\',

bgSecondary: \'#112240\',

bgTertiary: \'#1a2f4a\',

// Primary

primary: \'#00d4ff\',

primaryDark: \'#0099cc\',

primaryLight: \'#33e0ff\',

// Secondary

secondary: \'#ff6b9d\',

secondaryDark: \'#cc557d\',

secondaryLight: \'#ff8fb3\',

// Accent

accent: \'#ffd93d\',

accentDark: \'#ccad31\',

accentLight: \'#ffe066\',

// Status

success: \'#00ff88\',

warning: \'#ffa500\',

error: \'#ff4757\',

info: \'#00d4ff\',

// Text

text: \'#ffffff\',

textMuted: \'#8899a6\',

textDark: \'#4a5568\',

// UI

border: \'#233554\',

borderLight: \'#3a4b6a\',

overlay: \'rgba(10, 22, 40, 0.85)\',

} as const;

// Animation Constants

export const ANIMATION = {

duration: {

fast: 15, // 0.5s at 30fps

normal: 30, // 1s

slow: 60, // 2s

verySlow: 90, // 3s

},

easing: {

default: \'cubic-bezier(0.4, 0, 0.2, 1)\',

easeIn: \'cubic-bezier(0.4, 0, 1, 1)\',

easeOut: \'cubic-bezier(0, 0, 0.2, 1)\',

bounce: \'cubic-bezier(0.68, -0.55, 0.265, 1.55)\',

elastic: \'cubic-bezier(0.68, -0.6, 0.32, 1.6)\',

smooth: \'cubic-bezier(0.25, 0.46, 0.45, 0.94)\',

},

} as const;

// Spacing

export const SPACING = {

xs: 20,

sm: 40,

md: 80,

lg: 120,

xl: 160,

xxl: 240,

} as const;

\`\`\`

\-\--

\## \*\*2. SCENE 1: OPENING VISION\*\*

\*\*Timecode:\*\* 0:00--0:40

\*\*Duration:\*\* 40 seconds

\*\*Frames:\*\* 1--1200

\*\*Narration Word Count:\*\* \~95 words

\-\--

\### \*\*2.1 NARRATION SCRIPT (EXACT TEXT)\*\*

\`\`\`

\"Enterprise AI today is fragmented.

\[PAUSE: 1.5s\]

Static.

\[PAUSE: 1.5s\]

Difficult to trust.

Companies spend months building AI systems that answer questions on day
one --- and give wrong answers by month six. Documents change. Policies
update. The AI doesn\'t know.

And nobody finds out until the damage is done.

\[PAUSE: 2s\]

The problem was never building AI.

The problem was keeping it working.

\[PAUSE: 1.5s\]

That ends today.\"

\`\`\`

\*\*Precise Timing Breakdown:\*\*

\- 0:00--0:03 (0--90 frames): \"Enterprise AI today is fragmented.\"

\- 0:03--0:04.5 (90--135 frames): \[PAUSE\]

\- 0:04.5--0:06 (135--180 frames): \"Static.\"

\- 0:06--0:07.5 (180--225 frames): \[PAUSE\]

\- 0:07.5--0:09 (225--270 frames): \"Difficult to trust.\"

\- 0:09--0:18 (270--540 frames): \"Companies spend months\...\"

\- 0:18--0:22 (540--660 frames): \"And nobody finds out\...\"

\- 0:22--0:24 (660--720 frames): \[PAUSE - data streams fragment\]

\- 0:24--0:28 (720--840 frames): \"The problem was never building AI.\"

\- 0:28--0:32 (840--960 frames): \"The problem was keeping it working.\"

\- 0:32--0:33.5 (960--1005 frames): \[PAUSE\]

\- 0:33.5--0:36 (1005--1080 frames): \"That ends today.\"

\- 0:36--0:40 (1080--1200 frames): \[Hold final frame\]

\-\--

\### \*\*2.2 VISUAL ELEMENTS\*\*

\#### \*\*Background Animation\*\*

\`\`\`tsx

// components/Scene1/FragmentedDataStreams.tsx

interface FragmentedDataStreamsProps {

startFrame: number;

endFrame: number;

}

export const FragmentedDataStreams:
React.FC\<FragmentedDataStreamsProps\> = ({

startFrame,

endFrame,

}) =\> {

const frame = useCurrentFrame();

const progress = interpolate(

frame,

\[startFrame, endFrame\],

\[0, 1\],

{ extrapolateLeft: \'clamp\', extrapolateRight: \'clamp\' }

);

return (

\<AbsoluteFill\>

{/\* Animated grid lines \*/}

\<GridLines

opacity={interpolate(progress, \[0, 0.5, 1\], \[0.3, 0.6, 0.2\])}

color={COLORS.primary}

/\>

{/\* Fragmenting data particles \*/}

\<DataParticles

count={200}

fragmentationLevel={progress}

speed={0.5}

/\>

{/\* Glitch overlay at key moments \*/}

{frame \> 660 && frame \< 720 && (

\<GlitchEffect

intensity={interpolate(frame, \[660, 690, 720\], \[0, 1, 0\])}

color={COLORS.error}

/\>

)}

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Text Animations\*\*

\`\`\`tsx

// components/Scene1/TextSequence.tsx

export const Scene1Text: React.FC = () =\> {

return (

\<AbsoluteFill style={{ justifyContent: \'center\', alignItems:
\'center\' }}\>

{/\* \"Enterprise AI today is fragmented.\" \*/}

\<Sequence from={0} durationInFrames={270}\>

\<FadeInUp

delay={0}

duration={60}

style={{ marginBottom: SPACING.md }}

\>

\<Text

text=\"Enterprise AI today is fragmented.\"

style={TYPOGRAPHY.heading}

fill={COLORS.text}

/\>

\</FadeInUp\>

\</Sequence\>

{/\* \"Static.\" \*/}

\<Sequence from={135} durationInFrames={180}\>

\<Pulse

duration={45}

scale={\[1, 1.1, 1\]}

color={COLORS.error}

\>

\<Text

text=\"Static.\"

style={TYPOGRAPHY.heading}

fill={COLORS.error}

/\>

\</Pulse\>

\</Sequence\>

{/\* \"Difficult to trust.\" \*/}

\<Sequence from={225} durationInFrames={180}\>

\<FadeIn

duration={45}

style={{ marginTop: SPACING.sm }}

\>

\<Text

text=\"Difficult to trust.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.warning}

/\>

\</FadeIn\>

\</Sequence\>

{/\* Long form text \*/}

\<Sequence from={270} durationInFrames={390}\>

\<Typewriter

text=\"Companies spend months building AI systems that answer questions
on day one --- and give wrong answers by month six. Documents change.
Policies update. The AI doesn\'t know.\"

speed={2}

style={TYPOGRAPHY.body}

fill={COLORS.textMuted}

maxWidth={1200}

/\>

\</Sequence\>

{/\* \"And nobody finds out until the damage is done.\" \*/}

\<Sequence from={540} durationInFrames={240}\>

\<FadeInUp

delay={0}

duration={60}

style={{ marginTop: SPACING.md }}

\>

\<Text

text=\"And nobody finds out until the damage is done.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.error}

/\>

\</FadeInUp\>

\</Sequence\>

{/\* \"The problem was never building AI.\" \*/}

\<Sequence from={720} durationInFrames={240}\>

\<ScaleIn

from={0.8}

duration={60}

style={{ marginTop: SPACING.lg }}

\>

\<Text

text=\"The problem was never building AI.\"

style={TYPOGRAPHY.heading}

fill={COLORS.primary}

/\>

\</ScaleIn\>

\</Sequence\>

{/\* \"The problem was keeping it working.\" \*/}

\<Sequence from={840} durationInFrames={240}\>

\<FadeIn

duration={60}

style={{ marginTop: SPACING.sm }}

\>

\<Text

text=\"The problem was keeping it working.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.accent}

/\>

\</FadeIn\>

\</Sequence\>

{/\* \"That ends today.\" \*/}

\<Sequence from={1005} durationInFrames={270}\>

\<ExplosiveReveal

duration={90}

style={{ marginTop: SPACING.xl }}

\>

\<Text

text=\"That ends today.\"

style={TYPOGRAPHY.heading}

fill={COLORS.success}

glow={COLORS.primary}

/\>

\</ExplosiveReveal\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*2.3 MAIN SCENE COMPONENT\*\*

\`\`\`tsx

// components/Scene1/OpeningVision.tsx

import { AbsoluteFill, Sequence } from \'remotion\';

import { FragmentedDataStreams } from \'./FragmentedDataStreams\';

import { Scene1Text } from \'./TextSequence\';

export const OpeningVision: React.FC = () =\> {

return (

\<AbsoluteFill style={{ backgroundColor: COLORS.bg }}\>

{/\* Background layers \*/}

\<Sequence from={0} durationInFrames={1200}\>

\<FragmentedDataStreams startFrame={0} endFrame={1200} /\>

\</Sequence\>

{/\* Text content \*/}

\<Sequence from={0} durationInFrames={1200}\>

\<Scene1Text /\>

\</Sequence\>

{/\* Transition out \*/}

\<Sequence from={1140} durationInFrames={60}\>

\<FadeOut duration={60} /\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*2.4 AUDIO CUES\*\*

\`\`\`typescript

// audio/scene1-cues.ts

export const SCENE1_AUDIO = {

voiceover: {

startFrame: 0,

endFrame: 1080,

volume: 1,

},

music: {

track: \'ambient-tension.mp3\',

startFrame: 0,

endFrame: 1200,

volume: 0.3,

fadeIn: 60,

fadeOut: 60,

},

sfx: \[

{

name: \'glitch\',

startFrame: 660,

endFrame: 720,

volume: 0.6,

},

{

name: \'reveal\',

startFrame: 1005,

endFrame: 1080,

volume: 0.8,

},

\],

} as const;

\`\`\`

\-\--

\### \*\*2.5 KEY FRAMES REFERENCE\*\*

\| Frame \| Time \| Visual Event \| Text Display \|

\|\-\-\-\-\-\--\|\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|

\| 0 \| 0:00 \| Fade in from black \| - \|

\| 30 \| 0:01 \| Data streams begin \| - \|

\| 90 \| 0:03 \| \"Enterprise AI\...\" appears \| Enterprise AI today is
fragmented. \|

\| 135 \| 0:04.5 \| \"Static.\" pulses red \| Static. \|

\| 225 \| 0:07.5 \| \"Difficult to trust.\" fades in \| Difficult to
trust. \|

\| 270 \| 0:09 \| Body text typewriter starts \| Companies spend
months\... \|

\| 540 \| 0:18 \| Error text appears \| And nobody finds out\... \|

\| 660 \| 0:22 \| Glitch effect intensifies \| - \|

\| 720 \| 0:24 \| Primary text scales in \| The problem was never\... \|

\| 840 \| 0:28 \| Accent text fades in \| The problem was keeping\... \|

\| 1005 \| 0:33.5 \| Explosive reveal \| That ends today. \|

\| 1080 \| 0:36 \| Hold final frame \| That ends today. \|

\| 1140 \| 0:38 \| Fade out begins \| - \|

\| 1200 \| 0:40 \| Scene ends \| - \|

\-\--

\## \*\*3. SCENE 2: PLATFORM REVEAL\*\*

\*\*Timecode:\*\* 0:40--1:20

\*\*Duration:\*\* 40 seconds

\*\*Frames:\*\* 1201--2400

\*\*Narration Word Count:\*\* \~90 words

\-\--

\### \*\*3.1 NARRATION SCRIPT (EXACT TEXT)\*\*

\`\`\`

\"Introducing AutoRAG Architect.

\[PAUSE: 2s\]

A nine-agent autonomous platform. Continuously building. Continuously
evaluating. Continuously improving itself --- in production --- without
human intervention.

\[PAUSE: 1.5s\]

At its core: LangGraph --- an intelligent orchestration engine that
coordinates nine specialist AI agents in a closed loop.

Think of it as a living command centre for enterprise knowledge.

\[PAUSE: 1.5s\]

Nine agents. One continuous loop. Millions of operations. Zero
maintenance burden.

\[PAUSE: 1s\]

This is not a chatbot.

This is autonomous knowledge infrastructure.\"

\`\`\`

\*\*Precise Timing Breakdown:\*\*

\- 0:40--0:43 (1201--1290 frames): \"Introducing AutoRAG Architect.\"

\- 0:43--0:45 (1290--1350 frames): \[PAUSE - massive architecture
forms\]

\- 0:45--0:55 (1350--1650 frames): \"A nine-agent autonomous
platform\...\"

\- 0:55--0:56.5 (1650--1695 frames): \[PAUSE\]

\- 0:56.5--1:06 (1695--1995 frames): \"At its core: LangGraph\...\"

\- 1:06--1:07.5 (1995--2040 frames): \[PAUSE - agents orbit\]

\- 1:07.5--1:13 (2040--2220 frames): \"Nine agents. One continuous
loop\...\"

\- 1:13--1:14 (2220--2250 frames): \[PAUSE\]

\- 1:14--1:16 (2250--2310 frames): \"This is not a chatbot.\"

\- 1:16--1:20 (2310--2400 frames): \"This is autonomous knowledge
infrastructure.\"

\-\--

\### \*\*3.2 VISUAL ELEMENTS\*\*

\#### \*\*Architecture Formation\*\*

\`\`\`tsx

// components/Scene2/ArchitectureFormation.tsx

export const ArchitectureFormation: React.FC = () =\> {

const frame = useCurrentFrame();

// Formation animation: 1290-1650 frames

const formationProgress = interpolate(

frame,

\[1290, 1650\],

\[0, 1\],

{ extrapolateLeft: \'clamp\', extrapolateRight: \'clamp\' }

);

return (

\<AbsoluteFill\>

{/\* Central LangGraph node \*/}

\<CentralNode

scale={interpolate(formationProgress, \[0, 0.5, 1\], \[0, 1.5, 1\])}

glow={COLORS.primary}

position={{ x: 960, y: 540 }}

/\>

{/\* Nine agent nodes orbiting \*/}

{AGENTS.map((agent, index) =\> {

const angle = (index / 9) \* Math.PI \* 2;

const radius = interpolate(formationProgress, \[0, 1\], \[0, 350\]);

const x = 960 + Math.cos(angle) \* radius;

const y = 540 + Math.sin(angle) \* radius;

return (

\<AgentNode

key={agent.id}

agent={agent}

position={{ x, y }}

orbitSpeed={0.002}

delay={index \* 30}

connectionToCenter={formationProgress \> 0.3}

/\>

);

})}

{/\* Connection lines between agents \*/}

\<AgentConnections

opacity={interpolate(formationProgress, \[0.3, 0.7\], \[0, 1\])}

pulseFrequency={2}

/\>

{/\* Data flow animation \*/}

\<DataFlow

direction=\"clockwise\"

speed={0.5}

opacity={formationProgress}

/\>

\</AbsoluteFill\>

);

};

const AGENTS = \[

{ id: \'ingestion\', name: \'Ingestion\', color: COLORS.primary },

{ id: \'retrieval\', name: \'Retrieval\', color: COLORS.secondary },

{ id: \'evaluation\', name: \'Evaluation\', color: COLORS.accent },

{ id: \'observer\', name: \'Observer\', color: COLORS.success },

{ id: \'diagnoser\', name: \'Diagnoser\', color: COLORS.warning },

{ id: \'improver\', name: \'Improver\', color: COLORS.info },

{ id: \'deployer\', name: \'Deployer\', color: COLORS.primary },

{ id: \'monitor\', name: \'Monitor\', color: COLORS.secondary },

{ id: \'orchestrator\', name: \'Orchestrator\', color: COLORS.accent },

\] as const;

\`\`\`

\#### \*\*Text Animations\*\*

\`\`\`tsx

// components/Scene2/TextSequence.tsx

export const Scene2Text: React.FC = () =\> {

return (

\<AbsoluteFill style={{ justifyContent: \'center\', alignItems:
\'center\' }}\>

{/\* \"Introducing AutoRAG Architect.\" \*/}

\<Sequence from={1201} durationInFrames={150}\>

\<ScaleIn from={0} duration={60} style={{ marginBottom: SPACING.xl }}\>

\<Text

text=\"Introducing AutoRAG Architect.\"

style={TYPOGRAPHY.heading}

fill={COLORS.primary}

glow={COLORS.primary}

/\>

\</ScaleIn\>

\</Sequence\>

{/\* Platform description \*/}

\<Sequence from={1350} durationInFrames={300}\>

\<FadeInUp delay={0} duration={60}\>

\<Text

text=\"A nine-agent autonomous platform.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.text}

/\>

\</FadeInUp\>

\<Typewriter

text=\"Continuously building. Continuously evaluating. Continuously
improving itself --- in production --- without human intervention.\"

speed={3}

style={TYPOGRAPHY.body}

fill={COLORS.textMuted}

maxWidth={1000}

delay={90}

/\>

\</Sequence\>

{/\* LangGraph explanation \*/}

\<Sequence from={1695} durationInFrames={300}\>

\<HighlightReveal

color={COLORS.accent}

duration={90}

\>

\<Text

text=\"At its core: LangGraph\"

style={TYPOGRAPHY.subheading}

fill={COLORS.accent}

/\>

\</HighlightReveal\>

\<FadeIn delay={120} duration={60}\>

\<Text

text=\"--- an intelligent orchestration engine that coordinates nine
specialist AI agents in a closed loop.\"

style={TYPOGRAPHY.body}

fill={COLORS.text}

maxWidth={1000}

/\>

\</FadeIn\>

\</Sequence\>

{/\* \"Think of it as\...\" \*/}

\<Sequence from={1995} durationInFrames={180}\>

\<FadeIn delay={0} duration={60} style={{ marginTop: SPACING.md }}\>

\<Text

text=\"Think of it as a living command centre for enterprise
knowledge.\"

style={TYPOGRAPHY.body}

fill={COLORS.textMuted}

fontStyle=\"italic\"

/\>

\</FadeIn\>

\</Sequence\>

{/\* Stats line \*/}

\<Sequence from={2040} durationInFrames={180}\>

\<StatsDisplay

stats={\[

{ label: \'Nine agents\', value: \'9\', color: COLORS.primary },

{ label: \'One loop\', value: \'∞\', color: COLORS.secondary },

{ label: \'Operations\', value: \'Millions\', color: COLORS.accent },

{ label: \'Maintenance\', value: \'Zero\', color: COLORS.success },

\]}

stagger={30}

/\>

\</Sequence\>

{/\* \"This is not a chatbot.\" \*/}

\<Sequence from={2250} durationInFrames={60}\>

\<StrikeThrough

duration={30}

color={COLORS.error}

\>

\<Text

text=\"This is not a chatbot.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.error}

/\>

\</StrikeThrough\>

\</Sequence\>

{/\* \"This is autonomous knowledge infrastructure.\" \*/}

\<Sequence from={2310} durationInFrames={150}\>

\<ExplosiveReveal duration={60}\>

\<Text

text=\"This is autonomous knowledge infrastructure.\"

style={TYPOGRAPHY.heading}

fill={COLORS.success}

glow={COLORS.success}

/\>

\</ExplosiveReveal\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*3.3 MAIN SCENE COMPONENT\*\*

\`\`\`tsx

// components/Scene2/PlatformReveal.tsx

export const PlatformReveal: React.FC = () =\> {

return (

\<AbsoluteFill style={{ backgroundColor: COLORS.bg }}\>

{/\* Architecture visualization \*/}

\<Sequence from={1201} durationInFrames={1200}\>

\<ArchitectureFormation /\>

\</Sequence\>

{/\* Text content \*/}

\<Sequence from={1201} durationInFrames={1200}\>

\<Scene2Text /\>

\</Sequence\>

{/\* Orbital animation for agents \*/}

\<Sequence from={1995} durationInFrames={405}\>

\<AgentOrbitAnimation speed={0.5} /\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*3.4 AUDIO CUES\*\*

\`\`\`typescript

// audio/scene2-cues.ts

export const SCENE2_AUDIO = {

voiceover: {

startFrame: 1201,

endFrame: 2310,

volume: 1,

},

music: {

track: \'epic-reveal.mp3\',

startFrame: 1201,

endFrame: 2400,

volume: 0.4,

fadeIn: 90,

fadeOut: 90,

},

sfx: \[

{

name: \'formation\',

startFrame: 1290,

endFrame: 1650,

volume: 0.5,

},

{

name: \'orbit-start\',

startFrame: 1995,

endFrame: 2040,

volume: 0.6,

},

{

name: \'reveal-boom\',

startFrame: 2310,

endFrame: 2370,

volume: 0.9,

},

\],

} as const;

\`\`\`

\-\--

\### \*\*3.5 KEY FRAMES REFERENCE\*\*

\| Frame \| Time \| Visual Event \| Text Display \|

\|\-\-\-\-\-\--\|\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|

\| 1201 \| 0:40 \| Fade in from Scene 1 \| - \|

\| 1290 \| 0:43 \| Architecture begins forming \| - \|

\| 1350 \| 0:45 \| Central node appears \| Introducing AutoRAG
Architect. \|

\| 1410 \| 0:47 \| First agents appear \| A nine-agent autonomous
platform. \|

\| 1500 \| 0:50 \| Connections form \| Continuously building\... \|

\| 1650 \| 0:55 \| Full architecture visible \| - \|

\| 1695 \| 0:56.5 \| LangGraph highlight \| At its core: LangGraph \|

\| 1800 \| 1:00 \| Agents begin orbiting \| - \|

\| 1995 \| 1:06.5 \| Stats display appears \| Think of it as\... \|

\| 2040 \| 1:08 \| Orbit animation intensifies \| Nine agents. One
loop\... \|

\| 2250 \| 1:15 \| \"Not a chatbot\" strikes through \| This is not a
chatbot. \|

\| 2310 \| 1:17 \| Final reveal explosion \| This is autonomous\... \|

\| 2400 \| 1:20 \| Scene ends \| - \|

\-\--

\## \*\*4. SCENE 3: INGESTION ARCHITECTURE\*\*

\*\*Timecode:\*\* 1:20--2:10

\*\*Duration:\*\* 50 seconds

\*\*Frames:\*\* 2401--3900

\*\*Narration Word Count:\*\* \~145 words

\-\--

\### \*\*4.1 NARRATION SCRIPT (EXACT TEXT)\*\*

\`\`\`

\"Every intelligent system starts with data.

\[PAUSE: 1.5s\]

AutoRAG Architect accepts PDFs, Word documents, HTML pages, APIs, and
databases --- at enterprise scale.

The moment a document enters the system, the Ingestion agent takes over.

It classifies the document. Detects its structure. Applies the right
reading strategy automatically.

\[PAUSE: 1s\]

For narrative documents --- it cuts at natural topic boundaries. Never
mid-sentence.

For long reports --- it stores both the full section and the fine detail
simultaneously.

For legal and financial documents --- it reads the entire file before
splitting a single line, so every section remembers the whole.

\[PAUSE: 1s\]

And before anything is stored --- every document is scanned for
sensitive information. Names. ID numbers. Salary data. Health records.

If found --- the pipeline stops. A human decides what happens next.

\[PAUSE: 1.5s\]

No exceptions. Every document. Every time.\"

\`\`\`

\*\*Precise Timing Breakdown:\*\*

\- 1:20--1:23 (2401--2490 frames): \"Every intelligent system starts
with data.\"

\- 1:23--1:24.5 (2490--2535 frames): \[PAUSE\]

\- 1:24.5--1:30 (2535--2700 frames): \"AutoRAG Architect accepts
PDFs\...\"

\- 1:30--1:36 (2700--2880 frames): \"The moment a document enters\...\"

\- 1:36--1:40 (2880--3000 frames): \"It classifies the document\...\"

\- 1:40--1:41 (3000--3030 frames): \[PAUSE\]

\- 1:41--1:46 (3030--3180 frames): \"For narrative documents\...\"

\- 1:46--1:51 (3180--3330 frames): \"For long reports\...\"

\- 1:51--1:58 (3330--3540 frames): \"For legal and financial
documents\...\"

\- 1:58--1:59 (3540--3570 frames): \[PAUSE\]

\- 1:59--2:04 (3570--3720 frames): \"And before anything is stored\...\"

\- 2:04--2:07 (3720--3810 frames): \"If found --- the pipeline
stops\...\"

\- 2:07--2:08.5 (3810--3855 frames): \[PAUSE\]

\- 2:08.5--2:10 (3855--3900 frames): \"No exceptions. Every document.
Every time.\"

\-\--

\### \*\*4.2 VISUAL ELEMENTS\*\*

\#### \*\*Document Pipeline Animation\*\*

\`\`\`tsx

// components/Scene3/DocumentPipeline.tsx

export const DocumentPipeline: React.FC = () =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill\>

{/\* Document entry point \*/}

\<DocumentEntry

position={{ x: 200, y: 540 }}

scale={1.2}

/\>

{/\* Pipeline stages \*/}

\<PipelineStage

stage={1}

label=\"Classification\"

position={{ x: 450, y: 540 }}

activeFrom={2700}

activeTo={2880}

icon=\"📋\"

/\>

\<PipelineStage

stage={2}

label=\"Structure Detection\"

position={{ x: 700, y: 540 }}

activeFrom={2880}

activeTo={3000}

icon=\"🔍\"

/\>

\<PipelineStage

stage={3}

label=\"Strategy Selection\"

position={{ x: 950, y: 540 }}

activeFrom={3000}

activeTo={3120}

icon=\"⚙️\"

/\>

{/\* Document type branching \*/}

\<DocumentTypeBranches

activeFrom={3030}

activeTo={3540}

/\>

{/\* Security scan \*/}

\<SecurityScanner

position={{ x: 1400, y: 540 }}

activeFrom={3570}

activeTo={3720}

scanColor={COLORS.success}

/\>

{/\* Human approval gate \*/}

\<HumanApprovalGate

position={{ x: 1650, y: 540 }}

activeFrom={3720}

activeTo={3855}

status=\"pending\"

/\>

{/\* Storage \*/}

\<StorageVault

position={{ x: 1800, y: 540 }}

locked={true}

/\>

{/\* Connection lines \*/}

\<PipelineConnections

flowSpeed={0.3}

color={COLORS.primary}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Document Type Processing\*\*

\`\`\`tsx

// components/Scene3/DocumentTypeProcessing.tsx

export const DocumentTypeProcessing: React.FC = () =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill style={{ top: 200, left: 0, right: 0 }}\>

{/\* Narrative documents \*/}

\<Sequence from={3030} durationInFrames={150}\>

\<DocumentTypeCard

type=\"Narrative\"

description=\"Cuts at natural topic boundaries\"

constraint=\"Never mid-sentence\"

icon=\"📖\"

color={COLORS.primary}

position={{ x: 300, y: 0 }}

/\>

\</Sequence\>

{/\* Long reports \*/}

\<Sequence from={3180} durationInFrames={150}\>

\<DocumentTypeCard

type=\"Long Reports\"

description=\"Stores full section + fine detail\"

constraint=\"Dual storage strategy\"

icon=\"📊\"

color={COLORS.secondary}

position={{ x: 700, y: 0 }}

/\>

\</Sequence\>

{/\* Legal/Financial \*/}

\<Sequence from={3330} durationInFrames={210}\>

\<DocumentTypeCard

type=\"Legal & Financial\"

description=\"Reads entire file before splitting\"

constraint=\"Every section remembers the whole\"

icon=\"⚖️\"

color={COLORS.accent}

position={{ x: 1100, y: 0 }}

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Text Animations\*\*

\`\`\`tsx

// components/Scene3/TextSequence.tsx

export const Scene3Text: React.FC = () =\> {

return (

\<AbsoluteFill style={{ justifyContent: \'flex-end\', paddingBottom: 100
}}\>

{/\* Opening statement \*/}

\<Sequence from={2401} durationInFrames={135}\>

\<FadeInUp duration={60}\>

\<Text

text=\"Every intelligent system starts with data.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.text}

/\>

\</FadeInUp\>

\</Sequence\>

{/\* Accepted formats \*/}

\<Sequence from={2535} durationInFrames={165}\>

\<Typewriter

text=\"AutoRAG Architect accepts PDFs, Word documents, HTML pages, APIs,
and databases --- at enterprise scale.\"

speed={4}

style={TYPOGRAPHY.body}

fill={COLORS.textMuted}

maxWidth={900}

/\>

\</Sequence\>

{/\* Ingestion agent takeover \*/}

\<Sequence from={2700} durationInFrames={180}\>

\<HighlightReveal

color={COLORS.primary}

duration={60}

\>

\<Text

text=\"The Ingestion agent takes over.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.primary}

/\>

\</HighlightReveal\>

\</Sequence\>

{/\* Classification steps \*/}

\<Sequence from={2880} durationInFrames={120}\>

\<BulletPoints

items={\[

\'Classifies the document\',

\'Detects its structure\',

\'Applies the right reading strategy automatically\',

\]}

style={TYPOGRAPHY.body}

fill={COLORS.text}

stagger={30}

/\>

\</Sequence\>

{/\* Document type descriptions \*/}

\<Sequence from={3030} durationInFrames={510}\>

\<DocumentTypeTexts /\>

\</Sequence\>

{/\* Security scanning \*/}

\<Sequence from={3570} durationInFrames={150}\>

\<WarningBox

title=\"Security Scan\"

text=\"Every document is scanned for sensitive information: Names. ID
numbers. Salary data. Health records.\"

color={COLORS.warning}

icon=\"🛡️\"

/\>

\</Sequence\>

{/\* Pipeline stop \*/}

\<Sequence from={3720} durationInFrames={90}\>

\<AlertBox

type=\"error\"

text=\"If found --- the pipeline stops. A human decides what happens
next.\"

pulse={true}

/\>

\</Sequence\>

{/\* Final statement \*/}

\<Sequence from={3855} durationInFrames={105}\>

\<BoldStatement

text=\"No exceptions. Every document. Every time.\"

color={COLORS.success}

scale={1.2}

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*4.3 MAIN SCENE COMPONENT\*\*

\`\`\`tsx

// components/Scene3/IngestionArchitecture.tsx

export const IngestionArchitecture: React.FC = () =\> {

return (

\<AbsoluteFill style={{ backgroundColor: COLORS.bg }}\>

{/\* Pipeline visualization \*/}

\<Sequence from={2401} durationInFrames={1500}\>

\<DocumentPipeline /\>

\</Sequence\>

{/\* Document type processing \*/}

\<Sequence from={3030} durationInFrames={510}\>

\<DocumentTypeProcessing /\>

\</Sequence\>

{/\* Text content \*/}

\<Sequence from={2401} durationInFrames={1500}\>

\<Scene3Text /\>

\</Sequence\>

{/\* Security scan overlay \*/}

\<Sequence from={3570} durationInFrames={150}\>

\<SecurityScanOverlay /\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*4.4 AUDIO CUES\*\*

\`\`\`typescript

// audio/scene3-cues.ts

export const SCENE3_AUDIO = {

voiceover: {

startFrame: 2401,

endFrame: 3855,

volume: 1,

},

music: {

track: \'technical-process.mp3\',

startFrame: 2401,

endFrame: 3900,

volume: 0.35,

fadeIn: 60,

fadeOut: 60,

},

sfx: \[

{

name: \'document-upload\',

startFrame: 2535,

endFrame: 2600,

volume: 0.6,

},

{

name: \'classification\',

startFrame: 2880,

endFrame: 2940,

volume: 0.5,

},

{

name: \'security-scan\',

startFrame: 3570,

endFrame: 3630,

volume: 0.7,

},

{

name: \'pipeline-stop\',

startFrame: 3720,

endFrame: 3750,

volume: 0.8,

},

\],

} as const;

\`\`\`

\-\--

\### \*\*4.5 KEY FRAMES REFERENCE\*\*

\| Frame \| Time \| Visual Event \| Text Display \|

\|\-\-\-\-\-\--\|\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|

\| 2401 \| 1:20 \| Scene fade in \| Every intelligent system\... \|

\| 2490 \| 1:23 \| Document entry animation \| - \|

\| 2535 \| 1:24.5 \| Format icons appear \| AutoRAG Architect
accepts\... \|

\| 2700 \| 1:30 \| Ingestion agent activates \| The Ingestion agent\...
\|

\| 2880 \| 1:36 \| Classification stage \| Classifies. Detects. Applies.
\|

\| 3030 \| 1:41 \| Narrative branch \| For narrative documents\... \|

\| 3180 \| 1:46 \| Reports branch \| For long reports\... \|

\| 3330 \| 1:51 \| Legal/Financial branch \| For legal and financial\...
\|

\| 3570 \| 1:59 \| Security scanner activates \| And before anything is
stored\... \|

\| 3630 \| 2:01 \| Sensitive data detected \| Names. ID numbers\... \|

\| 3720 \| 2:04 \| Pipeline stops (red alert) \| If found --- pipeline
stops \|

\| 3810 \| 2:07 \| Human approval gate \| A human decides \|

\| 3855 \| 2:08.5 \| Final statement \| No exceptions. Every document.
\|

\| 3900 \| 2:10 \| Scene ends \| - \|

\-\--

\## \*\*5. SCENE 4: RETRIEVAL ENGINE\*\*

\*\*Timecode:\*\* 2:10--3:20

\*\*Duration:\*\* 70 seconds

\*\*Frames:\*\* 3901--6000

\*\*Narration Word Count:\*\* \~165 words

\-\--

\### \*\*5.1 NARRATION SCRIPT (EXACT TEXT)\*\*

\`\`\`

\"When a user asks a question --- even a vague, poorly worded question
--- something extraordinary happens.

\[PAUSE: 1.5s\]

The system does not search for keywords.

It reasons.

\[PAUSE: 2s\]

Stage one: Query Rewriting. The system rewrites the question into three
precise, structured versions before a single search begins.

Stage two: HyDE. The system generates what a perfect answer would look
like --- then searches for real content that matches that ideal.

\[PAUSE: 1.5s\]

Stage three: Dense vector search across millions of embeddings ---
finding meaning, not just words.

Stage four: BM25 keyword fusion --- catching exact references, legal
article numbers, specific dates.

Stage five: Cross-encoder reranking --- a second AI reviews the top
twenty candidates and selects the five best.

\[PAUSE: 1.5s\]

Stage six: Context compression --- removing noise, preserving signal.

\[PAUSE: 2s\]

Six stages. Milliseconds.

The result is an answer that is specific, complete, and traceable back
to the exact page of your source document.

\[PAUSE: 1.5s\]

Enterprise-scale reasoning. Every query.\"

\`\`\`

\*\*Precise Timing Breakdown:\*\*

\- 2:10--2:16 (3901--4080 frames): \"When a user asks a question\...\"

\- 2:16--2:17.5 (4080--4125 frames): \[PAUSE\]

\- 2:17.5--2:20 (4125--4200 frames): \"The system does not search for
keywords.\"

\- 2:20--2:22 (4200--4260 frames): \"It reasons.\"

\- 2:22--2:24 (4260--4320 frames): \[PAUSE - neural pathways\]

\- 2:24--2:32 (4320--4560 frames): \"Stage one: Query Rewriting\...\"

\- 2:32--2:40 (4560--4800 frames): \"Stage two: HyDE\...\"

\- 2:40--2:41.5 (4800--4845 frames): \[PAUSE\]

\- 2:41.5--2:47 (4845--5010 frames): \"Stage three: Dense vector
search\...\"

\- 2:47--2:51 (5010--5130 frames): \"Stage four: BM25 keyword
fusion\...\"

\- 2:51--2:57 (5130--5310 frames): \"Stage five: Cross-encoder
reranking\...\"

\- 2:57--2:58.5 (5310--5355 frames): \[PAUSE\]

\- 2:58.5--3:02 (5355--5460 frames): \"Stage six: Context
compression\...\"

\- 3:02--3:04 (5460--5520 frames): \[PAUSE - final answer crystallizes\]

\- 3:04--3:07 (5520--5610 frames): \"Six stages. Milliseconds.\"

\- 3:07--3:14 (5610--5820 frames): \"The result is an answer\...\"

\- 3:14--3:15.5 (5820--5865 frames): \[PAUSE\]

\- 3:15.5--3:20 (5865--6000 frames): \"Enterprise-scale reasoning. Every
query.\"

\-\--

\### \*\*5.2 VISUAL ELEMENTS\*\*

\#### \*\*Six-Stage Pipeline Visualization\*\*

\`\`\`tsx

// components/Scene4/RetrievalPipeline.tsx

export const RetrievalPipeline: React.FC = () =\> {

const frame = useCurrentFrame();

const stages = \[

{ id: 1, name: \'Query Rewriting\', from: 4320, to: 4560, color:
COLORS.primary },

{ id: 2, name: \'HyDE\', from: 4560, to: 4800, color: COLORS.secondary
},

{ id: 3, name: \'Dense Vector Search\', from: 4845, to: 5010, color:
COLORS.accent },

{ id: 4, name: \'BM25 Fusion\', from: 5010, to: 5130, color:
COLORS.success },

{ id: 5, name: \'Cross-Encoder Reranking\', from: 5130, to: 5310, color:
COLORS.warning },

{ id: 6, name: \'Context Compression\', from: 5355, to: 5460, color:
COLORS.info },

\];

return (

\<AbsoluteFill\>

{/\* User query input \*/}

\<UserQuery

query=\"contract termination clause?\"

position={{ x: 200, y: 100 }}

activeFrom={3901}

activeTo={4320}

vague={true}

/\>

{/\* Neural pathways background \*/}

\<NeuralPathways

activeFrom={4260}

activeTo={4320}

intensity={0.8}

/\>

{/\* Six stages in horizontal pipeline \*/}

{stages.map((stage, index) =\> (

\<PipelineStage

key={stage.id}

stage={stage.id}

label={stage.name}

position={{ x: 300 + index \* 280, y: 540 }}

activeFrom={stage.from}

activeTo={stage.to}

color={stage.color}

completed={frame \> stage.to}

showConnection={index \< 5}

/\>

))}

{/\* Stage-specific visualizations \*/}

\<QueryRewritingVisual from={4320} to={4560} /\>

\<HyDEVisual from={4560} to={4800} /\>

\<VectorSearchVisual from={4845} to={5010} /\>

\<BM25FusionVisual from={5010} to={5130} /\>

\<CrossEncoderVisual from={5130} to={5310} /\>

\<ContextCompressionVisual from={5355} to={5460} /\>

{/\* Final answer \*/}

\<FinalAnswer

crystallizeFrom={5460}

crystallizeTo={5520}

position={{ x: 960, y: 800 }}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Stage 1: Query Rewriting\*\*

\`\`\`tsx

// components/Scene4/QueryRewritingVisual.tsx

export const QueryRewritingVisual: React.FC\<{ from: number; to: number
}\> = ({

from,

to,

}) =\> {

const frame = useCurrentFrame();

const progress = interpolate(frame, \[from, to\], \[0, 1\]);

const originalQuery = \"contract termination clause?\";

const rewrittenQueries = \[

\"What are the termination clauses in employment contracts?\",

\"Under what conditions can a contract be terminated?\",

\"Notice period requirements for contract termination\",

\];

return (

\<AbsoluteFill style={{ top: 200 }}\>

{/\* Original query \*/}

\<Text

text={originalQuery}

style={{ \...TYPOGRAPHY.code, opacity: 0.5 }}

fill={COLORS.textMuted}

position={{ x: 300, y: 0 }}

/\>

{/\* Rewritten queries \*/}

{rewrittenQueries.map((query, index) =\> (

\<Sequence key={index} from={from + index \* 60}
durationInFrames={120}\>

\<FadeInUp delay={0} duration={45}\>

\<Text

text={query}

style={TYPOGRAPHY.code}

fill={COLORS.primary}

position={{ x: 300, y: 80 + index \* 70 }}

glow={COLORS.primary}

/\>

\</FadeInUp\>

\</Sequence\>

))}

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Stage 2: HyDE (Hypothetical Document Embeddings)\*\*

\`\`\`tsx

// components/Scene4/HyDEVisual.tsx

export const HyDEVisual: React.FC\<{ from: number; to: number }\> = ({

from,

to,

}) =\> {

const frame = useCurrentFrame();

const progress = interpolate(frame, \[from, to\], \[0, 1\]);

return (

\<AbsoluteFill style={{ top: 200, left: 580 }}\>

{/\* Hypothetical perfect answer (ghostly) \*/}

\<GhostDocument

content=\"Employment contracts typically include termination clauses
covering: (1) notice periods of 30-90 days, (2) cause-based immediate
termination, (3) severance calculations\...\"

opacity={interpolate(progress, \[0, 0.5, 1\], \[0, 1, 0.3\])}

glow={COLORS.secondary}

/\>

{/\* Search vectors shooting out \*/}

{frame \> from + 90 && frame \< to - 60 && (

\<SearchVectors

count={12}

direction=\"outward\"

speed={2}

color={COLORS.secondary}

/\>

)}

{/\* Real documents matching \*/}

{frame \> from + 150 && (

\<MatchingDocuments

count={5}

matchScores={\[94, 89, 87, 82, 78\]}

animateIn={true}

/\>

)}

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Stage 3: Dense Vector Search\*\*

\`\`\`tsx

// components/Scene4/VectorSearchVisual.tsx

export const VectorSearchVisual: React.FC\<{ from: number; to: number
}\> = ({

from,

to,

}) =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill style={{ top: 150, left: 860 }}\>

{/\* 3D vector space \*/}

\<VectorSpace3D

particleCount={5000}

queryVector={{ x: 0, y: 0, z: 0 }}

highlightRadius={150}

color={COLORS.accent}

/\>

{/\* Similarity connections \*/}

\<SimilarityLines

threshold={0.85}

color={COLORS.accent}

opacity={0.6}

/\>

{/\* \"Finding meaning, not words\" overlay \*/}

\<OverlayText

text=\"Finding meaning, not words\"

style={TYPOGRAPHY.caption}

fill={COLORS.accent}

position={{ x: 1000, y: 100 }}

fadeInFrom={from + 60}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Stage 4: BM25 Keyword Fusion\*\*

\`\`\`tsx

// components/Scene4/BM25FusionVisual.tsx

export const BM25FusionVisual: React.FC\<{ from: number; to: number }\>
= ({

from,

to,

}) =\> {

const frame = useCurrentFrame();

const keywords = \[

{ text: \'Article 15.3\', score: 0.95 },

{ text: \'90 days\', score: 0.88 },

{ text: \'Section 4(b)\', score: 0.82 },

\];

return (

\<AbsoluteFill style={{ top: 200, left: 1140 }}\>

{/\* Keyword scanner \*/}

\<KeywordScanner

keywords={keywords}

scanSpeed={0.5}

highlightColor={COLORS.success}

/\>

{/\* Exact matches highlighting \*/}

{keywords.map((keyword, index) =\> (

\<Sequence key={index} from={from + index \* 30} durationInFrames={60}\>

\<KeywordHighlight

text={keyword.text}

score={keyword.score}

position={{ x: 0, y: index \* 60 }}

/\>

\</Sequence\>

))}

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Stage 5: Cross-Encoder Reranking\*\*

\`\`\`tsx

// components/Scene4/CrossEncoderVisual.tsx

export const CrossEncoderVisual: React.FC\<{ from: number; to: number
}\> = ({

from,

to,

}) =\> {

const frame = useCurrentFrame();

const candidates = Array.from({ length: 20 }, (\_, i) =\> ({

id: i,

initialScore: 0.5 + Math.random() \* 0.4,

finalScore: 0,

selected: i \< 5,

}));

return (

\<AbsoluteFill style={{ top: 200, left: 1420 }}\>

{/\* Neural network overlay \*/}

\<TransformerNetwork

layers={12}

attentionHeads={8}

activeFrom={from}

activeTo={to}

/\>

{/\* Candidate documents grid \*/}

\<CandidateGrid

candidates={candidates}

rerankingFrom={from}

rerankingTo={to}

topK={5}

/\>

{/\* Before/After comparison \*/}

\<ScoreComparison

before={candidates.map(c =\> c.initialScore)}

after={candidates.map(c =\> c.finalScore)}

showFrom={from + 90}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Stage 6: Context Compression\*\*

\`\`\`tsx

// components/Scene4/ContextCompressionVisual.tsx

export const ContextCompressionVisual: React.FC\<{ from: number; to:
number }\> = ({

from,

to,

}) =\> {

const frame = useCurrentFrame();

const progress = interpolate(frame, \[from, to\], \[0, 1\]);

return (

\<AbsoluteFill style={{ top: 400, left: 960 }}\>

{/\* Original context (2450 tokens) \*/}

\<TextBlock

tokens={2450}

opacity={1 - progress}

scale={1 - progress \* 0.3}

label=\"Original Context\"

/\>

{/\* Compression animation \*/}

\<CompressionParticles

from={from}

to={to}

color={COLORS.info}

/\>

{/\* Compressed context (680 tokens) \*/}

\<TextBlock

tokens={680}

opacity={progress}

scale={0.7 + progress \* 0.3}

label=\"Compressed Context\"

position={{ x: 200, y: 0 }}

glow={COLORS.info}

/\>

{/\* Signal-to-noise ratio meter \*/}

\<SNRMeter

value={interpolate(progress, \[0, 1\], \[45, 95\])}

position={{ x: 100, y: 150 }}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Final Answer Crystallization\*\*

\`\`\`tsx

// components/Scene4/FinalAnswer.tsx

export const FinalAnswer: React.FC\<{

crystallizeFrom: number;

crystallizeTo: number;

position: { x: number; y: number };

}\> = ({ crystallizeFrom, crystallizeTo, position }) =\> {

const frame = useCurrentFrame();

const progress = interpolate(

frame,

\[crystallizeFrom, crystallizeTo\],

\[0, 1\],

{ extrapolateLeft: \'clamp\', extrapolateRight: \'clamp\' }

);

const answer = \`Based on your employment contract documentation:

Termination requires 90 days written notice per Article 15.3.

Immediate termination is permitted for: (a) material breach,

\(b\) criminal conduct, or (c) insolvency. Severance equals

2 weeks per year of service (Section 4(b)).

Source: Employment_Contract_2024.pdf, pages 12-14\`;

return (

\<AbsoluteFill style={{ justifyContent: \'center\', alignItems:
\'center\' }}\>

{/\* Crystallization effect \*/}

\<CrystalFormation

progress={progress}

color={COLORS.success}

position={position}

/\>

{/\* Answer text \*/}

\<Sequence from={crystallizeTo} durationInFrames={300}\>

\<FadeIn duration={60}\>

\<Text

text={answer}

style={TYPOGRAPHY.body}

fill={COLORS.text}

maxWidth={800}

textAlign=\"center\"

glow={COLORS.success}

/\>

\</FadeIn\>

\</Sequence\>

{/\* Source citation pulse \*/}

\<Sequence from={crystallizeTo + 120} durationInFrames={180}\>

\<Pulse duration={60} scale={\[1, 1.05, 1\]}\>

\<Text

text=\"📄 Source: Employment_Contract_2024.pdf, pages 12-14\"

style={TYPOGRAPHY.caption}

fill={COLORS.primary}

position={{ x: position.x, y: position.y + 250 }}

/\>

\</Pulse\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*5.3 TEXT ANIMATIONS\*\*

\`\`\`tsx

// components/Scene4/TextSequence.tsx

export const Scene4Text: React.FC = () =\> {

return (

\<AbsoluteFill style={{ justifyContent: \'flex-end\', paddingBottom: 80
}}\>

{/\* Opening \*/}

\<Sequence from={3901} durationInFrames={179}\>

\<FadeInUp duration={60}\>

\<Text

text=\"When a user asks a question --- even a vague, poorly worded
question --- something extraordinary happens.\"

style={TYPOGRAPHY.body}

fill={COLORS.text}

maxWidth={1000}

/\>

\</FadeInUp\>

\</Sequence\>

{/\* \"The system does not search for keywords.\" \*/}

\<Sequence from={4125} durationInFrames={75}\>

\<StrikeThrough

duration={45}

color={COLORS.error}

text=\"keywords\"

\>

\<Text

text=\"The system does not search for keywords.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.textMuted}

/\>

\</StrikeThrough\>

\</Sequence\>

{/\* \"It reasons.\" \*/}

\<Sequence from={4200} durationInFrames={60}\>

\<BoldReveal

color={COLORS.primary}

glow={COLORS.primary}

\>

\<Text

text=\"It reasons.\"

style={TYPOGRAPHY.heading}

fill={COLORS.primary}

/\>

\</BoldReveal\>

\</Sequence\>

{/\* Stage descriptions \*/}

\<StageDescription

stage={1}

text=\"Query Rewriting: The system rewrites the question into three
precise, structured versions before a single search begins.\"

from={4320}

to={4560}

/\>

\<StageDescription

stage={2}

text=\"HyDE: The system generates what a perfect answer would look like
--- then searches for real content that matches that ideal.\"

from={4560}

to={4800}

/\>

\<StageDescription

stage={3}

text=\"Dense vector search across millions of embeddings --- finding
meaning, not just words.\"

from={4845}

to={5010}

/\>

\<StageDescription

stage={4}

text=\"BM25 keyword fusion --- catching exact references, legal article
numbers, specific dates.\"

from={5010}

to={5130}

/\>

\<StageDescription

stage={5}

text=\"Cross-encoder reranking --- a second AI reviews the top twenty
candidates and selects the five best.\"

from={5130}

to={5310}

/\>

\<StageDescription

stage={6}

text=\"Context compression --- removing noise, preserving signal.\"

from={5355}

to={5460}

/\>

{/\* \"Six stages. Milliseconds.\" \*/}

\<Sequence from={5520} durationInFrames={90}\>

\<StatsDisplay

stats={\[

{ label: \'Stages\', value: \'6\', color: COLORS.primary },

{ label: \'Time\', value: \'Milliseconds\', color: COLORS.accent },

\]}

stagger={30}

/\>

\</Sequence\>

{/\* Result description \*/}

\<Sequence from={5610} durationInFrames={210}\>

\<FadeIn duration={60}\>

\<Text

text=\"The result is an answer that is specific, complete, and traceable
back to the exact page of your source document.\"

style={TYPOGRAPHY.body}

fill={COLORS.success}

maxWidth={900}

/\>

\</FadeIn\>

\</Sequence\>

{/\* Final statement \*/}

\<Sequence from={5865} durationInFrames={135}\>

\<BoldStatement

text=\"Enterprise-scale reasoning. Every query.\"

color={COLORS.primary}

glow={COLORS.primary}

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*5.4 MAIN SCENE COMPONENT\*\*

\`\`\`tsx

// components/Scene4/RetrievalEngine.tsx

export const RetrievalEngine: React.FC = () =\> {

return (

\<AbsoluteFill style={{ backgroundColor: COLORS.bg }}\>

{/\* Neural pathways background \*/}

\<Sequence from={4260} durationInFrames={60}\>

\<NeuralPathways intensity={0.8} /\>

\</Sequence\>

{/\* Six-stage pipeline \*/}

\<Sequence from={3901} durationInFrames={2100}\>

\<RetrievalPipeline /\>

\</Sequence\>

{/\* Text content \*/}

\<Sequence from={3901} durationInFrames={2100}\>

\<Scene4Text /\>

\</Sequence\>

{/\* Final answer crystallization \*/}

\<Sequence from={5460} durationInFrames={540}\>

\<FinalAnswer

crystallizeFrom={5460}

crystallizeTo={5520}

position={{ x: 960, y: 800 }}

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*5.5 AUDIO CUES\*\*

\`\`\`typescript

// audio/scene4-cues.ts

export const SCENE4_AUDIO = {

voiceover: {

startFrame: 3901,

endFrame: 5865,

volume: 1,

},

music: {

track: \'intelligent-reasoning.mp3\',

startFrame: 3901,

endFrame: 6000,

volume: 0.4,

fadeIn: 60,

fadeOut: 90,

},

sfx: \[

{

name: \'neural-activate\',

startFrame: 4260,

endFrame: 4320,

volume: 0.7,

},

{

name: \'query-rewrite\',

startFrame: 4320,

endFrame: 4380,

volume: 0.5,

},

{

name: \'hyde-generate\',

startFrame: 4560,

endFrame: 4620,

volume: 0.6,

},

{

name: \'vector-search\',

startFrame: 4845,

endFrame: 4905,

volume: 0.5,

},

{

name: \'reranking\',

startFrame: 5130,

endFrame: 5190,

volume: 0.6,

},

{

name: \'compression\',

startFrame: 5355,

endFrame: 5415,

volume: 0.5,

},

{

name: \'crystallize\',

startFrame: 5460,

endFrame: 5520,

volume: 0.9,

},

\],

} as const;

\`\`\`

\-\--

\### \*\*5.6 KEY FRAMES REFERENCE\*\*

\| Frame \| Time \| Visual Event \| Text Display \|

\|\-\-\-\-\-\--\|\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|

\| 3901 \| 2:10 \| Scene fade in \| When a user asks\... \|

\| 4080 \| 2:16 \| Pause - vague query shown \| - \|

\| 4125 \| 2:17.5 \| \"Keywords\" struck through \| The system does not
search\... \|

\| 4200 \| 2:20 \| \"It reasons\" pulses \| It reasons. \|

\| 4260 \| 2:22 \| Neural pathways light up \| - \|

\| 4320 \| 2:24 \| Stage 1: Query Rewriting \| Stage one: Query
Rewriting \|

\| 4380 \| 2:26 \| Three queries appear \| - \|

\| 4560 \| 2:32 \| Stage 2: HyDE \| Stage two: HyDE \|

\| 4620 \| 2:34 \| Ghost document forms \| - \|

\| 4800 \| 2:40 \| Real documents match \| - \|

\| 4845 \| 2:41.5 \| Stage 3: Vector Search \| Stage three: Dense
vector\... \|

\| 4905 \| 2:43.5 \| 3D vector galaxy \| Finding meaning, not words \|

\| 5010 \| 2:47 \| Stage 4: BM25 \| Stage four: BM25\... \|

\| 5070 \| 2:49 \| Keywords highlighted \| Article 15.3, 90 days \|

\| 5130 \| 2:51 \| Stage 5: Cross-Encoder \| Stage five:
Cross-encoder\... \|

\| 5220 \| 2:54 \| Reranking animation \| 20→5 candidates \|

\| 5355 \| 2:58.5 \| Stage 6: Compression \| Stage six: Context
compression \|

\| 5415 \| 3:00.5 \| Tokens compress \| 2450→680 tokens \|

\| 5460 \| 3:02 \| Answer crystallizes \| - \|

\| 5520 \| 3:04 \| Final answer visible \| Six stages. Milliseconds. \|

\| 5610 \| 3:07 \| Result description \| The result is an answer\... \|

\| 5865 \| 3:15.5 \| Final statement \| Enterprise-scale reasoning \|

\| 6000 \| 3:20 \| Scene ends \| - \|

\-\--

\## \*\*6. SCENE 5: EVALUATION SYSTEM\*\*

\*\*Timecode:\*\* 3:20--4:20

\*\*Duration:\*\* 60 seconds

\*\*Frames:\*\* 6001--7800

\*\*Narration Word Count:\*\* \~145 words

\-\--

\### \*\*6.1 NARRATION SCRIPT (EXACT TEXT)\*\*

\`\`\`

\"Building AI that gives good answers is achievable.

\[PAUSE: 1.5s\]

Knowing --- with certainty --- that it is giving good answers,
consistently, at scale, without reviewing every response manually?

That is the unsolved problem.

\[PAUSE: 2s\]

AutoRAG Architect solves it with a three-layer evaluation system.

Layer one: The Unified Score. A single number --- zero to one ---
calculated from retrieval quality, answer accuracy, faithfulness to
source documents, response speed, and cost efficiency.

One number. The complete health of your AI.

\[PAUSE: 1.5s\]

Layer two: RAGAS --- research-grade metrics measuring precision, recall,
faithfulness, and relevancy independently.

Layer three: Adversarial Q&A. Ten questions --- designed to be
unanswerable --- injected into every single deployment.

\[PAUSE: 1s\]

If the AI invents even one answer ---

\[PAUSE: 1s\]

Deployment stops.

\[PAUSE: 1s\]

No override exists.

\[PAUSE: 1s\]

This is not quality monitoring. This is AI governance with teeth.\"

\`\`\`

\*\*Precise Timing Breakdown:\*\*

\- 3:20--3:23 (6001--6090 frames): \"Building AI that gives good answers
is achievable.\"

\- 3:23--3:24.5 (6090--6135 frames): \[PAUSE\]

\- 3:24.5--3:30 (6135--6300 frames): \"Knowing --- with certainty\...\"

\- 3:30--3:33 (6300--6390 frames): \"That is the unsolved problem.\"

\- 3:33--3:35 (6390--6450 frames): \[PAUSE - dashboard materializes\]

\- 3:35--3:39 (6450--6570 frames): \"AutoRAG Architect solves it\...\"

\- 3:39--3:49 (6570--6870 frames): \"Layer one: The Unified Score\...\"

\- 3:49--3:52 (6870--6960 frames): \"One number. The complete
health\...\"

\- 3:52--3:53.5 (6960--7005 frames): \[PAUSE\]

\- 3:53.5--4:00 (7005--7200 frames): \"Layer two: RAGAS\...\"

\- 4:00--4:06 (7200--7380 frames): \"Layer three: Adversarial Q&A\...\"

\- 4:06--4:07 (7380--7410 frames): \[PAUSE\]

\- 4:07--4:10 (7410--7500 frames): \"If the AI invents even one answer
---\"

\- 4:10--4:11 (7500--7530 frames): \[PAUSE - RED: FAITHFULNESS FAILED\]

\- 4:11--4:13 (7530--7590 frames): \"Deployment stops.\"

\- 4:13--4:14 (7590--7620 frames): \[PAUSE\]

\- 4:14--4:16 (7620--7680 frames): \"No override exists.\"

\- 4:16--4:17 (7680--7710 frames): \[PAUSE\]

\- 4:17--4:20 (7710--7800 frames): \"This is not quality
monitoring\...\"

\-\--

\### \*\*6.2 VISUAL ELEMENTS\*\*

\#### \*\*Three-Layer Evaluation Dashboard\*\*

\`\`\`tsx

// components/Scene5/EvaluationDashboard.tsx

export const EvaluationDashboard: React.FC = () =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill\>

{/\* Dashboard materialization \*/}

\<DashboardFrame

materializeFrom={6390}

materializeTo={6450}

position={{ x: 960, y: 540 }}

/\>

{/\* Layer 1: Unified Score \*/}

\<UnifiedScoreDisplay

score={0.87}

components={\[

{ name: \'Retrieval Quality\', value: 0.92, weight: 0.25 },

{ name: \'Answer Accuracy\', value: 0.85, weight: 0.25 },

{ name: \'Faithfulness\', value: 0.88, weight: 0.25 },

{ name: \'Response Speed\', value: 0.91, weight: 0.15 },

{ name: \'Cost Efficiency\', value: 0.79, weight: 0.10 },

\]}

activeFrom={6570}

activeTo={6960}

position={{ x: 400, y: 300 }}

/\>

{/\* Layer 2: RAGAS Metrics \*/}

\<RAGASMetrics

metrics={{

precision: 0.89,

recall: 0.84,

faithfulness: 0.91,

relevancy: 0.87,

}}

activeFrom={7005}

activeTo={7200}

position={{ x: 960, y: 300 }}

/\>

{/\* Layer 3: Adversarial Q&A \*/}

\<AdversarialQA

questions={10}

unanswerable={10}

hallucinationDetected={false}

activeFrom={7200}

activeTo={7410}

position={{ x: 1520, y: 300 }}

/\>

{/\* Failure alert \*/}

\<Sequence from={7500} durationInFrames={30}\>

\<FaithfulnessFailedAlert

pulse={true}

color={COLORS.error}

position={{ x: 960, y: 540 }}

/\>

\</Sequence\>

{/\* Deployment stopped indicator \*/}

\<DeploymentStopped

activeFrom={7530}

activeTo={7800}

position={{ x: 960, y: 700 }}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Unified Score Visualization\*\*

\`\`\`tsx

// components/Scene5/UnifiedScoreDisplay.tsx

export const UnifiedScoreDisplay: React.FC\<{

score: number;

components: Array\<{

name: string;

value: number;

weight: number;

}\>;

activeFrom: number;

activeTo: number;

position: { x: number; y: number };

}\> = ({ score, components, activeFrom, activeTo, position }) =\> {

const frame = useCurrentFrame();

const progress = interpolate(

frame,

\[activeFrom, activeTo\],

\[0, 1\],

{ extrapolateLeft: \'clamp\', extrapolateRight: \'clamp\' }

);

return (

\<AbsoluteFill style={{ left: position.x - 300, top: position.y - 200
}}\>

{/\* Large score circle \*/}

\<ScoreCircle

score={score}

size={200}

color={getScoreColor(score)}

label=\"Unified Score\"

scale={progress}

/\>

{/\* Component breakdown \*/}

{components.map((component, index) =\> (

\<Sequence

key={component.name}

from={activeFrom + index \* 45}

durationInFrames={120}

\>

\<MetricBar

name={component.name}

value={component.value}

weight={component.weight}

color={COLORS.primary}

position={{ x: 250, y: -80 + index \* 45 }}

staggerDelay={index \* 15}

/\>

\</Sequence\>

))}

{/\* \"One number\" statement \*/}

\<Sequence from={activeTo - 90} durationInFrames={90}\>

\<FadeIn duration={45}\>

\<Text

text=\"One number. The complete health of your AI.\"

style={TYPOGRAPHY.caption}

fill={COLORS.success}

position={{ x: 100, y: 150 }}

/\>

\</FadeIn\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*RAGAS Metrics Display\*\*

\`\`\`tsx

// components/Scene5/RAGASMetrics.tsx

export const RAGASMetrics: React.FC\<{

metrics: {

precision: number;

recall: number;

faithfulness: number;

relevancy: number;

};

activeFrom: number;

activeTo: number;

position: { x: number; y: number };

}\> = ({ metrics, activeFrom, activeTo, position }) =\> {

const frame = useCurrentFrame();

const metricList = \[

{ key: \'precision\', label: \'Precision\', value: metrics.precision },

{ key: \'recall\', label: \'Recall\', value: metrics.recall },

{ key: \'faithfulness\', label: \'Faithfulness\', value:
metrics.faithfulness },

{ key: \'relevancy\', label: \'Relevancy\', value: metrics.relevancy },

\];

return (

\<AbsoluteFill style={{ left: position.x - 200, top: position.y - 150
}}\>

\<Text

text=\"RAGAS Metrics\"

style={TYPOGRAPHY.label}

fill={COLORS.secondary}

position={{ x: 200, y: -80 }}

/\>

{metricList.map((metric, index) =\> (

\<Sequence

key={metric.key}

from={activeFrom + index \* 40}

durationInFrames={100}

\>

\<RadialGauge

label={metric.label}

value={metric.value}

color={COLORS.secondary}

position={{ x: 0, y: index \* 70 }}

size={120}

/\>

\</Sequence\>

))}

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Adversarial Q&A Visualization\*\*

\`\`\`tsx

// components/Scene5/AdversarialQA.tsx

export const AdversarialQA: React.FC\<{

questions: number;

unanswerable: number;

hallucinationDetected: boolean;

activeFrom: number;

activeTo: number;

position: { x: number; y: number };

}\> = ({ questions, unanswerable, hallucinationDetected, activeFrom,
activeTo, position }) =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill style={{ left: position.x - 250, top: position.y - 150
}}\>

\<Text

text=\"Adversarial Q&A\"

style={TYPOGRAPHY.label}

fill={COLORS.accent}

position={{ x: 250, y: -80 }}

/\>

{/\* 10 questions grid \*/}

{Array.from({ length: questions }, (\_, i) =\> (

\<Sequence key={i} from={activeFrom + i \* 30} durationInFrames={90}\>

\<AdversarialQuestion

number={i + 1}

unanswerable={i \< unanswerable}

hallucination={hallucinationDetected && i === 3}

position={{ x: (i % 5) \* 100, y: Math.floor(i / 5) \* 80 }}

/\>

\</Sequence\>

))}

{/\* Injection indicator \*/}

\<Sequence from={activeTo - 60} durationInFrames={60}\>

\<Text

text=\"Injected into every deployment\"

style={TYPOGRAPHY.caption}

fill={COLORS.accent}

position={{ x: 250, y: 180 }}

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Faithfulness Failed Alert\*\*

\`\`\`tsx

// components/Scene5/FaithfulnessFailedAlert.tsx

export const FaithfulnessFailedAlert: React.FC\<{

pulse: boolean;

color: string;

position: { x: number; y: number };

}\> = ({ pulse, color, position }) =\> {

return (

\<AbsoluteFill style={{ justifyContent: \'center\', alignItems:
\'center\' }}\>

\<AlertBox

type=\"critical\"

title=\"RED: FAITHFULNESS FAILED\"

message=\"The AI invented an answer to an unanswerable question.\"

color={COLORS.error}

pulse={pulse}

blink={true}

position={position}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*6.3 TEXT ANIMATIONS\*\*

\`\`\`tsx

// components/Scene5/TextSequence.tsx

export const Scene5Text: React.FC = () =\> {

return (

\<AbsoluteFill style={{ justifyContent: \'flex-end\', paddingBottom: 80
}}\>

{/\* Opening statement \*/}

\<Sequence from={6001} durationInFrames={89}\>

\<FadeInUp duration={60}\>

\<Text

text=\"Building AI that gives good answers is achievable.\"

style={TYPOGRAPHY.body}

fill={COLORS.text}

/\>

\</FadeInUp\>

\</Sequence\>

{/\* The unsolved problem \*/}

\<Sequence from={6135} durationInFrames={165}\>

\<Typewriter

text=\"Knowing --- with certainty --- that it is giving good answers,
consistently, at scale, without reviewing every response manually?\"

speed={3}

style={TYPOGRAPHY.body}

fill={COLORS.textMuted}

maxWidth={900}

/\>

\</Sequence\>

\<Sequence from={6300} durationInFrames={90}\>

\<BoldReveal

color={COLORS.error}

\>

\<Text

text=\"That is the unsolved problem.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.error}

/\>

\</BoldReveal\>

\</Sequence\>

{/\* Three-layer solution \*/}

\<Sequence from={6450} durationInFrames={120}\>

\<HighlightReveal

color={COLORS.success}

duration={60}

\>

\<Text

text=\"AutoRAG Architect solves it with a three-layer evaluation
system.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.success}

/\>

\</HighlightReveal\>

\</Sequence\>

{/\* Layer one description \*/}

\<Sequence from={6570} durationInFrames={300}\>

\<LayerDescription

layer={1}

title=\"The Unified Score\"

description=\"A single number --- zero to one --- calculated from
retrieval quality, answer accuracy, faithfulness to source documents,
response speed, and cost efficiency.\"

from={6570}

to={6870}

/\>

\</Sequence\>

{/\* Layer two \*/}

\<Sequence from={7005} durationInFrames={195}\>

\<LayerDescription

layer={2}

title=\"RAGAS\"

description=\"Research-grade metrics measuring precision, recall,
faithfulness, and relevancy independently.\"

from={7005}

to={7200}

/\>

\</Sequence\>

{/\* Layer three \*/}

\<Sequence from={7200} durationInFrames={180}\>

\<LayerDescription

layer={3}

title=\"Adversarial Q&A\"

description=\"Ten questions --- designed to be unanswerable --- injected
into every single deployment.\"

from={7200}

to={7380}

/\>

\</Sequence\>

{/\* Failure scenario \*/}

\<Sequence from={7410} durationInFrames={90}\>

\<WarningText

text=\"If the AI invents even one answer ---\"

color={COLORS.warning}

pulse={true}

/\>

\</Sequence\>

{/\* Deployment stops \*/}

\<Sequence from={7530} durationInFrames={60}\>

\<AlertText

text=\"Deployment stops.\"

color={COLORS.error}

scale={1.3}

/\>

\</Sequence\>

{/\* No override \*/}

\<Sequence from={7620} durationInFrames={60}\>

\<AlertText

text=\"No override exists.\"

color={COLORS.error}

scale={1.2}

/\>

\</Sequence\>

{/\* Final statement \*/}

\<Sequence from={7710} durationInFrames={90}\>

\<BoldStatement

text=\"This is not quality monitoring. This is AI governance with
teeth.\"

color={COLORS.error}

glow={COLORS.error}

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*6.4 MAIN SCENE COMPONENT\*\*

\`\`\`tsx

// components/Scene5/EvaluationSystem.tsx

export const EvaluationSystem: React.FC = () =\> {

return (

\<AbsoluteFill style={{ backgroundColor: COLORS.bg }}\>

{/\* Dashboard materialization \*/}

\<Sequence from={6390} durationInFrames={60}\>

\<DashboardMaterialize /\>

\</Sequence\>

{/\* Three-layer evaluation \*/}

\<Sequence from={6001} durationInFrames={1800}\>

\<EvaluationDashboard /\>

\</Sequence\>

{/\* Text content \*/}

\<Sequence from={6001} durationInFrames={1800}\>

\<Scene5Text /\>

\</Sequence\>

{/\* Faithfulness failure alert \*/}

\<Sequence from={7500} durationInFrames={300}\>

\<FaithfulnessFailedAlert

pulse={true}

color={COLORS.error}

position={{ x: 960, y: 540 }}

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*6.5 AUDIO CUES\*\*

\`\`\`typescript

// audio/scene5-cues.ts

export const SCENE5_AUDIO = {

voiceover: {

startFrame: 6001,

endFrame: 7710,

volume: 1,

},

music: {

track: \'evaluation-tension.mp3\',

startFrame: 6001,

endFrame: 7800,

volume: 0.35,

fadeIn: 60,

fadeOut: 90,

},

sfx: \[

{

name: \'dashboard-materialize\',

startFrame: 6390,

endFrame: 6450,

volume: 0.7,

},

{

name: \'score-calculate\',

startFrame: 6570,

endFrame: 6630,

volume: 0.5,

},

{

name: \'metrics-update\',

startFrame: 7005,

endFrame={7065},

volume: 0.5,

},

{

name: \'adversarial-inject\',

startFrame: 7200,

endFrame: 7260,

volume: 0.6,

},

{

name: \'alert-critical\',

startFrame: 7500,

endFrame: 7530,

volume: 0.9,

},

{

name: \'deployment-stop\',

startFrame: 7530,

endFrame: 7560,

volume: 0.8,

},

\],

} as const;

\`\`\`

\-\--

\### \*\*6.6 KEY FRAMES REFERENCE\*\*

\| Frame \| Time \| Visual Event \| Text Display \|

\|\-\-\-\-\-\--\|\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|

\| 6001 \| 3:20 \| Scene fade in \| Building AI that gives\... \|

\| 6135 \| 3:24.5 \| Question typewriter \| Knowing --- with
certainty\... \|

\| 6300 \| 3:30 \| \"Unsolved problem\" \| That is the unsolved problem.
\|

\| 6390 \| 3:33 \| Dashboard begins forming \| - \|

\| 6450 \| 3:35 \| Dashboard complete \| AutoRAG Architect solves it\...
\|

\| 6570 \| 3:39 \| Layer 1: Unified Score \| Layer one: The Unified
Score \|

\| 6660 \| 3:42 \| Score components animate \| - \|

\| 6870 \| 3:49 \| \"One number\" statement \| One number. The complete
health \|

\| 7005 \| 3:53.5 \| Layer 2: RAGAS \| Layer two: RAGAS \|

\| 7100 \| 3:56.5 \| Four metrics display \| Precision, Recall\... \|

\| 7200 \| 4:00 \| Layer 3: Adversarial QA \| Layer three: Adversarial
Q&A \|

\| 7290 \| 4:03 \| 10 questions appear \| - \|

\| 7410 \| 4:07 \| Warning text \| If the AI invents\... \|

\| 7500 \| 4:10 \| RED ALERT flashes \| RED: FAITHFULNESS FAILED \|

\| 7530 \| 4:11 \| Deployment stopped \| Deployment stops. \|

\| 7620 \| 4:14 \| No override \| No override exists. \|

\| 7710 \| 4:17 \| Final statement \| This is not quality monitoring\...
\|

\| 7800 \| 4:20 \| Scene ends \| - \|

\-\--

\## \*\*7. SCENE 6: SELF-IMPROVEMENT LOOP\*\*

\*\*Timecode:\*\* 4:20--5:40

\*\*Duration:\*\* 80 seconds

\*\*Frames:\*\* 7801--10200

\*\*Narration Word Count:\*\* \~195 words

\-\--

\### \*\*7.1 NARRATION SCRIPT (EXACT TEXT)\*\*

\`\`\`

\"This is where AutoRAG Architect becomes something the industry has
never seen before.

\[PAUSE: 2s\]

Most enterprise AI systems are static. You build them. They degrade.
Engineers fix them manually. The cycle repeats --- forever.

AutoRAG Architect breaks that cycle.

\[PAUSE: 1.5s\]

The Observer agent watches thousands of production queries continuously.
The moment quality drifts --- it acts. Internally. Before any user
notices.

\[PAUSE: 1s\]

The Diagnoser examines the failure pattern. It classifies the root cause
into one of five failure types --- precisely. Not approximately.

\[PAUSE: 1s\]

The Improver generates alternative pipeline configurations --- new
chunking strategies, new retrieval parameters --- each designed
specifically to fix what broke.

\[PAUSE: 1s\]

Each variant is tested. Scored. Ranked.

The best one wins.

\[PAUSE: 1s\]

And then --- based on the risk level of the change --- it either deploys
automatically, requests a single human approval, or escalates to a named
reviewer.

\[PAUSE: 1.5s\]

Four to six hours. Detection to production. Zero engineers woken up.

\[PAUSE: 2s\]

\"AutoRAG Architect transforms enterprise AI from a static tool into a
living autonomous system.\"

\[LONG PAUSE: 2s\]

The AI is not just running.

\[PAUSE: 1.5s\]

It is evolving.\"

\`\`\`

\*\*Precise Timing Breakdown:\*\*

\- 4:20--4:26 (7801--7980 frames): \"This is where AutoRAG
Architect\...\"

\- 4:26--4:28 (7980--8040 frames): \[PAUSE\]

\- 4:28--4:36 (8040--8280 frames): \"Most enterprise AI systems are
static\...\"

\- 4:36--4:39 (8280--8370 frames): \"AutoRAG Architect breaks that
cycle.\"

\- 4:39--4:40.5 (8370--8415 frames): \[PAUSE - loop begins to pulse\]

\- 4:40.5--4:48 (8415--8640 frames): \"The Observer agent watches\...\"

\- 4:48--4:49 (8640--8670 frames): \[PAUSE - Observer lights up\]

\- 4:49--4:56 (8670--8880 frames): \"The Diagnoser examines\...\"

\- 4:56--4:57 (8880--8910 frames): \[PAUSE - Diagnoser highlights\]

\- 4:57--5:05 (8910--9150 frames): \"The Improver generates\...\"

\- 5:05--5:06 (9150--9180 frames): \[PAUSE\]

\- 5:06--5:10 (9180--9300 frames): \"Each variant is tested. Scored.
Ranked.\"

\- 5:10--5:12 (9300--9360 frames): \"The best one wins.\"

\- 5:12--5:13 (9360--9390 frames): \[PAUSE - Deployer activates\]

\- 5:13--5:21 (9390--9630 frames): \"And then --- based on the risk
level\...\"

\- 5:21--5:22.5 (9630--9675 frames): \[PAUSE\]

\- 5:22.5--5:27 (9675--9810 frames): \"Four to six hours. Detection to
production\...\"

\- 5:27--5:29 (9810--9870 frames): \[PAUSE - system pulses\]

\- 5:29--5:35 (9870--10050 frames): \"AutoRAG Architect transforms\...\"

\- 5:35--5:37 (10050--10110 frames): \[LONG PAUSE\]

\- 5:37--5:39 (10110--10170 frames): \"The AI is not just running.\"

\- 5:39--5:40.5 (10170--10215 frames): \[PAUSE\]

\- 5:40.5--5:42 (10215--10260 frames): \"It is evolving.\"

\*Note: Scene extends to 10200 frames (5:40), slight adjustment needed\*

\-\--

\### \*\*7.2 VISUAL ELEMENTS\*\*

\#### \*\*Self-Improvement Loop Animation\*\*

\`\`\`tsx

// components/Scene6/SelfImprovementLoop.tsx

export const SelfImprovementLoop: React.FC = () =\> {

const frame = useCurrentFrame();

// Loop pulse animation: 8370-8415

const pulseProgress = interpolate(

frame,

\[8370, 8415, 10200\],

\[0, 1, 1\],

{ extrapolateLeft: \'clamp\', extrapolateRight: \'clamp\' }

);

return (

\<AbsoluteFill\>

{/\* Central loop structure \*/}

\<ContinuousLoop

radius={350}

position={{ x: 960, y: 540 }}

pulseIntensity={pulseProgress}

color={COLORS.primary}

/\>

{/\* Observer Agent \*/}

\<AgentNode

agent=\"Observer\"

position={{ x: 960, y: 190 }}

activeFrom={8415}

activeTo={8670}

glow={COLORS.success}

icon=\"👁️\"

description=\"Watches thousands of queries\"

/\>

{/\* Diagnoser Agent \*/}

\<AgentNode

agent=\"Diagnoser\"

position={{ x: 1310, y: 540 }}

activeFrom={8670}

activeTo={8910}

glow={COLORS.warning}

icon=\"🔬\"

description=\"Classifies root cause\"

/\>

{/\* Improver Agent \*/}

\<AgentNode

agent=\"Improver\"

position={{ x: 960, y: 890 }}

activeFrom={8910}

activeTo={9180}

glow={COLORS.accent}

icon=\"⚡\"

description=\"Generates alternatives\"

/\>

{/\* Deployer Agent \*/}

\<AgentNode

agent=\"Deployer\"

position={{ x: 610, y: 540 }}

activeFrom={9390}

activeTo={9630}

glow={COLORS.primary}

icon=\"🚀\"

description=\"Deploys fixes\"

/\>

{/\* Data flow around loop \*/}

\<LoopDataFlow

speed={0.3}

activeFrom={8415}

activeTo={10200}

color={COLORS.primary}

/\>

{/\* Quality drift detection \*/}

\<QualityDriftIndicator

detectedAt={8550}

position={{ x: 960, y: 300 }}

/\>

{/\* Variant testing visualization \*/}

\<VariantTesting

variants={5}

testFrom={9180}

testTo={9360}

position={{ x: 960, y: 700 }}

/\>

{/\* Deployment decision tree \*/}

\<DeploymentDecisionTree

activeFrom={9390}

activeTo={9630}

position={{ x: 610, y: 400 }}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Observer Agent Visualization\*\*

\`\`\`tsx

// components/Scene6/ObserverAgent.tsx

export const ObserverAgent: React.FC\<{

activeFrom: number;

activeTo: number;

}\> = ({ activeFrom, activeTo }) =\> {

const frame = useCurrentFrame();

const progress = interpolate(frame, \[activeFrom, activeTo\], \[0, 1\]);

return (

\<AbsoluteFill style={{ top: 100, left: 760 }}\>

{/\* Query stream monitoring \*/}

\<QueryStream

count={1000}

speed={2}

opacity={progress}

/\>

{/\* Drift detection \*/}

{frame \> 8550 && frame \< 8640 && (

\<DriftAlert

message=\"Quality drift detected\"

delta={-0.03}

pulse={true}

/\>

)}

{/\* Internal action indicator \*/}

{frame \> 8600 && (

\<InternalAction

text=\"Acting internally\"

beforeUserNotices={true}

/\>

)}

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Diagnoser Agent Visualization\*\*

\`\`\`tsx

// components/Scene6/DiagnoserAgent.tsx

export const DiagnoserAgent: React.FC\<{

activeFrom: number;

activeTo: number;

}\> = ({ activeFrom, activeTo }) =\> {

const frame = useCurrentFrame();

const failureTypes = \[

\'Retrieval Failure\',

\'Chunking Issue\',

\'Embedding Drift\',

\'Prompt Degradation\',

\'Context Overflow\',

\];

return (

\<AbsoluteFill style={{ top: 400, left: 1160 }}\>

{/\* Failure pattern analysis \*/}

\<PatternAnalysis

activeFrom={activeFrom}

activeTo={activeTo}

/\>

{/\* Five failure types classification \*/}

{failureTypes.map((type, index) =\> (

\<Sequence key={type} from={activeFrom + index \* 30}
durationInFrames={90}\>

\<FailureTypeCard

type={type}

probability={index === 2 ? 0.87 : 0.1 + Math.random() \* 0.2}

selected={index === 2}

position={{ x: 0, y: index \* 50 }}

/\>

\</Sequence\>

))}

{/\* \"Precisely. Not approximately.\" \*/}

\<Sequence from={activeTo - 60} durationInFrames={60}\>

\<Text

text=\"Precisely. Not approximately.\"

style={TYPOGRAPHY.caption}

fill={COLORS.success}

position={{ x: 75, y: 280 }}

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Improver Agent Visualization\*\*

\`\`\`tsx

// components/Scene6/ImproverAgent.tsx

export const ImproverAgent: React.FC\<{

activeFrom: number;

activeTo: number;

}\> = ({ activeFrom, activeTo }) =\> {

const frame = useCurrentFrame();

const configurations = \[

{ name: \'Chunk Size\', variants: \[256, 512, 1024, 2048\] },

{ name: \'Overlap\', variants: \[0, 50, 100, 200\] },

{ name: \'Top-K\', variants: \[3, 5, 10, 20\] },

{ name: \'Threshold\', variants: \[0.7, 0.75, 0.8, 0.85\] },

\];

return (

\<AbsoluteFill style={{ top: 700, left: 760 }}\>

{/\* Configuration generation \*/}

{configurations.map((config, index) =\> (

\<Sequence key={config.name} from={activeFrom + index \* 45}
durationInFrames={120}\>

\<ConfigurationGenerator

parameter={config.name}

variants={config.variants}

position={{ x: 0, y: index \* 80 }}

/\>

\</Sequence\>

))}

{/\* Pipeline variants \*/}

\<PipelineVariants

count={5}

generateFrom={activeFrom + 120}

generateTo={activeTo}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Variant Testing & Ranking\*\*

\`\`\`tsx

// components/Scene6/VariantTesting.tsx

export const VariantTesting: React.FC\<{

variants: number;

testFrom: number;

testTo: number;

position: { x: number; y: number };

}\> = ({ variants, testFrom, testTo, position }) =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill style={{ left: position.x - 300, top: position.y }}\>

{/\* Testing grid \*/}

{Array.from({ length: variants }, (\_, i) =\> (

\<Sequence key={i} from={testFrom + i \* 20} durationInFrames={100}\>

\<VariantCard

variant={i + 1}

score={0.7 + Math.random() \* 0.25}

testMetrics={{

retrieval: 0.85 + Math.random() \* 0.1,

accuracy: 0.8 + Math.random() \* 0.15,

speed: 0.9 + Math.random() \* 0.08,

}}

position={{ x: i \* 120, y: 0 }}

/\>

\</Sequence\>

))}

{/\* Ranking animation \*/}

\<Sequence from={testTo - 60} durationInFrames={60}\>

\<RankingReveal

winner={3}

color={COLORS.success}

/\>

\</Sequence\>

{/\* \"The best one wins\" \*/}

\<Sequence from={testTo} durationInFrames={60}\>

\<Text

text=\"The best one wins.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.success}

position={{ x: 300, y: 150 }}

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Deployment Decision Tree\*\*

\`\`\`tsx

// components/Scene6/DeploymentDecisionTree.tsx

export const DeploymentDecisionTree: React.FC\<{

activeFrom: number;

activeTo: number;

position: { x: number; y: number };

}\> = ({ activeFrom, activeTo, position }) =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill style={{ left: position.x - 200, top: position.y }}\>

{/\* Risk assessment \*/}

\<RiskAssessment

level=\"medium\"

activeFrom={activeFrom}

activeTo={activeFrom + 60}

/\>

{/\* Three deployment paths \*/}

\<DeploymentPath

type=\"automatic\"

condition=\"Low risk\"

action=\"Deploys automatically\"

activeFrom={activeFrom + 60}

activeTo={activeFrom + 120}

position={{ x: -150, y: -80 }}

/\>

\<DeploymentPath

type=\"approval\"

condition=\"Medium risk\"

action=\"Requests human approval\"

activeFrom={activeFrom + 90}

activeTo={activeFrom + 150}

position={{ x: 0, y: 0 }}

highlighted={true}

/\>

\<DeploymentPath

type=\"escalation\"

condition=\"High risk\"

action=\"Escalates to named reviewer\"

activeFrom={activeFrom + 120}

activeTo={activeFrom + 180}

position={{ x: 150, y: 80 }}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*7.3 TEXT ANIMATIONS\*\*

\`\`\`tsx

// components/Scene6/TextSequence.tsx

export const Scene6Text: React.FC = () =\> {

return (

\<AbsoluteFill style={{ justifyContent: \'flex-end\', paddingBottom: 80
}}\>

{/\* Opening statement \*/}

\<Sequence from={7801} durationInFrames={179}\>

\<FadeInUp duration={60}\>

\<Text

text=\"This is where AutoRAG Architect becomes something the industry
has never seen before.\"

style={TYPOGRAPHY.body}

fill={COLORS.primary}

maxWidth={900}

/\>

\</FadeInUp\>

\</Sequence\>

{/\* Static vs dynamic comparison \*/}

\<Sequence from={8040} durationInFrames={240}\>

\<ComparisonText

left={{

title: \"Most Enterprise AI\",

points: \[

\"Static\",

\"Build → Degrade → Fix manually\",

\"Cycle repeats forever\",

\],

color: COLORS.error,

}}

right={{

title: \"AutoRAG Architect\",

points: \[

\"Autonomous\",

\"Self-monitoring\",

\"Self-improving\",

\],

color: COLORS.success,

}}

from={8040}

to={8280}

/\>

\</Sequence\>

\<Sequence from={8280} durationInFrames={90}\>

\<BoldReveal

color={COLORS.success}

glow={COLORS.success}

\>

\<Text

text=\"AutoRAG Architect breaks that cycle.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.success}

/\>

\</BoldReveal\>

\</Sequence\>

{/\* Observer description \*/}

\<Sequence from={8415} durationInFrames={225}\>

\<AgentDescription

agent=\"Observer\"

text=\"The Observer agent watches thousands of production queries
continuously. The moment quality drifts --- it acts. Internally. Before
any user notices.\"

from={8415}

to={8640}

/\>

\</Sequence\>

{/\* Diagnoser description \*/}

\<Sequence from={8670} durationInFrames={210}\>

\<AgentDescription

agent=\"Diagnoser\"

text=\"The Diagnoser examines the failure pattern. It classifies the
root cause into one of five failure types --- precisely. Not
approximately.\"

from={8670}

to={8880}

/\>

\</Sequence\>

{/\* Improver description \*/}

\<Sequence from={8910} durationInFrames={240}\>

\<AgentDescription

agent=\"Improver\"

text=\"The Improver generates alternative pipeline configurations ---
new chunking strategies, new retrieval parameters --- each designed
specifically to fix what broke.\"

from={8910}

to={9150}

/\>

\</Sequence\>

{/\* Testing and ranking \*/}

\<Sequence from={9180} durationInFrames={120}\>

\<BulletPoints

items={\[

\'Each variant is tested.\',

\'Scored.\',

\'Ranked.\',

\]}

style={TYPOGRAPHY.body}

fill={COLORS.text}

stagger={30}

/\>

\</Sequence\>

{/\* Deployment decision \*/}

\<Sequence from={9390} durationInFrames={240}\>

\<DeploymentDescription

text=\"And then --- based on the risk level of the change --- it either
deploys automatically, requests a single human approval, or escalates to
a named reviewer.\"

from={9390}

to={9630}

/\>

\</Sequence\>

{/\* Time metric \*/}

\<Sequence from={9675} durationInFrames={135}\>

\<MetricDisplay

metric=\"Four to six hours\"

label=\"Detection to production\"

highlight=\"Zero engineers woken up\"

from={9675}

to={9810}

/\>

\</Sequence\>

{/\* Transformation statement \*/}

\<Sequence from={9870} durationInFrames={180}\>

\<QuoteText

text=\"AutoRAG Architect transforms enterprise AI from a static tool
into a living autonomous system.\"

style={TYPOGRAPHY.body}

fill={COLORS.primary}

italic={true}

maxWidth={900}

/\>

\</Sequence\>

{/\* \"The AI is not just running.\" \*/}

\<Sequence from={10110} durationInFrames={60}\>

\<FadeIn duration={45}\>

\<Text

text=\"The AI is not just running.\"

style={TYPOGRAPHY.subheading}

fill={COLORS.text}

/\>

\</FadeIn\>

\</Sequence\>

{/\* \"It is evolving.\" \*/}

\<Sequence from={10170} durationInFrames={90}\>

\<EvolutionReveal

color={COLORS.success}

glow={COLORS.success}

scale={1.3}

\>

\<Text

text=\"It is evolving.\"

style={TYPOGRAPHY.heading}

fill={COLORS.success}

/\>

\</EvolutionReveal\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*7.4 MAIN SCENE COMPONENT\*\*

\`\`\`tsx

// components/Scene6/SelfImprovementLoop.tsx

export const SelfImprovementLoopScene: React.FC = () =\> {

return (

\<AbsoluteFill style={{ backgroundColor: COLORS.bg }}\>

{/\* Loop pulse animation \*/}

\<Sequence from={8370} durationInFrames={45}\>

\<LoopPulse intensity={0.8} /\>

\</Sequence\>

{/\* Self-improvement loop visualization \*/}

\<Sequence from={7801} durationInFrames={2400}\>

\<SelfImprovementLoop /\>

\</Sequence\>

{/\* Text content \*/}

\<Sequence from={7801} durationInFrames={2400}\>

\<Scene6Text /\>

\</Sequence\>

{/\* System pulse across screen \*/}

\<Sequence from={9810} durationInFrames={60}\>

\<SystemPulse

color={COLORS.primary}

intensity={0.6}

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*7.5 AUDIO CUES\*\*

\`\`\`typescript

// audio/scene6-cues.ts

export const SCENE6_AUDIO = {

voiceover: {

startFrame: 7801,

endFrame: 10170,

volume: 1,

},

music: {

track: \'autonomous-evolution.mp3\',

startFrame: 7801,

endFrame: 10200,

volume: 0.45,

fadeIn: 60,

fadeOut: 90,

},

sfx: \[

{

name: \'loop-pulse\',

startFrame: 8370,

endFrame: 8415,

volume: 0.7,

},

{

name: \'observer-activate\',

startFrame: 8415,

endFrame: 8475,

volume: 0.6,

},

{

name: \'drift-detected\',

startFrame: 8550,

endFrame: 8580,

volume: 0.8,

},

{

name: \'diagnose\',

startFrame: 8670,

endFrame: 8730,

volume: 0.6,

},

{

name: \'generate-variants\',

startFrame: 8910,

endFrame: 8970,

volume: 0.7,

},

{

name: \'test-rank\',

startFrame: 9180,

endFrame: 9240,

volume: 0.6,

},

{

name: \'winner-selected\',

startFrame: 9300,

endFrame: 9330,

volume: 0.8,

},

{

name: \'deploy\',

startFrame: 9390,

endFrame: 9450,

volume: 0.7,

},

{

name: \'evolution\',

startFrame: 10170,

endFrame: 10260,

volume: 0.9,

},

\],

} as const;

\`\`\`

\-\--

\### \*\*7.6 KEY FRAMES REFERENCE\*\*

\| Frame \| Time \| Visual Event \| Text Display \|

\|\-\-\-\-\-\--\|\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|

\| 7801 \| 4:20 \| Scene fade in \| This is where AutoRAG\... \|

\| 7980 \| 4:26 \| Pause - loop visible \| - \|

\| 8040 \| 4:28 \| Static vs Dynamic comparison \| Most enterprise AI
systems\... \|

\| 8280 \| 4:36 \| \"Breaks that cycle\" \| AutoRAG Architect breaks\...
\|

\| 8370 \| 4:39 \| Loop begins pulsing \| - \|

\| 8415 \| 4:40.5 \| Observer activates \| The Observer agent
watches\... \|

\| 8550 \| 4:45 \| Quality drift detected \| - \|

\| 8640 \| 4:48 \| Internal action \| Before any user notices \|

\| 8670 \| 4:49 \| Diagnoser highlights \| The Diagnoser examines\... \|

\| 8760 \| 4:52 \| Five failure types \| - \|

\| 8880 \| 4:56 \| \"Precisely. Not approximately.\" \| - \|

\| 8910 \| 4:57 \| Improver generates \| The Improver generates\... \|

\| 9030 \| 5:01 \| New configurations \| Chunking, retrieval params \|

\| 9180 \| 5:06 \| Variant testing begins \| Each variant is tested\...
\|

\| 9240 \| 5:08 \| Scores calculated \| - \|

\| 9300 \| 5:10 \| Winner selected \| The best one wins. \|

\| 9390 \| 5:13 \| Deployer activates \| And then --- based on risk\...
\|

\| 9480 \| 5:16 \| Three deployment paths \| Auto/Approval/Escalation \|

\| 9675 \| 5:22.5 \| Time metric \| Four to six hours\... \|

\| 9810 \| 5:27 \| System pulses \| Zero engineers woken up \|

\| 9870 \| 5:29 \| Transformation quote \| AutoRAG Architect
transforms\... \|

\| 10050 \| 5:35 \| Long pause \| - \|

\| 10110 \| 5:37 \| \"Not just running\" \| The AI is not just running.
\|

\| 10170 \| 5:39 \| \"It is evolving\" \| It is evolving. \|

\| 10200 \| 5:40 \| Scene ends \| - \|

\-\--

\## \*\*8. SCENE 7: DEPLOYMENT ARCHITECTURE\*\*

\*\*Timecode:\*\* 5:40--6:40

\*\*Duration:\*\* 60 seconds

\*\*Frames:\*\* 10201--12000

\*\*Narration Word Count:\*\* \~145 words

\-\--

\### \*\*8.1 NARRATION SCRIPT (EXACT TEXT)\*\*

\`\`\`

\"When a new version is ready for production --- it does not simply
replace the old one.

\[PAUSE: 1.5s\]

AutoRAG Architect uses blue-green deployment on AWS ECS Fargate ---
Amazon\'s enterprise serverless infrastructure.

The new version launches alongside the existing one.

\[PAUSE: 1.5s\]

For ten minutes, both run. Three health signals are monitored in real
time --- error rate, response latency, infrastructure stability.

\[PAUSE: 1.5s\]

If all three pass --- traffic switches. Zero downtime.

If anything fails ---

\[PAUSE: 1s\]

Automatic rollback. Sixty seconds. The engineer is notified after it is
already fixed.

\[PAUSE: 1.5s\]

And before any of this begins --- every change passes eight automated
quality gates. Linting. Testing. Security scanning. Container build.
Staging validation. And one final gate that cannot be scripted or
bypassed ---

\[PAUSE: 1.5s\]

A human being must approve.

\[PAUSE: 1s\]

Operating across distributed cloud infrastructure. At enterprise scale.
With automatic recovery built in.\"

\`\`\`

\*\*Precise Timing Breakdown:\*\*

\- 5:40--5:44 (10201--10320 frames): \"When a new version is ready\...\"

\- 5:44--5:45.5 (10320--10365 frames): \[PAUSE\]

\- 5:45.5--5:51 (10365--10530 frames): \"AutoRAG Architect uses
blue-green\...\"

\- 5:51--5:54 (10530--10620 frames): \"The new version launches\...\"

\- 5:54--5:55.5 (10620--10665 frames): \[PAUSE\]

\- 5:55.5--6:03 (10665--10890 frames): \"For ten minutes, both run\...\"

\- 6:03--6:04.5 (10890--10935 frames): \[PAUSE\]

\- 6:04.5--6:09 (10935--11070 frames): \"If all three pass --- traffic
switches\...\"

\- 6:09--6:11 (11070--11130 frames): \"If anything fails ---\"

\- 6:11--6:12 (11130--11160 frames): \[PAUSE\]

\- 6:12--6:18 (11160--11340 frames): \"Automatic rollback. Sixty
seconds\...\"

\- 6:18--6:19.5 (11340--11385 frames): \[PAUSE\]

\- 6:19.5--6:29 (11385--11670 frames): \"And before any of this
begins\...\"

\- 6:29--6:30.5 (11670--11715 frames): \[PAUSE\]

\- 6:30.5--6:33 (11715--11790 frames): \"A human being must approve.\"

\- 6:33--6:34 (11790--11820 frames): \[PAUSE\]

\- 6:34--6:40 (11820--12000 frames): \"Operating across
distributed\...\"

\-\--

\### \*\*8.2 VISUAL ELEMENTS\*\*

\#### \*\*Blue-Green Deployment Visualization\*\*

\`\`\`tsx

// components/Scene7/BlueGreenDeployment.tsx

export const BlueGreenDeployment: React.FC = () =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill\>

{/\* AWS Infrastructure background \*/}

\<AWSInfrastructure

activeFrom={10365}

activeTo={12000}

/\>

{/\* Blue environment (existing) \*/}

\<Environment

name=\"Blue (Production)\"

version=\"v2.3.1\"

status=\"active\"

position={{ x: 400, y: 540 }}

color={COLORS.primary}

activeFrom={10365}

activeTo={12000}

/\>

{/\* Green environment (new) \*/}

\<Environment

name=\"Green (New)\"

version=\"v2.4.0\"

status=\"launching\"

position={{ x: 1520, y: 540 }}

color={COLORS.success}

activeFrom={10530}

activeTo={12000}

/\>

{/\* Connection line between environments \*/}

\<EnvironmentConnection

from={{ x: 600, y: 540 }}

to={{ x: 1320, y: 540 }}

activeFrom={10620}

activeTo={12000}

/\>

{/\* Health monitoring \*/}

\<HealthMonitoring

metrics={\[

{ name: \'Error Rate\', threshold: 0.01, current: 0.003 },

{ name: \'Response Latency\', threshold: 200, current: 145 },

{ name: \'Infrastructure Stability\', threshold: 99.9, current: 99.97 },

\]}

monitoringFrom={10665}

monitoringTo={10890}

position={{ x: 960, y: 300 }}

/\>

{/\* Traffic switch animation \*/}

\<TrafficSwitch

from=\"blue\"

to=\"green\"

switchAt={10935}

duration={60}

position={{ x: 960, y: 540 }}

/\>

{/\* Rollback scenario (conditional) \*/}

\<Sequence from={11130} durationInFrames={210}\>

\<RollbackAnimation

duration={60}

notificationDelay={90}

/\>

\</Sequence\>

{/\* Quality gates pipeline \*/}

\<QualityGatesPipeline

gates={\[

\'Linting\',

\'Testing\',

\'Security Scanning\',

\'Container Build\',

\'Staging Validation\',

\'Performance Testing\',

\'Compliance Check\',

\'Human Approval\',

\]}

activeFrom={11385}

activeTo={11715}

position={{ x: 960, y: 750 }}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Environment Component\*\*

\`\`\`tsx

// components/Scene7/Environment.tsx

export const Environment: React.FC\<{

name: string;

version: string;

status: \'active\' \| \'launching\' \| \'standby\';

position: { x: number; y: number };

color: string;

activeFrom: number;

activeTo: number;

}\> = ({ name, version, status, position, color, activeFrom, activeTo })
=\> {

const frame = useCurrentFrame();

const progress = interpolate(

frame,

\[activeFrom, activeFrom + 90\],

\[0, 1\],

{ extrapolateLeft: \'clamp\', extrapolateRight: \'clamp\' }

);

return (

\<AbsoluteFill style={{ left: position.x - 200, top: position.y - 150
}}\>

\<Container

width={400}

height={300}

borderColor={color}

glow={status === \'active\'}

scale={progress}

\>

\<Text

text={name}

style={TYPOGRAPHY.label}

fill={color}

position={{ x: 200, y: 40 }}

/\>

\<Text

text={\`Version: \${version}\`}

style={TYPOGRAPHY.code}

fill={COLORS.text}

position={{ x: 200, y: 90 }}

/\>

\<StatusIndicator

status={status}

position={{ x: 200, y: 140 }}

/\>

{/\* ECS Fargate icon \*/}

\<AWSIcon

service=\"fargate\"

position={{ x: 200, y: 200 }}

size={60}

/\>

{/\* Serverless badge \*/}

\<Badge

text=\"Serverless\"

color={COLORS.accent}

position={{ x: 200, y: 250 }}

/\>

\</Container\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Health Monitoring Dashboard\*\*

\`\`\`tsx

// components/Scene7/HealthMonitoring.tsx

export const HealthMonitoring: React.FC\<{

metrics: Array\<{

name: string;

threshold: number;

current: number;

}\>;

monitoringFrom: number;

monitoringTo: number;

position: { x: number; y: number };

}\> = ({ metrics, monitoringFrom, monitoringTo, position }) =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill style={{ left: position.x - 300, top: position.y }}\>

\<Text

text=\"Health Signals (10 min monitoring)\"

style={TYPOGRAPHY.label}

fill={COLORS.warning}

position={{ x: 300, y: -40 }}

/\>

{metrics.map((metric, index) =\> (

\<Sequence key={metric.name} from={monitoringFrom + index \* 45}
durationInFrames={135}\>

\<HealthMetric

name={metric.name}

current={metric.current}

threshold={metric.threshold}

unit={metric.name === \'Error Rate\' ? \'%\' : metric.name ===
\'Response Latency\' ? \'ms\' : \'%\'}

position={{ x: 0, y: index \* 80 }}

passColor={COLORS.success}

failColor={COLORS.error}

/\>

\</Sequence\>

))}

{/\* All clear indicator \*/}

\<Sequence from={monitoringTo - 60} durationInFrames={60}\>

\<AllClearIndicator

text=\"All three signals pass\"

color={COLORS.success}

position={{ x: 300, y: 280 }}

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Traffic Switch Animation\*\*

\`\`\`tsx

// components/Scene7/TrafficSwitch.tsx

export const TrafficSwitch: React.FC\<{

from: string;

to: string;

switchAt: number;

duration: number;

position: { x: number; y: number };

}\> = ({ from, to, switchAt, duration, position }) =\> {

const frame = useCurrentFrame();

const progress = interpolate(

frame,

\[switchAt, switchAt + duration\],

\[0, 1\],

{ extrapolateLeft: \'clamp\', extrapolateRight: \'clamp\' }

);

return (

\<AbsoluteFill style={{ left: position.x - 150, top: position.y - 50
}}\>

{/\* Traffic flow visualization \*/}

\<TrafficFlow

from={from}

to={to}

progress={progress}

color={COLORS.success}

/\>

{/\* Percentage indicator \*/}

\<Text

text={\`\${Math.round(progress \* 100)}% → \${to}\`}

style={TYPOGRAPHY.code}

fill={COLORS.success}

position={{ x: 150, y: 0 }}

/\>

{/\* Zero downtime badge \*/}

{frame \> switchAt + duration && (

\<Badge

text=\"Zero Downtime\"

color={COLORS.success}

position={{ x: 150, y: 50 }}

pulse={true}

/\>

)}

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Rollback Animation\*\*

\`\`\`tsx

// components/Scene7/RollbackAnimation.tsx

export const RollbackAnimation: React.FC\<{

duration: number;

notificationDelay: number;

}\> = ({ duration, notificationDelay }) =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill\>

{/\* Failure detection \*/}

\<AlertBox

type=\"error\"

title=\"Health Check Failed\"

message=\"Error rate exceeded threshold\"

activeFrom={0}

activeTo={30}

/\>

{/\* Automatic rollback \*/}

\<RollbackProgress

duration={duration}

from=\"green\"

to=\"blue\"

activeFrom={30}

activeTo={30 + duration}

/\>

{/\* Engineer notification (after fix) \*/}

\<Sequence from={30 + notificationDelay} durationInFrames={60}\>

\<Notification

type=\"info\"

title=\"Rollback Complete\"

message=\"System already fixed. Engineer notified post-recovery.\"

icon=\"📧\"

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\#### \*\*Quality Gates Pipeline\*\*

\`\`\`tsx

// components/Scene7/QualityGatesPipeline.tsx

export const QualityGatesPipeline: React.FC\<{

gates: string\[\];

activeFrom: number;

activeTo: number;

position: { x: number; y: number };

}\> = ({ gates, activeFrom, activeTo, position }) =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill style={{ left: position.x - 400, top: position.y }}\>

\<Text

text=\"Eight Automated Quality Gates\"

style={TYPOGRAPHY.label}

fill={COLORS.accent}

position={{ x: 400, y: -40 }}

/\>

{/\* Gates 1-7 (automated) \*/}

{gates.slice(0, 7).map((gate, index) =\> (

\<Sequence key={gate} from={activeFrom + index \* 35}
durationInFrames={90}\>

\<QualityGate

number={index + 1}

name={gate}

status=\"passed\"

automated={true}

position={{ x: index \* 110, y: 0 }}

/\>

\</Sequence\>

))}

{/\* Gate 8 (human approval) \*/}

\<Sequence from={activeFrom + 245} durationInFrames={90}\>

\<QualityGate

number={8}

name={gates\[7\]}

status=\"pending\"

automated={false}

requiresHuman={true}

position={{ x: 770, y: 0 }}

highlight={true}

/\>

\</Sequence\>

{/\* \"Cannot be scripted or bypassed\" \*/}

\<Sequence from={activeTo - 60} durationInFrames={60}\>

\<Text

text=\"Cannot be scripted or bypassed\"

style={TYPOGRAPHY.caption}

fill={COLORS.warning}

position={{ x: 825, y: 60 }}

/\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*8.3 TEXT ANIMATIONS\*\*

\`\`\`tsx

// components/Scene7/TextSequence.tsx

export const Scene7Text: React.FC = () =\> {

return (

\<AbsoluteFill style={{ justifyContent: \'flex-end\', paddingBottom: 80
}}\>

{/\* Opening \*/}

\<Sequence from={10201} durationInFrames={119}\>

\<FadeInUp duration={60}\>

\<Text

text=\"When a new version is ready for production --- it does not simply
replace the old one.\"

style={TYPOGRAPHY.body}

fill={COLORS.text}

maxWidth={900}

/\>

\</FadeInUp\>

\</Sequence\>

{/\* Blue-green deployment \*/}

\<Sequence from={10365} durationInFrames={165}\>

\<HighlightReveal

color={COLORS.primary}

duration={60}

\>

\<Text

text=\"AutoRAG Architect uses blue-green deployment on AWS ECS Fargate\"

style={TYPOGRAPHY.subheading}

fill={COLORS.primary}

/\>

\</HighlightReveal\>

\<FadeIn delay={90} duration={45}\>

\<Text

text=\"--- Amazon\'s enterprise serverless infrastructure.\"

style={TYPOGRAPHY.body}

fill={COLORS.textMuted}

/\>

\</FadeIn\>

\</Sequence\>

{/\* Launch alongside \*/}

\<Sequence from={10530} durationInFrames={90}\>

\<Text

text=\"The new version launches alongside the existing one.\"

style={TYPOGRAPHY.body}

fill={COLORS.text}

/\>

\</Sequence\>

{/\* Ten minutes monitoring \*/}

\<Sequence from={10665} durationInFrames={225}\>

\<MonitoringDescription

duration=\"10 minutes\"

signals={\[

\'Error rate\',

\'Response latency\',

\'Infrastructure stability\',

\]}

from={10665}

to={10890}

/\>

\</Sequence\>

{/\* Success path \*/}

\<Sequence from={10935} durationInFrames={135}\>

\<SuccessPath

condition=\"If all three pass\"

action=\"Traffic switches\"

benefit=\"Zero downtime\"

from={10935}

to={11070}

/\>

\</Sequence\>

{/\* Failure path \*/}

\<Sequence from={11070} durationInFrames={60}\>

\<WarningText

text=\"If anything fails ---\"

color={COLORS.warning}

pulse={true}

/\>

\</Sequence\>

{/\* Automatic rollback \*/}

\<Sequence from={11160} durationInFrames={180}\>

\<RollbackDescription

time=\"Sixty seconds\"

notification=\"Engineer notified after already fixed\"

from={11160}

to={11340}

/\>

\</Sequence\>

{/\* Eight quality gates \*/}

\<Sequence from={11385} durationInFrames={285}\>

\<QualityGatesDescription

count={8}

automated={\[

\'Linting\',

\'Testing\',

\'Security scanning\',

\'Container build\',

\'Staging validation\',

\]}

manual=\"Human approval\"

from={11385}

to={11670}

/\>

\</Sequence\>

{/\* Human approval \*/}

\<Sequence from={11715} durationInFrames={75}\>

\<BoldStatement

text=\"A human being must approve.\"

color={COLORS.accent}

glow={COLORS.accent}

/\>

\</Sequence\>

{/\* Final statement \*/}

\<Sequence from={11820} durationInFrames={180}\>

\<FadeIn duration={60}\>

\<Text

text=\"Operating across distributed cloud infrastructure. At enterprise
scale. With automatic recovery built in.\"

style={TYPOGRAPHY.body}

fill={COLORS.success}

maxWidth={900}

/\>

\</FadeIn\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*8.4 MAIN SCENE COMPONENT\*\*

\`\`\`tsx

// components/Scene7/DeploymentArchitecture.tsx

export const DeploymentArchitecture: React.FC = () =\> {

return (

\<AbsoluteFill style={{ backgroundColor: COLORS.bg }}\>

{/\* AWS Infrastructure background \*/}

\<Sequence from={10365} durationInFrames={1635}\>

\<AWSInfrastructure /\>

\</Sequence\>

{/\* Blue-green deployment \*/}

\<Sequence from={10201} durationInFrames={1800}\>

\<BlueGreenDeployment /\>

\</Sequence\>

{/\* Text content \*/}

\<Sequence from={10201} durationInFrames={1800}\>

\<Scene7Text /\>

\</Sequence\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*8.5 AUDIO CUES\*\*

\`\`\`typescript

// audio/scene7-cues.ts

export const SCENE7_AUDIO = {

voiceover: {

startFrame: 10201,

endFrame: 11820,

volume: 1,

},

music: {

track: \'enterprise-deployment.mp3\',

startFrame: 10201,

endFrame: 12000,

volume: 0.35,

fadeIn: 60,

fadeOut: 90,

},

sfx: \[

{

name: \'launch-green\',

startFrame: 10530,

endFrame: 10590,

volume: 0.6,

},

{

name: \'monitoring-start\',

startFrame: 10665,

endFrame: 10725,

volume: 0.5,

},

{

name: \'health-check-pass\',

startFrame: 10890,

endFrame: 10920,

volume: 0.7,

},

{

name: \'traffic-switch\',

startFrame: 10935,

endFrame: 10995,

volume: 0.8,

},

{

name: \'rollback-initiate\',

startFrame: 11130,

endFrame: 11160,

volume: 0.7,

},

{

name: \'rollback-complete\',

startFrame: 11220,

endFrame: 11250,

volume: 0.6,

},

{

name: \'notification-send\',

startFrame: 11310,

endFrame: 11340,

volume: 0.5,

},

{

name: \'gates-pass\',

startFrame: 11385,

endFrame: 11670,

volume: 0.6,

},

{

name: \'human-approve\',

startFrame: 11715,

endFrame: 11745,

volume: 0.8,

},

\],

} as const;

\`\`\`

\-\--

\### \*\*8.6 KEY FRAMES REFERENCE\*\*

\| Frame \| Time \| Visual Event \| Text Display \|

\|\-\-\-\-\-\--\|\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|\-\-\-\-\-\-\-\-\-\-\-\-\--\|

\| 10201 \| 5:40 \| Scene fade in \| When a new version\... \|

\| 10365 \| 5:45.5 \| Blue-green deployment \| AutoRAG Architect
uses\... \|

\| 10530 \| 5:51 \| Green environment launches \| The new version
launches\... \|

\| 10620 \| 5:54 \| Both environments visible \| - \|

\| 10665 \| 5:55.5 \| Health monitoring starts \| For ten minutes, both
run\... \|

\| 10710 \| 5:57 \| Error rate check \| - \|

\| 10755 \| 5:58.5 \| Latency check \| - \|

\| 10800 \| 6:00 \| Stability check \| - \|

\| 10890 \| 6:03 \| All signals pass \| - \|

\| 10935 \| 6:04.5 \| Traffic switch begins \| If all three pass\... \|

\| 10995 \| 6:06.5 \| Switch complete \| Zero downtime \|

\| 11070 \| 6:09 \| Failure scenario \| If anything fails --- \|

\| 11130 \| 6:11 \| Rollback initiates \| - \|

\| 11160 \| 6:12 \| Automatic rollback \| Automatic rollback\... \|

\| 11220 \| 6:14 \| Rollback complete (60s) \| - \|

\| 11310 \| 6:17 \| Engineer notified \| Engineer notified after\... \|

\| 11385 \| 6:19.5 \| Quality gates pipeline \| And before any of
this\... \|

\| 11420 \| 6:20.5 \| Gate 1: Linting \| - \|

\| 11455 \| 6:21.5 \| Gate 2: Testing \| - \|

\| 11490 \| 6:23 \| Gate 3: Security \| - \|

\| 11525 \| 6:24 \| Gate 4: Container \| - \|

\| 11560 \| 6:25.5 \| Gate 5: Staging \| - \|

\| 11595 \| 6:26.5 \| Gate 6: Performance \| - \|

\| 11630 \| 6:27.5 \| Gate 7: Compliance \| - \|

\| 11670 \| 6:29 \| Gate 8: Human approval \| - \|

\| 11715 \| 6:30.5 \| \"Human must approve\" \| A human being must
approve. \|

\| 11820 \| 6:34 \| Final statement \| Operating across\... \|

\| 12000 \| 6:40 \| Scene ends \| - \|

\-\--

\*\*CONTINUED IN NEXT MESSAGE\*\* (Scenes 8-11 due to length limits)

\# \*\*8. SCENE 8: SECURITY AND GOVERNANCE\*\*

\*\*Timecode:\*\* 6:40--7:30

\*\*Duration:\*\* 50 seconds

\*\*Frames:\*\* 12001--13500

\*\*Narration Word Count:\*\* \~135 words

\-\--

\### \*\*8.1 NARRATION SCRIPT (EXACT TEXT)\*\*

\`\`\`

\"AutoRAG Architect is built for industries where a single compliance
failure costs millions.

\[PAUSE: 1.5s\]

Every document is scanned for sensitive data before storage. If found
--- ingestion stops. A human decides. The decision is recorded
permanently.

Every action in the system --- every upload, every change, every
deployment, every approval --- is written to an immutable audit log.
Eleven event types. Enforced at the database level. Cannot be edited.
Cannot be deleted.

\[PAUSE: 1.5s\]

When a regulator asks what changed on a specific date ---

The answer takes seconds.

\[PAUSE: 1.5s\]

High-risk changes --- switching AI models, modifying prompts --- require
named human approval. Programmatically enforced. The system cannot
proceed without the approval record.

\[PAUSE: 1.5s\]

And when data must be deleted --- one API call removes everything.
Documents. Embeddings. Query logs. Configurations. Five storage systems.
One atomic operation.

\[PAUSE: 1.5s\]

GDPR-compliant by design.

Not by documentation.

\[PAUSE: 1s\]

This is enterprise AI that CFOs, CISOs, and Legal teams can stand
behind.\"

\`\`\`

\*\*Precise Timing Breakdown:\*\*

\- 6:40--6:44 (12001--12120 frames): \"AutoRAG Architect is built for
industries\...\"

\- 6:44--6:45.5 (12120--12165 frames): \[PAUSE\]

\- 6:45.5--6:53 (12165--12390 frames): \"Every document is scanned for
sensitive data\...\"

\- 6:53--7:01 (12390--12630 frames): \"Every action in the system ---
every upload\...\"

\- 7:01--7:02.5 (12630--12675 frames): \[PAUSE\]

\- 7:02.5--7:06 (12675--12780 frames): \"When a regulator asks what
changed on a specific date ---\"

\- 7:06--7:09 (12780--12870 frames): \"The answer takes seconds.\"

\- 7:09--7:10.5 (12870--12915 frames): \[PAUSE\]

\- 7:10.5--7:18 (12915--13140 frames): \"High-risk changes --- switching
AI models\...\"

\- 7:18--7:19.5 (13140--13185 frames): \[PAUSE\]

\- 7:19.5--7:26 (13185--13380 frames): \"And when data must be deleted
--- one API call removes everything\...\"

\- 7:26--7:27.5 (13380--13425 frames): \[PAUSE\]

\- 7:27.5--7:30 (13425--13500 frames): \"GDPR-compliant by design. Not
by documentation. This is enterprise AI\...\"

\-\--

\### \*\*8.2 VISUAL ELEMENTS\*\*

\`\`\`tsx

// components/Scene8/SecurityGovernance.tsx

export const SecurityGovernance: React.FC = () =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill\>

{/\* Security overlay grid \*/}

\<SecurityGridOverlay

activeFrom={12165}

activeTo={13500}

opacity={0.15}

/\>

{/\* PII Scanner animation \*/}

\<PIIScanner

position={{ x: 300, y: 400 }}

scanFrom={12165}

scanTo={12300}

detected={true}

/\>

{/\* Immutable Audit Log \*/}

\<AuditLogTable

eventTypes={11}

entries={\[

{ type: \'UPLOAD\', user: \'system\', hash: \'0x8f3a\...\', timestamp:
\'2024-11-15T09:23:41Z\' },

{ type: \'DEPLOY\', user: \'auto-rag\', hash: \'0x9c1b\...\', timestamp:
\'2024-11-15T09:45:12Z\' },

{ type: \'APPROVE\', user: \'j.smith@corp\', hash: \'0x7e4d\...\',
timestamp: \'2024-11-15T10:01:33Z\' },

\]}

lockedIcon={true}

activeFrom={12390}

activeTo={12675}

position={{ x: 960, y: 450 }}

/\>

{/\* Regulator Query Response \*/}

\<RegulatorQueryUI

query=\"Show changes on 2024-11-15\"

responseTime=\"1.2s\"

activeFrom={12675}

activeTo={12870}

position={{ x: 1500, y: 400 }}

/\>

{/\* High-Risk Approval Modal \*/}

\<ApprovalModal

action=\"Switch to LLM-4.5\"

risk=\"HIGH\"

status=\"PENDING_APPROVAL\"

requiresNamedUser={true}

activeFrom={12915}

activeTo={13185}

position={{ x: 960, y: 300 }}

/\>

{/\* GDPR Atomic Delete \*/}

\<AtomicDeleteAnimation

targets={\[\'Documents\', \'Embeddings\', \'Query Logs\', \'Configs\'\]}

storageSystems={5}

apiCallTrigger={true}

activeFrom={13185}

activeTo={13380}

position={{ x: 960, y: 600 }}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\`\`\`tsx

// components/Scene8/AuditLogTable.tsx

export const AuditLogTable: React.FC\<{

eventTypes: number;

entries: Array\<{type: string; user: string; hash: string; timestamp:
string}\>;

lockedIcon: boolean;

activeFrom: number;

activeTo: number;

position: {x: number; y: number};

}\> = ({ eventTypes, entries, lockedIcon, activeFrom, activeTo, position
}) =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill style={{ left: position.x - 300, top: position.y - 150
}}\>

\<Container width={600} height={300} borderColor={COLORS.accent}
glow={false}\>

\<Text text={\`Immutable Audit Log (\${eventTypes} Event Types)\`}
style={TYPOGRAPHY.label} fill={COLORS.accent} position={{ x: 300, y: 30
}} /\>

{entries.map((entry, i) =\> (

\<Sequence key={i} from={activeFrom + i \* 45} durationInFrames={60}\>

\<LogRow

type={entry.type}

user={entry.user}

hash={entry.hash}

timestamp={entry.timestamp}

position={{ x: 50, y: 80 + i \* 50 }}

/\>

\</Sequence\>

))}

\<Badge text=\"Database-Enforced • Cannot Edit • Cannot Delete\"
color={COLORS.success} position={{ x: 300, y: 260 }} /\>

\</Container\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*8.3 MAIN SCENE COMPONENT & AUDIO CUES\*\*

\`\`\`tsx

// components/Scene8/SecurityAndGovernance.tsx

export const SecurityAndGovernance: React.FC = () =\> {

return (

\<AbsoluteFill style={{ backgroundColor: COLORS.bg }}\>

\<Sequence from={12001} durationInFrames={1500}\>

\<SecurityGovernance /\>

\</Sequence\>

\<Sequence from={12001} durationInFrames={1500}\>

\<Scene8TextSequence /\>

\</Sequence\>

\</AbsoluteFill\>

);

};

// audio/scene8-cues.ts

export const SCENE8_AUDIO = {

voiceover: { startFrame: 12001, endFrame: 13425, volume: 1 },

music: { track: \'compliance-trust.mp3\', startFrame: 12001, endFrame:
13500, volume: 0.3 },

sfx: \[

{ name: \'scanner-beep\', startFrame: 12200, volume: 0.6 },

{ name: \'log-write\', startFrame: 12390, volume: 0.4 },

{ name: \'modal-lock\', startFrame: 12915, volume: 0.7 },

{ name: \'atomic-delete\', startFrame: 13185, volume: 0.8 },

\]

};

\`\`\`

\-\--

\# \*\*9. SCENE 9: OBSERVABILITY AND MONITORING\*\*

\*\*Timecode:\*\* 7:30--8:20

\*\*Duration:\*\* 50 seconds

\*\*Frames:\*\* 13501--15000

\*\*Narration Word Count:\*\* \~140 words

\-\--

\### \*\*9.1 NARRATION SCRIPT (EXACT TEXT)\*\*

\`\`\`

\"Nothing happens inside AutoRAG Architect without being visible.

\[PAUSE: 1.5s\]

This is the control tower for enterprise AI.

\[PAUSE: 1.5s\]

Every agent execution --- every query, every evaluation, every
deployment --- emits structured logs to AWS CloudWatch. Five dedicated
log groups. Thousands of events per hour. Every one traceable back to a
single pipeline run.

\[PAUSE: 1s\]

AWS X-Ray maps the complete journey of every request across all nine
agents. You see exactly where time was spent. Exactly where something
failed.

\[PAUSE: 1.5s\]

Five CloudWatch alarms monitor the system continuously. Error rate.
Queue depth. Latency. Infrastructure load. And one signal that no other
platform tracks ---

\[PAUSE: 1s\]

Score drift.

The moment your AI quality begins to fall --- before any user notices
--- an alarm fires. The improvement loop activates.

\[PAUSE: 1.5s\]

MLflow records every experiment. Every variant. Every comparison. All
reproducible. All searchable.

\[PAUSE: 1s\]

Continuous orchestration. Complete visibility. Nothing hidden.

Enterprise AI operations --- at the scale it deserves.\"

\`\`\`

\*\*Precise Timing Breakdown:\*\*

\- 7:30--7:33 (13501--13590): \"Nothing happens inside\...\"

\- 7:33--7:34.5 (13590--13635): \[PAUSE\]

\- 7:34.5--7:39 (13635--13770): \"This is the control tower\...\"

\- 7:39--7:40.5 (13770--13815): \[PAUSE\]

\- 7:40.5--7:50 (13815--14100): \"Every agent execution\...\"

\- 7:50--7:51.5 (14100--14145): \[PAUSE\]

\- 7:51.5--7:59 (14145--14370): \"AWS X-Ray maps the complete
journey\...\"

\- 7:59--8:00.5 (14370--14415): \[PAUSE\]

\- 8:00.5--8:08 (14415--14640): \"Five CloudWatch alarms monitor the
system\...\"

\- 8:08--8:09 (14640--14670): \[PAUSE\]

\- 8:09--8:12 (14670--14760): \"Score drift.\"

\- 8:12--8:16 (14760--14880): \"The moment your AI quality begins to
fall\...\"

\- 8:16--8:17.5 (14880--14925): \[PAUSE\]

\- 8:17.5--8:20 (14925--15000): \"MLflow records every experiment\...\"

\-\--

\### \*\*9.2 VISUAL ELEMENTS\*\*

\`\`\`tsx

// components/Scene9/ObservabilityDashboard.tsx

export const ObservabilityDashboard: React.FC = () =\> {

return (

\<AbsoluteFill\>

{/\* Mission Control Dashboard \*/}

\<MissionControlFrame

expandFrom={13635}

expandTo={13770}

position={{ x: 960, y: 540 }}

/\>

{/\* CloudWatch Log Streams \*/}

\<LogStreamPanel

groups={5}

eventsPerHour=\"\~2,400\"

traceable={true}

activeFrom={13815}

activeTo={14145}

position={{ x: 300, y: 350 }}

/\>

{/\* AWS X-Ray Trace Visualization \*/}

\<XRayTrace

agents={9}

totalTimeSpent={true}

failureHighlight={true}

activeFrom={14145}

activeTo={14415}

position={{ x: 960, y: 400 }}

/\>

{/\* Five CloudWatch Alarms \*/}

\<AlarmPanel

alarms={\[

{ name: \'Error Rate\', status: \'OK\', threshold: \'0.1%\' },

{ name: \'Queue Depth\', status: \'OK\', threshold: \'\<50\' },

{ name: \'Latency\', status: \'OK\', threshold: \'\<200ms\' },

{ name: \'Infra Load\', status: \'OK\', threshold: \'\<75%\' },

{ name: \'SCORE DRIFT\', status: \'WARNING\', threshold: \'Δ \> -0.02\'
},

\]}

activeFrom={14415}

activeTo={14880}

position={{ x: 1500, y: 400 }}

/\>

{/\* Score Drift Pulse & Loop Activation \*/}

\<ScoreDriftAlarm

pulseFrom={14670}

loopActivateAt={14760}

position={{ x: 1500, y: 300 }}

/\>

{/\* MLflow Experiment Tracking \*/}

\<MLflowPanel

reproducible={true}

searchable={true}

activeFrom={14925}

activeTo={15000}

position={{ x: 960, y: 650 }}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*9.3 MAIN SCENE COMPONENT & AUDIO CUES\*\*

\`\`\`tsx

// components/Scene9/ObservabilityAndMonitoring.tsx

export const ObservabilityAndMonitoring: React.FC = () =\> (

\<AbsoluteFill style={{ backgroundColor: COLORS.bg }}\>

\<Sequence from={13501}
durationInFrames={1500}\>\<ObservabilityDashboard /\>\</Sequence\>

\<Sequence from={13501} durationInFrames={1500}\>\<Scene9TextSequence
/\>\</Sequence\>

\</AbsoluteFill\>

);

// audio/scene9-cues.ts

export const SCENE9_AUDIO = {

voiceover: { startFrame: 13501, endFrame: 14925, volume: 1 },

music: { track: \'monitoring-pulse.mp3\', startFrame: 13501, endFrame:
15000, volume: 0.35 },

sfx: \[

{ name: \'dashboard-expand\', startFrame: 13635, volume: 0.7 },

{ name: \'log-stream\', startFrame: 13815, volume: 0.4 },

{ name: \'trace-complete\', startFrame: 14145, volume: 0.6 },

{ name: \'alarm-trigger\', startFrame: 14670, volume: 0.8 },

{ name: \'loop-activate\', startFrame: 14760, volume: 0.7 },

\]

};

\`\`\`

\-\--

\# \*\*10. SCENE 10: LIVE PRODUCT EXPERIENCE\*\*

\*\*Timecode:\*\* 8:20--9:10

\*\*Duration:\*\* 50 seconds

\*\*Frames:\*\* 15001--16500

\*\*Narration Word Count:\*\* \~125 words

\-\--

\### \*\*10.1 NARRATION SCRIPT (EXACT TEXT)\*\*

\`\`\`

\"Here is what this looks like from the inside.

\[PAUSE: 1.5s\]

Six questions. That is all it takes to configure your entire AI
pipeline. Domain. Users. Query volume. Risk tolerance. Deployment
target. Alert preferences. Six questions --- and your system is ready to
build.

\[PAUSE: 1.5s\]

Watch the Ingestion workflow process documents in real time.
Classification. Chunking. Embedding. Indexing. The knowledge base
assembles itself.

\[PAUSE: 1.5s\]

The Evaluation Dashboard shows your Unified Score --- live --- for every
pipeline run. Drill into RAGAS signals. Review adversarial test results.
See exactly why a pipeline passed or failed.

\[PAUSE: 1.5s\]

The Improvement Console shows every variant the system generated. Every
score delta. Every approval. Every deployment decision --- with full
history.

\[PAUSE: 1.5s\]

From first document upload to production AI assistant ---

\[PAUSE: 2s\]

Under twenty minutes.

\[PAUSE: 1.5s\]

Then it runs itself.\"

\`\`\`

\*\*Precise Timing Breakdown:\*\*

\- 8:20--8:23 (15001--15090): \"Here is what this looks like from the
inside.\"

\- 8:23--8:24.5 (15090--15135): \[PAUSE\]

\- 8:24.5--8:28 (15135--15240): \"Six questions. That is all it
takes\...\"

\- 8:28--8:29.5 (15240--15285): \[PAUSE\]

\- 8:29.5--8:34 (15285--15420): \"Watch the Ingestion workflow
process\...\"

\- 8:34--8:35.5 (15420--15465): \[PAUSE\]

\- 8:35.5--8:41 (15465--15630): \"The Evaluation Dashboard shows your
Unified Score\...\"

\- 8:41--8:42.5 (15630--15675): \[PAUSE\]

\- 8:42.5--8:48 (15675--15840): \"The Improvement Console shows every
variant\...\"

\- 8:48--8:49.5 (15840--15885): \[PAUSE\]

\- 8:49.5--8:54 (15885--16020): \"From first document upload to
production AI assistant ---\"

\- 8:54--8:56 (16020--16080): \[PAUSE\]

\- 8:56--9:00 (16080--16200): \"Under twenty minutes.\"

\- 9:00--9:01.5 (16200--16245): \[PAUSE\]

\- 9:01.5--9:10 (16245--16500): \"Then it runs itself.\"

\-\--

\### \*\*10.2 VISUAL ELEMENTS\*\*

\`\`\`tsx

// components/Scene10/LiveProductExperience.tsx

export const LiveProductExperience: React.FC = () =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill\>

{/\* Wizard UI flies in \*/}

\<SixQuestionWizard

flyInFrom={15135}

flyInTo={15240}

position={{ x: 960, y: 540 }}

/\>

{/\* Real-time Ingestion Pipeline \*/}

\<IngestionRealtime

steps={\[\'Classification\', \'Chunking\', \'Embedding\',
\'Indexing\'\]}

speed={1.5}

activeFrom={15285}

activeTo={15465}

position={{ x: 400, y: 350 }}

/\>

{/\* Evaluation Dashboard Drill-Down \*/}

\<EvaluationDrilldown

unifiedScore={0.91}

ragasSignals={true}

adversarialResults={true}

activeFrom={15465}

activeTo={15675}

position={{ x: 960, y: 400 }}

/\>

{/\* Improvement Console (Fast Cuts) \*/}

\<ImprovementConsole

variants={\[

{ id: 1, delta: \'+0.04\', status: \'DEPLOYED\' },

{ id: 2, delta: \'+0.02\', status: \'APPROVED\' },

{ id: 3, delta: \'-0.01\', status: \'REJECTED\' },

\]}

fullHistory={true}

activeFrom={15675}

activeTo={15885}

position={{ x: 1500, y: 350 }}

/\>

{/\* \"Under 20 Minutes\" Badge \*/}

\<TimeBadge

time=\"\< 20 min\"

label=\"Upload → Production\"

glow={true}

activeFrom={16080}

activeTo={16245}

position={{ x: 960, y: 700 }}

/\>

{/\* \"Runs Itself\" Fade \*/}

\<RunsItselfOverlay

opacity={interpolate(frame, \[16245, 16500\], \[0, 1\])}

position={{ x: 960, y: 540 }}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*10.3 MAIN SCENE COMPONENT & AUDIO CUES\*\*

\`\`\`tsx

// components/Scene10/LiveProductExperience.tsx

export const LiveProductExperienceScene: React.FC = () =\> (

\<AbsoluteFill style={{ backgroundColor: COLORS.bg }}\>

\<Sequence from={15001} durationInFrames={1500}\>\<LiveProductExperience
/\>\</Sequence\>

\<Sequence from={15001} durationInFrames={1500}\>\<Scene10TextSequence
/\>\</Sequence\>

\</AbsoluteFill\>

);

// audio/scene10-cues.ts

export const SCENE10_AUDIO = {

voiceover: { startFrame: 15001, endFrame: 16245, volume: 1 },

music: { track: \'product-demo-upbeat.mp3\', startFrame: 15001,
endFrame: 16500, volume: 0.4 },

sfx: \[

{ name: \'wizard-next\', startFrame: 15135, volume: 0.5 },

{ name: \'pipeline-run\', startFrame: 15285, volume: 0.6 },

{ name: \'dashboard-drill\', startFrame: 15465, volume: 0.5 },

{ name: \'console-fast\', startFrame: 15675, volume: 0.6 },

{ name: \'time-badge\', startFrame: 16080, volume: 0.8 },

{ name: \'autonomy-hum\', startFrame: 16245, volume: 0.7 },

\]

};

\`\`\`

\-\--

\# \*\*11. SCENE 11: FINAL ENDING\*\*

\*\*Timecode:\*\* 9:10--10:00

\*\*Duration:\*\* 50 seconds

\*\*Frames:\*\* 16501--18000

\*\*Narration Word Count:\*\* \~140 words

\-\--

\### \*\*11.1 NARRATION SCRIPT (EXACT TEXT)\*\*

\`\`\`

\"Step back.

\[PAUSE: 1.5s\]

Look at what is running.

\[PAUSE: 1s\]

Nine autonomous agents. Continuous orchestration. Intelligent ingestion.
Four-stage retrieval reasoning. Three-layer quality evaluation.
Self-diagnosing. Self-improving. Self-deploying.

Operating across distributed cloud infrastructure. Secured for regulated
industries. Fully observable at every layer.

\[LONG PAUSE: 2s\]

Some companies will build AI tools.

\[PAUSE: 1s\]

They will build systems that work today and degrade quietly over time.
Systems that require engineers to maintain what should maintain itself.
Systems that cannot tell you --- with a single number --- whether they
are actually working.

\[PAUSE: 1.5s\]

Others will build something different.

\[PAUSE: 1s\]

Intelligent systems that evaluate their own quality. Diagnose their own
failures. Improve their own performance. And deploy their own fixes ---
safely, automatically, in production.

\[PAUSE: 1.5s\]

\"The future of enterprise AI is not prompting better. It is building
systems that improve themselves.\"

\[LONG PAUSE: 2s\]

AutoRAG Architect is built for that future.

\[PAUSE: 1s\]

Not just AI that works today.

\[PAUSE: 1s\]

AI that works reliably.

\[PAUSE: 1s\]

Forever.

\[PAUSE: 1.5s\]

Without your team having to babysit it.

\[LONG PAUSE: 2s\]

That future ---

\[PAUSE: 1s\]

Is ready now.\"

\`\`\`

\*\*Precise Timing Breakdown:\*\*

\- 9:10--9:12 (16501--16560): \"Step back.\"

\- 9:12--9:13.5 (16560--16605): \[PAUSE - camera pulls out\]

\- 9:13.5--9:16 (16605--16680): \"Look at what is running.\"

\- 9:16--9:17 (16680--16710): \[PAUSE\]

\- 9:17--9:26 (16710--16980): \"Nine autonomous agents. Continuous
orchestration\...\"

\- 9:26--9:28 (16980--17040): \[LONG PAUSE\]

\- 9:28--9:31 (17040--17130): \"Some companies will build AI tools.\"

\- 9:31--9:32 (17130--17160): \[PAUSE\]

\- 9:32--9:39 (17160--17370): \"They will build systems that work
today\...\"

\- 9:39--9:40.5 (17370--17415): \[PAUSE\]

\- 9:40.5--9:44 (17415--17520): \"Others will build something
different.\"

\- 9:44--9:45 (17520--17550): \[PAUSE\]

\- 9:45--9:51 (17550--17730): \"Intelligent systems that evaluate their
own quality\...\"

\- 9:51--9:52.5 (17730--17775): \[PAUSE\]

\- 9:52.5--9:57 (17775--17910): \"The future of enterprise AI is not
prompting better\...\"

\- 9:57--9:59 (17910--17970): \[LONG PAUSE\]

\- 9:59--10:00 (17970--18000): \"AutoRAG Architect is built for that
future\... That future --- Is ready now.\"

\*Note: Final sequence compressed slightly for cinematic pacing. All
pauses preserved.\*

\-\--

\### \*\*11.2 VISUAL ELEMENTS\*\*

\`\`\`tsx

// components/Scene11/FinalEnding.tsx

export const FinalEnding: React.FC = () =\> {

const frame = useCurrentFrame();

return (

\<AbsoluteFill\>

{/\* Camera Pull-Out: Entire Ecosystem \*/}

\<EcosystemPullOut

zoomFrom={1}

zoomTo={0.4}

from={16605}

to={16980}

position={{ x: 960, y: 540 }}

/\>

{/\* System Pulse (Slow) \*/}

\<SystemPulse

interval={90} // 3s

opacity={0.3}

activeFrom={16980}

activeTo={18000}

color={COLORS.primary}

/\>

{/\* Static vs Autonomous Comparison \*/}

\<ComparisonSplit

leftTitle=\"Traditional AI\"

leftPoints={\[\"Degrades\", \"Manual fixes\", \"Blind spots\"\]}

rightTitle=\"AutoRAG Architect\"

rightPoints={\[\"Self-healing\", \"Autonomous\", \"Unified Score\"\]}

activeFrom={17040}

activeTo={17550}

position={{ x: 960, y: 400 }}

/\>

{/\* Self-Improvement Highlights \*/}

\<HighlightSequence

items={\[

\"Evaluate own quality\",

\"Diagnose own failures\",

\"Improve own performance\",

\"Deploy own fixes\",

\]}

stagger={45}

activeFrom={17550}

activeTo={17730}

position={{ x: 960, y: 540 }}

/\>

{/\* Final Quote Reveal \*/}

\<QuoteReveal

text=\"The future of enterprise AI is not prompting better. It is
building systems that improve themselves.\"

revealFrom={17775}

revealTo={17910}

glow={COLORS.primary}

position={{ x: 960, y: 600 }}

/\>

{/\* \"Ready Now\" Final Screen \*/}

\<FinalScreen

title=\"AutoRAG Architect\"

subtitle=\"AI that works reliably. Forever.\"

cta=\"Is ready now.\"

fadeToBlackFrom={17970}

fadeToBlackTo={18000}

/\>

\</AbsoluteFill\>

);

};

\`\`\`

\-\--

\### \*\*11.3 MAIN SCENE COMPONENT & AUDIO CUES\*\*

\`\`\`tsx

// components/Scene11/FinalEnding.tsx

export const FinalEndingScene: React.FC = () =\> (

\<AbsoluteFill style={{ backgroundColor: COLORS.bg }}\>

\<Sequence from={16501} durationInFrames={1500}\>\<FinalEnding
/\>\</Sequence\>

\<Sequence from={16501} durationInFrames={1500}\>\<Scene11TextSequence
/\>\</Sequence\>

\</AbsoluteFill\>

);

// audio/scene11-cues.ts

export const SCENE11_AUDIO = {

voiceover: { startFrame: 16501, endFrame: 17970, volume: 1 },

music: {

track: \'cinematic-resolve.mp3\',

startFrame: 16501,

endFrame: 18000,

volume: 0.4,

fadeIn: 90,

crescendoAt: 17775,

fadeOut: 120

},

sfx: \[

{ name: \'ecosystem-pulse\', startFrame: 16980, volume: 0.5, loop: true
},

{ name: \'quote-reveal\', startFrame: 17775, volume: 0.7 },

{ name: \'final-cta\', startFrame: 17970, volume: 0.9 },

{ name: \'fade-out\', startFrame: 17985, volume: 0.6 },

\]

};

\`\`\`

\-\--

\## \*\*12. REMOTION COMPONENT LIBRARY (RECAP)\*\*

All scenes use these core reusable components. Place them in
\`src/components/\`:

\- \`CenteredText\`, \`FadeInUp\`, \`ScaleIn\`, \`Typewriter\`,
\`ExplosiveReveal\`, \`HighlightReveal\`

\- \`PipelineStage\`, \`AgentNode\`, \`ConnectionLines\`, \`DataFlow\`,
\`GlitchEffect\`

\- \`DashboardFrame\`, \`ScoreCircle\`, \`MetricBar\`, \`AlertBox\`,
\`Badge\`, \`Container\`

\- \`Sequence\` (native Remotion), \`AbsoluteFill\` (native Remotion),
\`useCurrentFrame\`, \`interpolate\`, \`spring\`

\*\*Best Practices for Remotion:\*\*

\- Always wrap animated elements in \`\<Sequence from={}
durationInFrames={}\>\`

\- Use \`interpolate(frame, \[start, end\], \[0, 1\])\` for smooth
transitions

\- Keep state calculations in \`useMemo\` or outside render if static

\- Use \`useVideoConfig()\` to access global \`fps\`, \`width\`,
\`height\`

\- Preload fonts via CSS \`@import\` or \`document.fonts.load()\`

\-\--

\## \*\*13. BUILD & EXPORT COMMANDS\*\*

\`\`\`bash

\# 1. Install dependencies

npm install remotion \@remotion/cli \@remotion/bundler \@remotion/lambda

\# 2. Render locally (Full HD)

npx remotion render src/Composition.tsx out/AutoRAG_Architect.mp4
\--codec h264 \--quality 100

\# 3. Render with audio track merged

npx remotion render src/Composition.tsx out/AutoRAG_Architect_Final.mp4
\\

\--audio-file audio/voiceover-master.mp3 \\

\--background-music audio/soundtrack.mp3 \\

\--mix-background-music 0.35 \\

\--mix-voiceover 1.0

\# 4. Cloud render (Lambda)

npx remotion lambda render src/Composition.tsx AutoRAG_Architect
\--codec h264 \--region us-east-1

\# 5. Verify frame accuracy

npx remotion still src/Composition.tsx frames/ \--frame-range 1-18000

\`\`\`

\-\--

\## \*\*14. DELIVERABLE CHECKLIST\*\*

\- \[ \] 18,000 frame Remotion composition (\`src/Composition.tsx\`)

\- \[ \] 11 Scene components (\`src/components/Scene1\`--\`Scene11\`)

\- \[ \] Design system & typography tokens (\`src/design-system.ts\`)

\- \[ \] Audio cue mapping (\`src/audio/\`)

\- \[ \] Voiceover sync markers (\`src/audio/voiceover-markers.json\`)

\- \[ \] Exported MP4 (1080p, 30fps, \~850MB)

\- \[ \] Audio stems (VO, SFX, Music separated)

\-\--
