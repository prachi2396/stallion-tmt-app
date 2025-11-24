import fs from 'fs';
import path from 'path';
import { parseExcelBuffer, inferSqlType } from './excel-utils.js';
import { pool } from './db.js';

const WORKBOOK_PATH = process.env.WORKBOOK_PATH || '/mnt/data/Stallion TMT Stock.xlsx';

async function run() {
  console.log('Reading workbook:', WORKBOOK_PATH);
  const buffer = fs.readFileSync(WORKBOOK_PATH);
  const sheets = parseExcelBuffer(buffer);

  for (const [sheetName, rows] of Object.entries(sheets)) {
    const table = sheetName.toLowerCase().replace(/[^a-z0-9_]/g,'_').slice(0,60);
    console.log('Creating table for sheet:', sheetName, '->', table);
    if (rows.length === 0) {
      console.log('No rows, skipping table creation for', sheetName);
      continue;
    }
    const cols = Object.keys(rows[0]);
    // infer column types
    const colDefs = [];
    for (const col of cols) {
      const values = rows.map(r=>r[col]);
      const type = inferSqlType(values);
      colDefs.push({ col, type });
    }

    // create table
    const createCols = ['id uuid primary key default gen_random_uuid()', 'source_row_index integer', 'created_at timestamptz default now()', 'updated_at timestamptz default now()'];
    for (const c of colDefs) {
      // safe column name
      const cname = c.col.toLowerCase().replace(/[^a-z0-9_]/g,'_').slice(0,60);
      const sqlType = c.type === 'numeric' ? 'numeric' : (c.type === 'date' ? 'date' : 'text');
      createCols.push(`"${cname}" ${sqlType}`);
    }
    const createSql = `CREATE EXTENSION IF NOT EXISTS pgcrypto;\nCREATE TABLE IF NOT EXISTS "${table}" (${createCols.join(', ')});`;
    await pool.query(createSql);

    // insert rows
    for (let i=0;i<rows.length;i++){
      const r = rows[i];
      const colsList = [];
      const vals = [];
      const placeholders = [];
      let idx = 1;
      for (const col of cols) {
        const cname = col.toLowerCase().replace(/[^a-z0-9_]/g,'_').slice(0,60);
        colsList.push(`"${cname}"`);
        vals.push(r[col]);
        placeholders.push(`$${idx++}`);
      }
      // include source_row_index
      const sql = `INSERT INTO "${table}" (source_row_index, ${colsList.join(',')}) VALUES (${i+1}, ${placeholders.join(',')})`;
      try {
        await pool.query(sql, vals);
      } catch (err) {
        console.error('Insert error for table', table, 'row', i+1, err.message);
      }
    }
    console.log('Imported', rows.length, 'rows into', table);
  }
  console.log('Bootstrap import finished');
  process.exit(0);
}

run().catch(err=>{console.error(err); process.exit(1);});
