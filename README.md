# OrmaPrint 📸
### *Print. Preserve. Remember.*

A premium, high-fidelity single-page web application to generate beautiful, vintage polaroid-style photos, custom arrange them on A3 or A4 print layouts, and download them as a print-ready PDF with cutting guides.

Designed for perfect physical cut-outs and tactile memory albums.

---

## 💡 Why OrmaPrint?

OrmaPrint started from a problem I kept facing during college events. Every time I needed Polaroid prints, I would spend hours arranging photos manually in Photoshop or trying different mobile apps to get the layout right. After doing this repeatedly for multiple events, I realized I was solving the same problem again and again. Instead of continuing the manual work, I decided to build a tool that could do it for me. 

That idea became OrmaPrint—a website that automatically generates printable Polaroid sheets in seconds. Now, with more events ahead, I don't have to worry about designing layouts from scratch anymore; I simply open OrmaPrint and get the job done.

---

## 🌟 Premium Features

- **High-Fidelity Canvas Rendering:** Custom canvas pipeline generating individual polaroids at a high-res density of **1039 × 1262 px** for print.
- **Neo-Brutalist Zine Theme:** An interesting, high-contrast light theme using tactile paper backgrounds, terracotta and mustard accents, thick solid borders, and flat offset shadows for an artistic feel.
- **Interactive Drag & Drop Sorting:** natively reorder polaroids on the layout sheet using native HTML5 drag-and-drop mechanics.
- **Advanced Individual Photo Editor:** 
  - **Live Crop Alignment:** Use range sliders to adjust square cropping offset on wide/tall photos in real time.
  - **Clockwise Rotation:** Instant 90° / 180° / 270° orientation rotation.
  - **Cursive Handwritten Captions:** Add custom text captions choosing between elegant cursive styles like *Caveat*, *Satisfy*, *Architects Daughter*, and *Playpen Sans*.
- **Flexible Print Layouts:**
  - **A3 Landscape Sheet:** 7x4 Grid (fits 28 polaroids per page).
  - **A4 Landscape Sheets:** 3x3 Grid (9 polaroids) or 4x2 Grid (8 polaroids).
- **Multi-page PDF Exporter:** Automatically compiles polaroids across multiple printable PDF pages if the image list exceeds a single sheet capacity.
- **Dashed Cutting Guides:** Toggle lightweight dashed cutting lines between cards to guide physical scissors/craft-knife cutting perfectly.
- **Sample Photography Pre-loader:** Test drive the generator instantly by loading a pre-curated set of beautiful, high-quality scenic sample images.

---

## 📁 Project Structure

```
Polaroid_generator/
├── index.html        # Modern Glassmorphic UI Dashboard structure
├── style.css         # Custom responsive dark CSS design system
├── app.js            # Advanced OOP state manager, canvas renderer & PDF exporter
├── README.md         # Full project documentation & guidelines
└── .git/             # Version control folder
```

---

## 🚀 Quick Start / Local Development

Since the app is built using vanilla HTML5, CSS3, and JavaScript, it has **zero external dependencies** and does not require complex compilation!

### Option 1: Instant Launch
Simply open `index.html` directly in any web browser of your choice.

### Option 2: Live Server Development
If you prefer running a local server to develop and watch changes:
1. Initialize a simple Node package:
   ```bash
   npm init -y
   ```
2. Install Vite or Live-Server for hot reloading:
   ```bash
   npm install --save-dev vite
   ```
3. Run the development server:
   ```bash
   npx vite
   ```

---

## 🛠️ Technology Stack

- **Core Logic:** Vanilla JavaScript (ES6+), Canvas API, HTML5 File & Drag & Drop APIs.
- **Styling:** Custom Vanilla CSS3, Grid, Flexbox, custom variables, keyframe animations, glassmorphism.
- **DPI PDF Exporting:** [jsPDF Library](https://github.com/parallax/jsPDF) loaded via secure CDN.
- **Icons & Fonts:** FontAwesome 6, Google Fonts API.
