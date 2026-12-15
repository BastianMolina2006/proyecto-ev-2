package cl.veterinaria.pedidos.model;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

// Un medicamento y la cantidad que se quiere comprar.
public record ItemPedido(
        @NotBlank(message = "El código es obligatorio") String codigo,
        @NotNull(message = "La cantidad es obligatoria") @Min(value = 1, message = "La cantidad mínima es 1") Integer cantidad) {
}
