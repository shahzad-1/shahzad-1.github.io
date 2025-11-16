// PDF Generator - Generates PDF with merged data using jsPDF
class PDFGenerator {
    // ===== GENERATE PDF =====

    static async generatePDF(canvas, csvData, fieldMapping, canvasPixels, startIndex, endIndex, progressCallback) {
        const { jsPDF } = window.jspdf;

        // Calculate PDF page size in mm
        const mmPerInch = 25.4;
        const dpi = 300;
        const widthMM = (canvasPixels.width / dpi) * mmPerInch;
        const heightMM = (canvasPixels.height / dpi) * mmPerInch;

        // Determine orientation
        const orientation = widthMM > heightMM ? 'landscape' : 'portrait';

        // Create PDF
        const pdf = new jsPDF({
            orientation: orientation,
            unit: 'mm',
            format: [widthMM, heightMM],
            compress: true
        });

        // Get template JSON
        const templateJSON = canvas.toJSON([
            'isMergeField',
            'mergeFieldName',
            'mergeFieldBehavior',
            'isBackground',
            'selectable',
            'evented'
        ]);

        // Create temporary canvas for rendering
        const tempCanvas = new fabric.Canvas(document.createElement('canvas'), {
            width: canvasPixels.width,
            height: canvasPixels.height,
            backgroundColor: '#ffffff'
        });

        const totalRecords = endIndex - startIndex;
        let processedRecords = 0;

        // Process each record
        for (let i = startIndex; i < endIndex; i++) {
            const record = csvData[i];

            // Load template
            await new Promise((resolve) => {
                tempCanvas.loadFromJSON(templateJSON, () => {
                    resolve();
                });
            });

            // Apply merge data
            tempCanvas.getObjects().forEach(obj => {
                if (obj.isMergeField && obj.mergeFieldName) {
                    const mappedField = fieldMapping[obj.mergeFieldName];
                    if (mappedField && record[mappedField]) {
                        obj.set('text', record[mappedField]);

                        // Handle text behavior
                        if (obj.mergeFieldBehavior === 'shrink') {
                            this.shrinkTextToFit(obj);
                        }

                        // Remove merge field styling for export
                        obj.set({
                            backgroundColor: 'transparent',
                            strokeDashArray: null,
                            stroke: null
                        });
                    }
                }
            });

            tempCanvas.renderAll();

            // Convert canvas to image
            const imgData = tempCanvas.toDataURL({
                format: 'jpeg',
                quality: 0.95,
                multiplier: 1
            });

            // Add page (except for first record)
            if (i > startIndex) {
                pdf.addPage([widthMM, heightMM], orientation);
            }

            // Add image to PDF
            pdf.addImage(imgData, 'JPEG', 0, 0, widthMM, heightMM, '', 'FAST');

            // Update progress
            processedRecords++;
            const progress = Math.round((processedRecords / totalRecords) * 100);
            if (progressCallback) {
                progressCallback(progress);
            }

            // Allow UI to update
            await new Promise(resolve => setTimeout(resolve, 10));
        }

        // Clean up temp canvas
        tempCanvas.dispose();

        // Save PDF
        const filename = `mail-merge-${new Date().getTime()}.pdf`;
        pdf.save(filename);

        return filename;
    }

    // ===== HELPER METHODS =====

    static shrinkTextToFit(textObj) {
        const maxWidth = textObj.width * textObj.scaleX;
        let fontSize = textObj.fontSize;

        textObj.set('fontSize', fontSize);

        // Calculate actual text width
        while (textObj.getBoundingRect().width > maxWidth && fontSize > 1) {
            fontSize -= 1;
            textObj.set('fontSize', fontSize);
        }
    }

    // ===== PREVIEW SINGLE PAGE =====

    static async generatePreview(canvas, record, fieldMapping, canvasPixels) {
        // Get template JSON
        const templateJSON = canvas.toJSON([
            'isMergeField',
            'mergeFieldName',
            'mergeFieldBehavior',
            'isBackground',
            'selectable',
            'evented'
        ]);

        // Create temporary canvas for preview
        const previewCanvas = new fabric.Canvas(document.createElement('canvas'), {
            width: canvasPixels.width,
            height: canvasPixels.height,
            backgroundColor: '#ffffff'
        });

        // Load template
        await new Promise((resolve) => {
            previewCanvas.loadFromJSON(templateJSON, () => {
                resolve();
            });
        });

        // Apply merge data
        previewCanvas.getObjects().forEach(obj => {
            if (obj.isMergeField && obj.mergeFieldName) {
                const mappedField = fieldMapping[obj.mergeFieldName];
                if (mappedField && record[mappedField]) {
                    obj.set('text', record[mappedField]);

                    // Handle text behavior
                    if (obj.mergeFieldBehavior === 'shrink') {
                        this.shrinkTextToFit(obj);
                    }
                }
            }
        });

        previewCanvas.renderAll();

        return previewCanvas;
    }
}
