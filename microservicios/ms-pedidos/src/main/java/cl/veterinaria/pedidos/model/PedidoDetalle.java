package cl.veterinaria.pedidos.model;

import jakarta.persistence.*;
import lombok.Data;

// Una línea del pedido: qué medicamento, a qué precio y cuántas unidades.
@Data
@Entity
@Table(name = "pedido_detalle")
public class PedidoDetalle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 10)
    private String codigo;

    @Column(nullable = false, length = 150)
    private String nombre;

    @Column(name = "precio_unitario", nullable = false)
    private Integer precioUnitario;

    @Column(nullable = false)
    private Integer cantidad;
}
