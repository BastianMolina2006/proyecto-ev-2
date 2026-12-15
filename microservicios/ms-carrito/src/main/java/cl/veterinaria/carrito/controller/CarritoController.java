package cl.veterinaria.carrito.controller;

import cl.veterinaria.carrito.model.AgregarItemRequest;
import cl.veterinaria.carrito.model.CambiarCantidadRequest;
import cl.veterinaria.carrito.model.CarritoItem;
import cl.veterinaria.carrito.service.CarritoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

// El usuario siempre sale del token (jwt.getSubject() = correo), nunca de la petición.
@Tag(name = "Carrito", description = "Carrito de compras de cada usuario")
@RestController
@RequestMapping("/api/v1/carrito")
@CrossOrigin(origins = "http://localhost:5173")
public class CarritoController {

    private final CarritoService service;

    public CarritoController(CarritoService service) {
        this.service = service;
    }

    @Operation(summary = "Ver mi carrito")
    @GetMapping
    public List<CarritoItem> miCarrito(@AuthenticationPrincipal Jwt jwt) {
        return service.listar(jwt.getSubject());
    }

    @Operation(summary = "Agregar un medicamento o servicio a mi carrito")
    @PostMapping("/items")
    public ResponseEntity<CarritoItem> agregar(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody AgregarItemRequest datos) {
        CarritoItem item = service.agregar(jwt.getSubject(), datos.tipo(), datos.codigo(), datos.cantidad());
        return ResponseEntity.status(HttpStatus.CREATED).body(item);
    }

    @Operation(summary = "Cambiar la cantidad de un medicamento de mi carrito")
    @PutMapping("/items/{id}")
    public CarritoItem cambiarCantidad(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id,
                                       @Valid @RequestBody CambiarCantidadRequest datos) {
        return service.cambiarCantidad(jwt.getSubject(), id, datos.cantidad());
    }

    @Operation(summary = "Quitar un producto de mi carrito")
    @DeleteMapping("/items/{id}")
    public ResponseEntity<Void> quitar(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        service.quitar(jwt.getSubject(), id);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Vaciar mi carrito")
    @DeleteMapping
    public ResponseEntity<Void> vaciar(@AuthenticationPrincipal Jwt jwt) {
        service.vaciar(jwt.getSubject());
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Administrador: ver los carritos de todos los usuarios")
    @GetMapping("/admin")
    public List<CarritoItem> todos() {
        return service.listarTodos();
    }

    @Operation(summary = "Administrador: vaciar el carrito de un usuario")
    @DeleteMapping("/admin")
    public ResponseEntity<Void> vaciarDeUsuario(@RequestParam String correo) {
        service.vaciarDeUsuario(correo);
        return ResponseEntity.noContent().build();
    }
}
