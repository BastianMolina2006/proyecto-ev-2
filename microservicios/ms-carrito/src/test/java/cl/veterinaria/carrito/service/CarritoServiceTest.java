package cl.veterinaria.carrito.service;

import cl.veterinaria.carrito.model.CarritoItem;
import cl.veterinaria.carrito.model.ProductoInventario;
import cl.veterinaria.carrito.repository.CarritoItemRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

// Pruebas de la lógica de negocio del carrito (inventario y repositorio son simulacros).
class CarritoServiceTest {

    private CarritoItemRepository repository;
    private InventarioClient inventario;
    private CarritoService service;

    @BeforeEach
    void preparar() {
        repository = mock(CarritoItemRepository.class);
        inventario = mock(InventarioClient.class);
        service = new CarritoService(repository, inventario);
        when(repository.save(any(CarritoItem.class))).thenAnswer(invocacion -> invocacion.getArgument(0));
    }

    private CarritoItem itemExistente(String tipo, int cantidad) {
        CarritoItem item = new CarritoItem();
        item.setUsuarioCorreo("ana@email.com");
        item.setTipo(tipo);
        item.setCodigo("ME001");
        item.setCantidad(cantidad);
        item.setPrecio(4200);
        return item;
    }

    @Test
    void agregaUnMedicamentoConElPrecioDeInventario() {
        when(inventario.medicamento("ME001")).thenReturn(new ProductoInventario("ME001", "Amoxibay 250mg", 4200, 45));

        CarritoItem item = service.agregar("ana@email.com", "medicamento", "ME001", 2);

        assertEquals("MEDICAMENTO", item.getTipo());
        assertEquals(Integer.valueOf(4200), item.getPrecio());
        assertEquals(Integer.valueOf(2), item.getCantidad());
    }

    @Test
    void sumaLaCantidadSiElProductoYaEstaEnElCarrito() {
        when(repository.findByUsuarioCorreoAndTipoAndCodigo("ana@email.com", "MEDICAMENTO", "ME001"))
                .thenReturn(Optional.of(itemExistente("MEDICAMENTO", 1)));
        when(inventario.medicamento("ME001")).thenReturn(new ProductoInventario("ME001", "Amoxibay 250mg", 4200, 45));

        CarritoItem item = service.agregar("ana@email.com", "MEDICAMENTO", "ME001", 2);

        assertEquals(Integer.valueOf(3), item.getCantidad());
    }

    @Test
    void rechazaAgregarMasUnidadesQueElStock() {
        when(repository.findByUsuarioCorreoAndTipoAndCodigo("ana@email.com", "MEDICAMENTO", "ME001"))
                .thenReturn(Optional.of(itemExistente("MEDICAMENTO", 2)));
        when(inventario.medicamento("ME001")).thenReturn(new ProductoInventario("ME001", "Amoxibay 250mg", 4200, 3));

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.agregar("ana@email.com", "MEDICAMENTO", "ME001", 2));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
    }

    @Test
    void unServicioSoloSePuedeAgregarUnaVez() {
        when(repository.findByUsuarioCorreoAndTipoAndCodigo("ana@email.com", "SERVICIO", "SV001"))
                .thenReturn(Optional.of(itemExistente("SERVICIO", 1)));

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.agregar("ana@email.com", "SERVICIO", "SV001", 1));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
    }

    @Test
    void rechazaUnTipoDeProductoDesconocido() {
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.agregar("ana@email.com", "ROPA", "X1", 1));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
    }

    @Test
    void noPermiteQuitarUnProductoDeOtroUsuario() {
        when(repository.findByIdAndUsuarioCorreo(5L, "ana@email.com")).thenReturn(Optional.empty());

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.quitar("ana@email.com", 5L));

        assertEquals(HttpStatus.NOT_FOUND, error.getStatusCode());
    }
}
