package cl.veterinaria.carrito.model;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

// Datos para agregar algo al carrito. El nombre y el precio los obtiene el servidor desde inventario.
public record AgregarItemRequest(
        @NotBlank(message = "El tipo es obligatorio (MEDICAMENTO o SERVICIO)") String tipo,
        @NotBlank(message = "El código es obligatorio") String codigo,
        @NotNull(message = "La cantidad es obligatoria") @Min(value = 1, message = "La cantidad mínima es 1") Integer cantidad) {
}
