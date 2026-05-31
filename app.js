// --- State Management ---
let polaroidList = [];
let editingId = null;
let dragStartIndex = null;

// Global settings state
const settings = {
    paperSize: 'a3-28', // a3-28, a4-9, a4-8
    globalColor: '#ffffff', // classic white
    showGuides: true,
    fontFamily: 'Caveat'
};

// Color Swatches Mapping
const colorSwatches = {
    white: '#ffffff',
    ivory: '#fdfbf7',
    sepia: '#f6ebd2',
    charcoal: '#1e293b',
    rose: '#ffebee',
    mint: '#e8f5e9'
};

// Curated high-quality Unsplash photography URLs for quick test (CORS enabled)
const sampleImages = [
    "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800&auto=format&fit=crop&q=80", // Vintage Camera
    "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop&q=80", // Cozy Coffee
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&auto=format&fit=crop&q=80", // Mountain Peaks
    "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&auto=format&fit=crop&q=80", // Retro Car
    "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80", // Beach sunset
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80", // Yosemite Valley
    "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=800&auto=format&fit=crop&q=80", // Neon City
    "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&auto=format&fit=crop&q=80"  // Forest Path
];

// --- App Initialization ---
document.addEventListener("DOMContentLoaded", () => {
    initDOMEvents();
    updateWorkspaceHeader();
});

// --- Initialize Event Listeners ---
function initDOMEvents() {
    // File inputs & Drag and Drop zone
    const imageInput = document.getElementById("imageInput");
    const dropzone = document.getElementById("dropzone");

    dropzone.addEventListener("click", () => imageInput.click());
    imageInput.addEventListener("change", handleFileSelection);

    dropzone.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropzone.classList.add("dragover");
    });

    dropzone.addEventListener("dragleave", () => {
        dropzone.classList.remove("dragover");
    });

    dropzone.addEventListener("drop", (e) => {
        e.preventDefault();
        dropzone.classList.remove("dragover");
        if (e.dataTransfer.files.length > 0) {
            processFiles(e.dataTransfer.files);
        }
    });

    // Global settings elements
    const paperSizeSelect = document.getElementById("paperSizeSelect");
    paperSizeSelect.addEventListener("change", (e) => {
        settings.paperSize = e.target.value;
        updateWorkspaceHeader();
        renderPreviewSheet();
    });

    const guidesToggle = document.getElementById("guidesToggle");
    guidesToggle.addEventListener("change", (e) => {
        settings.showGuides = e.target.checked;
        const paperSheet = document.getElementById("paperSheet");
        if (settings.showGuides) {
            paperSheet.classList.add("show-guides");
        } else {
            paperSheet.classList.remove("show-guides");
        }
    });

    // Color Swatch buttons
    const swatches = document.querySelectorAll(".swatch-btn");
    swatches.forEach(swatch => {
        swatch.addEventListener("click", (e) => {
            swatches.forEach(s => s.classList.remove("active"));
            e.currentTarget.classList.add("active");
            
            const colorName = e.currentTarget.dataset.color;
            settings.globalColor = colorSwatches[colorName] || '#ffffff';
            
            // Apply background color globally and regenerate list
            regenerateAllPolaroidRenders();
        });
    });

    // Modal editor listeners
    const modalClose = document.getElementById("modalClose");
    const cancelEditBtn = document.getElementById("cancelEditBtn");
    const saveEditBtn = document.getElementById("saveEditBtn");
    const modalCaptionInput = document.getElementById("modalCaptionInput");
    const modalFontSelect = document.getElementById("modalFontSelect");
    const modalCropSlider = document.getElementById("modalCropSlider");

    modalClose.addEventListener("click", closeModal);
    cancelEditBtn.addEventListener("click", closeModal);
    saveEditBtn.addEventListener("click", savePolaroidEdit);

    modalCaptionInput.addEventListener("input", updateModalPreviewLive);
    modalFontSelect.addEventListener("change", updateModalPreviewLive);
    modalCropSlider.addEventListener("input", updateModalPreviewLive);

    const rotateBtns = document.querySelectorAll(".rotate-btn");
    rotateBtns.forEach(btn => {
        btn.addEventListener("click", (e) => {
            rotateBtns.forEach(b => b.classList.remove("active"));
            e.currentTarget.classList.add("active");
            updateModalPreviewLive();
        });
    });

    // Action button listeners
    document.getElementById("btnLoadSamples").addEventListener("click", loadSamplePhotos);
    document.getElementById("btnExportPDF").addEventListener("click", downloadPDFPro);
    document.getElementById("btnClearAll").addEventListener("click", clearWorkspace);
}

