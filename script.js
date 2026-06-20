const { PDFDocument } = PDFLib;

// DOM Elements
const dropzone = document.getElementById('dropzone');
const fileInput = document.getElementById('file-input');
const fileList = document.getElementById('file-list');
const actionsSection = document.getElementById('actions-section');
const mergeBtn = document.getElementById('merge-btn');
const filenameInput = document.getElementById('filename');
const loadingOverlay = document.getElementById('loading-overlay');
const previewModal = document.getElementById('preview-modal');
const closeModalBtn = document.getElementById('close-modal');
const modalBody = document.getElementById('modal-body');
const modalTitle = document.getElementById('modal-title');

// State
let selectedFiles = [];

// Initialize SortableJS
new Sortable(fileList, {
  animation: 150,
  handle: '.drag-handle',
  ghostClass: 'sortable-ghost',
  onEnd: function (evt) {
    // Reorder the internal array based on drag & drop
    const itemEl = evt.item;
    const oldIndex = evt.oldIndex;
    const newIndex = evt.newIndex;
    
    if (oldIndex !== newIndex) {
      const movedItem = selectedFiles.splice(oldIndex, 1)[0];
      selectedFiles.splice(newIndex, 0, movedItem);
    }
  },
});

// Event Listeners for Drag and Drop
['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
  dropzone.addEventListener(eventName, preventDefaults, false);
});

function preventDefaults(e) {
  e.preventDefault();
  e.stopPropagation();
}

['dragenter', 'dragover'].forEach(eventName => {
  dropzone.addEventListener(eventName, () => {
    dropzone.classList.add('dragover');
  }, false);
});

['dragleave', 'drop'].forEach(eventName => {
  dropzone.addEventListener(eventName, () => {
    dropzone.classList.remove('dragover');
  }, false);
});

dropzone.addEventListener('drop', (e) => {
  const dt = e.dataTransfer;
  const files = dt.files;
  handleFiles(files);
});

fileInput.addEventListener('change', (e) => {
  handleFiles(e.target.files);
  // Reset input so the same file can be selected again if needed
  fileInput.value = '';
});

// Handle incoming files
function handleFiles(files) {
  const newFiles = Array.from(files).filter(file => {
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      alert(`Invalid file type: ${file.name}. Only PDF, PNG, and JPG are supported.`);
      return false;
    }
    return true;
  });

  if (newFiles.length === 0) return;

  newFiles.forEach(file => {
    const id = 'file_' + Math.random().toString(36).substr(2, 9);
    const type = file.type.includes('pdf') ? 'pdf' : file.type.split('/')[1];
    
    selectedFiles.push({
      id,
      file,
      type,
      name: file.name,
      size: file.size,
      url: URL.createObjectURL(file)
    });
  });

  renderFileList();
}

// Render the UI list of files
function renderFileList() {
  fileList.innerHTML = '';
  
  if (selectedFiles.length > 0) {
    actionsSection.style.display = 'flex';
  } else {
    actionsSection.style.display = 'none';
  }

  selectedFiles.forEach((fileData) => {
    const li = document.createElement('li');
    li.className = 'file-item';
    li.dataset.id = fileData.id;

    // Determine icon
    let iconHtml = '';
    if (fileData.type === 'pdf') {
      iconHtml = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`;
    } else {
      iconHtml = `<img src="${fileData.url}" alt="${fileData.name}">`;
    }

    li.innerHTML = `
      <div class="drag-handle" title="Drag to reorder">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
      </div>
      <div class="file-icon">
        ${iconHtml}
      </div>
      <div class="file-info">
        <div class="file-name" title="${fileData.name}">${fileData.name}</div>
        <div class="file-meta">${formatBytes(fileData.size)} • ${fileData.type.toUpperCase()}</div>
      </div>
      <div class="item-actions">
        <button class="btn-icon" onclick="previewFile('${fileData.id}')" title="Preview">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
        </button>
        <button class="btn-icon danger" onclick="removeFile('${fileData.id}')" title="Remove">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
        </button>
      </div>
    `;
    fileList.appendChild(li);
  });
}

// Format bytes helper
function formatBytes(bytes, decimals = 2) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}

// Actions exposed to global scope for inline onclick handlers
window.removeFile = function(id) {
  const index = selectedFiles.findIndex(f => f.id === id);
  if (index !== -1) {
    URL.revokeObjectURL(selectedFiles[index].url);
    selectedFiles.splice(index, 1);
    renderFileList();
  }
}

window.previewFile = function(id) {
  const fileData = selectedFiles.find(f => f.id === id);
  if(!fileData) return;
  
  modalTitle.textContent = fileData.name;
  
  if(fileData.type === 'pdf') {
    modalBody.innerHTML = `<iframe src="${fileData.url}#toolbar=0" class="preview-pdf"></iframe>`;
  } else {
    modalBody.innerHTML = `<img src="${fileData.url}" class="preview-image">`;
  }
  
  previewModal.classList.add('active');
}

// Modal handling
closeModalBtn.addEventListener('click', () => {
  previewModal.classList.remove('active');
  // Clear iframe/image to free memory
  setTimeout(() => {
    modalBody.innerHTML = '';
  }, 200);
});

// Close modal on outside click
previewModal.addEventListener('click', (e) => {
  if (e.target === previewModal) {
    closeModalBtn.click();
  }
});

// Merge logic
mergeBtn.addEventListener('click', async () => {
  if (selectedFiles.length === 0) {
    alert("Please add some files first.");
    return;
  }

  loadingOverlay.style.display = 'flex';

  try {
    const mergedPdf = await PDFDocument.create();

    for (const fileData of selectedFiles) {
      const arrayBuffer = await fileData.file.arrayBuffer();

      if (fileData.type === 'pdf') {
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      } else if (['png', 'jpeg', 'jpg'].includes(fileData.type)) {
        let image;
        if (fileData.type === 'png') {
          image = await mergedPdf.embedPng(arrayBuffer);
        } else {
          image = await mergedPdf.embedJpg(arrayBuffer);
        }
        
        const { width, height } = image.scale(1);
        const page = mergedPdf.addPage([width, height]);
        page.drawImage(image, {
          x: 0,
          y: 0,
          width: width,
          height: height,
        });
      }
    }

    const pdfBytes = await mergedPdf.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    let name = filenameInput.value.trim() || 'merged_document';
    a.download = name.endsWith('.pdf') ? name : `${name}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
  } catch (error) {
    console.error("Merge error:", error);
    alert('An error occurred while merging the files. This might happen with password-protected PDFs or unsupported image encodings.');
  } finally {
    loadingOverlay.style.display = 'none';
  }
});
