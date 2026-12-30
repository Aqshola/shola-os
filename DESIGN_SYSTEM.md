# Shola OS — Design System

Single source of truth for UI tokens, layout density, components, and visual rules. Mirrored in Obsidian at `/home/sholauwu/aqshol-knowledge/Dokumentasi Aplikasi/Shola OS/04 - Design System.md`.

## 1. Visual Direction
- **Tone:** Nostalgic **Windows 98** desktop operating system aesthetic — crisp beveled borders, pixelated icons, classic system chrome.
- **Density:** Compact desktop-utility density faithful to `98.css`.
- **Primary Devices:** Responsive web (`desktop.webp` wallpaper above `480px`, `mobile.webp` at `<= 480px`).

## 2. Source of Truth
- **Figma:** —
- **UI Library / CSS:** `98.css` (`@import '98.css';` in `src/style/index.css`) plus custom CSS variables and component styles (`SplashScreen.css`, `ShutdownScreen.css`).
- **Icons & Media:** Classic `.ico`, `.png`, `.webp`, and `.svg` icons under `public/assets/icons/` rendered with `image-rendering: pixelated`.

## 3. Design Tokens
### Colors
Defined in `src/style/index.css` (`:root`) alongside `98.css` defaults:

| Token | Value | Usage |
| --- | --- | --- |
| `--win-teal` | `#008080` | Classic Windows 98 desktop accent |
| `--win-silver` | `#c0c0c0` | Window surfaces, taskbar, buttons, chrome |
| `--win-gray` | `#808080` | Borders, sunken panels, disabled/muted chrome |
| `--win-blue` | `#000080` | Active title bars, selected items, focus highlights |
| Text Primary | `#222` | Default body copy inside windows and dialogs |

### Typography
- **Font Family:** `'MS Sans Serif', 'Microsoft Sans Serif', Arial, sans-serif` (inherited from `:root` and `98.css`).
- **Resets:** `h1`–`h6` and `p` default to `margin: 0` in `src/style/index.css` to match `98.css` expectations.
- **Scale:** Rely on `98.css` window title bar, button, and body sizing rather than modern oversized web scales.

### Spacing, Radius & Elevation
- **Border Radius:** `0px` (sharp retro corners).
- **Elevation / Depth:** Classic 3D beveled borders provided by `98.css` (`.window`, `.window-body`, `.status-bar`, sunken fields) instead of soft drop shadows.
- **Rendering:** `image-rendering: pixelated` on `body` so desktop icons stay crisp.

## 4. Layout & Grid
- **Shell:** Full-viewport (`100vw × 100vh`, `overflow: hidden`) flex column inside `#root` for the desktop environment.
- **Wallpaper Breakpoint:**
  - Desktop (`> 480px`): `/assets/wallpaper/desktop.webp`
  - Mobile (`<= 480px`): `/assets/wallpaper/mobile.webp`
- **Window Management:** Draggable, focusable, maximizable, and minimizable windows rendered over the desktop canvas with a bottom taskbar and Start menu.
- **Standalone Routes:** `/blogs`, `/blog/:slug`, and `/blogs/:slug` render dedicated blog pages using the same retro styling without requiring the desktop shell.

## 5. Core Components & Required States
Always reuse `98.css` primitives and cover **default, hover, focus, active/pressed, disabled, loading, empty, and error** states:
- **Windows:** `.window`, `.title-bar`, `.title-bar-text`, `.title-bar-controls` (minimize, maximize, close), `.window-body`
- **Buttons:** Standard `98.css` beveled buttons; active/pressed inset state
- **Dialogs:** `src/apps/MessageBox.tsx` for alerts and confirmations
- **Inputs & Forms:** Sunken text inputs/textareas (e.g., Email & Notepad windows) with clear error/success feedback
- **Content Views:** `BlogPostView.tsx` & `BlogPostContent.tsx` (`@portabletext/solid`), `GamePlayerView.tsx` (`jsnes` canvas)
- **System Overlays:** `SplashScreen.tsx` and `ShutdownScreen.tsx`

## 6. Formatting & Localization
- **Language:** English UI chrome (casual personal portfolio tone in meta/content).
- **Meta & SEO:** OpenGraph and Twitter cards default to `https://shola.pro/` and are rewritten per blog post by `src/worker.ts` for crawlers.

## 7. Accessibility & Do / Don't Rules
- Maintain readable contrast on `#c0c0c0` surfaces and `#000080` title bars.
- Keep window controls labeled and keyboard-focusable.
- **Do:** Reuse `98.css` classes and existing CSS custom properties (`--win-teal`, `--win-silver`, `--win-gray`, `--win-blue`).
- **Do:** Keep icons crisp and test both desktop (`> 480px`) and mobile (`<= 480px`) layouts.
- **Don't:** Introduce modern rounded cards, glassmorphism, or drop-shadow UI kits that clash with Windows 98 chrome.
- **Don't:** Hardcode large page margins on headings/paragraphs without respecting `src/style/index.css` resets.
