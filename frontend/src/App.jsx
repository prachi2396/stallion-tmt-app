import React, {useState, useEffect} from 'react';
import ImportExport from './components/ImportExport';
import TableView from './components/TableView';
import axios from 'axios';

export default function App(){
  const [tables, setTables] = useState([]);
  const [selected, setSelected] = useState(null);

  useEffect(()=>{ fetchTables(); },[]);
  async function fetchTables(){
    const r = await axios.get('/api/tables');
    setTables(r.data);
    if(r.data.length) setSelected(r.data[0]);
  }

  return (
    <div style={{padding:20,fontFamily:'sans-serif'}}>
      <h2>Stallion TMT - Excel → DB</h2>
      <ImportExport onImported={fetchTables} />
      <hr />
      <div style={{display:'flex',gap:20}}>
        <div style={{minWidth:200}}>
          <h4>Tables</h4>
          <ul>
            {tables.map(t=> (
              <li key={t}><button onClick={()=>setSelected(t)}>{t}</button></li>
            ))}
          </ul>
        </div>
        <div style={{flex:1}}>
          {selected ? <TableView table={selected} /> : <div>No table selected</div>}
        </div>
      </div>
    </div>
  );
}
