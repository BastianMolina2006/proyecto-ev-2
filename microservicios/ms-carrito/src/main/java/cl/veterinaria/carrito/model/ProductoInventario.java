package cl.veterinaria.carrito.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

// Datos que se leen de inventario-service (en servicios, "stock" viene vacío).
@JsonIgnoreProperties(ignoreUnknown = true)
public record ProductoInventario(String codigo, String nombre, Integer precio, Integer stock) {
}