// --- File Handling ---
function handleFileSelection(e) {
    if (e.target.files.length > 0) {
        processFiles(e.target.files);
    }
}

function processFiles(files) {
    Array.from(files).forEach(file => {
        if (!file.type.startsWith("image/")) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            addNewPolaroidObject(e.target.result, file.name);
        };
        reader.readAsDataURL(file);
    });
}

// --- Load Curated Sample Photos ---
function loadSamplePhotos() {
    const btn = document.getElementById("btnLoadSamples");
    const originalHTML = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Loading...`;

    let loadedCount = 0;
    const totalToLoad = sampleImages.length;

    sampleImages.forEach((url, index) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            addNewPolaroidObject(url, `sample-${index + 1}.jpg`, img);
            loadedCount++;
            if (loadedCount === totalToLoad) {
                btn.disabled = false;
                btn.innerHTML = originalHTML;
            }
        };
        img.onerror = () => {
            // CORS or network failure fallback: Draw a beautiful colorful CSS gradient pattern onto a canvas
            const canvas = document.createElement("canvas");
            canvas.width = 800;
            canvas.height = 800;
            const ctx = canvas.getContext("2d");
            const grad = ctx.createRadialGradient(400, 400, 50, 400, 400, 500);
            grad.addColorStop(0, `hsl(${(index * 45) % 360}, 85%, 65%)`);
            grad.addColorStop(1, `hsl(${((index * 45) + 120) % 360}, 85%, 25%)`);
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, 800, 800);
            
            // Draw simple decorative shapes inside
            ctx.strokeStyle = "rgba(255,255,255,0.2)";
            ctx.lineWidth = 10;
            ctx.beginPath();
            ctx.arc(400, 400, 200, 0, Math.PI * 2);
            ctx.stroke();

            const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
            addNewPolaroidObject(dataUrl, `pattern-${index + 1}.jpg`);
            loadedCount++;
            if (loadedCount === totalToLoad) {
                btn.disabled = false;
                btn.innerHTML = originalHTML;
            }
        };
        img.src = url;
    });
}

// --- State Utilities ---
function addNewPolaroidObject(srcUrl, filename, imgObj = null) {
    const id = "pol-" + Math.random().toString(36).substr(2, 9);
    const newPol = {
        id: id,
        filename: filename,
        rawSrc: srcUrl,
        imgObject: imgObj, // caching native image object to optimize canvas rendering
        croppedSrc: "", 
        rotation: 0, 
        cropOffset: 50, // 0 to 100 percentage slider (crop position center)
        caption: filename.split(".")[0].replace(/[-_]/g, " ").substring(0, 18),
        captionFont: 'Caveat',
        bgColor: settings.globalColor
    };

    polaroidList.push(newPol);
    
    // Generate initial Polaroid canvas render
    renderPolaroidCanvas(newPol, (finalDataUrl) => {
        newPol.croppedSrc = finalDataUrl;
        updateStats();
        renderPreviewSheet();
    });
}

function clearWorkspace() {
    polaroidList = [];
    updateStats();
    renderPreviewSheet();
}

function updateStats() {
    document.getElementById("statCount").innerText = polaroidList.length;
    const capacity = getPaperCapacity();
    document.getElementById("statPages").innerText = Math.max(1, Math.ceil(polaroidList.length / capacity));
}

function getPaperCapacity() {
    if (settings.paperSize === 'a3-28') return 28;
    if (settings.paperSize === 'a4-9') return 9;
    if (settings.paperSize === 'a4-8') return 8;
    return 28;
}

function updateWorkspaceHeader() {
    const badge = document.getElementById("layoutBadge");
    const paperSize = settings.paperSize;
    if (paperSize === 'a3-28') {
        badge.innerText = "A3 Paper Size (28 Polaroids • 7x4)";
    } else if (paperSize === 'a4-9') {
        badge.innerText = "A4 Paper Size (9 Polaroids • 3x3)";
    } else if (paperSize === 'a4-8') {
        badge.innerText = "A4 Paper Size (8 Polaroids • 4x2)";
    }
}

// Regenerate all polaroids when global color theme changes
function regenerateAllPolaroidRenders() {
    if (polaroidList.length === 0) return;
    
    let rendered = 0;
    polaroidList.forEach(pol => {
        pol.bgColor = settings.globalColor;
        renderPolaroidCanvas(pol, (finalDataUrl) => {
            pol.croppedSrc = finalDataUrl;
            rendered++;
            if (rendered === polaroidList.length) {
                renderPreviewSheet();
            }
        });
    });
}

// --- Canvas Polaroid Processing Engine ---
// Generates high-fidelity polaroid output with exact dimensions (1039 x 1262 px)
function renderPolaroidCanvas(pol, callback) {
    const processImage = (img) => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        // High resolution A3 polaroid print quality size
        canvas.width = 1039;
        canvas.height = 1262;

        // 1. Draw solid background color
        ctx.fillStyle = pol.bgColor || "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 2. Compute Rotated Image Source on Temporary Canvas if needed
        let srcCanvas = img;
        if (pol.rotation !== 0) {
            const rotCanvas = document.createElement("canvas");
            const rotCtx = rotCanvas.getContext("2d");
            
            if (pol.rotation === 90 || pol.rotation === 270) {
                rotCanvas.width = img.height;
                rotCanvas.height = img.width;
            } else {
                rotCanvas.width = img.width;
                rotCanvas.height = img.height;
            }

            rotCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2);
            rotCtx.rotate((pol.rotation * Math.PI) / 180);
            rotCtx.drawImage(img, -img.width / 2, -img.height / 2);
            srcCanvas = rotCanvas;
        }

        // 3. Perform Square Crop based on cropOffset percentage (0 - 100)
        const squareSize = Math.min(srcCanvas.width, srcCanvas.height);
        let startX = 0;
        let startY = 0;

        if (srcCanvas.width > srcCanvas.height) {
            // Landscape source image: crop horizontally
            const rangeX = srcCanvas.width - squareSize;
            startX = rangeX * (pol.cropOffset / 100);
        } else {
            // Portrait source image: crop vertically
            const rangeY = srcCanvas.height - squareSize;
            startY = rangeY * (pol.cropOffset / 100);
        }

        // 4. Draw Cropped image inside Polaroid frame (with margins)
        const imgSize = 890; // Size of square image inside Polaroid frame
        const marginX = 74.5;
        const marginY = 74.5;

        // Soft inner shadow on the image
        ctx.drawImage(srcCanvas, startX, startY, squareSize, squareSize, marginX, marginY, imgSize, imgSize);

        // Thin border around the image itself for premium look
        ctx.strokeStyle = pol.bgColor === '#ffffff' || pol.bgColor === '#fdfbf7' ? 'rgba(0, 0, 0, 0.08)' : 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 2;
        ctx.strokeRect(marginX, marginY, imgSize, imgSize);

        // 5. Draw Caption Text at the bottom
        if (pol.caption && pol.caption.trim() !== "") {
            ctx.fillStyle = pol.bgColor === '#1e293b' ? '#f8fafc' : '#1e293b';
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";

            const captionY = 1110;
            
            // Choose cursive signature font size/weight
            let fontSize = 60;
            let fontStyle = "600";
            let fontName = pol.captionFont || "Caveat";
            
            if (fontName === 'Satisfy') fontSize = 54;
            if (fontName === 'Playpen Sans') fontStyle = "700";

            ctx.font = `${fontStyle} ${fontSize}px '${fontName}', sans-serif`;
            ctx.fillText(pol.caption, canvas.width / 2, captionY);
        }

        // Return JPEG compressed image (0.90 quality for crisp details)
        const compressedUrl = canvas.toDataURL("image/jpeg", 0.9);
        callback(compressedUrl);
    };

    if (pol.imgObject) {
        processImage(pol.imgObject);
    } else {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
            pol.imgObject = img; // cache it
            processImage(img);
        };
        img.onerror = () => {
            // Draw a quick beautiful geometric canvas if loader fails
            const fallbackCanvas = document.createElement("canvas");
            fallbackCanvas.width = 400;
            fallbackCanvas.height = 400;
            const fCtx = fallbackCanvas.getContext("2d");
            fCtx.fillStyle = "#6366f1";
            fCtx.fillRect(0, 0, 400, 400);
            fCtx.fillStyle = "#ffffff";
            fCtx.font = "bold 20px sans-serif";
            fCtx.fillText("Photo Load Error", 50, 200);
            processImage(fallbackCanvas);
        };
        img.src = pol.rawSrc;
    }
}

// --- Workspace Preview Sheet Rendering ---
function renderPreviewSheet() {
    const paperSheet = document.getElementById("paperSheet");
    const placeholder = document.getElementById("sheetPlaceholder");

    if (polaroidList.length === 0) {
        paperSheet.style.display = "none";
        placeholder.style.display = "flex";
        return;
    }

    paperSheet.style.display = "block";
    placeholder.style.display = "none";

    // Set layout formats
    paperSheet.className = "paper-sheet"; // Reset
    if (settings.showGuides) paperSheet.classList.add("show-guides");

    const layout = settings.paperSize;
    if (layout === 'a3-28') {
        paperSheet.classList.add("format-a3");
    } else if (layout === 'a4-9') {
        paperSheet.classList.add("format-a4", "grid-3x3");
    } else if (layout === 'a4-8') {
        paperSheet.classList.add("format-a4", "grid-4x2");
    }

    const gridContainer = document.getElementById("gridContainer");
    gridContainer.innerHTML = "";

    const capacity = getPaperCapacity();
    
    // Only display polaroids that fit on the *first page* in the preview layout
    const visiblePolaroids = polaroidList.slice(0, capacity);

    visiblePolaroids.forEach((pol, index) => {
        const card = document.createElement("div");
        card.className = "polaroid-card";
        card.draggable = true;
        card.dataset.index = index;
        card.dataset.id = pol.id;

        // Custom individual Polaroid background
        card.style.backgroundColor = pol.bgColor || '#ffffff';

        // Image wrapper with image inside
        const imgWrapper = document.createElement("div");
        imgWrapper.className = "polaroid-image-wrapper";

        const img = document.createElement("img");
        img.className = "polaroid-img";
        img.src = pol.croppedSrc;
        imgWrapper.appendChild(img);
        card.appendChild(imgWrapper);

        // Text Caption
        const caption = document.createElement("div");
        caption.className = "polaroid-caption";
        caption.innerText = pol.caption || "";
        
        // Match typography
        caption.style.fontFamily = `'${pol.captionFont}', sans-serif`;
        caption.style.color = pol.bgColor === '#1e293b' ? '#f8fafc' : '#1e293b';
        if (pol.captionFont === 'Caveat' || pol.captionFont === 'Satisfy') {
            caption.style.fontSize = "15px";
        } else {
            caption.style.fontSize = "11px";
        }
        card.appendChild(caption);

        // Edit/Delete buttons on hover
        const actions = document.createElement("div");
        actions.className = "polaroid-actions";
        
        const editBtn = document.createElement("div");
        editBtn.className = "action-badge edit";
        editBtn.innerHTML = `<i class="fas fa-edit"></i>`;
        editBtn.title = "Edit Photo";
        editBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            openModal(pol.id);
        });

        const deleteBtn = document.createElement("div");
        deleteBtn.className = "action-badge delete";
        deleteBtn.innerHTML = `<i class="fas fa-trash-alt"></i>`;
        deleteBtn.title = "Delete Photo";
        deleteBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            deletePolaroid(pol.id);
        });

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);
        card.appendChild(actions);

        // HTML5 Drag and Drop Events
        card.addEventListener("dragstart", handleDragStart);
        card.addEventListener("dragover", handleDragOver);
        card.addEventListener("drop", handleDrop);
        card.addEventListener("dragend", handleDragEnd);

        gridContainer.appendChild(card);
    });

    // Fill remaining grid slots with realistic placeholders to represent paper layout
    const remainingCount = capacity - visiblePolaroids.length;
    if (remainingCount > 0) {
        for (let i = 0; i < remainingCount; i++) {
            const slot = document.createElement("div");
            slot.className = "polaroid-card empty-slot";
            slot.style.border = "1px dashed rgba(0,0,0,0.05)";
            slot.style.backgroundColor = "rgba(0, 0, 0, 0.01)";
            gridContainer.appendChild(slot);
        }
    }
}

// --- Drag and Drop Sorting Core ---
function handleDragStart(e) {
    this.classList.add("dragging");
    dragStartIndex = parseInt(this.dataset.index);
    e.dataTransfer.effectAllowed = "move";
}

function handleDragOver(e) {
    e.preventDefault();
}

function handleDrop(e) {
    e.preventDefault();
    const dragEndIndex = parseInt(this.dataset.index);
    
    if (dragStartIndex !== null && dragEndIndex !== null && dragStartIndex !== dragEndIndex) {
        // Swap or move elements inside polaroidList
        const draggedPol = polaroidList[dragStartIndex];
        polaroidList.splice(dragStartIndex, 1);
        polaroidList.splice(dragEndIndex, 0, draggedPol);
        
        renderPreviewSheet();
    }
}

function handleDragEnd() {
    this.classList.remove("dragging");
    dragStartIndex = null;
}

// --- Polaroid Editor Modal Logic ---
function openModal(id) {
    editingId = id;
    const pol = polaroidList.find(p => p.id === id);
    if (!pol) return;

    // Load values into form fields
    document.getElementById("modalCaptionInput").value = pol.caption || "";
    document.getElementById("modalFontSelect").value = pol.captionFont || "Caveat";
    document.getElementById("modalCropSlider").value = pol.cropOffset || 50;

    // Set rotation active class
    const rotateBtns = document.querySelectorAll(".rotate-btn");
    rotateBtns.forEach(btn => {
        const deg = parseInt(btn.dataset.deg);
        if (deg === pol.rotation) {
            btn.classList.add("active");
        } else {
            btn.classList.remove("active");
        }
    });

    // Populate modal preview details
    updateModalPreviewLive();

    // Toggle Modal overlay CSS
    document.getElementById("editorModal").classList.add("open");
}

function closeModal() {
    document.getElementById("editorModal").classList.remove("open");
    editingId = null;
}

function updateModalPreviewLive() {
    const caption = document.getElementById("modalCaptionInput").value;
    const font = document.getElementById("modalFontSelect").value;
    const cropVal = parseInt(document.getElementById("modalCropSlider").value);
    
    const activeRotateBtn = document.querySelector(".rotate-btn.active");
    const rotation = activeRotateBtn ? parseInt(activeRotateBtn.dataset.deg) : 0;

    const pol = polaroidList.find(p => p.id === editingId);
    if (!pol) return;

    // Live update the polaroid mockup inside the modal body
    const mockText = document.getElementById("modalMockText");
    mockText.innerText = caption;
    mockText.style.fontFamily = `'${font}', sans-serif`;

    const mockImg = document.getElementById("modalMockImg");
    
    // Preview cropping and rotations using standard CSS transforms to keep it super lightweight and instant!
    mockImg.src = pol.rawSrc;
    
    let transformString = `rotate(${rotation}deg)`;
    mockImg.style.transform = transformString;

    // Center crop offset sliders preview: adjust background positioning or CSS scale/translates
    // To mimic canvas crop, we can use CSS transform scale and translates
    const isLandscape = pol.imgObject && pol.imgObject.width > pol.imgObject.height;
    
    // Basic CSS simulation of our canvas cropping engine
    if (isLandscape) {
        // Horizontal translation preview based on crop offset (0% to 100%)
        const pct = (cropVal - 50) * 0.4;
        mockImg.style.transform = `scale(1.3) translate(${pct}%, 0px) rotate(${rotation}deg)`;
    } else {
        // Vertical translation preview based on crop offset (0% to 100%)
        const pct = (cropVal - 50) * 0.4;
        mockImg.style.transform = `scale(1.3) translate(0px, ${pct}%) rotate(${rotation}deg)`;
    }
}

function savePolaroidEdit() {
    const pol = polaroidList.find(p => p.id === editingId);
    if (!pol) return;

    // Save inputs back to object
    pol.caption = document.getElementById("modalCaptionInput").value;
    pol.captionFont = document.getElementById("modalFontSelect").value;
    pol.cropOffset = parseInt(document.getElementById("modalCropSlider").value);
    
    const activeRotateBtn = document.querySelector(".rotate-btn.active");
    pol.rotation = activeRotateBtn ? parseInt(activeRotateBtn.dataset.deg) : 0;

    // Regenerate canvas and re-render preview
    renderPolaroidCanvas(pol, (finalDataUrl) => {
        pol.croppedSrc = finalDataUrl;
        renderPreviewSheet();
        closeModal();
    });
}

function deletePolaroid(id) {
    polaroidList = polaroidList.filter(p => p.id !== id);
    updateStats();
    renderPreviewSheet();
}

// --- Multi-Page landscape jsPDF Exporter Core ---
function downloadPDFPro() {
    if (polaroidList.length === 0) return;

    // Activate the progress bar overlay
    const progressOverlay = document.getElementById("progressOverlay");
    const progressFill = document.getElementById("progressFill");
    const progressLabel = document.getElementById("progressLabel");

    progressOverlay.classList.add("active");
    progressFill.style.width = "0%";
    progressLabel.innerText = "Initiating high-quality PDF engine...";

    setTimeout(() => {
        const { jsPDF } = window.jspdf;
        
        let orientation = "landscape";
        let format = "a3";
        let paperW = 420; // A3 width mm
        let paperH = 297; // A3 height mm
        let cols = 7;
        let rows = 4;

        if (settings.paperSize === 'a4-9') {
            format = "a4";
            paperW = 297; // A4 landscape width mm
            paperH = 210; // A4 landscape height mm
            cols = 3;
            rows = 3;
        } else if (settings.paperSize === 'a4-8') {
            format = "a4";
            paperW = 297;
            paperH = 210;
            cols = 4;
            rows = 2;
        }

        const doc = new jsPDF({
            orientation: orientation,
            unit: "mm",
            format: format,
            compress: true
        });

        const imageWidth = paperW / cols;
        const imageHeight = paperH / rows;
        const imagesPerPage = cols * rows;
        const totalImages = polaroidList.length;

        // Process step-by-step to prevent UI freezing and update progress bar
        let currentIdx = 0;

        function renderNextItem() {
            if (currentIdx >= totalImages) {
                // Done rendering! Save the PDF
                progressFill.style.width = "100%";
                progressLabel.innerText = "Saving file...";
                
                setTimeout(() => {
                    const filename = `OrmaPrint_${format.toUpperCase()}_Grid.pdf`;
                    doc.save(filename);
                    progressOverlay.classList.remove("active");
                }, 500);
                return;
            }

            const pageNum = Math.floor(currentIdx / imagesPerPage);
            const itemInPageIdx = currentIdx % imagesPerPage;

            // Add page if we just filled the previous page
            if (currentIdx > 0 && itemInPageIdx === 0) {
                doc.addPage();
            }

            const xIndex = itemInPageIdx % cols;
            const yIndex = Math.floor(itemInPageIdx / cols);

            const x = xIndex * imageWidth;
            const y = yIndex * imageHeight;

            const pol = polaroidList[currentIdx];

            // 1. Draw polaroid card onto pdf
            doc.addImage(pol.croppedSrc, "JPEG", x, y, imageWidth, imageHeight);

            // 2. Draw cutting guides if selected
            if (settings.showGuides) {
                doc.setDrawColor(200, 200, 200); // Light gray lines
                doc.setLineWidth(0.1);
                
                // Draw light rectangle guides
                doc.rect(x, y, imageWidth, imageHeight, "S");
            }

            // Update Progress Bar UI
            currentIdx++;
            const progressPercent = Math.round((currentIdx / totalImages) * 100);
            progressFill.style.width = `${progressPercent}%`;
            progressLabel.innerText = `Adding Polaroid ${currentIdx} of ${totalImages} (Page ${pageNum + 1})...`;

            // Queue next process with small timeout to allow UI to breathe
            setTimeout(renderNextItem, 20);
        }

        // Start step processing
        renderNextItem();

    }, 300);
}
