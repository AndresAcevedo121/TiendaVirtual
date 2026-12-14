package com.pizzaamericana.tienda.controller;

import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/pedidos")
public class PedidoController {
    @PostMapping({"", "/cotizar"})
    public ResponseEntity<Map<String, String>> pendiente() {
        return ResponseEntity.status(503).body(Map.of("message", "Pedidos y cotizaciones temporalmente no disponibles."));
    }
}
