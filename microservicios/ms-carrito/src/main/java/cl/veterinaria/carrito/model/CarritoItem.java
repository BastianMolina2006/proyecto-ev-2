package cl.veterinaria.carrito.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

// Un producto (medicamento) o servicio agregado al carrito de un usuario.
@Data
@Entity
@Table(name = "carrito_item")
public class CarritoItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Correo del usuario dueño del carrito (viene del token JWT).
    @Column(name = "usuario_correo", nullable = false, length = 150)
    private String usuarioCorreo;

    // MEDICAMENTO o SERVICIO
    @Column(nullable = false, length = 12)
    private String tipo;

    @Column(nullable = false, length = 10)
    private String codigo;

    @Column(nullable = false, length = 150)
    private String nombre;

    @Column(nullable = false)
    private Integer precio;

    @Column(nullable = false)
    private Integer cantidad;

    @Column(name = "fecha_agregado", nullable = false, updatable = false)
    private LocalDateTime fechaAgregado;

    @PrePersist
    protected void asignarFecha() {
        this.fechaAgregado = LocalDateTime.now();
    }
}
