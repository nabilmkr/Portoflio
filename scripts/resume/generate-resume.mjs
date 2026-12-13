/**
 * Generate public/resume/resume.pdf from scripts/resume/resume.html
 *
 * Usage:  node scripts/resume/generate-resume.mjs
 *
 * Renders the resume HTML with headless Chromium (Playwright), then stamps
 * clean document metadata (Title / Author / Subject / Keywords) with pdf-lib
 * so the Hero "Download Resume" button always serves a valid, well-labelled
 * PDF that stays in sync with the portfolio data.
 *
 * Re-run this after editing resume.html.
 */
import { chromium } from 'playwright';
import { PDFDocument } from 'pdf-lib';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..', '..');
const srcHtml = resolve(__dirname, 'resume.html');
const outPdf = resolve(root, 'public', 'resume', 'nabil-makarim-resume.pdf');

const META = {
  title: 'Nabil Makarim — Resume',
  author: 'Nabil Makarim',
  subject: 'Software Developer Intern · Full-Stack Web & Applied AI',
  keywords:
    'Nabil Makarim, Software Engineer, Full-Stack Developer, Applied AI, React, Laravel, FastAPI',
};

mkdirSync(dirname(outPdf), { recursive: true });

// 1) Render the HTML to a PDF with Chromium.
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(srcHtml).href, { waitUntil: 'networkidle' });
  await page.emulateMedia({ media: 'print' });
  await page.pdf({
    path: outPdf,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: false,
    displayHeaderFooter: true,
    headerTemplate: '<div></div>',
    footerTemplate:
      '<div style="width:100%;font-size:8px;color:#8a877d;padding:0 40px;display:flex;justify-content:space-between;">' +
      '<span>Nabil Makarim — Resume</span>' +
      '<span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>' +
      '</div>',
    margin: { top: '12mm', bottom: '13mm', left: '0mm', right: '0mm' },
    tagged: true,
    outline: true,
  });
} finally {
  await browser.close();
}

// 2) Stamp proper document metadata (Chromium only sets Title/Creator/Producer).
const pdf = await PDFDocument.load(readFileSync(outPdf));
pdf.setTitle(META.title);
pdf.setAuthor(META.author);
pdf.setSubject(META.subject);
pdf.setKeywords(META.keywords.split(', '));
pdf.setCreator('Nabil Makarim — portfolio resume generator');
pdf.setProducer('Playwright (Chromium) + pdf-lib');
pdf.setCreationDate(new Date());
pdf.setModificationDate(new Date());
writeFileSync(outPdf, await pdf.save({ useObjectStreams: false }));

console.log(`Wrote ${outPdf}`);
