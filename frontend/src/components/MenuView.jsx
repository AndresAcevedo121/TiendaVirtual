import React, { useState, useMemo } from 'react';
import {
  MapPin,
  Flame,
  Search,
  AlertTriangle,
  Bike,
  Store,
  ChevronRight,
  Tag
} from 'lucide-react';
import { formatCOP, BUSINESS_RULES } from '../utils/format';
import imagenReferencia from '../assets/pizza-pepperoni_web.jpg';

function descripcionVisible(texto = '') {
  // Algunas descripciones del POS incluyen una lista de precios antes de los ingredientes.
  if (!texto?.includes('$')) return texto;
  const ingredientes = texto.match(/\(([^$()]*)\)\s*$/);
  return ingredientes?.[1] || '';
}

function BloqueProductos({ categoria, familias }) {
  const [limite, setLimite] = useState(8);
  return (
    <section className="category-section">
      <h2 className="section-title">{categoria}</h2>
      <div className="products-grid-stitch">
        {familias.slice(0, limite).map(([nombre, opciones]) => (
          <article className="stitch-product-card" key={nombre}>
            <img className="menu-product-photo" src={imagenReferencia} alt="" loading="lazy" />
            <div className="product-card-body">
              <h3 className="product-card-title">{nombre}</h3>
              {descripcionVisible(opciones[0].descripcion) && (
                <p className="product-card-desc">{descripcionVisible(opciones[0].descripcion)}</p>
              )}
              <details>
                <summary className="btn-soft-navy" style={{ cursor: 'pointer' }}>Ver tamaños y precios</summary>
                <ul>
                  {opciones.map(prod => (
                    <li key={prod.idproducto}>
                      {prod.tamanoCodigo && prod.tamanoCodigo !== 'NA' ? prod.tamanoCodigo : prod.presentacion}
                      {' · '}{prod.precioBase == null ? 'Precio por confirmar' : formatCOP(prod.precioBase)}
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </article>
        ))}
      </div>
      {familias.length > limite && (
        <button type="button" className="btn-soft-navy" onClick={() => setLimite(limite + 8)}>
          Ver más de {categoria}
        </button>
      )}
    </section>
  );
}

export default function MenuView({
  catalogo,
  tiendaActual,
  onOpenSedesModal,
  onOpenCoberturaModal,
  onNavigate,
  searchQuery,
  onSearchChange,
  tipoEntrega
}) {
  const [selectedCategoryId, setSelectedCategoryId] = useState('Especialidades');
  const consulta = searchQuery.trim().toLocaleLowerCase('es');
  const categorias = useMemo(() => (catalogo?.categorias || []).map(cat => {
    const grupos = new Map();
    for (const prod of cat.productos) {
      if (prod.disponible === false) continue;
      if (!grupos.has(prod.nombre)) grupos.set(prod.nombre, []);
      grupos.get(prod.nombre).push(prod);
    }
    return { ...cat, familias: Array.from(grupos) };
  }), [catalogo]);

  const etiquetas = [
    ...categorias.filter(cat => cat.nombre !== 'Acompañantes'),
    ...categorias.filter(cat => cat.nombre === 'Acompañantes')
  ];
  const visibles = categorias.filter(cat => consulta || cat.idcategoria === selectedCategoryId)
    .map(cat => ({
      ...cat,
      familias: cat.familias.filter(([nombre, opciones]) =>
        [cat.nombre, nombre, ...opciones.map(p => descripcionVisible(p.descripcion))]
          .some(texto => texto?.toLocaleLowerCase('es').includes(consulta)))
    })).filter(cat => cat.familias.length);

  const isStoreBlocked = Boolean(tiendaActual?.bloqueada) || catalogo?.disponible === false;

  return (
    <div className="menu-page">
      {/* Tarjeta de Sede Activa */}
      <section className="container section-top-gap">
        <div className="active-store-card">
          <div className="active-store-info">
            <div className={`store-pulse-dot ${isStoreBlocked ? 'is-closed' : ''}`} />
            <div>
              <div className="active-store-heading">
                <span className="eyebrow-label">Sede que atiende tu pedido</span>
                <span className={`status-badge ${isStoreBlocked ? 'status-badge--error' : 'status-badge--success'}`}>
                  {isStoreBlocked ? 'Temporalmente cerrada' : 'Recibiendo pedidos'}
                </span>
              </div>
              <h2 className="active-store-name">
                Pizza Americana — {catalogo?.nombreTienda || tiendaActual?.nombre || 'Sede Principal'}
              </h2>
              <p className="active-store-meta">
                <span>
                  <MapPin size={14} /> {tiendaActual?.direccion || 'Cobertura Metropolitana'}
                </span>
                
                <span>
                  {tipoEntrega === 'RECOGER' ? (
                    <>
                      <Store size={14} /> Modo Recoger ($0 envío)
                    </>
                  ) : (
                    <>
                      <Bike size={14} /> Domicilio {formatCOP(BUSINESS_RULES.COSTO_DOMICILIO)} · Mín. {formatCOP(BUSINESS_RULES.PEDIDO_MINIMO_DOMICILIO)}
                    </>
                  )}
                </span>
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn-soft-navy"
            title="Validar cobertura"
            onClick={onOpenCoberturaModal}
          >
            <MapPin size={15} />
            <span>Validar cobertura</span>
          </button>
        </div>
      </section>

      {/* Hero Banner Agile Americana */}
      <section className="container hero-wrap">
        <div className="hero-banner">
          <div className="hero-glow hero-glow--left" />
          <div className="hero-glow hero-glow--right" />

          <div className="hero-content">
            <span className="hero-badge">
              <Flame size={15} />
              <span>Horneadas al instante · Masa artesanal</span>
            </span>
            <h1 className="hero-title">
              Explora nuestro menú
            </h1>
            <p className="hero-subtitle">
              Consulta los productos, tamaños y precios del catálogo.
            </p>
            <div className="hero-actions">
              <a href="#catalogo-menu" className="btn-hero-gold">
                <span>Explorar el Menú</span>
                <ChevronRight size={17} />
              </a>
              <button type="button" className="btn-hero-glass" onClick={() => onNavigate('promos')}>
                <Tag size={16} />
                <span>Ver Promos y Combos</span>
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* Barra Sticky de Categorías */}
      <div className="sticky-categories-bar" id="catalogo-menu">
        <div className="container categories-bar-inner">
          <div className="category-chips-scroll">
            {etiquetas.map(cat => (
              <button
                key={cat.idcategoria}
                type="button"
                className={`category-chip ${!consulta && selectedCategoryId === cat.idcategoria ? 'is-active' : ''}`}
                aria-expanded={!consulta && selectedCategoryId === cat.idcategoria}
                onClick={() => {
                  onSearchChange('');
                  setSelectedCategoryId(!consulta && selectedCategoryId === cat.idcategoria ? null : cat.idcategoria);
                }}
              >
                <span>{cat.nombre}</span>
                <span className="chip-count">{cat.familias.length}</span>
              </button>
            ))}
          </div>

          {searchQuery && (
            <div className="search-active-pill">
              <Search size={14} />
              <span>Filtro: &ldquo;{searchQuery}&rdquo;</span>
              <button type="button" onClick={() => onSearchChange('')}>
                Limpiar
              </button>
            </div>
          )}
        </div>
      </div>

      <section className="container catalog-layout">
        <div className="catalog-main-col">
          {!catalogo ? (
            <div className="empty-catalog-card">
              <p>Cargando catálogo de la sede seleccionada...</p>
            </div>
          ) : isStoreBlocked ? (
            <div className="info-banner info-banner--error">
              <AlertTriangle size={18} />
              <span>
                Esta sede está cerrada temporalmente por alta demanda. Puedes seleccionar otra sede disponible arriba.
              </span>
            </div>
          ) : null}

          {catalogo && !visibles.length && (
            <div className="empty-catalog-card">
              {consulta ? 'No encontramos productos para esa búsqueda.'
                : categorias.length ? 'Selecciona una categoría para ver sus productos.' : 'No hay productos disponibles.'}
            </div>
          )}
          {visibles.map(cat => (
            <BloqueProductos key={JSON.stringify([cat.idcategoria, consulta])} categoria={cat.nombre} familias={cat.familias} />
          ))}
        </div>

      </section>
    </div>
  );
}

