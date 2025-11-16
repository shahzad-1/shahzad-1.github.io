# CLAUDE.md - AI Assistant Guide for shahzad-1.github.io

## Repository Overview

This is a **GitHub Pages** static website repository hosting utility tools and applications. The site is deployed at `https://shahzad-1.github.io/` and serves as a collection of web-based utilities.

**Repository Name:** shahzad-1.github.io
**Type:** GitHub Pages Personal Site
**Deployment:** Automatic via GitHub Pages (deploys from main branch)
**Tech Stack:** Vanilla JavaScript, HTML5, CSS3, CDN-based libraries

---

## Project Structure

```
shahzad-1.github.io/
├── index.html              # Main landing page with utilities grid
├── CLAUDE.md              # This file - AI Assistant Guide
├── pdf-splitter/           # PDF Splitter utility
│   ├── index.html         # PDF Splitter UI
│   ├── script.js          # PDF processing logic
│   └── styles.css         # PDF Splitter styles
└── mail-merge/            # Mail Merge Designer utility
    ├── index.html         # Mail Merge UI
    ├── app.js             # Main Vue.js application
    ├── canvas-manager.js  # Fabric.js canvas management
    ├── csv-handler.js     # CSV parsing and validation
    ├── template-manager.js # Template import/export
    ├── pdf-generator.js   # PDF generation logic
    └── styles.css         # Mail Merge styles
```

### Standard Structure Pattern
Most utilities follow a simple pattern:
```
├── [utility-name]/
│   ├── index.html
│   ├── script.js (or multiple JS modules)
│   └── styles.css
```

### Complex Utility Pattern (e.g., mail-merge)
For advanced utilities with multiple concerns:
```
├── [utility-name]/
│   ├── index.html
│   ├── app.js              # Main application logic
│   ├── [feature-name].js   # Feature-specific modules
│   └── styles.css
```

---

## Key Technologies & Dependencies

### External Libraries (CDN-based)
The project uses CDN links for all external dependencies:

**PDF Splitter Dependencies:**
- `pdf-lib@1.17.1` - PDF manipulation and creation
- `jszip@3.10.1` - ZIP file creation for batch downloads
- `pdf.js@3.11.174` - PDF rendering for image conversion
- Google Fonts: Inter font family

**Mail Merge Designer Dependencies:**
- `Vue@3.4.21` - Progressive JavaScript framework for reactive UI
- `Fabric.js@6` - HTML5 canvas library for interactive design
- `PapaParse@5.4.1` - CSV parser for data import
- `jsPDF@2.5.1` - Client-side PDF generation
- Google Fonts: Inter font family

**Common Libraries Across Utilities:**
- Google Fonts (Inter) - Consistent typography
- Modern browser APIs - FileReader, Canvas, Blob

### No Build Process
- No package.json or npm dependencies
- No build tools (webpack, vite, etc.)
- Vanilla JavaScript or CDN-based frameworks (Vue.js via CDN)
- Direct CDN script includes in HTML
- All dependencies loaded at runtime from CDN

---

## Code Conventions & Patterns

### HTML Structure
1. **Semantic HTML5** with proper document structure
2. **Self-contained utilities** - each utility in its own directory
3. **CDN scripts** loaded in `<head>` or before closing `</body>`
4. **Inline or external CSS** - use external for larger styles

### CSS Styling
1. **Modern CSS** with flexbox and grid layouts
2. **Mobile-first responsive design** with media queries
3. **Color scheme consistency:**
   - Primary gradient: `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`
   - Text colors: `#2d3748` (dark), `#718096` (gray), `#4a5568` (medium)
   - Background: `#fafafa` (light), `white` (cards)
4. **Design patterns:**
   - Box shadows for depth: `0 4px 6px rgba(0, 0, 0, 0.07)`
   - Border radius: 8-16px for modern look
   - Smooth transitions: `transition: all 0.3s ease`
