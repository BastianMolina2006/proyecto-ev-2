package cl.veterinaria.reservas.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

// Reserva de un servicio veterinario para una mascota, en una fecha y hora.
@Data
@Entity
@Table(name = "reserva")
public class Reserva {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_correo", nullable = false, length = 150)
    private String usuarioCorreo;

    @Column(name = "servicio_codigo", nullable = false, length = 10)
    private String servicioCodigo;

    @Column(name = "servicio_nombre", nullable = false, length = 150)
    private String servicioNombre;

    @Column(nullable = false)
    private Integer precio;

    @Column(nullable = false, length = 80)
    private String mascota;

    @Column(nullable = false)
    private LocalDate fecha;

    @Column(nullable = false)
    private LocalTime hora;

    @Column(length = 255)
    private String notas;

    // PENDIENTE -> CONFIRMADA, o CANCELADA
    @Column(nullable = false, length = 20)
    private String estado = "PENDIENTE";

    @Column(name = "fecha_creacion", nullable = false, updatable = false)
    private LocalDateTime fechaCreacion;

    @PrePersist
    protected void asignarFechaCreacion() {
        this.fechaCreacion = LocalDateTime.now();
    }
}
