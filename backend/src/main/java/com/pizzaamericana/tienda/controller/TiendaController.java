package com.pizzaamericana.tienda.controller;

import com.pizzaamericana.tienda.client.SedesClient.Sede;
import com.pizzaamericana.tienda.client.SedesClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/tiendas")
public class TiendaController {

    @Autowired
    private SedesClient sedes;

    @GetMapping
    public ResponseEntity<List<Sede>> listarTiendasActivas() {
        return ResponseEntity.ok(sedes.consultar());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Sede> obtenerTienda(@PathVariable Integer id) {
        return ResponseEntity.ok(sedes.buscar(id));
    }
}

