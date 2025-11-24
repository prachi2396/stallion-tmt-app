import XLSX from 'xlsx';
import ExcelJS from 'exceljs';

export function parseExcelBuffer(buffer) {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheets = {};
  workbook.SheetNames.forEach(name => {
    const ws = workbook.Sheets[name];
    const json = XLSX.utils.sheet_to_json(ws, { defval: null });
    sheets[name] = json;
  });
  return sheets;
}

export async function buildExcelBufferFromTables(tables) {
  const wb = new ExcelJS.Workbook();
  for (const [name, rows] of Object.entries(tables)) {
    const sheetName = name.substring(0,31);
    const ws = wb.addWorksheet(sheetName);
    if (rows.length > 0) {
      ws.columns = Object.keys(rows[0]).map(k=>({ header: k, key: k }));
      rows.forEach(r=> ws.addRow(r));
    } else {
      ws.addRow(["No Data"]);
    }
  }
  return await wb.xlsx.writeBuffer();
}

export function inferSqlType(values) {
  // Very conservative: if all values are numbers -> numeric; if all look like ISO dates -> date; else text
  const nonNull = values.filter(v=>v!==null && v!==undefined && v!=='');
  if (nonNull.length===0) return 'text';
  const allNum = nonNull.every(v=>typeof v === 'number' || (!isNaN(v) && v.toString().trim()!==''));
  if (allNum) return 'numeric';
  const isoDate = /^\d{4}-\d{2}-\d{2}/;
  const allDate = nonNull.every(v => (typeof v === 'string' && isoDate.test(v)) || v instanceof Date);
  if (allDate) return 'date';
  return 'text';
}
