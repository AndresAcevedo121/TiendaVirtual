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
public class SedesClient {
    private final RestClient cliente;

    public SedesClient(
            @Value("${cobertura.url}") String url,
            @Value("${cobertura.api-key}") String apiKey) {
        var fabrica = new JdkClientHttpRequestFactory();
        fabrica.setReadTimeout(Duration.ofSeconds(5));
        cliente = RestClient.builder().baseUrl(url).requestFactory(fabrica)
                .defaultHeader("X-API-Key", apiKey).build();
    }

    public record Sede(int idtienda, String nombre, BigDecimal latitud, BigDecimal longitud, boolean bloqueada) {}

    public List<Sede> consultar() {
        try {
            Sede[] sedes = cliente.get().uri("/api/v1/sedes").retrieve().body(Sede[].class);
            if (sedes != null) return List.of(sedes);
        } catch (RestClientException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Sedes no disponibles", e);
        }
        throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Respuesta de sedes vacia");
    }

    public Sede buscar(int id) {
        return consultar().stream().filter(s -> s.idtienda() == id).findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Sede no encontrada"));
    }
}
