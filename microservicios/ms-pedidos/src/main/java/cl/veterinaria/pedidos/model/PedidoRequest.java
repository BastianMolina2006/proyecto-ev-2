package cl.veterinaria.pedidos.model;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record PedidoRequest(@NotEmpty(message = "El pedido debe tener al menos un producto") List<@Valid ItemPedido> items) {
}
