// Canvas Manager - Handles all Fabric.js canvas operations
class CanvasManager {
    constructor(canvas, canvasPixels) {
        this.canvas = canvas;
        this.canvasPixels = canvasPixels;
        this.clipboard = null;
        this.history = [];
        this.historyStep = 0;
        this.maxHistory = 50;

        // Save initial state
        this.saveState();
    }

    // ===== HISTORY MANAGEMENT (Undo/Redo) =====

    saveState() {
        const json = JSON.stringify(this.canvas.toJSON([
            'isMergeField',
            'mergeFieldName',
            'mergeFieldBehavior',
            'isBackground',
            'selectable',
            'evented'
        ]));

        // Remove future history if we're in the middle
        if (this.historyStep < this.history.length - 1) {
            this.history = this.history.slice(0, this.historyStep + 1);
        }

        this.history.push(json);

        // Limit history size
        if (this.history.length > this.maxHistory) {
            this.history.shift();
        } else {
            this.historyStep++;
        }
    }

    undo() {
        if (this.historyStep > 0) {
            this.historyStep--;
            this.loadState(this.history[this.historyStep]);
        }
    }

    redo() {
        if (this.historyStep < this.history.length - 1) {
            this.historyStep++;
            this.loadState(this.history[this.historyStep]);
        }
    }

    async loadState(state) {
        const json = JSON.parse(state);
        await this.canvas.loadFromJSON(json);
        this.canvas.renderAll();
    }

    // ===== TEXT OPERATIONS =====

    addText(initialText = 'Double-click to edit') {
        const text = new fabric.IText(initialText, {
            left: 100,
            top: 100,
            fontFamily: 'Arial',
            fontSize: 24,
            fill: '#000000'
        });

        this.canvas.add(text);
        this.canvas.setActiveObject(text);
        this.canvas.renderAll();
        this.saveState();
    }

    addMergeField(fieldName) {
        const mergeField = new fabric.IText(`{{${fieldName}}}`, {
            left: 100,
            top: 100,
            fontFamily: 'Arial',
            fontSize: 20,
            fill: '#000000',
            backgroundColor: '#fff3cd',
            strokeWidth: 2,
            stroke: '#ffc107',
            strokeDashArray: [5, 5],
            isMergeField: true,
            mergeFieldName: fieldName,
            mergeFieldBehavior: 'wrap' // 'wrap' or 'shrink'
        });

        // Add custom properties for serialization
        fabric.IText.prototype.toObject = (function(toObject) {
            return function(propertiesToInclude) {
                return fabric.util.object.extend(
                    toObject.call(this, propertiesToInclude),
                    {
                        isMergeField: this.isMergeField,
                        mergeFieldName: this.mergeFieldName,
                        mergeFieldBehavior: this.mergeFieldBehavior
                    }
                );
            };
        })(fabric.IText.prototype.toObject);

        this.canvas.add(mergeField);
        this.canvas.setActiveObject(mergeField);
        this.canvas.renderAll();
        this.saveState();
    }

    // ===== IMAGE OPERATIONS =====

    async addImage(imageUrl) {
        return new Promise((resolve, reject) => {
            fabric.Image.fromURL(imageUrl, async (img) => {
                if (!img || !img.width) {
                    reject(new Error('Failed to load image'));
                    return;
                }

                // Compress image if needed
                const compressed = await this.compressImage(img, imageUrl);

                compressed.set({
                    left: 50,
                    top: 50,
                    scaleX: 1,
                    scaleY: 1
                });

                // Limit size to fit canvas
                const maxWidth = this.canvasPixels.width * 0.5;
                const maxHeight = this.canvasPixels.height * 0.5;

                if (compressed.width > maxWidth) {
                    compressed.scaleToWidth(maxWidth);
                }
                if (compressed.getScaledHeight() > maxHeight) {
                    compressed.scaleToHeight(maxHeight);
                }

                this.canvas.add(compressed);
                this.canvas.setActiveObject(compressed);
                this.canvas.renderAll();
                this.saveState();
                resolve(compressed);
            }, { crossOrigin: 'anonymous' });
        });
    }

    async setBackgroundImage(imageUrl) {
        return new Promise((resolve, reject) => {
            fabric.Image.fromURL(imageUrl, async (img) => {
                if (!img || !img.width) {
                    reject(new Error('Failed to load background image'));
                    return;
                }

                // Scale to cover canvas
                const scaleX = this.canvasPixels.width / img.width;
                const scaleY = this.canvasPixels.height / img.height;
                const scale = Math.max(scaleX, scaleY);

                img.set({
                    scaleX: scale,
                    scaleY: scale,
                    left: this.canvasPixels.width / 2,
                    top: this.canvasPixels.height / 2,
                    originX: 'center',
                    originY: 'center',
                    selectable: true,
                    evented: true,
                    isBackground: true
                });

                this.canvas.add(img);
                this.canvas.sendToBack(img);
                this.canvas.renderAll();
                this.saveState();
                resolve(img);
            }, { crossOrigin: 'anonymous' });
        });
    }

