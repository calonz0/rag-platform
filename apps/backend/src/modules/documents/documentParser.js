const fs = require('fs');
const pdfParse = require('pdf-parse');
const XLSX = require('xlsx');
const mammoth = require('mammoth');
const { parse: csvParse } = require('csv-parse/sync');

async function parseFile(filePath, fileType) {
  switch (fileType.toLowerCase()) {
    case 'pdf':  return parsePdf(filePath);
    case 'xlsx':
    case 'xls':  return parseExcel(filePath);
    case 'csv':  return parseCsv(filePath);
    case 'txt':  return parseTxt(filePath);
    case 'docx':
    case 'doc':  return parseDocx(filePath);
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
}

async function parsePdf(filePath) {
  const buf = fs.readFileSync(filePath);
  const data = await pdfParse(buf);
  return clean(data.text);
}

function parseExcel(filePath) {
  const wb = XLSX.readFile(filePath);
  const lines = [];
  for (const name of wb.SheetNames) {
    lines.push(`## Sheet: ${name}`);
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1 });
    for (const row of rows) {
      const cells = row.filter((c) => c !== null && c !== undefined && String(c).trim() !== '');
      if (cells.length) lines.push(cells.map(String).join('\t'));
    }
  }
  return clean(lines.join('\n'));
}

function parseCsv(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const records = csvParse(content, { skip_empty_lines: true, relax_quotes: true });
  return clean(records.map((r) => r.join(', ')).join('\n'));
}

function parseTxt(filePath) {
  return clean(fs.readFileSync(filePath, 'utf-8'));
}

async function parseDocx(filePath) {
  const result = await mammoth.extractRawText({ path: filePath });
  return clean(result.value);
}

function clean(text) {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[^\S\n]+/g, ' ')
    .trim();
}

module.exports = { parseFile };
