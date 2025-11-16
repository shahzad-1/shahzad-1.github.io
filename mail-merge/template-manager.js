// Template Manager - Handles template export/import with embedded assets
class TemplateManager {
    static customFonts = {};
    static googleFonts = new Set();

    // ===== EXPORT TEMPLATE =====

    static async exportTemplate(canvas, canvasDimensions, canvasPixels, dpi, mergeFields) {
        const canvasJSON = canvas.toJSON([
            'isMergeField',
            'mergeFieldName',
            'mergeFieldBehavior',
            'isBackground',
            'selectable',
            'evented'
        ]);

        // Collect all fonts used
        const fontsUsed = new Set();
        const googleFontsUsed = new Set();

        canvas.getObjects().forEach(obj => {
            if (obj.fontFamily) {
                fontsUsed.add(obj.fontFamily);

                // Check if it's a Google Font
                const googleFontList = ['Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Raleway', 'Inter'];
                if (googleFontList.includes(obj.fontFamily)) {
                    googleFontsUsed.add(obj.fontFamily);
                }
            }
        });

        // Embed images as base64 (already in data URL format in canvas JSON)
        // Fabric.js automatically converts images to data URLs in toJSON

        // Build template object
        const template = {
            version: '1.0',
            created: new Date().toISOString(),
            canvasDimensions,
            canvasPixels,
            dpi,
            mergeFields: mergeFields || [],
            fonts: {
                custom: {},
                google: Array.from(googleFontsUsed)
            },
            canvas: canvasJSON
        };

        // Include custom fonts
        for (const fontName of fontsUsed) {
            if (this.customFonts[fontName]) {
                template.fonts.custom[fontName] = this.customFonts[fontName];
            }
        }

        return template;
    }

    // ===== IMPORT TEMPLATE =====

    static async importTemplate(template, canvas) {
        // Validate template
        if (!template.version || !template.canvas) {
            throw new Error('Invalid template format');
        }

        // Load custom fonts first
        if (template.fonts && template.fonts.custom) {
            for (const [fontName, fontData] of Object.entries(template.fonts.custom)) {
                await this.loadCustomFont(fontName, fontData);
            }
        }

        // Load Google Fonts
        if (template.fonts && template.fonts.google) {
            for (const fontName of template.fonts.google) {
                await this.loadGoogleFont(fontName);
            }
        }

        // Resize canvas if needed
        canvas.setWidth(template.canvasPixels.width);
        canvas.setHeight(template.canvasPixels.height);

        // Load canvas JSON
        await new Promise((resolve, reject) => {
            canvas.loadFromJSON(template.canvas, () => {
                canvas.renderAll();
                resolve();
            }, (o, error) => {
                console.error('Error loading object:', error);
            });
        });

        return template;
    }

    // ===== FONT MANAGEMENT =====

    static async loadCustomFont(fontName, fontData) {
        // Store font data
        this.customFonts[fontName] = fontData;

        // Create @font-face rule
        const fontFormat = this.detectFontFormat(fontData);
        const fontFace = new FontFace(fontName, `url(${fontData})`, {
            style: 'normal',
            weight: '400'
        });

        try {
            const loadedFont = await fontFace.load();
            document.fonts.add(loadedFont);
            console.log(`Font "${fontName}" loaded successfully`);
        } catch (error) {
            console.error(`Error loading font "${fontName}":`, error);
            throw error;
        }
    }

    static async loadGoogleFont(fontName) {
        if (this.googleFonts.has(fontName)) {
            return; // Already loaded
        }

        const fontUrl = `https://fonts.googleapis.com/css2?family=${fontName.replace(' ', '+')}:wght@300;400;500;700&display=swap`;

        const link = document.createElement('link');
        link.href = fontUrl;
        link.rel = 'stylesheet';
        document.head.appendChild(link);

        this.googleFonts.add(fontName);

        // Wait for font to load
        await document.fonts.ready;
    }

    static detectFontFormat(fontData) {
        if (fontData.includes('data:font/woff2')) return 'woff2';
        if (fontData.includes('data:font/woff')) return 'woff';
        if (fontData.includes('data:font/ttf') || fontData.includes('data:font/truetype')) return 'truetype';
        if (fontData.includes('data:font/otf') || fontData.includes('data:font/opentype')) return 'opentype';
        return 'truetype'; // default
    }

    // ===== UTILITY METHODS =====

    static async convertFontFileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }
}
