package cl.veterinaria.reservas.repository;

import cl.veterinaria.reservas.model.Reserva;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface ReservaRepository extends JpaRepository<Reserva, Long> {

    List<Reserva> findByUsuarioCorreoOrderByFechaDescHoraDesc(String usuarioCorreo);

    List<Reserva> findAllByOrderByFechaDescHoraDesc();

    // ¿Ya hay una reserva vigente de ese servicio en ese horario?
    boolean existsByServicioCodigoAndFechaAndHoraAndEstadoNot(String servicioCodigo, LocalDate fecha, LocalTime hora, String estado);
}