5. **Font stack:** System fonts with fallbacks or Google Fonts (Inter)

### JavaScript Patterns
1. **Vanilla JavaScript or CDN frameworks** - Prefer vanilla JS for simple utilities; use CDN frameworks (Vue.js) for complex interactive UIs
2. **ES6+ syntax** - async/await, arrow functions, template literals
3. **Event-driven architecture** - event listeners for user interactions
4. **State management** - simple variables for vanilla JS; Vue reactive data for Vue apps
5. **Modular architecture** - Separate concerns into different files for complex utilities
6. **Error handling** - try/catch blocks with user-friendly error messages
7. **File naming:** Original filename preservation with page numbers

**Example state pattern (vanilla JS - pdf-splitter/script.js):**
```javascript
let zipData = null;
let originalFileName = '';
let selectedFormat = 'pdf';
```

**Example state pattern (Vue.js - mail-merge/app.js):**
```javascript
data() {
    return {
        currentStep: 0,
        csvData: null,
        mergeFields: [],
        // ... more reactive state
    };
}
```

### Naming Conventions
- **Files:** lowercase with hyphens (e.g., `pdf-splitter/`, `canvas-manager.js`)
- **Functions:** camelCase (e.g., `processFile()`, `handleDragOver()`)
- **CSS classes:** lowercase with hyphens (e.g., `.upload-area`, `.format-selector`)
- **IDs:** camelCase (e.g., `#uploadArea`, `#fileInput`)
- **Vue components:** PascalCase for component names (when using components)

### Vue.js Patterns (for complex utilities)
When building complex interactive utilities, Vue.js via CDN is acceptable:

1. **CDN inclusion** - Use Vue 3 global build from CDN
2. **Single-file app** - Use `createApp()` in a single JS file for simple apps
3. **Modular helpers** - Extract complex logic into separate modules (not Vue components)
4. **Reactive data** - Use Vue's reactive data() for state management
5. **Computed properties** - For derived state (e.g., validation checks)
6. **Template directives** - Use v-if, v-for, v-model, @click in HTML
7. **No build step** - Avoid SFC (.vue files), use inline templates
8. **v-cloak** - Always include to prevent flash of uncompiled content

**Example Vue app structure:**
```javascript
const { createApp } = Vue;

createApp({
    data() {
        return { /* reactive state */ };
    },
    computed: { /* derived values */ },
    methods: { /* event handlers */ },
    mounted() { /* initialization */ }
}).mount('#app');
```

---

## Current Utilities

### 1. PDF Splitter (`/pdf-splitter/`)

**Purpose:** Split PDF files into individual pages or convert to images

**Features:**
- Drag-and-drop PDF upload
- Three output formats: PDF, PNG, JPG
- ZIP download of all split files
- Real-time progress indication
- Client-side processing (no server uploads)
- Error handling and validation

**Key Files:**
- `index.html:7-9` - CDN dependencies for pdf-lib, jszip, pdf.js
- `script.js:61-94` - Main file processing logic
- `script.js:96-119` - PDF splitting to individual PDFs
- `script.js:121-164` - PDF to image conversion
- `styles.css` - Complete styling with responsive design

**User Flow:**
1. Upload PDF via drag-drop or file picker
2. Select output format (PDF/PNG/JPG)
3. Processing with progress updates
4. Download ZIP with all split files

### 2. Mail Merge Designer (`/mail-merge/`)

**Purpose:** Create custom templates with merge fields and generate personalized PDFs from CSV data

**Features:**
- Visual canvas-based template designer
- Standard and custom page sizes (A3, A4, A5, Letter, Legal, Custom)
- Drag-and-drop design elements (text, shapes, images, merge fields)
- Multi-step wizard workflow (5 steps)
- CSV data import with preview
- Field mapping interface
- Template import/export (JSON format)
- Batch PDF generation with progress tracking
- Client-side processing (privacy-focused)
- Custom font upload support

