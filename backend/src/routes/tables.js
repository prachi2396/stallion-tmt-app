import express from 'express';
import { pool } from '../db.js';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { parseExcelBuffer, buildExcelBufferFromTables } from '../excel-utils.js';

const upload = multer({ storage: multer.memoryStorage() });
const router = express.Router();

// List available tables (schema public)
router.get('/', async (req,res)=>{
  const r = await pool.query(`SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'`);
  res.json(r.rows.map(r=>r.table_name));
});

// Get rows from a table
router.get('/:table', async (req,res)=>{
  const table = req.params.table;
  const r = await pool.query(`SELECT * FROM "${table}" ORDER BY created_at DESC LIMIT 1000`);
  res.json(r.rows);
});

// Insert row
router.post('/:table', async (req,res)=>{
  const table = req.params.table;
  const data = req.body;
  const cols = Object.keys(data).map(c=>`"${c}"`).join(',');
  const vals = Object.values(data);
  const placeholders = vals.map((_,i)=>`$${i+1}`).join(',');
  const sql = `INSERT INTO "${table}" (${cols}) VALUES (${placeholders}) RETURNING *`;
  try{
    const r = await pool.query(sql, vals);
    res.json(r.rows[0]);
  }catch(err){ res.status(500).json({ error: err.message }); }
});

// Export all tables to excel
router.get('/export/all', async (req,res)=>{
  // fetch all tables and rows
  const tablesRes = await pool.query(`SELECT table_name FROM information_schema.tables WHERE table_schema='public' AND table_type='BASE TABLE'`);
  const out = {};
  for(const t of tablesRes.rows){
    const name = t.table_name;
    const r = await pool.query(`SELECT * FROM "${name}" ORDER BY created_at`);
    out[name] = r.rows;
  }
  const buf = await buildExcelBufferFromTables(out);
  res.setHeader('Content-Disposition','attachment; filename=stallion_export.xlsx');
  res.setHeader('Content-Type','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.send(buf);
});

// Import excel through API (merge - append)
router.post('/import', upload.single('file'), async (req,res)=>{
  try{
    const sheets = parseExcelBuffer(req.file.buffer);
    // naive: create tables if not exist and insert rows similar to bootstrap (for brevity, delegate to import-bootstrap in production)
    for (const [sheetName, rows] of Object.entries(sheets)){
      const table = sheetName.toLowerCase().replace(/[^a-z0-9_]/g,'_').slice(0,60);
      if (rows.length === 0) continue;
      // ensure table exists (very simple check: try select)
      try{ await pool.query(`SELECT 1 FROM "${table}" LIMIT 1`); }
      catch(e){
        // create table with all text columns
        const cols = Object.keys(rows[0]);
        const createCols = ['id uuid primary key default gen_random_uuid()', 'source_row_index integer', 'created_at timestamptz default now()', 'updated_at timestamptz default now()'];
        for(const c of cols){
          const cname = c.toLowerCase().replace(/[^a-z0-9_]/g,'_').slice(0,60);
          createCols.push(`"${cname}" text`);
        }
        await pool.query(`CREATE EXTENSION IF NOT EXISTS pgcrypto; CREATE TABLE IF NOT EXISTS "${table}" (${createCols.join(',')})`);
      }
      // insert rows
      for(let i=0;i<rows.length;i++){
        const r = rows[i];
        const cols = Object.keys(r).map(c=>`"${c.toLowerCase().replace(/[^a-z0-9_]/g,'_').slice(0,60)}"`);
        const vals = Object.values(r);
        const placeholders = vals.map((_,idx)=>`$${idx+1}`);
        const sql = `INSERT INTO "${table}" (source_row_index, ${cols.join(',')}) VALUES (${i+1}, ${placeholders.join(',')})`;
        try{ await pool.query(sql, vals); } catch(err){ console.error(err.message); }
      }
    }
    res.json({ success: true });
  }catch(err){ res.status(500).json({ error: err.message }); }
});

export default router;
