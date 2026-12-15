package cl.veterinaria.reservas.service;

import cl.veterinaria.reservas.model.Reserva;
import cl.veterinaria.reservas.model.ReservaRequest;
import cl.veterinaria.reservas.model.ServicioInventario;
import cl.veterinaria.reservas.repository.ReservaRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// Pruebas de la lógica de negocio de las reservas (sin base de datos: el repositorio es un simulacro).
class ReservaServiceTest {

    private ReservaRepository repository;
    private InventarioClient inventario;
    private ReservaService service;

    @BeforeEach
    void preparar() {
        repository = mock(ReservaRepository.class);
        inventario = mock(InventarioClient.class);
        service = new ReservaService(repository, inventario);
    }

    // Próxima fecha futura que no sea domingo.
    private LocalDate fechaHabil() {
        LocalDate fecha = LocalDate.now().plusDays(1);
        while (fecha.getDayOfWeek() == DayOfWeek.SUNDAY) {
            fecha = fecha.plusDays(1);
        }
        return fecha;
    }

    private ReservaRequest solicitud(LocalDate fecha, LocalTime hora) {
        return new ReservaRequest("SV001", "Firulais", fecha, hora, null);
    }

    @Test
    void creaLaReservaConElNombreYElPrecioDeInventario() {
        when(inventario.servicio("SV001")).thenReturn(new ServicioInventario("SV001", "Consulta general", 15000));
        when(repository.save(any(Reserva.class))).thenAnswer(invocacion -> invocacion.getArgument(0));

        Reserva reserva = service.crear("ana@email.com", solicitud(fechaHabil(), LocalTime.of(10, 30)));

        assertEquals("Consulta general", reserva.getServicioNombre());
        assertEquals(Integer.valueOf(15000), reserva.getPrecio());
        assertEquals("ana@email.com", reserva.getUsuarioCorreo());
        assertEquals("PENDIENTE", reserva.getEstado());
    }

    @Test
    void rechazaUnaFechaPasada() {
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.crear("ana@email.com", solicitud(LocalDate.now().minusDays(1), LocalTime.of(10, 0))));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void rechazaLosDomingos() {
        LocalDate domingo = LocalDate.now().plusDays(1);
        while (domingo.getDayOfWeek() != DayOfWeek.SUNDAY) {
            domingo = domingo.plusDays(1);
        }
        final LocalDate fecha = domingo;

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.crear("ana@email.com", solicitud(fecha, LocalTime.of(10, 0))));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
    }

    @Test
    void rechazaUnaHoraFueraDelHorarioDeAtencion() {
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.crear("ana@email.com", solicitud(fechaHabil(), LocalTime.of(20, 0))));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
    }

    @Test
    void rechazaUnHorarioQueYaEstaReservado() {
        when(repository.existsByServicioCodigoAndFechaAndHoraAndEstadoNot(anyString(), any(), any(), anyString())).thenReturn(true);

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.crear("ana@email.com", solicitud(fechaHabil(), LocalTime.of(10, 0))));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
        verify(repository, never()).save(any());
    }

    @Test
    void soloElDuenoPuedeCancelarSuReserva() {
        Reserva reserva = new Reserva();
        reserva.setUsuarioCorreo("ana@email.com");
        reserva.setEstado("PENDIENTE");
        when(repository.findById(1L)).thenReturn(Optional.of(reserva));

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.cancelar(1L, "otro@email.com", false));

        assertEquals(HttpStatus.FORBIDDEN, error.getStatusCode());
    }

    @Test
    void elAdministradorPuedeCancelarCualquierReserva() {
        Reserva reserva = new Reserva();
        reserva.setUsuarioCorreo("ana@email.com");
        reserva.setEstado("PENDIENTE");
        when(repository.findById(1L)).thenReturn(Optional.of(reserva));
        when(repository.save(any(Reserva.class))).thenAnswer(invocacion -> invocacion.getArgument(0));

        Reserva cancelada = service.cancelar(1L, "admin@sanmarcos.cl", true);

        assertEquals("CANCELADA", cancelada.getEstado());
    }

    @Test
    void soloSeConfirmaUnaReservaPendiente() {
        Reserva reserva = new Reserva();
        reserva.setEstado("CANCELADA");
        when(repository.findById(1L)).thenReturn(Optional.of(reserva));

        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> service.confirmar(1L));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
    }
}
