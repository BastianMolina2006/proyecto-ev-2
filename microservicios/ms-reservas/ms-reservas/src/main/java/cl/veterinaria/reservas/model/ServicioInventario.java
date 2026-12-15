package cl.veterinaria.reservas.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

// Datos que se leen de inventario-service.
@JsonIgnoreProperties(ignoreUnknown = true)
public record ServicioInventario(String codigo, String nombre, Integer precio) {
}
