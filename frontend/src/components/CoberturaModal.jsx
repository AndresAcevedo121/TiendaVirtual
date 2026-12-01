import React, { useState, useEffect, useRef } from 'react';
import { MapPin, X, CheckCircle2, AlertTriangle, RefreshCw, Store } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { validarCobertura } from '../services/api';

const MEDELLIN_CENTER = [6.2442, -75.5812];

function crearPinIcono(color) {
  return L.divIcon({
    className: 'cobertura-map-pin',
    html: `<svg width="32" height="42" viewBox="0 0 32 42" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 0C7.163 0 0 7.163 0 16c0 11.2 14.3 24.6 15.1 25.3a1.3 1.3 0 0 0 1.8 0C17.7 40.6 32 27.2 32 16 32 7.163 24.837 0 16 0z" fill="${color}"/>
      <circle cx="16" cy="15.5" r="6" fill="#ffffff"/>
    </svg>`,
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -38]
  });
}

function crearContenidoPopup(titulo, subtitulo) {
  const contenedor = document.createElement('div');
  contenedor.style.fontSize = '0.85rem';
  contenedor.style.lineHeight = '1.35';

  const strong = document.createElement('strong');
  strong.textContent = titulo;
  contenedor.appendChild(strong);

  if (subtitulo) {
    const br = document.createElement('br');
    const span = document.createElement('span');
    span.style.color = '#475569';
    span.textContent = subtitulo;
    contenedor.appendChild(br);
    contenedor.appendChild(span);
  }
  return contenedor;
}

