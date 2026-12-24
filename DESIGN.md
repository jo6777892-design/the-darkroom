---
name: The Darkroom
description: An Arabic-first photography portfolio experienced from inside a film darkroom.
colors:
  room: "#120d0b"
  paper: "#f1e7d8"
  red: "#e6534a"
  muted: "#bcaaa0"
  ink: "#1b1410"
typography:
  display:
    fontFamily: "Reem Kufi Fun, Georgia, serif"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Noto Sans Arabic, system-ui, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.8
components:
  room-control:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    rounded: "0"
    padding: "0.45rem 0.7rem"
    height: "2.4rem"
  contact-frame:
    backgroundColor: "transparent"
    textColor: "{colors.paper}"
    rounded: "0"
    padding: "0.42rem"
---

# Design System: The Darkroom

## Overview

**Creative North Star: "The Darkroom"**

This is a room built around the slow arrival of an image. Near-black surfaces hold the visitor's attention while safelight red, warm paper, a clothesline, clips, and film perforations make the interface feel like photographic material rather than a site template.

Arabic is the default reading direction. English changes the page to left-to-right without changing the visual world. Photography and the visitor's path lead; controls remain quiet and legible. The only initial portfolio content that looks like photography is visibly marked as placeholder artwork.

**Key Characteristics:**
- Near-black room, warm fiber paper, restrained safelight red.
- Rectangular print edges, perforated film, visible clips, and grease-pencil circles.
- One expressive Arabic display face paired with a clean Arabic-capable body face.
- Motion depicts prints developing, but respects reduced-motion preferences.

## Colors

The palette uses a dark-room base, paper surfaces, and red as both the safelight and an interaction mark.

### Primary
- **Safelight red** (#e6534a): Grease-pencil hover/focus strokes, room indicators, and the most important small labels.

### Neutral
- **Darkroom** (#120d0b): Main room background.
- **Raised room** (#1b1310): Dialog and dark sections.
- **Warm fiber paper** (#f1e7d8): Prints, paper envelope, and primary text in the dark room.
- **Paper shadow** (#d8cbbb): Warm secondary paper tone.
- **Developer ink** (#1b1410): Text printed on paper.
- **Muted print** (#bcaaa0): Secondary copy on the dark surface; the light-room variant becomes #68564b.
- **Fixer red** (#9e302c): Red used on paper in the light-room variant.

### Named Rules
**The Light-Switch Rule.** “Lights on” changes the room to paper white and dark ink; it is a real theme change, not a red accent toggle.

## Typography

**Display Font:** Reem Kufi Fun (with Georgia and serif fallbacks)
**Body Font:** Noto Sans Arabic (with system-ui and sans-serif fallbacks)

**Character:** Display lettering brings a distinctive Arabic silhouette to names and section headings. Body text stays open and readable for controls, captions, and photo metadata. Google Fonts supplies the named faces when online; local fallbacks remain available.

### Hierarchy
- **Display** (500; responsive clamp; 1.1–1.18 line height): Photographer name and major section titles.
- **Title** (500; responsive clamp; 1.18 line height): Gallery and order-envelope headings.
- **Body** (400; 0.9rem; 1.8 line height): Supporting copy and descriptions.
- **Label** (600; 0.62rem; 1.5 line height; tracked): Darkroom indices and short material cues.

## Layout

- The opening uses a split composition at 720px and wider: a hanging portrait print and the photographer's name share the viewport. Below 720px they stack, with the print above the name.
- The contact sheet remains three film frames. At widths below 370px its controls and gutters tighten without changing the number of categories.
- Galleries scroll horizontally from 720px upward and stack vertically below it. Each print has its own clip and paper edge.
- The booking section pairs a short invitation with a lab-order envelope on wide screens; mobile uses one column.
- Keep horizontal scrolling inside the desktop print track, not on the page.

## Elevation & Depth

Paper lifts from the room through offset, soft shadows; clips cast small shadows where they hold a print. The red safelight is a broad radial wash behind the entry print, not a glowing button treatment. Avoid blur or glass as decorative chrome.

## Shapes

Prints, controls, frames, and the envelope use square corners and fine straight edges. The few circles belong to physical darkroom marks: the safelight indicator, the stamp, and the hand-drawn contact-sheet stroke.

## Components

- **Contact frame:** A numbered negative with a small image, category title, and a red grease-pencil loop on hover or keyboard focus.
- **Hanging print:** A warm paper border, top clip, and developing image; opens the native dialog.
- **Flip story:** The dialog's paper print turns to reveal place, date, and camera details.
- **Room controls:** Compact outlined lights and language controls in the top utility rail.
- **Lab order:** Paper envelope with a WhatsApp action; unavailable until a valid number is supplied.

## Do's and Don'ts

### Do:
- **Do** keep Arabic first and update both language values in `data.json`.
- **Do** use true image assets and accurate photo metadata when replacing placeholders.
- **Do** keep print development and transitions short and disable them for reduced-motion users.
- **Do** retain visible focus and high-contrast text on both room themes.

### Don't:
- **Don't** add invented client names, locations, dates, camera settings, awards, or testimonials.
- **Don't** replace the contact sheet, hanging prints, or order envelope with generic card grids.
- **Don't** add purple gradients, a centered two-button hero, or a static template-like gallery.
