package cl.veterinaria.inventario.service;

import cl.veterinaria.inventario.model.ItemStock;
import cl.veterinaria.inventario.model.ItemStockRespuesta;
import cl.veterinaria.inventario.model.Medicamento;
import cl.veterinaria.inventario.repository.MedicamentoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// Pruebas de la lógica de negocio del inventario: descontar y reponer stock.
class MedicamentoServiceTest {

    private MedicamentoRepository repository;
    private MedicamentoService service;

    @BeforeEach
    void preparar() {
        repository = mock(MedicamentoRepository.class);
        service = new MedicamentoService(repository);
    }

    private Medicamento medicamento(int stock) {
        Medicamento m = new Medicamento();
        m.setCodigo("ME001");
        m.setNombre("Amoxibay 250mg");
        m.setPrecio(4200);
        m.setStock(stock);
        when(repository.findById("ME001")).thenReturn(Optional.of(m));
        return m;
    }

    @Test
    void descontarRestaElStockYDevuelveElPrecioReal() {
        Medicamento m = medicamento(10);

        List<ItemStockRespuesta> resultado = service.descontar(List.of(new ItemStock("ME001", 3)));

        assertEquals(Integer.valueOf(7), m.getStock());
        assertEquals(Integer.valueOf(4200), resultado.get(0).precio());
        assertEquals(Integer.valueOf(3), resultado.get(0).cantidad());
    }

    @Test
    void descontarFallaSiNoHayStockSuficiente() {
        medicamento(2);

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.descontar(List.of(new ItemStock("ME001", 5))));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void descontarRechazaUnaCantidadInvalida() {
        medicamento(10);

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.descontar(List.of(new ItemStock("ME001", 0))));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
    }

    @Test
    void reponerSumaElStock() {
        Medicamento m = medicamento(2);

        service.reponer(List.of(new ItemStock("ME001", 5)));

        assertEquals(Integer.valueOf(7), m.getStock());
    }

    @Test
    void noSePuedeCrearUnMedicamentoConUnCodigoRepetido() {
        when(repository.existsById("ME001")).thenReturn(true);
        Medicamento nuevo = new Medicamento();
        nuevo.setCodigo("ME001");

        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> service.crear(nuevo));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
    }
}