export default function CoberturaModal({
  isOpen,
  onClose,
  tiendas = [],
  tiendaActual,
  onSelectTienda,
  customerDraft,
  onSaveCustomerDraft
}) {
  const [direccion, setDireccion] = useState(customerDraft?.direccion || '');
  const [municipio, setMunicipio] = useState(
    customerDraft?.municipio || tiendaActual?.municipio || 'Medellin'
  );
  const [barrio, setBarrio] = useState(customerDraft?.barrio || '');
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [error, setError] = useState(null);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      if (customerDraft?.direccion && !direccion) setDireccion(customerDraft.direccion);
      if (customerDraft?.municipio) setMunicipio(customerDraft.municipio);
      if (customerDraft?.barrio && !barrio) setBarrio(customerDraft.barrio);
    }
  }, [isOpen, customerDraft]);

  // Inicializar mapa Leaflet cuando se abre el modal
  useEffect(() => {
    if (!isOpen || !mapContainerRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: MEDELLIN_CENTER,
      zoom: 12,
      zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    mapInstanceRef.current = map;

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      clearTimeout(timer);
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [isOpen]);

  // Mover marcador cuando llegue resultado con coordenadas reales
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!isOpen || !map) return;

    if (resultado && resultado.latitud != null && resultado.longitud != null) {
      const coords = [resultado.latitud, resultado.longitud];
      const pinColor = resultado.cobertura && resultado.tiendaDisponible ? '#16a34a' : '#d97706';
      const icono = crearPinIcono(pinColor);

      if (markerRef.current) {
        markerRef.current.setLatLng(coords).setIcon(icono);
      } else {
        markerRef.current = L.marker(coords, { icon: icono }).addTo(map);
      }

      const tituloPopup = resultado.cobertura
        ? `Sede ${resultado.nombreTienda}`
        : 'Sin cobertura de domicilio';
      const subtituloPopup = resultado.direccionEncontrada || direccion;

      markerRef.current.bindPopup(crearContenidoPopup(tituloPopup, subtituloPopup)).openPopup();
      map.setView(coords, 16, { animate: true });
    }
  }, [isOpen, resultado, direccion]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!direccion.trim()) {
      setError('Por favor ingresa una dirección para validar la cobertura.');
      return;
    }

    setLoading(true);
    setError(null);
    setResultado(null);

    try {
      const res = await validarCobertura({
        direccion: direccion.trim(),
        municipio: municipio.trim() || 'Medellin',
        barrio: barrio.trim() || undefined
      });
      setResultado(res);

      if (res.cobertura && res.tiendaDisponible && res.idTienda) {
        const tiendaEncontrada = tiendas.find(t => t.idtienda === res.idTienda);
        if (tiendaEncontrada && onSelectTienda) {
          onSelectTienda(tiendaEncontrada);
        }
        if (onSaveCustomerDraft) {
          onSaveCustomerDraft({
            ...(customerDraft || {}),
            direccion: direccion.trim(),
            municipio: municipio.trim() || 'Medellin',
            barrio: barrio.trim()
          });
        }
      }
    } catch (err) {
      setError(err.message || 'No pudimos consultar la cobertura en este momento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-sheet modal-sheet--md"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Validar cobertura de domicilio"
      >
        <div className="modal-sheet-header">
          <div>
            <span className="eyebrow-label">Cobertura en tiempo real</span>
            <h2 className="modal-sheet-title">Verifica tu dirección de entrega</h2>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>

        {/* Mapa interactivo Leaflet + OpenStreetMap */}
        <div
          ref={mapContainerRef}
          aria-label="Mapa de cobertura"
          style={{
            width: '100%',
            height: '250px',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            marginTop: '0.75rem',
            overflow: 'hidden',
            zIndex: 1
          }}
        />

        <form onSubmit={handleSubmit} className="form-fields-grid" style={{ marginTop: '0.85rem' }}>
          <div className="form-field form-field--full">
            <label htmlFor="cov-dir">Dirección de entrega *</label>
            <input
              id="cov-dir"
              type="text"
              required
              placeholder="Ej: Carrera 45 # 70-10"
              value={direccion}
              onChange={e => {
                setDireccion(e.target.value);
                if (resultado) setResultado(null);
                if (error) setError(null);
              }}
            />
          </div>

          <div className="form-field">
            <label htmlFor="cov-mun">Municipio</label>
            <input
              id="cov-mun"
              type="text"
              placeholder="Ej: Medellín, Bello, Envigado"
              value={municipio}
              onChange={e => setMunicipio(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="cov-barrio">Barrio (opcional)</label>
            <input
              id="cov-barrio"
              type="text"
              placeholder="Ej: Manrique, Laureles"
              value={barrio}
              onChange={e => setBarrio(e.target.value)}
            />
          </div>

          <div className="form-field form-field--full" style={{ marginTop: '0.25rem' }}>
            <button
              type="submit"
              disabled={loading || !direccion.trim()}
              className="btn-primary-pill btn-full"
            >
              {loading ? (
                <>
                  <RefreshCw size={16} className="spin-icon" />
                  <span>Consultando cobertura...</span>
                </>
              ) : (
                <>
                  <MapPin size={16} />
                  <span>Verificar cobertura</span>
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div className="info-banner info-banner--error" style={{ marginTop: '1rem' }}>
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        {resultado && (
          <div
            className={`info-banner ${
              resultado.cobertura && resultado.tiendaDisponible
                ? 'info-banner--success'
                : 'info-banner--amber'
            }`}
            style={{ marginTop: '1rem', flexDirection: 'column', alignItems: 'flex-start', gap: '0.5rem' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
              {resultado.cobertura && resultado.tiendaDisponible ? (
                <CheckCircle2 size={18} />
              ) : (
                <AlertTriangle size={18} />
              )}
              <span>
                {resultado.cobertura
                  ? resultado.tiendaDisponible
                    ? `¡Cobertura confirmada! Sede asignada: ${resultado.nombreTienda}`
                    : `Sede ${resultado.nombreTienda || 'asignada'} cerrada temporalmente`
                  : 'Sin cobertura de domicilio en esta dirección'}
              </span>
            </div>

            <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.92 }}>
              {resultado.mensaje}
            </p>

            {resultado.cobertura && resultado.tiendaDisponible && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', marginTop: '0.25rem' }}>
                <Store size={14} />
                <span>
                  ID Tienda asignada: <strong>{resultado.idTienda}</strong> · La sede ha sido seleccionada para tu pedido.
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
