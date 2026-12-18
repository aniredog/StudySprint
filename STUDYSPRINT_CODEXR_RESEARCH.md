# StudySprint — CodeXr UI Design & Motion Research

This document outlines the visual, lighting, glassmorphism, and motion techniques referenced from [CodeXr UI](https://codexrui.com/) and how they were adapted into an original, IAIB 2026–compliant **StudySprint** architecture.

---

## 1. Component Selection & Adaptation Table

| CodeXr Reference | URL | Techniques Adopted | Adapted for StudySprint | Not Copied |
| :--- | :--- | :--- | :--- | :--- |
| **Lamp Login v5** | `https://codexrui.com/components/lamp-login-v5` | Atmospheric radial lighting, subtle reveal timing, depth contrast | White-purple-blue cosmic cloud lighting (`LightField.tsx`), smooth blur-to-focus reveal | Login form layout, email/password fields, overhead lamp bar |
| **Liquid Glass Login** | `https://codexrui.com/components/liquid-glass-login` | Multi-layered frosted glass, pointer-responsive specular highlights, masked gradient borders | `GlassSurface.tsx` + `glass.css` (`backdrop-filter: blur(24px) saturate(160%)`, CSS `mask-composite` borders, pointer sheen & 3D tilt) | Authentication inputs, login branding |
| **Login Animation v5** | `https://codexrui.com/components/login-animation-v5` | Coordinated spring micro-interactions, hover lift, tactile press scale | `GlassButton.tsx` spring feedback, `EntryPathCard.tsx` hover elevation & edge glow | Auth state transitions |
| **Glassy Dashboard v57 & v31** | `https://codexrui.com/components/` | Layered translucent metric cards, dark-navy contrast, clean data hierarchy | `DashboardMetrics.tsx`, `SubjectChart.tsx`, `NeglectedSubjects.tsx`, `SmartAlerts.tsx` | Hardcoded demo numbers |
| **Glassy Sidebar v20** | `https://codexrui.com/components/` | Collapsible glass navigation rail, active pill highlight, responsive mobile tab strip | `GlassSidebar.tsx` (`Overview` / `Sessions` + `Preferences` / `Entry Screen`) | Multi-tenant account menus |
| **Liquid Glass Kit** | `https://codexrui.com/components/` | Reusable glass primitives (surfaces, buttons, inputs, modals) | `GlassSurface.tsx`, `GlassButton.tsx`, `GlassInput.tsx`, `ConfirmDialog.tsx`, `ToastNotification.tsx` | Generic SaaS copy |
| **Particle Animation** | `https://codexrui.com/components/` | Restrained starfield/particle depth without distracting clutter | `StarField.tsx` (20 subtle twinkling stars with `useSpatialParallax`) | Heavy canvas/WebGL loops |

---

## 2. Visual Design Specification

- **Space & Cloud Palette**:
  - Deep Space Black: `#04050B` / `#080A12`
  - Midnight Navy: `#0B1022` / `#101833`
  - Luminous White Space Clouds: `rgba(244, 245, 252, 0.12–0.20)` diffused radial plumes
  - Primary Violet: `#8878F5`
  - Electric / Icy Blue: `#77A8FF`
  - Typography: `#F4F5FC` primary, `#A6AEC0` muted cool grey (`Plus Jakarta Sans` + `JetBrains Mono`)
- **Frosted Glass Material**:
  - Translucent gradient surface (`rgba(255,255,255,0.085)` -> `rgba(12,17,34,0.42)`), `backdrop-filter: blur(24px) saturate(160%)`, masked `1px` illuminated border, top-edge inner reflection, and directional violet/blue side-edge filaments.

---

## 3. Animation & Interaction Specification

- **Opening Sequence (`useIntroSequence.ts`, `IntroSequence.tsx`, `LogoAssembly.tsx`)**:
  - Scene 01 (`0–0.38s`): Deep space & ambient cloud glow.
  - Scene 02 (`0.38–1.5s`): Four actual SVG logo segments enter from the four corners along 4-point curved trajectories with rotational correction and depth scaling.
  - Scene 03 (`1.5–2.2s`): Magnetic assembly snap, clipped diagonal light sweep, and violet-white-blue bloom.
  - Scene 04 (`2.2–2.85s`): `StudySprint` wordmark and `"Make every study session count."` reveal.
  - Scene 05 (`2.85–3.85s`): Smooth blur/scale transition into the Welcome / Entry screen.
  - Includes **Skip Intro**, persistent **Skip intro on return**, and `prefers-reduced-motion` support.
- **Zero-Rerender 3D Parallax (`useSpatialParallax.ts`)**:
  - Framer Motion `useMotionValue` + `useSpring` (`stiffness: 85, damping: 22`) driven by `requestAnimationFrame`-throttled `pointermove` events—shifting `StarField`, `SpatialRibbons`, `LightField`, and foreground layers at distinct depths without React re-renders.

---

## 4. Architecture & IAIB 2026 Compliance

- **Zero Authentication**: No login, signup, OTP, email, password, or external database.
- **Local Persistence (`src/services/storage.ts`)**: Versioned `localStorage` keys (`studysprint.preferences.v1`, `studysprint.sessions.v1`, `studysprint.intro.v1`) with strict runtime validation and corruption recovery.
- **Automated Verification**: Unit tests in `src/__tests__/studyStats.test.ts` (`vitest`), `eslint .`, `tsc -b && vite build`, and end-to-end browser QA.
