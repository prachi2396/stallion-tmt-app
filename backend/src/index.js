import express from 'express';
import dotenv from 'dotenv';
import { ensureDbReady } from './db.js';
import tablesRouter from './routes/tables.js';

dotenv.config({ path: './.env' });
const app = express();
app.use(express.json());

app.use('/api/tables', tablesRouter);

app.get('/health', (req,res)=> res.json({ ok: true }));

const PORT = process.env.PORT || 4000;

async function start(){
  await ensureDbReady();
  app.listen(PORT, ()=> console.log('Backend listening on', PORT));
}
start();
