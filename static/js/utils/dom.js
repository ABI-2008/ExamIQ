// Lightweight DOM & <template> hydration helpers (keeps all HTML markup in templates/*.html)

export function cloneTemplate(templateId) {
  const tpl = document.getElementById(templateId);
  if (!tpl) {
    throw new Error(`Missing HTML template: #${templateId}`);
  }
  const fragment = tpl.content.cloneNode(true);
  return fragment.firstElementChild || fragment;
}

export function qs(root, selector) {
  return root.querySelector(selector);
}

export function setText(root, selector, text) {
  const node = typeof selector === 'string' ? root.querySelector(selector) : selector;
  if (node) node.textContent = text ?? '';
  return node;
}

export function setVisible(root, selector, visible) {
  const node = typeof selector === 'string' ? root.querySelector(selector) : selector;
  if (node) node.hidden = !visible;
  return node;
}

export function clearChildren(node) {
  if (node) node.replaceChildren();
}

export function fillSelect(selectEl, options, selectedValue) {
  if (!selectEl) return;
  const frag = document.createDocumentFragment();
  options.forEach(({ value, label }) => {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = label;
    if (String(value) === String(selectedValue)) opt.selected = true;
    frag.appendChild(opt);
  });
  selectEl.replaceChildren(frag);
}

export function downloadFile(filename, content, mimeType = 'text/csv;charset=utf-8;') {
  try {
    const isCsv = filename.endsWith('.csv') || mimeType.includes('csv');
    // Prepend UTF-8 BOM so Excel opens Tamil and Unicode characters properly
    const blobData = (isCsv && typeof content === 'string' && !content.startsWith('\uFEFF'))
      ? '\uFEFF' + content
      : content;
    const blob = blobData instanceof Blob ? blobData : new Blob([blobData], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }, 1500);
    return true;
  } catch (err) {
    console.error('Download failed:', err);
    return false;
  }
}

export function downloadWordDocument(filename, title, htmlContent) {
  const safeTitle = String(title || 'Export')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
  const fullHtml = `<!DOCTYPE html>
<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
<head>
<meta charset='utf-8'>
<title>${safeTitle}</title>
<style>
body { font-family: 'Segoe UI', Calibri, Arial, sans-serif; font-size: 10.5pt; color: #1e293b; margin: 1in; }
h1 { font-size: 16pt; color: #0f172a; margin-bottom: 4pt; }
h2 { font-size: 13pt; color: #1e293b; margin-top: 12pt; margin-bottom: 4pt; }
p, div { line-height: 1.4; }
.header-box { text-align: center; border-bottom: 2pt solid #0f172a; padding-bottom: 8pt; margin-bottom: 12pt; }
.meta { font-size: 9pt; color: #64748b; }
table { border-collapse: collapse; width: 100%; margin-top: 10pt; margin-bottom: 12pt; font-size: 9.5pt; }
th, td { border: 1px solid #cbd5e1; padding: 6pt 8pt; text-align: left; }
th { background-color: #f1f5f9; font-weight: bold; color: #0f172a; }
tr:nth-child(even) { background-color: #f8fafc; }
.text-center { text-align: center; }
.text-right { text-align: right; }
.badge { display: inline-block; padding: 2pt 5pt; background: #e2e8f0; border-radius: 3pt; font-size: 8.5pt; }
</style>
</head>
<body>
${htmlContent}
</body>
</html>`;
  return downloadFile(filename, fullHtml, 'application/msword;charset=utf-8;');
}
