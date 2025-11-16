// Vue.js Application for Mail Merge Designer
const { createApp } = Vue;

createApp({
    data() {
        return {
            // Workflow Steps
            currentStep: 0,
            steps: ['Canvas Setup', 'Design', 'Data Upload', 'Field Mapping', 'Preview & Export'],

            // Canvas Setup
            selectedSize: null,
            showCustomSize: false,
            customWidth: 210,
            customHeight: 297,
            customUnit: 'mm',
            dpi: 300, // For print quality

            standardSizes: [
                { name: 'A3', width: 297, height: 420, unit: 'mm' },
                { name: 'A4', width: 210, height: 297, unit: 'mm' },
                { name: 'A5', width: 148, height: 210, unit: 'mm' },
                { name: 'A6', width: 105, height: 148, unit: 'mm' },
                { name: 'Letter', width: 8.5, height: 11, unit: 'in' },
                { name: 'Legal', width: 8.5, height: 14, unit: 'in' },
            ],

            canvasDimensions: { width: 0, height: 0 }, // in mm
            canvasPixels: { width: 0, height: 0 },

            // Design Mode
            canvas: null,
            canvasManager: null,
            selectedObject: null,
            currentImageUploadType: null, // 'foreground' or 'background'

            fonts: [
                'Arial',
                'Helvetica',
                'Times New Roman',
                'Georgia',
                'Courier New',
                'Verdana',
                'Inter',
                'Roboto',
                'Open Sans',
                'Lato',
                'Montserrat',
                'Raleway',
            ],

            // CSV Data
            csvData: null,
            csvHeaders: [],
            csvFileName: '',

            // Field Mapping
            mergeFields: [],
            fieldMapping: {},

            // Preview & Export
            previewCanvas: null,
            currentPreviewIndex: 0,
            exportRange: 'all',
            exportStart: 1,
            exportEnd: 1,
            isExporting: false,
            exportProgress: 0,
        };
    },

    computed: {
        allFieldsMapped() {
            if (this.mergeFields.length === 0) return true;
            return this.mergeFields.every(field => this.fieldMapping[field]);
        }
    },

    mounted() {
        // Initialize on mount if needed
        console.log('Mail Merge Designer initialized');
    },

    methods: {
        // ===== STEP 1: Canvas Setup =====

        selectStandardSize(size) {
            this.selectedSize = size.name;
            this.showCustomSize = false;
            this.canvasDimensions = this.convertToMM(size.width, size.height, size.unit);
            this.calculatePixels();
        },

        convertToMM(width, height, unit) {
            const mmPerInch = 25.4;
            const mmPerCm = 10;

            switch(unit) {
                case 'in':
                    return { width: width * mmPerInch, height: height * mmPerInch };
                case 'cm':
                    return { width: width * mmPerCm, height: height * mmPerCm };
                case 'px':
                    // Assuming 96 DPI for screen pixels
                    return { width: (width / 96) * mmPerInch, height: (height / 96) * mmPerInch };
                case 'mm':
                default:
                    return { width, height };
            }
        },

        calculatePixels() {
            const mmPerInch = 25.4;
            this.canvasPixels = {
                width: Math.round((this.canvasDimensions.width / mmPerInch) * this.dpi),
                height: Math.round((this.canvasDimensions.height / mmPerInch) * this.dpi)
            };
        },

        initializeCanvas() {
            if (!this.selectedSize) {
                alert('Please select a canvas size');
                return;
            }

            if (this.selectedSize === 'Custom') {
                this.canvasDimensions = this.convertToMM(
                    this.customWidth,
                    this.customHeight,
                    this.customUnit
                );
                this.calculatePixels();
            }

            this.currentStep = 1;

            // Initialize Fabric canvas on next tick (after DOM update)
            this.$nextTick(() => {
                this.canvas = new fabric.Canvas('fabricCanvas', {
                    width: this.canvasPixels.width,
                    height: this.canvasPixels.height,
                    backgroundColor: '#ffffff'
                });

                this.canvasManager = new CanvasManager(this.canvas, this.canvasPixels);

                // Set up event listeners
                this.canvas.on('selection:created', (e) => this.onObjectSelected(e));
                this.canvas.on('selection:updated', (e) => this.onObjectSelected(e));
                this.canvas.on('selection:cleared', () => this.selectedObject = null);
                this.canvas.on('object:modified', () => this.canvasManager.saveState());

                // Load fonts
                this.loadGoogleFonts();

                // Set up keyboard shortcuts
                this.setupKeyboardShortcuts();
            });
        },

        loadGoogleFonts() {
            const fontList = ['Roboto:300,400,500,700', 'Open+Sans:300,400,600,700',
                            'Lato:300,400,700', 'Montserrat:300,400,500,700',
                            'Raleway:300,400,500,700'];

            fontList.forEach(font => {
                const link = document.createElement('link');
                link.href = `https://fonts.googleapis.com/css2?family=${font}&display=swap`;
                link.rel = 'stylesheet';
                document.head.appendChild(link);
            });
        },

        // ===== STEP 2: Design Tools =====

        addText() {
            this.canvasManager.addText('Double-click to edit');
        },

        addMergeField() {
            const fieldName = prompt('Enter merge field name (e.g., FirstName, Email):');
            if (fieldName) {
                this.canvasManager.addMergeField(fieldName);
                if (!this.mergeFields.includes(fieldName)) {
                    this.mergeFields.push(fieldName);
                }
            }
        },

        triggerImageUpload(type) {
            this.currentImageUploadType = type;
            this.$refs.imageInput.click();
        },

        async handleImageUpload(event) {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = async (e) => {
                const imageUrl = e.target.result;

                if (this.currentImageUploadType === 'background') {
                    await this.canvasManager.setBackgroundImage(imageUrl);
                } else {
                    await this.canvasManager.addImage(imageUrl);
                }

                // Reset input
                event.target.value = '';
            };
            reader.readAsDataURL(file);
        },

        addShape(type) {
            this.canvasManager.addShape(type);
        },

        onObjectSelected(e) {
            this.selectedObject = e.selected[0];
        },

        updateObject() {
            this.canvas.renderAll();
            this.canvasManager.saveState();
        },

        // Layer Management
        bringForward() {
            this.canvasManager.bringForward();
        },

        sendBackward() {
            this.canvasManager.sendBackward();
        },

        bringToFront() {
            this.canvasManager.bringToFront();
        },

        sendToBack() {
            this.canvasManager.sendToBack();
        },

        // Edit Operations
        copyObject() {
            this.canvasManager.copyObject();
        },

        pasteObject() {
            this.canvasManager.pasteObject();
        },

        deleteObject() {
            this.canvasManager.deleteObject();
        },

        undo() {
            this.canvasManager.undo();
            this.selectedObject = null;
        },

        redo() {
            this.canvasManager.redo();
            this.selectedObject = null;
        },

        setupKeyboardShortcuts() {
            document.addEventListener('keydown', (e) => {
                // Delete
                if (e.key === 'Delete' || e.key === 'Backspace') {
                    if (document.activeElement.tagName !== 'INPUT' &&
                        document.activeElement.tagName !== 'TEXTAREA') {
                        e.preventDefault();
                        this.deleteObject();
                    }
                }

                // Copy
                if (e.ctrlKey && e.key === 'c' && document.activeElement.tagName !== 'INPUT') {
                    e.preventDefault();
                    this.copyObject();
                }

                // Paste
                if (e.ctrlKey && e.key === 'v' && document.activeElement.tagName !== 'INPUT') {
                    e.preventDefault();
                    this.pasteObject();
                }

                // Undo
                if (e.ctrlKey && e.key === 'z') {
                    e.preventDefault();
                    this.undo();
                }

                // Redo
                if (e.ctrlKey && e.key === 'y') {
                    e.preventDefault();
                    this.redo();
                }
            });
        },

        async uploadCustomFont(event) {
            const file = event.target.files[0];
            if (!file) return;

            const fontName = file.name.split('.')[0];
            const reader = new FileReader();

            reader.onload = async (e) => {
                const fontData = e.target.result;
                await TemplateManager.loadCustomFont(fontName, fontData);

                if (!this.fonts.includes(fontName)) {
                    this.fonts.push(fontName);
                }

                alert(`Font "${fontName}" loaded successfully!`);
                event.target.value = '';
            };

            reader.readAsDataURL(file);
        },

        // Template Management
        exportTemplate() {
            const template = TemplateManager.exportTemplate(
                this.canvas,
                this.canvasDimensions,
                this.canvasPixels,
                this.dpi,
                this.mergeFields
            );

            const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `mail-merge-template-${Date.now()}.json`;
            a.click();
            URL.revokeObjectURL(url);
        },

        triggerTemplateImport() {
            this.$refs.templateInput.click();
        },

        async handleTemplateImport(event) {
            const file = event.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = async (e) => {
                try {
                    const template = JSON.parse(e.target.result);
                    await TemplateManager.importTemplate(template, this.canvas);

                    // Update app state
                    this.canvasDimensions = template.canvasDimensions;
                    this.canvasPixels = template.canvasPixels;
                    this.dpi = template.dpi;
                    this.mergeFields = template.mergeFields || [];

                    alert('Template imported successfully!');
                } catch (error) {
                    alert('Error importing template: ' + error.message);
                }

                event.target.value = '';
            };
            reader.readAsText(file);
        },

        // ===== STEP 3: CSV Upload =====

        async handleCsvUpload(event) {
            const file = event.target.files[0];
            if (!file) return;

            this.csvFileName = file.name;

            try {
                const result = await CSVHandler.parseCSV(file);
                this.csvData = result.data.slice(0, 500); // Max 500 records
                this.csvHeaders = result.headers;
                this.exportEnd = this.csvData.length;
            } catch (error) {
                alert('Error parsing CSV: ' + error.message);
            }

            event.target.value = '';
        },

        // ===== STEP 4: Field Mapping =====
        // (Handled by template in HTML with v-model)

        // ===== STEP 5: Preview & Export =====

        async previewRecord(index) {
            if (index < 0 || index >= this.csvData.length) return;

            this.currentPreviewIndex = index;
            const record = this.csvData[index];

            // Initialize preview canvas if not already done
            if (!this.previewCanvas) {
                await this.$nextTick();
                this.previewCanvas = new fabric.Canvas('previewCanvas', {
                    width: this.canvasPixels.width,
                    height: this.canvasPixels.height,
                    backgroundColor: '#ffffff'
                });
            }

            // Clone the design canvas and apply merge data
            const json = this.canvas.toJSON(['isMergeField', 'mergeFieldName', 'mergeFieldBehavior']);
            await this.previewCanvas.loadFromJSON(json);

            // Replace merge fields with actual data
            this.previewCanvas.getObjects().forEach(obj => {
                if (obj.isMergeField && obj.mergeFieldName) {
                    const mappedField = this.fieldMapping[obj.mergeFieldName];
                    if (mappedField && record[mappedField]) {
                        obj.set('text', record[mappedField]);

                        // Handle text behavior
                        if (obj.mergeFieldBehavior === 'shrink') {
                            this.shrinkTextToFit(obj);
                        }
                    }
                }
            });

            this.previewCanvas.renderAll();
        },

        shrinkTextToFit(textObj) {
            const maxWidth = textObj.width;
            let fontSize = textObj.fontSize;

            textObj.set('fontSize', fontSize);

            while (textObj.getBoundingRect().width > maxWidth && fontSize > 1) {
                fontSize -= 1;
                textObj.set('fontSize', fontSize);
            }
        },

        async exportPDF() {
            this.isExporting = true;
            this.exportProgress = 0;

            const startIndex = this.exportRange === 'all' ? 0 : this.exportStart - 1;
            const endIndex = this.exportRange === 'all' ? this.csvData.length : this.exportEnd;

            try {
                await PDFGenerator.generatePDF(
                    this.canvas,
                    this.csvData,
                    this.fieldMapping,
                    this.canvasPixels,
                    startIndex,
                    endIndex,
                    (progress) => {
                        this.exportProgress = progress;
                    }
                );
            } catch (error) {
                alert('Error generating PDF: ' + error.message);
            } finally {
                this.isExporting = false;
                this.exportProgress = 0;
            }
        },

        // ===== Navigation =====

        nextStep() {
            if (this.currentStep < this.steps.length - 1) {
                this.currentStep++;

                // Initialize preview when entering step 5
                if (this.currentStep === 4) {
                    this.$nextTick(() => {
                        this.previewRecord(0);
                    });
                }
            }
        },

        prevStep() {
            if (this.currentStep > 0) {
                this.currentStep--;
            }
        }
    }
}).mount('#app');
