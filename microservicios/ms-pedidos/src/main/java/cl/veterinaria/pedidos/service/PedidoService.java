package cl.veterinaria.pedidos.service;

import cl.veterinaria.pedidos.model.ItemInventario;
import cl.veterinaria.pedidos.model.ItemPedido;
import cl.veterinaria.pedidos.model.Pedido;
import cl.veterinaria.pedidos.model.PedidoDetalle;
import cl.veterinaria.pedidos.model.PedidoRequest;
import cl.veterinaria.pedidos.repository.PedidoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class PedidoService {

    private static final Set<String> ESTADOS_VALIDOS = Set.of("LISTO", "ENTREGADO", "CANCELADO");

    private final PedidoRepository repository;
    private final InventarioClient inventario;

    public PedidoService(PedidoRepository repository, InventarioClient inventario) {
        this.repository = repository;
        this.inventario = inventario;
    }

    // Comprar: 1) inventario descuenta el stock y entrega los precios reales, 2) se guarda el pedido.
    public Pedido crear(String correo, String token, PedidoRequest datos) {
        // Si un código viene repetido, se suman las cantidades.
        Map<String, Integer> agrupado = new LinkedHashMap<>();
        for (ItemPedido item : datos.items()) {
            agrupado.merge(item.codigo(), item.cantidad(), Integer::sum);
        }
        List<ItemPedido> items = agrupado.entrySet().stream()
                .map(e -> new ItemPedido(e.getKey(), e.getValue()))
                .toList();

        List<ItemInventario> confirmados = inventario.descontar(token, items);

        Pedido pedido = new Pedido();
        pedido.setUsuarioCorreo(correo);
        int total = 0;
        for (ItemInventario confirmado : confirmados) {
            PedidoDetalle detalle = new PedidoDetalle();
            detalle.setCodigo(confirmado.codigo());
            detalle.setNombre(confirmado.nombre());
            detalle.setPrecioUnitario(confirmado.precio());
            detalle.setCantidad(confirmado.cantidad());
            pedido.getDetalles().add(detalle);
            total += confirmado.precio() * confirmado.cantidad();
        }
        pedido.setTotal(total);
        return repository.save(pedido);
    }

    public List<Pedido> misPedidos(String correo) {
        return repository.findByUsuarioCorreoOrderByFechaDesc(correo);
    }

    public Pedido obtener(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido no encontrado"));
    }

    public List<Pedido> todos() {
        return repository.findAllByOrderByFechaDesc();
    }

    // Cambiar el estado (administrador). Al cancelar se devuelve el stock a inventario.
    public Pedido cambiarEstado(Long id, String nuevoEstado, String token) {
        String estado = nuevoEstado.trim().toUpperCase();
        if (!ESTADOS_VALIDOS.contains(estado)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El estado debe ser LISTO, ENTREGADO o CANCELADO.");
        }
        Pedido pedido = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido no encontrado"));
        if (pedido.getEstado().equals("ENTREGADO") || pedido.getEstado().equals("CANCELADO")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "El pedido ya está finalizado y no se puede modificar.");
        }
        if (estado.equals("CANCELADO")) {
            List<ItemPedido> items = pedido.getDetalles().stream()
                    .map(d -> new ItemPedido(d.getCodigo(), d.getCantidad()))
                    .toList();
            inventario.reponer(token, items);
        }
        pedido.setEstado(estado);
        return repository.save(pedido);
    }
}
