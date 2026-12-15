package cl.veterinaria.inventario.model;

// Respuesta de la compra: datos reales del medicamento (nombre y precio) y la cantidad descontada.
public record ItemStockRespuesta(String codigo, String nombre, Integer precio, Integer cantidad) {
}