    async compressImage(fabricImage, imageUrl) {
        // Calculate optimal size based on canvas dimensions
        const targetWidth = this.canvasPixels.width * 0.5;
        const targetHeight = this.canvasPixels.height * 0.5;

        // If image is already smaller than target, no compression needed
        if (fabricImage.width <= targetWidth && fabricImage.height <= targetHeight) {
            return fabricImage;
        }

        // Calculate compression ratio
        const widthRatio = targetWidth / fabricImage.width;
        const heightRatio = targetHeight / fabricImage.height;
        const compressionRatio = Math.min(widthRatio, heightRatio);

        // If compression would be minimal (>90%), skip it
        if (compressionRatio > 0.9) {
            return fabricImage;
        }

        // Create a temporary canvas for compression
        const tempCanvas = document.createElement('canvas');
        const ctx = tempCanvas.getContext('2d');

        const newWidth = Math.floor(fabricImage.width * compressionRatio);
        const newHeight = Math.floor(fabricImage.height * compressionRatio);

        tempCanvas.width = newWidth;
        tempCanvas.height = newHeight;

        // Draw scaled image
        const img = new Image();
        img.src = imageUrl;
        await new Promise(resolve => {
            img.onload = () => {
                ctx.drawImage(img, 0, 0, newWidth, newHeight);
                resolve();
            };
        });

        // Convert to data URL with quality adjustment
        const quality = 0.85; // 85% quality for good balance
        const compressedUrl = tempCanvas.toDataURL('image/jpeg', quality);

        // Create new fabric image from compressed data
        return new Promise((resolve) => {
            fabric.Image.fromURL(compressedUrl, (compressedImg) => {
                resolve(compressedImg);
            });
        });
    }

    // ===== SHAPE OPERATIONS =====

    addShape(type) {
        let shape;
        const commonProps = {
            left: 100,
            top: 100,
            fill: '#3498db',
            stroke: '#2980b9',
            strokeWidth: 2
        };

        switch(type) {
            case 'rect':
                shape = new fabric.Rect({
                    ...commonProps,
                    width: 100,
                    height: 100
                });
                break;

            case 'circle':
                shape = new fabric.Circle({
                    ...commonProps,
                    radius: 50
                });
                break;

            case 'triangle':
                shape = new fabric.Triangle({
                    ...commonProps,
                    width: 100,
                    height: 100
                });
                break;

            case 'ellipse':
                shape = new fabric.Ellipse({
                    ...commonProps,
                    rx: 75,
                    ry: 50
                });
                break;

            case 'line':
                shape = new fabric.Line([50, 100, 200, 100], {
                    stroke: '#2980b9',
                    strokeWidth: 3,
                    selectable: true
                });
                break;
        }

        if (shape) {
            this.canvas.add(shape);
            this.canvas.setActiveObject(shape);
            this.canvas.renderAll();
            this.saveState();
        }
    }

    // ===== LAYER MANAGEMENT =====

    bringForward() {
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            this.canvas.bringForward(activeObject);
            this.canvas.renderAll();
            this.saveState();
        }
    }

    sendBackward() {
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            this.canvas.sendBackwards(activeObject);
            this.canvas.renderAll();
            this.saveState();
        }
    }

    bringToFront() {
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            this.canvas.bringToFront(activeObject);
            this.canvas.renderAll();
            this.saveState();
        }
    }

    sendToBack() {
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            this.canvas.sendToBack(activeObject);
            this.canvas.renderAll();
            this.saveState();
        }
    }

    // ===== EDIT OPERATIONS =====

    copyObject() {
        const activeObject = this.canvas.getActiveObject();
        if (activeObject) {
            activeObject.clone((cloned) => {
                this.clipboard = cloned;
            }, [
                'isMergeField',
                'mergeFieldName',
                'mergeFieldBehavior',
                'isBackground'
            ]);
        }
    }

    pasteObject() {
        if (!this.clipboard) return;

        this.clipboard.clone((clonedObj) => {
            this.canvas.discardActiveObject();

            clonedObj.set({
                left: clonedObj.left + 10,
                top: clonedObj.top + 10,
                evented: true
            });

            if (clonedObj.type === 'activeSelection') {
                clonedObj.canvas = this.canvas;
                clonedObj.forEachObject((obj) => {
                    this.canvas.add(obj);
                });
                clonedObj.setCoords();
            } else {
                this.canvas.add(clonedObj);
            }

            this.clipboard.top += 10;
            this.clipboard.left += 10;

            this.canvas.setActiveObject(clonedObj);
            this.canvas.requestRenderAll();
            this.saveState();
        }, [
            'isMergeField',
            'mergeFieldName',
            'mergeFieldBehavior',
            'isBackground'
        ]);
    }

    deleteObject() {
        const activeObjects = this.canvas.getActiveObjects();
        if (activeObjects.length) {
            activeObjects.forEach((obj) => {
                this.canvas.remove(obj);
            });
            this.canvas.discardActiveObject();
            this.canvas.renderAll();
            this.saveState();
        }
    }

    // ===== UTILITY METHODS =====

    clear() {
        this.canvas.clear();
        this.canvas.backgroundColor = '#ffffff';
        this.saveState();
    }

    getJSON() {
        return this.canvas.toJSON([
            'isMergeField',
            'mergeFieldName',
            'mergeFieldBehavior',
            'isBackground',
            'selectable',
            'evented'
        ]);
    }

    async loadJSON(json) {
        await this.canvas.loadFromJSON(json);
        this.canvas.renderAll();
        this.saveState();
    }
}
