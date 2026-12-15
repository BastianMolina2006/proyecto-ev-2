package cl.veterinaria.reservas.service;

import cl.veterinaria.reservas.model.Reserva;
import cl.veterinaria.reservas.model.ReservaRequest;
import cl.veterinaria.reservas.model.ServicioInventario;
import cl.veterinaria.reservas.repository.ReservaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Service
public class ReservaService {

    private static final LocalTime HORA_APERTURA = LocalTime.of(9, 0);
    private static final LocalTime HORA_CIERRE = LocalTime.of(18, 0);

    private final ReservaRepository repository;
    private final InventarioClient inventario;

    public ReservaService(ReservaRepository repository, InventarioClient inventario) {
        this.repository = repository;
        this.inventario = inventario;
    }

    // Reservar: valida la fecha y la hora, comprueba que el horario esté libre y guarda la reserva.
    public Reserva crear(String correo, ReservaRequest datos) {
        validarHorario(datos.fecha(), datos.hora());

        if (repository.existsByServicioCodigoAndFechaAndHoraAndEstadoNot(
                datos.servicioCodigo(), datos.fecha(), datos.hora(), "CANCELADA")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ese horario ya está reservado para este servicio.");
        }

        ServicioInventario servicio = inventario.servicio(datos.servicioCodigo());

        Reserva reserva = new Reserva();
        reserva.setUsuarioCorreo(correo);
        reserva.setServicioCodigo(servicio.codigo());
        reserva.setServicioNombre(servicio.nombre());
        reserva.setPrecio(servicio.precio());
        reserva.setMascota(datos.mascota().trim());
        reserva.setFecha(datos.fecha());
        reserva.setHora(datos.hora());
        reserva.setNotas(datos.notas());
        return repository.save(reserva);
    }

    public List<Reserva> misReservas(String correo) {
        return repository.findByUsuarioCorreoOrderByFechaDescHoraDesc(correo);
    }

    public List<Reserva> todas() {
        return repository.findAllByOrderByFechaDescHoraDesc();
    }

    // Administrador: confirma una reserva pendiente.
    public Reserva confirmar(Long id) {
        Reserva reserva = buscar(id);
        if (!reserva.getEstado().equals("PENDIENTE")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Solo se puede confirmar una reserva pendiente.");
        }
        reserva.setEstado("CONFIRMADA");
        return repository.save(reserva);
    }

    // Cancelar: el dueño de la reserva o un administrador.
    public Reserva cancelar(Long id, String correo, boolean esAdmin) {
        Reserva reserva = buscar(id);
        if (!esAdmin && !reserva.getUsuarioCorreo().equals(correo)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "No puedes cancelar la reserva de otro usuario.");
        }
        if (reserva.getEstado().equals("CANCELADA")) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "La reserva ya está cancelada.");
        }
        reserva.setEstado("CANCELADA");
        return repository.save(reserva);
    }

    private Reserva buscar(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Reserva no encontrada"));
    }

    private void validarHorario(LocalDate fecha, LocalTime hora) {
        if (fecha.isBefore(LocalDate.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La fecha no puede ser anterior a hoy.");
        }
        if (fecha.getDayOfWeek() == DayOfWeek.SUNDAY) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La clínica no atiende los domingos.");
        }
        if (hora.isBefore(HORA_APERTURA) || hora.isAfter(HORA_CIERRE)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El horario de atención es de 09:00 a 18:00.");
        }
        if (fecha.equals(LocalDate.now()) && hora.isBefore(LocalTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Esa hora ya pasó. Elige una hora posterior.");
        }
    }
}
