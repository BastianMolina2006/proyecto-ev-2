package cl.veterinaria.reservas.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

// Datos para reservar. El nombre y el precio del servicio los obtiene el servidor desde inventario.
public record ReservaRequest(
        @NotBlank(message = "El servicio es obligatorio") String servicioCodigo,
        @NotBlank(message = "Debe indicar el nombre de la mascota") String mascota,
        @NotNull(message = "Debe indicar la fecha") LocalDate fecha,
        @NotNull(message = "Debe indicar la hora") LocalTime hora,
        String notas) {
}