**Architecture:**
- **Vue.js 3** - Reactive UI framework
- **Fabric.js** - Canvas manipulation and object management
- **Modular design** - Separation of concerns across 5 JS files:
  - `app.js` - Main Vue application, workflow orchestration
  - `canvas-manager.js` - Fabric.js canvas initialization and object management
  - `csv-handler.js` - CSV parsing and validation
  - `template-manager.js` - Template save/load functionality
  - `pdf-generator.js` - Multi-page PDF generation with jsPDF

**Key Files:**
- `index.html` - Vue.js application template with 5-step wizard UI
- `app.js:1-499` - Main Vue application with reactive state management
- `canvas-manager.js:1-428` - Fabric.js canvas setup, text/shape/image tools
- `csv-handler.js:1-90` - CSV parsing with PapaParse, 500 record limit
- `template-manager.js:1-160` - Template serialization/deserialization
- `pdf-generator.js:1-177` - PDF generation with merge field replacement
- `styles.css` - Comprehensive styling with progress indicators

**Workflow Steps:**
1. **Canvas Setup** - Choose page size (standard or custom dimensions)
2. **Design** - Create template using visual editor with:
   - Text elements
   - Merge fields (dynamic placeholders)
   - Shapes (rectangle, circle, triangle, ellipse, line)
   - Images (foreground and background)
   - Layer management
   - Properties panel for styling
3. **Data Upload** - Upload CSV file (max 500 records)
4. **Field Mapping** - Map CSV columns to template merge fields
5. **Preview & Export** - Preview individual records, export range selection

**User Flow:**
1. Select page size and initialize canvas
2. Design template with text, merge fields, shapes, and images
3. Upload CSV data file
4. Map CSV columns to merge fields in template
5. Preview merged results and export to PDF

**Technical Highlights:**
- **High DPI output** - 300 DPI for print quality
- **Merge field behaviors** - Wrap text or shrink to fit
- **Undo/redo support** - Canvas state management
- **Keyboard shortcuts** - Ctrl+C/V for copy/paste, Del for delete
- **Export options** - All records or custom range
- **Progress tracking** - Real-time export progress indicator

---

## Development Workflow

### Git Workflow
1. **Main branch:** Production code (auto-deploys to GitHub Pages)
2. **Feature branches:** Use `claude/[description]-[session-id]` pattern
3. **Commits:** Clear, descriptive messages (see recent history)

**Recent commits pattern:**
```
e5e895b Merge pull request #2 from shahzad-1/claude/add-mail-merge-utility-019LeZG2CXkbiYJktqm6ZgCu
04f1dc7 Add comprehensive Mail Merge Designer utility
d4bfdbf Merge pull request #1 from shahzad-1/claude/claude-md-mi1nskxbknomry2e-01KTTZXCRWRae9t5rvYmxZcp
9dbaa31 Add comprehensive CLAUDE.md guide for AI assistants
5fa6e7f PDF Splitter modifications for output
45b5171 Setup utilities-based page
34d5db0 fix site deployment
```

### Deployment
- **Automatic:** Pushes to main branch auto-deploy via GitHub Pages
- **No build step:** Direct HTML/CSS/JS deployment
- **Testing:** Test locally before pushing to main
- **URL pattern:** `https://shahzad-1.github.io/[utility-name]/`

### Branch Management
When working on features:
1. Create feature branch from main
2. Develop and test locally
3. Commit with clear messages
4. Push to feature branch
5. User merges to main (triggers deployment)

---

## Adding New Utilities - AI Assistant Guidelines

When asked to add a new utility to this site:

### 1. Planning Phase
- Understand the utility requirements
- Design the UI/UX flow
- Identify required libraries (prefer CDN links)
- Plan file structure

### 2. Implementation Steps

**Step 1: Create utility directory**
```bash
mkdir [utility-name]
cd [utility-name]
```

**Step 2: Create three core files**
- `index.html` - UI structure
- `script.js` - Logic and functionality
- `styles.css` - Styling (follow design patterns)

