import React, {useState} from 'react';
import axios from 'axios';

export default function ImportExport({ onImported }){
  const [file, setFile] = useState(null);
  async function upload(){
    if(!file) return alert('Select file');
    const fd = new FormData();
    fd.append('file', file);
    await axios.post('/api/tables/import', fd);
    alert('Imported');
    onImported && onImported();
  }
  async function download(){
    const url = '/api/tables/export/all';
    window.location = url;
  }
  return (
    <div>
      <input type="file" accept=".xlsx,.xls" onChange={e=>setFile(e.target.files[0])} />
      <button onClick={upload}>Upload & Import</button>
      <button onClick={download}>Download Current Excel</button>
      <button onClick={()=>alert('Run bootstrap import via: docker exec -it backend npm run bootstrap or `npm run bootstrap` in backend`')}>Bootstrap Import Help</button>
    </div>
  );
}
