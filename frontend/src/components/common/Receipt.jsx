import React, { useEffect, useState } from 'react';
import api from '../../services/api';

export default function Receipt({ path, thumbnail = false }) {
  const [file, setFile] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    let url;
    setFile(null);
    if (!/^\/api\/expenses\/receipts\/[\w.-]+$/i.test(path)) {
      setFile(false);
      return;
    }
    api.get(path.slice(4), { responseType: 'blob', signal: controller.signal })
      .then(({data}) => {
        if (controller.signal.aborted) return;
        if (!/^image\/(jpeg|png|gif|webp)$|^application\/pdf$/.test(data.type)) throw Error();
        url = URL.createObjectURL(data);
        setFile(url);
      }).catch(() => { if (!controller.signal.aborted) setFile(false); });
    return () => { controller.abort(); if (url) URL.revokeObjectURL(url); };
  }, [path]);
  if (!file) return <span className="text-sm text-text-secondary">{file === false ? 'Receipt unavailable' : 'Loading receipt…'}</span>;
  const preview = /\.pdf$/i.test(path) ? 'PDF receipt' : <img src={file} alt="Receipt" className="max-h-96 object-contain mx-auto" />;
  return thumbnail ? preview : <a href={file} target="_blank" rel="noopener noreferrer" className="text-accent">{preview}</a>;
}
