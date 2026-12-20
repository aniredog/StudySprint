# StudySprint — Visual User Guide

**Make every study session count.**

StudySprint is a personal study planner that runs completely in your browser with no accounts or sign-ups. Everything you log—study sessions, focus sprints, tasks, exams, topics, resources, and visual preferences—stays saved locally in your browser.

This guide walks through **every screen, tool, button, and where each control sits on the page** using screenshots from the app.

---

## Table of Contents

1. [Opening Animation & Welcome Screen](#1-opening-animation--welcome-screen)
2. [Initial Setup (Onboarding)](#2-initial-setup-onboarding)
3. [Workspace Layout: Sidebar, Header, Command Palette & Reminders](#3-workspace-layout-sidebar-header-command-palette--reminders)
4. [Overview Workspace & Grid Layout Editor](#4-overview-workspace--grid-layout-editor)
5. [Logging & Editing a Study Session](#5-logging--editing-a-study-session)
6. [How to Use This Repository](#6-how-to-use-this-repository)
7. [Focus Timer & Immersive Mode](#7-focus-timer--immersive-mode)
8. [Tasks & Calendar / Exams & Smart Scheduler](#8-tasks--calendar--exams--smart-scheduler)
9. [Subjects & Topic Mastery](#9-subjects--topic-mastery)
10. [Analytics & Learning Reports](#10-analytics--learning-reports)
11. [Session History & Exports](#11-session-history--exports)
12. [Goals & Insights](#12-goals--insights)
13. [Study Resources Library](#13-study-resources-library)
14. [Focus Shield & Companion Extension](#14-focus-shield--companion-extension)
15. [YouTube Study](#15-youtube-study)
16. [Settings, Themes, Backups & Preferences](#16-settings-themes-backups--preferences)
17. [Team, Contributing & AI Disclosure](#17-team-contributing--ai-disclosure)

---

## 1. Opening Animation & Welcome Screen

### Opening Animation

![Opening animation with Skip Intro button](docs/images/01-intro-skip.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Skip Intro** | Bottom-right corner | Skips the emblem assembly animation and jumps straight to the Welcome screen. |

### Welcome & Entry Screen

![Welcome screen showing Get Started, Continue, Explore Demo Data, and Replay](docs/images/02-welcome-screen.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Get Started** | Bottom of the left card (**New Student**) | Opens the first-time setup wizard to enter your name, pick an avatar, choose subjects, and set a weekly hour target. |
| **Continue** | Bottom of the right card (**Returning Student**) | Opens your saved study workspace directly. The pill badge in the top-right corner of this card shows your saved name/goal (or `No local profile yet`). |
| **Explore Demo Data** | Centered pill button below the two cards | Launches an isolated sample workspace with realistic demo sessions so you can test every chart and tool without touching your real saved data. |
| **Replay opening animation** | Centered text button next to **Explore Demo Data** | Replays the opening animation from the beginning. |

---

## 2. Initial Setup (Onboarding)

### Step 1 — Personalize Your Study Space

![Onboarding personalize screen](docs/images/03-onboarding-personalize.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Welcome** breadcrumb link | Top-right of the setup card | Returns to the Welcome screen without saving changes. |
| **Display name** input | Top field inside the card | Optional name displayed in your dashboard header and sidebar profile. |
| **Choose your avatar** presets | Row of 6 icon tiles below Display name | Selects one of six built-in geometric avatars, shown immediately in the preview tile on the left. |
| **Upload custom photo** / **Remove photo** | Directly below the avatar tiles | Lets you pick a PNG, JPG, or WebP image (up to 512 KB) from your device as your profile picture. |
| **Subjects to track** chips | 3-column grid in the middle | Click any subject chip to select or deselect it. |
| **Add another subject…** + **Add** | Below the subject chips | Type a custom subject name and click **Add** (or press `Enter`) to include your own subjects. |
| **Weekly study-hours dial** | Bottom-left circular ring | Drag the white handle clockwise around the dial to set a weekly target from **1 to 80 hours** (each full turn adds 12 hours). |
| **Reset** | Top-right of the **Weekly study-hours dial** row | Resets the weekly target back to the default **15 hours**. |
| **`-` / `+` Hour Stepper & Input** | To the right of the circular dial | Steps your weekly goal up or down by 1 hour, or lets you type a number directly. |
| **`10h` / `15h` / `24h` / `36h`** chips | Below the hour stepper | One-click presets for common weekly targets. |
| **Back** | Bottom-left of the card | Goes back to the Welcome screen. |
| **Continue** | Bottom-right of the card | Saves your profile locally and advances to the Ready summary screen. |
| **Replay opening animation** | Centered below the setup card | Replays the opening intro sequence. |

### Step 2 — Ready Summary

![Onboarding ready summary](docs/images/04-onboarding-ready.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Open Study Planner** | Bottom-left primary button | Enters the main dashboard workspace. |
| **Edit** | Bottom-center secondary button | Returns to the Personalize form to adjust your name, subjects, or goal. |
| **Reset** (circular arrow icon) | Bottom-right icon button | Clears saved setup data and returns to the Welcome screen. |

---

## 3. Workspace Layout: Sidebar, Header, Command Palette & Reminders

### Desktop Overview & Placement Map

![Full desktop dashboard overview](docs/images/05-dashboard-overview.png)

### Left Navigation Sidebar

![Left sidebar navigation rail](docs/images/06-sidebar-placement.png)

| Button | Placement | What It Does |
| :--- | :--- | :--- |
| **Collapse / Expand (`<` / `>`)** | Top-right of the sidebar header | Shrinks the sidebar to an icon-only rail (or expands it back out). |
| **Overview** | 1st nav item | Main summary dashboard with alerts, key metrics, charts, and customizable widgets. |
| **Focus Timer** | 2nd nav item | Rotary focus timer with breaks, ambient audio, and fullscreen immersive mode. |
| **Tasks & Calendar** | 3rd nav item | Study to-do list, monthly study calendar, exam countdowns, and smart weekly timetable. |
| **Subjects** | 4th nav item | Subject breakdown cards and chapter-by-chapter Topic Mastery Tracker. |
| **Analytics** | 5th nav item | Interactive time-range charts, daily/confidence trends, and printable reports. |
| **Sessions** | 6th nav item | Full searchable, filterable session log with Timeline mode, CSV export, and bulk delete. |
| **Goals & Insights** | 7th nav item | Interactive weekly goal dial, pacing forecast, per-subject hour goals, and neglected subjects. |
| **Resources** | 8th nav item | Personal study library for websites, video lectures, and quick notes. |
| **Focus Shield** | 9th nav item | Website blocklist, allowlist, strict-mode toggles, schedule blocks, and extension health monitor. |
| **YouTube Study** | 10th nav item | Distraction-reduced lecture player (`youtube-nocookie.com`) with an allowlisted lecture queue. |
| **Settings** | 11th nav item | Appearance themes, glass/background effects, accessibility, and JSON backup/restore. |
| **Preferences** | Lower sidebar section (below profile) | Opens a quick modal to update name, tracked subjects, weekly goal, intro skip, or reset data. |
| **Entry Screen** | Bottom of the sidebar | Returns to the Welcome & Entry selection screen. |

### Mobile Navigation Bar & More Drawer

![Mobile dashboard view with bottom navigation and More drawer](docs/images/23-mobile-view.png)

On phones and narrow screens, navigation moves to a fixed bottom bar containing **Home**, **Timer**, **Tasks**, **Sessions**, and a **More** button (bottom-right) that opens a 2-column drawer with **Subjects**, **Analytics**, **Goals & Insights**, **Resources**, **Settings**, **Preferences**, and **Entry Screen**. Quick **Preferences** and **Entry Screen** icon buttons also sit in the mobile top header card.

### Top Header Toolbar

![Top header toolbar buttons](docs/images/07-header-toolbar.png)

| Button | Placement | What It Does |
| :--- | :--- | :--- |
| **Ctrl+K** | Top-right bar (1st button) | Opens the quick Command Palette (also triggered by pressing `Ctrl+K` or `Cmd+K` anywhere). |
| **+ Log Session** | Top-right bar (primary violet button) | Opens the **Log Study Session** modal from any workspace tab. |
| **Focus Timer** | Top-right bar (3rd button) | Jumps directly to the Focus Timer view. |
| **Edit Layout** / **Save Layout** | Top-right bar (visible on **Overview**) | Toggles Overview widget grid customization mode and saves your arrangement. |

### Command Palette (`Ctrl+K`)

![Command palette overlay](docs/images/08-command-palette.png)

Type in the top search box to filter commands, then click any row to log a new study session or jump straight to any section. Click outside or press `Esc` to close.

### Demo Mode Banner

![Demo mode banner with Exit Demo Mode button](docs/images/24-demo-banner.png)

When previewing sample data, an amber banner appears directly below the top header. Click **Exit Demo Mode** on the right side of the banner to return to your own workspace.

### Floating Reminders & Notification Center

![Expanded reminders tray in bottom-right corner](docs/images/10-reminders-tray.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Drag Handle (6 dots)** | Left side of the floating **Reminders** pill | Drag to reposition the Reminders pill anywhere on screen. |
| **Reminders (`N`)** button | Floating corner pill (bottom-right by default; configurable in **Settings**) | Expands or collapses the Notification Center panel. |
| **Clear all** | Top-right of the expanded panel | Dismisses active alerts and clears toast history. |
| **Snooze 1h** | Bottom-left of each alert card | Hides that reminder for 1 hour. |
| **Dismiss (`X`)** | Top-right of each alert card or toast | Dismisses that individual notification. |

---

## 4. Overview Workspace & Grid Layout Editor

The **Overview** page displays:
- **Smart Alerts**: Dynamic reminders for neglected subjects (3+ days inactive) and weekly goal progress.
- **4 Metric Cards**: **Today** (plus study streak), **Last 7 Days**, **Weekly Goal** (progress bar + remaining time, or a **Set a weekly study-hours goal →** link when unconfigured), and **Weakest Subject** (lowest average confidence).
- **Dashboard Intelligence**: Automatic consistency score and weekly comparisons.
- **Study Time by Subject**: Bar chart with hover tooltips (plus **Log First Session** and **Explore Demo Data** buttons when empty).
- **Momentum & Milestones**: Motivational summary and four achievement badges (**First Sprint**, **3-Day Streak**, **5h Weekly**, **Goal Met**).

![Momentum and Milestones widget](docs/images/25-momentum-milestones.png)

- **Saved Study Sessions**, **Neglected Subjects** (each with a **+ Log** button), and **Study Resources & Quick Links** widgets.
- **Replay opening animation**: Subtle button at the bottom-right footer of the page.

### Customizing the Overview Layout

![Edit Layout toolbar and per-widget controls](docs/images/09-edit-layout-toolbar.png)

Clicking **Edit Layout** in the top header opens the **Layout Presets & Widget Grid** toolbar and adds a control bar above every card:

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Pro 2-Col / Bento 3-Col / Split Focus / Full Stack** | Left group inside the Edit Layout toolbar | Applies preset grid column layouts across all widgets. |
| **Balanced / Focus / Analytics** | Middle group inside the toolbar | Shows or hides curated sets of widgets for different workflows. |
| **Reset** | Right side of the toolbar | Restores the default **Balanced** layout. |
| **Restore [Widget]** chips | Second row inside the toolbar (appears when a card is hidden) | Un-hides any widget you previously turned off. |
| **Drag Handle / `↑` / `↓`** | Top-left and top-right of each widget frame | Drag cards or click up/down arrows to reorder widgets. |
| **`Full` / `1/2` / `1/3`** button | Top-right of each widget frame | Cycles the card's grid column width. |
| **Hide (eye-off icon)** | Far top-right of each widget frame | Hides that widget from Overview (restorable anytime from the toolbar). |

---

## 5. Logging & Editing a Study Session

![Log Study Session modal](docs/images/11-log-session-modal.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Close (`X`)** | Top-right of the modal | Closes the form without saving. |
| **Date** & **Subject** | Top row | Choose the calendar date and pick a subject (or select **`+ Custom subject…`** to type a new one). |
| **`30m` / `45m` / `60m` / `90m`** chips | Top-right of the **Duration** row | Fills common session durations in one click, or type any value (`1–1440`) below. |
| **Confidence rating (`1–5`)** | 5-button row in the middle | Records how confident you felt during the session (`Struggling` to `Mastered`). |
| **Session notes** | Below confidence rating | Optional short note on what you studied. |
| **Session type**, **Planned (min)**, **Difficulty (1–5)** | 3-column row | Optional metadata for categorizing revision, practice, lectures, reading, or mock tests. |
| **Tags** (`Important`, `Revision`, `Exam Prep`, `Weak Topic`) | Chip row below metadata | Toggle tags to organize sessions. |
| **Learning outcomes** | Text input below tags | Optional key takeaway or formula mastered. |
| **+ Image / PDF**, **+ Link / Video**, **+ Note** | Inside the **Study Resources** box | Attaches local images/PDFs (up to 400 KB), external URLs, or formula notes to the session. |
| **Cancel** / **Save Session** | Bottom-right of the modal | Discards changes or saves the session and immediately updates all dashboard stats. |

---

## 6. How to Use This Repository

### Prerequisites

- **Git**
- **Node.js 18+** (includes `npm`)

### Clone & Run in One Command

1. **Clone the repository** and enter the project folder:

   ```bash
   git clone https://github.com/aniredog/StudySprint.git
   cd StudySprint
   ```

2. **Install dependencies and start the app** with a single command:

   ```bash
   npm install && npm start
   ```

3. Open the local URL shown in your terminal (typically `http://localhost:5173`) in your browser.

---

## 7. Focus Timer & Immersive Mode

![Focus Timer workspace](docs/images/12-focus-timer.png)

### Left Card — Rotary Chronometer & Primary Controls

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Focus / Short Break / Long Break** tabs | Top center of the timer card | Switches between focus sprints and break modes. |
| **Rotary Dial Handle** | White/violet dot on the circular ring | Drag around the dial (when paused/stopped) to set minutes directly. |
| **Start Sprint / Pause / Resume** | Bottom-left primary button | Starts, pauses, or resumes the countdown. Completed focus sprints are logged automatically to your history. |
| **Stop** | Bottom-center button | Stops and resets the current timer back to its starting duration (abandoned runs are not logged). |
| **Immersive** | Bottom-right button | Opens distraction-free fullscreen mode. |

### Right Card — Timer Customization Panel

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Mute / Unmute Sound** (speaker icon) | Top-right of the customization card | Toggles completion melodies and ambient soundscapes. |
| **Session name** | Top text field | Names the current focus sprint (saved in the session log when completed). |
| **Subject** & **Post-sprint confidence** | Two dropdowns below Session name | Chooses which subject gets credited and what confidence rating (`1–5`) is recorded on completion. |
| **Focus (m)** / **Short (m)** / **Long (m)** steppers | 3-column `-` / `+` row | Adjusts focus (`5–120m`), short break (`1–30m`), and long break (`5–60m`) lengths. |
| **Focus rounds (cycle)** stepper | Left side of the cycle row | Sets how many focus rounds run before a long break (`1–8`). |
| **Auto-start breaks** switch | Right side of the cycle row | Automatically starts break timers when a sprint finishes. |
| **Quick Presets (Focus)** (`15m`–`90m`) | 5-button row | Sets the focus duration in one click. |
| **Ambient soundscape** (`Mute`, `Space`, `Rain`, `Library`, `Forest`) | 5-button row | Plays generated ambient audio while the timer is running. |
| **Timer appearance** (`Orbital`, `Minimal`, `Nebula`) | 3-button row | Changes the dial ring style and backdrop glow. |
| **Focus Insights** box | Bottom of the panel | Shows total completed sprints/time and keyboard shortcuts (`Space` start/pause, `R` reset, `F` toggle immersive mode). |

### Immersive Focus Mode

![Immersive fullscreen focus mode](docs/images/13-focus-immersive.png)

Shows only the mode tabs, dial, **Start Sprint / Pause**, **Stop**, and **Exit Focus** buttons. Press `Esc` or click **Exit Focus** to return.

---

## 8. Tasks & Calendar / Exams & Smart Scheduler

Switch between the two planning tools using the **Tasks & Calendar** and **Exams & Smart Scheduler** tabs at the top-left of the page.

### Tasks & Calendar Tab

![Tasks and Monthly Study Calendar view](docs/images/14-tasks-calendar.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Task title**, **Subject**, **Due date**, **Priority**, **Add Task** | Top of the left **Tasks & Deadlines** panel | Creates a study task with subject tag, optional due date, and priority (`Low`, `Medium`, `High`). |
| **All / Active / Completed** tabs | Middle of the Tasks panel | Filters your task list by completion status. |
| **Check Circle** / **Trash Icon** | Left and right edges of each task row | Marks a task complete (with chime) or deletes it. |
| **`<` / `Today` / `>`** buttons | Top-right of the **Calendar** panel | Steps backward/forward by month or jumps back to today. |
| **Calendar Day Cells** | 7-column month grid | Displays logged study minutes and amber dots for due tasks; click any day to inspect its agenda below. |
| **+ Log Session** | Top-right of the **Selected Date** box (bottom of Calendar) | Opens the session modal pre-filled with that calendar date. |

### Exams & Smart Scheduler Tab

![Exams Command Centre and Smart Scheduler view](docs/images/15-exams-scheduler.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Exam title**, **Subject**, **Date**, **Target score**, **`+`** button | Top row of **Exam Command Centre** | Adds an upcoming exam with live days-left countdown and automatic syllabus mastery percentage. |
| **Trash Icon** | Top-right of each exam card | Deletes the exam entry. |
| **Hrs/day** `-` / `+` stepper & **Generate Timetable** | Top-right of **Smart Study Scheduler** | Builds a weekly study block schedule based on your tracked subjects, exams, and daily available hours. |
| **Trash Icon** (on schedule block) | Top-right of each timetable card | Removes an individual scheduled block. |

---

## 9. Subjects & Topic Mastery

![Subject Breakdown and Topic Mastery Tracker](docs/images/16-subjects-mastery.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Expand / Collapse Chevron** | Top-right of each subject card | Expands the card to show Last 7 days total, Week-over-week change, last study date, and a quick **+ Log** button for that subject. |
| **Subject / Chapter / Topic name** + **+ Add** | Top of **Topic Mastery Tracker** | Adds a syllabus chapter/topic to track mastery percentage. |
| **Subject Filter Chips** (`All subjects`, …) | Below the Add Topic form | Filters the topic list and recalculates the mastery badge (`% mastered`) for that subject. |
| **Status** & **Confidence (`1/5–5/5`)** dropdowns + **Trash** | Right side of each topic row | Updates topic status (`Not started`, `Learning`, `Practising`, `Revision needed`, `Completed`), confidence rating, or deletes the topic. |

---

## 10. Analytics & Learning Reports

![Analytics charts and Learning Reports card](docs/images/17-analytics-reports.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **7D / 14D / 30D / All Time** pills | Top-right of the **Study Analytics** header | Adjusts the time window for the **Study Time by Subject** bar chart, **Daily Study Trend** area chart, and **Confidence Trend** line chart. |
| **Print / Save PDF** | Top-right of the **Learning Reports** card (bottom) | Opens your browser print/PDF dialog to export a weekly summary. |

---

## 11. Session History & Exports

![Saved Study Sessions list, filters, and bulk actions](docs/images/18-sessions-history.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **List / Timeline** toggle | Top-right toolbar (leftmost switch) | Switches between detailed interactive session cards and a chronological vertical timeline. |
| **CSV** | Top-right toolbar | Downloads the currently filtered sessions as a CSV spreadsheet. |
| **Delete (`N`)** | Top-right toolbar (appears when checkboxes are selected) | Bulk-deletes all checked sessions. |
| **+ Add Session** | Top-right toolbar (primary button) | Opens the modal to log a new study session. |
| **Search**, **All subjects**, **All confidence**, **All dates** | Filter bar below the header | Filters sessions by text, subject, confidence level, or date range (including **From / To** custom dates). |
| **Row Checkbox** | Left edge of each session card | Selects sessions for bulk deletion. |
| **Attachments Pill (`📎 N`)** | Inside session badges (when attachments exist) | Expands or collapses attached notes, links, videos, images, and PDFs. |
| **Duplicate** / **Edit** / **Delete** | Right side of each session card | Duplicates a session to today's date, edits its fields, or deletes it after confirmation. |

---

## 12. Goals & Insights

![Goals, circular goal dial, per-subject targets, and neglected subjects](docs/images/19-goals-insights.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Weekly study-hours dial** + **Reset** + `-`/`+` + Presets + **Save Weekly Goal** | Left **Weekly Study-Hours Goal** card | Adjusts your 1–80 hour rolling 7-day target and saves it. |
| **Data-Driven Study Insights** & **Goal Forecast** | Right card | Shows actionable recommendations and whether your current daily pace is **On Track** or **Needs Pace Boost**. |
| **Subject Weekly Hour Goals** steppers + **Save Subject Goals** | Middle wide card | Sets individual weekly hour targets (`0–40h`) for each subject. |
| **+ Log** (on **Neglected Subjects**) | Bottom card | Quickly logs a new session for any subject you haven't studied in 3+ days. |

---

## 13. Study Resources Library

![Resources library with Add Resource form open](docs/images/20-resources.png)

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **+ Add Resource** / **Close Form** | Top-right of the **Study Resources** header | Toggles the inline form to add a website link, video lecture, or quick note. |
| **Cancel** / **Save Resource** | Bottom-right of the inline add form | Discards or saves the new resource card. |
| **Search**, **All subjects**, **All types** | Filter bar above the resource grid | Filters saved resources by keyword, subject, or type (`Websites`, `Videos`, `Notes`). |
| **Open link / Open video** & **Trash Icon** | Bottom-left and bottom-right of each card | Opens saved URLs in a new tab or deletes the resource. |

---

## 14. Focus Shield & Companion Extension

The **Focus Shield** view manages distraction blocking rules during study sprints and syncs with the optional Chrome/Edge Manifest V3 extension in `extension/`:

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Shield on Focus** / **Strict Lock** / **Allowlist Only** switches | Top 3-column grid inside **Focus Shield** | Enables blocking during active sprints, locks rules during focus, or restricts access strictly to allowlisted sites. |
| **Blocked Sites** input + **Add** / quick preset chips / row switch & trash | Middle-left card | Adds domains to block, toggles individual rules on/off, or removes them. |
| **Allowed Study Sites** input + **Add** / quick preset chips / trash | Middle-right card | Adds study domains that remain accessible even when strict blocking is active. |
| **Scheduled Study Blocks** form + **Add Block** / row switch & trash | Lower card | Creates recurring weekly study blocks that automatically activate the shield. |
| **Sync & Check Health** / **Reset Pairing** | **Extension Health Monitor** card | Verifies the connection with the companion browser extension or resets the pairing token. |

### Loading the Companion Browser Extension (Optional)

1. Open `chrome://extensions` (or `edge://extensions`) in your browser.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `extension/` folder from this repository.
4. Open StudySprint, go to **Focus Shield**, and click **Sync & Check Health**.

---

## 15. YouTube Study

The **YouTube Study** view provides a distraction-reduced lecture player using `youtube-nocookie.com` without the YouTube homepage feed or Shorts shelf:

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Lecture Player** & **Open in New Tab** / **Mark Watched** | Left main player card | Plays the selected allowlisted lecture and tracks watched status. |
| **Add Lecture URL** form + **Add Lecture** | Right panel top | Adds a YouTube video URL and title to your study queue. |
| **Lecture Queue** item & **Trash** icon | Right panel list | Switches the active lecture in the player or removes it from the queue. |

---

## 16. Settings, Themes, Backups & Preferences

### Full Settings Workspace

![Settings page with theme, glass effects, layout, accessibility, and JSON backup controls](docs/images/21-settings.png)

| Panel & Controls | Placement | What It Does |
| :--- | :--- | :--- |
| **Display Name & Avatar** | Top full-width card | Updates your display name, preset avatar, or custom uploaded photo. |
| **Appearance Theme** (`Midnight Space`, `Purple Nebula`, `Minimal Dark`, `Light Frosted`, `System`) | Middle-left card | Switches the global color theme immediately. |
| **Atmosphere & Glass Effects** (**Nebula Intensity**, **Glass Blur**, **3D Pointer Parallax** switch) | Middle-right card | Tunes background brightness, card blur radius, and pointer parallax motion. |
| **Dashboard Layout & Notifications** (**Balanced / Focus / Analytics**, **Notification Corner** 4 buttons, **UI & Notification Sounds** switch) | Bottom-left card | Applies Overview layout presets, picks which screen corner holds Reminders, and toggles UI sound chimes. |
| **Accessibility** (**High Contrast** switch, **Minimal Motion Mode** switch, **Text Size** `SM / MD / LG`) | Bottom-right card | Enhances contrast, minimizes animations, and scales interface text size. |
| **Data Portability & Local Backup** (**Export Backup** & **Import Backup**) | Bottom full-width card | Exports all StudySprint data (sessions, tasks, topics, exams, resources, layout, and preferences) to a single JSON file, or restores from a saved JSON backup. |

### Quick Preferences Modal

![Preferences modal opened from sidebar](docs/images/22-preferences-modal.png)

Opened from **Preferences** in the sidebar (or the sliders icon in the mobile header):

| Control | Placement | What It Does |
| :--- | :--- | :--- |
| **Display name**, **Subjects to track**, **Weekly study-hours goal** | Top and middle sections | Quickly edit your tracked subjects, custom subjects, and weekly hour target. |
| **Skip intro animation on return** switch | Above the bottom footer | Skips the opening animation on future visits when a profile is already saved. |
| **Reset all local data** | Bottom-left red button | Prompts for confirmation, then clears all saved local data and returns to the Welcome screen. |
| **Cancel** / **Save Preferences** | Bottom-right | Closes without saving or applies all updates. |

---

## 17. Team, Contributing & AI Disclosure

### Project Team

| Role | Contributor | Responsibilities |
| :--- | :--- | :--- |
| **Creator & Maintainer** | [@aniredog](https://github.com/aniredog) | Product vision, architecture, feature design, review, and maintenance |
| **AI Development Assistant** | Antigravity (Google Gemini) | Refactoring, documentation, and debugging assistance under maintainer direction |

### AI-Assisted Development Disclosure

StudySprint was developed with the assistance of **Antigravity** (powered by **Google Gemini**). All architecture decisions, feature specifications, UI/UX direction, and final code reviews were directed and approved by the human maintainer.

### Contributing

Contributions, bug reports, and feature suggestions are welcome:

1. Fork the repository (`https://github.com/aniredog/StudySprint`).
2. Create a feature branch (`git checkout -b feature/your-feature`).
3. Run checks before committing (`npm run lint`, `npm test`, and `npm run build`).
4. Open a Pull Request describing your changes.
