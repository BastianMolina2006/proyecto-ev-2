package cl.veterinaria.reservas.controller;

import cl.veterinaria.reservas.model.Reserva;
import cl.veterinaria.reservas.model.ReservaRequest;
import cl.veterinaria.reservas.service.ReservaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Reservas", description = "Reserva de servicios veterinarios")
@RestController
@RequestMapping("/api/v1/reservas")
@CrossOrigin(origins = "http://localhost:5173")
public class ReservaController {

    private final ReservaService service;

    public ReservaController(ReservaService service) {
        this.service = service;
    }

    @Operation(summary = "Reservar un servicio para una mascota")
    @PostMapping
    public ResponseEntity<Reserva> crear(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody ReservaRequest datos) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.crear(jwt.getSubject(), datos));
    }

    @Operation(summary = "Ver mis reservas")
    @GetMapping("/mis")
    public List<Reserva> misReservas(@AuthenticationPrincipal Jwt jwt) {
        return service.misReservas(jwt.getSubject());
    }

    @Operation(summary = "Administrador: ver todas las reservas")
    @GetMapping
    public List<Reserva> todas() {
        return service.todas();
    }

    @Operation(summary = "Administrador: confirmar una reserva pendiente")
    @PutMapping("/{id}/confirmar")
    public Reserva confirmar(@PathVariable Long id) {
        return service.confirmar(id);
    }

    @Operation(summary = "Cancelar una reserva (el dueño o un administrador)")
    @PutMapping("/{id}/cancelar")
    public Reserva cancelar(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        boolean esAdmin = "ADMIN".equals(jwt.getClaimAsString("rol"));
        return service.cancelar(id, jwt.getSubject(), esAdmin);
    }
}
