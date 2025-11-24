import React, {useState, useEffect} from 'react';
import axios from 'axios';

export default function TableView({ table }){
  const [rows, setRows] = useState([]);
  const [newRow, setNewRow] = useState({});

  useEffect(()=>{ fetch(); },[table]);
  async function fetch(){
    const r = await axios.get(`/api/tables/${table}`);
    setRows(r.data);
  }
  async function add(){
    await axios.post(`/api/tables/${table}`, newRow);
    setNewRow({});
    fetch();
  }

  const cols = rows.length ? Object.keys(rows[0]) : [];
  return (
    <div>
      <h3>{table}</h3>
      <table border={1} cellPadding={6} style={{width:'100%',borderCollapse:'collapse'}}>
        <thead>
          <tr>{cols.map(c=> <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r,idx)=> (
            <tr key={idx}>{cols.map(c=> <td key={c}>{JSON.stringify(r[c])}</td>)}</tr>
          ))}
        </tbody>
      </table>
      <h4>Add Row</h4>
      {cols.map(c=> (
        <div key={c}><label>{c}: </label><input value={newRow[c]||''} onChange={e=>setNewRow({...newRow,[c]:e.target.value})} /></div>
      ))}
      <button onClick={add}>Add</button>
    </div>
  );
}
