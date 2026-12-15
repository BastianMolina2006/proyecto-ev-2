package cl.veterinaria.contactos.service;

import cl.veterinaria.contactos.model.Contacto;
import cl.veterinaria.contactos.repository.ContactoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

// Pruebas de la lógica de negocio de los mensajes de contacto.
class ContactoServiceTest {

    private ContactoRepository repository;
    private ContactoService service;

    @BeforeEach
    void preparar() {
        repository = mock(ContactoRepository.class);
        service = new ContactoService(repository);
        when(repository.save(any(Contacto.class))).thenAnswer(invocacion -> invocacion.getArgument(0));
    }

    @Test
    void todoContactoNuevoQuedaPendienteYSinId() {
        Contacto contacto = new Contacto();
        contacto.setId(99L);
        contacto.setEstado("ATENDIDO");
        contacto.setNombreCompleto("Cristian Vega");

        Contacto guardado = service.guardar(contacto);

        assertEquals("PENDIENTE", guardado.getEstado());
        assertNull(guardado.getId());
    }

    @Test
    void marcarAtendidoCambiaElEstado() {
        Contacto contacto = new Contacto();
        contacto.setEstado("PENDIENTE");
        when(repository.findById(1L)).thenReturn(Optional.of(contacto));

        Contacto atendido = service.marcarAtendido(1L);

        assertEquals("ATENDIDO", atendido.getEstado());
    }

    @Test
    void marcarAtendidoUnContactoInexistenteDevuelve404() {
        when(repository.findById(7L)).thenReturn(Optional.empty());

        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> service.marcarAtendido(7L));

        assertEquals(HttpStatus.NOT_FOUND, error.getStatusCode());
    }

    @Test
    void eliminarUnContactoInexistenteDevuelve404() {
        when(repository.existsById(7L)).thenReturn(false);

        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> service.eliminar(7L));

        assertEquals(HttpStatus.NOT_FOUND, error.getStatusCode());
        verify(repository, never()).deleteById(any());
    }
}
