package com.pizzaamericana.tienda.controller;

import com.pizzaamericana.tienda.client.CatalogoClient;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CatalogoVitrinaController {
    private final CatalogoClient catalogo;

    public CatalogoVitrinaController(CatalogoClient catalogo) {
        this.catalogo = catalogo;
    }

    @GetMapping("/api/v1/catalogo/vitrina")
    public List<CatalogoClient.Producto> consultar() {
        return catalogo.consultar();
    }
}
