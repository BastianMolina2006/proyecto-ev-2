package cl.veterinaria.pedidos.repository;

import cl.veterinaria.pedidos.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {

    List<Pedido> findByUsuarioCorreoOrderByFechaDesc(String usuarioCorreo);

    List<Pedido> findAllByOrderByFechaDesc();
}
