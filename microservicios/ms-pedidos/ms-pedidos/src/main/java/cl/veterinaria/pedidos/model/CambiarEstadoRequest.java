package cl.veterinaria.pedidos.model;

import jakarta.validation.constraints.NotBlank;

public record CambiarEstadoRequest(@NotBlank(message = "El estado es obligatorio") String estado) {
}
