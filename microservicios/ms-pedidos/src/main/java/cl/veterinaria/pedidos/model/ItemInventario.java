package cl.veterinaria.pedidos.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

// Respuesta de inventario al descontar stock: datos reales del medicamento.
@JsonIgnoreProperties(ignoreUnknown = true)
public record ItemInventario(String codigo, String nombre, Integer precio, Integer cantidad) {
}
