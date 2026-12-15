package cl.veterinaria.pedidos.model;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

// Compra de medicamentos de un cliente. Se paga y se retira en la clínica.
@Data
@Entity
@Table(name = "pedido")
public class Pedido {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_correo", nullable = false, length = 150)
    private String usuarioCorreo;

    @Column(nullable = false, updatable = false)
    private LocalDateTime fecha;

    @Column(nullable = false)
    private Integer total;

    // PENDIENTE -> LISTO (para retiro) -> ENTREGADO, o CANCELADO
    @Column(nullable = false, length = 20)
    private String estado = "PENDIENTE";

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @JoinColumn(name = "pedido_id", nullable = false)
    private List<PedidoDetalle> detalles = new ArrayList<>();

    @PrePersist
    protected void asignarFecha() {
        this.fecha = LocalDateTime.now();
    }
}