**Step 3: Update main landing page**
Add utility card to `index.html` in the utilities grid:
```html
<a href="[utility-name]" class="utility-card">
    <h3>[Utility Title]</h3>
    <p>[Brief description of what it does]</p>
</a>
```

**Step 4: Follow existing patterns**
- Use the same color scheme and design language
- Implement drag-and-drop if file upload is needed
- Add loading states and error handling
- Ensure mobile responsiveness
- Client-side processing (avoid server dependencies)

### 3. Code Quality Checklist
- [ ] Mobile responsive (test at 480px, 768px, 1200px)
- [ ] Error handling with user-friendly messages
- [ ] Loading/processing states
- [ ] Accessible HTML (semantic elements, ARIA if needed)
- [ ] Consistent styling with existing utilities
- [ ] No console errors or warnings
- [ ] File/data validation before processing

### 4. Testing Locally
```bash
# Simple HTTP server options:
python3 -m http.server 8000
# or
npx serve
```

Visit: `http://localhost:8000/`

---

## Important Design Patterns to Preserve

### 1. Landing Page (index.html)
- Gradient header with site title
- Clean utilities grid (responsive)
- Card-based navigation to utilities
- Footer with copyright

### 2. Utility Pages
- Centered container with max-width
- Upload/input area with clear CTAs
- Processing state with spinner
- Success/error states with appropriate icons
- Download/action buttons

### 3. User Experience
- Immediate visual feedback (hover, active states)
- Progress indication for long operations
- Clear error messages (not technical jargon)
- Reset/retry functionality after errors
- Keyboard accessibility

---

## Common Tasks for AI Assistants

### Task: Add a new utility

1. Create new directory with utility name
2. Create index.html, script.js, styles.css
3. Implement functionality following existing patterns
4. Update main index.html with new utility card
5. Test locally
6. Commit changes with descriptive message

### Task: Fix bugs in existing utility

1. Identify the utility directory
2. Read relevant files (index.html, script.js, styles.css)
3. Locate and fix the issue
4. Test the fix
5. Commit with message describing the fix

### Task: Update styling/design

1. Check current color scheme and patterns
2. Apply changes consistently across affected files
3. Ensure responsive behavior is maintained
4. Test on different screen sizes
5. Commit changes

### Task: Add features to existing utility

1. Read existing code to understand current implementation
2. Plan integration of new feature
3. Implement following existing code patterns
4. Update UI if needed
5. Test thoroughly
6. Commit with clear feature description

---

## File-Specific Notes

### `/index.html`
- Main landing page
- Contains all utilities in grid layout
- Uses inline CSS in `<style>` tag (lines 7-174)
- Responsive grid: `grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))`
- Update `.utilities-grid` section (lines 187-197) to add new utilities
- Current utilities:
  - PDF Splitter (line 188-191)
  - Mail Merge Designer (line 192-195)

### `/pdf-splitter/index.html`
- PDF Splitter UI
- CDN dependencies must load before script.js
- Format selector for output type (PDF/PNG/JPG)
- Multiple states: upload, processing, result, error

### `/pdf-splitter/script.js`
- Worker configuration for pdf.js at line 1
- Global state variables at lines 3-5
- Event listeners registered at lines 19-24
- Main processing logic at lines 61-94
- Separate functions for PDF and image output

### `/pdf-splitter/styles.css`
- Complete styling for PDF Splitter
- Responsive breakpoint at 480px (lines 210-226)
- Animation for spinner (lines 148-151)
- Consistent with main site color scheme

### `/mail-merge/index.html`
- Vue.js application template
- CDN dependencies (Vue, Fabric.js, PapaParse, jsPDF) at lines 17-20
- Vue app container with `v-cloak` directive (line 23)
- 5-step wizard UI with conditional rendering (v-if for each step)
- Progress steps component (lines 33-47)
- Hidden file inputs for image/template upload
- Application scripts loaded at end (lines 381-385)

