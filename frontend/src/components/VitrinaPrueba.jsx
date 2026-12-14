import React, { useEffect, useState } from 'react';
import { fetchVitrina } from '../services/api';

export default function VitrinaPrueba() {
  const [productos, setProductos] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    fetchVitrina(controller.signal).then(setProductos).catch(e => {
      if (!controller.signal.aborted) setError(e.message);
    });
    return () => controller.abort();
  }, []);

  return <main className="main-workspace">
    <a href="?">Volver a la tienda</a>
    <h1>Catálogo de pruebas</h1>
    {error && <p role="alert">{error}</p>}
    {!error && !productos && <p>Cargando productos…</p>}
    {productos && <p>{productos.length} productos en vitrina</p>}
    <ul>{productos?.map(p => <li key={p.idProducto}>
      <strong>{p.nombreCatalogo || p.descripcion}</strong>
      {' · '}{[p.bloqueCatalogo, p.tamano, p.descripcionCatalogo].filter(Boolean).join(' · ')}
    </li>)}</ul>
  </main>;
}
