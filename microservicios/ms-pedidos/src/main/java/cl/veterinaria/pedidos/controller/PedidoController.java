package cl.veterinaria.pedidos.controller;

import cl.veterinaria.pedidos.model.CambiarEstadoRequest;
import cl.veterinaria.pedidos.model.Pedido;
import cl.veterinaria.pedidos.model.PedidoRequest;
import cl.veterinaria.pedidos.service.PedidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Pedidos", description = "Compra de medicamentos")
@RestController
@RequestMapping("/api/v1/pedidos")
@CrossOrigin(origins = "http://localhost:5173")
public class PedidoController {

    private final PedidoService service;

    public PedidoController(PedidoService service) {
        this.service = service;
    }

    @Operation(summary = "Confirmar una compra de medicamentos (descuenta el stock)")
    @PostMapping
    public ResponseEntity<Pedido> crear(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody PedidoRequest datos) {
        Pedido pedido = service.crear(jwt.getSubject(), jwt.getTokenValue(), datos);
        return ResponseEntity.status(HttpStatus.CREATED).body(pedido);
    }

    @Operation(summary = "Ver mis pedidos")
    @GetMapping("/mis")
    public List<Pedido> misPedidos(@AuthenticationPrincipal Jwt jwt) {
        return service.misPedidos(jwt.getSubject());
    }

    @Operation(summary = "Administrador o vendedor: ver todos los pedidos")
    @GetMapping
    public List<Pedido> todos() {
        return service.todos();
    }

    @Operation(summary = "Administrador o vendedor: ver el detalle de un pedido")
    @GetMapping("/{id}")
    public Pedido detalle(@PathVariable Long id) {
        return service.obtener(id);
    }

    @Operation(summary = "Administrador: cambiar el estado de un pedido (LISTO, ENTREGADO o CANCELADO)")
    @PutMapping("/{id}/estado")
    public Pedido cambiarEstado(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
                                @Valid @RequestBody CambiarEstadoRequest datos) {
        return service.cambiarEstado(id, datos.estado(), jwt.getTokenValue());
    }
}
