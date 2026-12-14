package com.pizzaamericana.tienda.service;

import com.pizzaamericana.tienda.dto.CatalogoDTO;
import com.pizzaamericana.tienda.exception.NegocioException;
import com.pizzaamericana.tienda.client.CatalogoClient;
import com.pizzaamericana.tienda.model.Tienda;
import com.pizzaamericana.tienda.client.SedesClient;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import org.springframework.stereotype.Service;

@Service
public class CatalogoService {
    private final SedesClient sedes;
    private final CatalogoClient catalogo;

    public CatalogoService(SedesClient sedes, CatalogoClient catalogo) {
        this.sedes = sedes;
        this.catalogo = catalogo;
    }

    public CatalogoDTO.MenuTiendaResponse obtenerMenuPorTienda(Integer idtienda) {
        var tienda = sedes.buscar(idtienda);

        CatalogoDTO.MenuTiendaResponse response = new CatalogoDTO.MenuTiendaResponse();
        response.setIdtienda(tienda.idtienda());
        response.setNombreTienda(tienda.nombre());
        response.setDisponible(!tienda.bloqueada());

        var categorias = new LinkedHashMap<String, CatalogoDTO.CategoriaResponse>();
        for (var origen : catalogo.consultar()) {
            String bloque = origen.bloqueCatalogo();
            var categoria = categorias.computeIfAbsent(bloque == null || bloque.isBlank() ? "Otros" : bloque, nombre -> {
                var nueva = new CatalogoDTO.CategoriaResponse();
                nueva.setIdcategoria(categorias.size() + 1);
                nueva.setNombre(nombre);
                nueva.setProductos(new ArrayList<>());
                return nueva;
            });
            var producto = new CatalogoDTO.ProductoResponse();
            producto.setIdproducto(origen.idProducto());
            producto.setNombre(origen.nombreCatalogo() == null || origen.nombreCatalogo().isBlank()
                    ? origen.descripcion() : origen.nombreCatalogo());
            producto.setDescripcion(origen.descripcionCatalogo());
            producto.setTamanoCodigo(origen.tamano());
            producto.setPrecioBase(origen.precios() == null ? null : origen.precios().precio1());
            categoria.getProductos().add(producto);
        }
        response.setCategorias(new ArrayList<>(categorias.values()));
        return response;
    }
}
