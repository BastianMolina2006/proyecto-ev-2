package cl.veterinaria.pedidos.service;

import cl.veterinaria.pedidos.model.ItemInventario;
import cl.veterinaria.pedidos.model.ItemPedido;
import cl.veterinaria.pedidos.model.Pedido;
import cl.veterinaria.pedidos.model.PedidoDetalle;
import cl.veterinaria.pedidos.model.PedidoRequest;
import cl.veterinaria.pedidos.repository.PedidoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// Pruebas de la lógica de negocio de los pedidos (inventario y repositorio son simulacros).
class PedidoServiceTest {

    private PedidoRepository repository;
    private InventarioClient inventario;
    private PedidoService service;

    @BeforeEach
    void preparar() {
        repository = mock(PedidoRepository.class);
        inventario = mock(InventarioClient.class);
        service = new PedidoService(repository, inventario);
    }

    private Pedido pedidoConEstado(String estado) {
        Pedido pedido = new Pedido();
        pedido.setEstado(estado);
        PedidoDetalle detalle = new PedidoDetalle();
        detalle.setCodigo("ME001");
        detalle.setCantidad(2);
        pedido.getDetalles().add(detalle);
        return pedido;
    }

    @Test
    void creaElPedidoConLosPreciosDeInventarioYCalculaElTotal() {
        PedidoRequest datos = new PedidoRequest(List.of(new ItemPedido("ME001", 2), new ItemPedido("ME002", 1)));
        when(inventario.descontar(eq("token"), anyList())).thenReturn(List.of(
                new ItemInventario("ME001", "Amoxibay 250mg", 4200, 2),
                new ItemInventario("ME002", "Enrox 50mg", 6800, 1)));
        when(repository.save(any(Pedido.class))).thenAnswer(invocacion -> invocacion.getArgument(0));

        Pedido pedido = service.crear("ana@email.com", "token", datos);

        assertEquals(Integer.valueOf(15200), pedido.getTotal()); // 4200 x 2 + 6800
        assertEquals(2, pedido.getDetalles().size());
        assertEquals("PENDIENTE", pedido.getEstado());
        assertEquals("ana@email.com", pedido.getUsuarioCorreo());
    }

    @Test
    void sumaLasCantidadesDeUnMismoCodigo() {
        PedidoRequest datos = new PedidoRequest(List.of(new ItemPedido("ME001", 1), new ItemPedido("ME001", 2)));
        when(inventario.descontar(eq("token"), anyList()))
                .thenReturn(List.of(new ItemInventario("ME001", "Amoxibay 250mg", 4200, 3)));
        when(repository.save(any(Pedido.class))).thenAnswer(invocacion -> invocacion.getArgument(0));

        service.crear("ana@email.com", "token", datos);

        verify(inventario).descontar(eq("token"), argThat(lista -> lista.size() == 1 && lista.get(0).cantidad() == 3));
    }

    @Test
    void noPermiteUnEstadoInvalido() {
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.cambiarEstado(1L, "INVENTADO", "token"));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
    }

    @Test
    void noModificaUnPedidoYaEntregado() {
        when(repository.findById(1L)).thenReturn(Optional.of(pedidoConEstado("ENTREGADO")));

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.cambiarEstado(1L, "LISTO", "token"));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void alCancelarUnPedidoSeDevuelveElStockAInventario() {
        when(repository.findById(1L)).thenReturn(Optional.of(pedidoConEstado("PENDIENTE")));
        when(repository.save(any(Pedido.class))).thenAnswer(invocacion -> invocacion.getArgument(0));

        Pedido cancelado = service.cambiarEstado(1L, "cancelado", "token");

        assertEquals("CANCELADO", cancelado.getEstado());
        verify(inventario).reponer(eq("token"), anyList());
    }
}
