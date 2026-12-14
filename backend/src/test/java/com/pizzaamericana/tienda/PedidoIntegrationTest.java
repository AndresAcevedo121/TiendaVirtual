package com.pizzaamericana.tienda;

import javax.sql.DataSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {"cobertura.url=http://localhost:1", "cobertura.api-key=prueba"})
class PedidoIntegrationTest {
    @Autowired
    private WebApplicationContext contexto;

    @Test
    void arrancaSinBaseLocalYPedidosPendientesResponden503() throws Exception {
        assertTrue(contexto.getBeansOfType(DataSource.class).isEmpty());
        var mvc = MockMvcBuilders.webAppContextSetup(contexto).build();
        mvc.perform(post("/api/v1/pedidos")).andExpect(status().isServiceUnavailable());
        mvc.perform(post("/api/v1/pedidos/cotizar")).andExpect(status().isServiceUnavailable());
    }
}
