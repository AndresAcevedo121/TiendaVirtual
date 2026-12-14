package com.pizzaamericana.tienda.client;

import java.time.Duration;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.client.JdkClientHttpRequestFactory;

import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.server.ResponseStatusException;

@Component
public class CatalogoClient {
    private final RestClient cliente;

    public CatalogoClient(
            @Value("${catalogo.url:${cobertura.url}}") String url,
            @Value("${catalogo.api-key:${cobertura.api-key}}") String apiKey) {
        var fabrica = new JdkClientHttpRequestFactory();
        fabrica.setReadTimeout(Duration.ofSeconds(5));
        cliente = RestClient.builder().baseUrl(url).requestFactory(fabrica)
                .defaultHeader("X-API-Key", apiKey).build();
    }

    public record Producto(int idProducto, String nombreCatalogo, String descripcion,
            String descripcionCatalogo, String bloqueCatalogo, String tamano, Precios precios) {}

    public record Precios(BigDecimal precio1) {}

    public List<Producto> consultar() {
        try {
            Producto[] productos = cliente.get()
                    .uri("/api/v1/catalogo/productos?soloVendibles=true&soloVitrina=true")
                    .retrieve().body(Producto[].class);
            if (productos != null) return List.of(productos);
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Catálogo no disponible", e);
        }
        throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Respuesta de catálogo vacía");
    }
}