### `/mail-merge/app.js`
- Main Vue.js application (499 lines)
- Reactive data properties (lines 6-69)
- Step navigation methods (nextStep, prevStep)
- Canvas initialization logic
- CSV upload and parsing integration
- Field mapping management
- Preview and export coordination
- Uses composition of modules (CanvasManager, CSVHandler, etc.)

### `/mail-merge/canvas-manager.js`
- Fabric.js canvas wrapper (428 lines)
- Canvas initialization with DPI scaling
- Object creation methods (text, shapes, images, merge fields)
- Layer management (bring forward/backward, to front/back)
- Copy/paste/delete operations
- Undo/redo state management
- Template serialization support
- Custom font loading

### `/mail-merge/csv-handler.js`
- CSV parsing with PapaParse (90 lines)
- 500 record limit validation
- Header extraction
- Data preview functionality
- Error handling for malformed CSV

### `/mail-merge/template-manager.js`
- Template save/load functionality (160 lines)
- JSON serialization of canvas state
- Merge field preservation
- Template file download/upload
- Canvas restoration from template

### `/mail-merge/pdf-generator.js`
- Multi-page PDF generation (177 lines)
- jsPDF integration
- Merge field replacement logic
- Text wrapping and shrink-to-fit behaviors
- Canvas to PDF conversion
- Progress tracking for batch generation
- Batch export with range selection

### `/mail-merge/styles.css`
- Comprehensive styling for mail merge UI
- Progress steps indicator styling
- Design workspace layout (toolbar + canvas + properties)
- Responsive design with mobile breakpoints
- Button and form element styling
- Preview and export UI components
- Consistent gradient header matching site theme

---

## Security & Privacy Considerations

1. **Client-side processing:** All file processing happens in the browser
2. **No data upload:** Files never leave the user's machine
3. **No tracking:** No analytics or tracking scripts
4. **No external API calls:** Except for CDN resources
5. **File validation:** Always validate file types before processing

---

## Troubleshooting Common Issues

### Issue: GitHub Pages not updating
- Check main branch has latest changes
- Wait 1-2 minutes for GitHub Pages rebuild
- Clear browser cache
- Check GitHub repository Settings > Pages

### Issue: CDN scripts not loading
- Check CDN URLs are current and accessible
- Verify version numbers are valid
- Consider adding fallback or error handling

### Issue: Mobile layout broken
- Check media query breakpoints (480px, 768px)
- Test with browser dev tools responsive mode
- Verify grid/flex properties

### Issue: File processing errors
- Check browser console for detailed errors
- Verify file type validation
- Ensure CDN libraries loaded correctly
- Add try/catch error handling

---

## Future Expansion Ideas

Consider these patterns when adding utilities:
- Image converters/editors
- Text tools (case converters, diff tools)
- Code formatters/validators
- Data converters (JSON, CSV, XML)
- Color palette generators
- QR code generators

All should follow:
- Client-side processing
- Simple, focused functionality
- Consistent design language
- No backend dependencies

---

## Contact & Contribution

**Owner:** Shahzad Bashir
**Repository:** github.com/shahzad-1/shahzad-1.github.io
**Site:** https://shahzad-1.github.io/

For AI assistants: Always maintain code quality, follow existing patterns, and prioritize user experience in all implementations.

---

## Changelog

### Version 2.0 (2025-11-16)
- Added comprehensive Mail Merge Designer utility
- Updated dependencies to include Vue.js, Fabric.js, PapaParse, jsPDF
- Added modular JavaScript architecture patterns
- Expanded file-specific notes for mail-merge utility
- Updated recent commits history

### Version 1.0 (2025-11-16)
- Initial CLAUDE.md creation
- Documented PDF Splitter utility
- Established code conventions and patterns
- Created AI assistant guidelines

---

*Last Updated: 2025-11-16*
*Version: 2.0*
