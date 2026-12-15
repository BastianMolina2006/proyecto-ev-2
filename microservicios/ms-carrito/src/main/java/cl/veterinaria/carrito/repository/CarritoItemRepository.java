package cl.veterinaria.carrito.repository;

import cl.veterinaria.carrito.model.CarritoItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CarritoItemRepository extends JpaRepository<CarritoItem, Long> {

    List<CarritoItem> findByUsuarioCorreoOrderByFechaAgregadoDesc(String usuarioCorreo);

    Optional<CarritoItem> findByUsuarioCorreoAndTipoAndCodigo(String usuarioCorreo, String tipo, String codigo);

    Optional<CarritoItem> findByIdAndUsuarioCorreo(Long id, String usuarioCorreo);

    List<CarritoItem> findAllByOrderByUsuarioCorreoAscFechaAgregadoDesc();

    void deleteByUsuarioCorreo(String usuarioCorreo);
}
