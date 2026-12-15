package cl.veterinaria.noticias.service;

import cl.veterinaria.noticias.model.Noticia;
import cl.veterinaria.noticias.repository.NoticiaRepository;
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
import static org.mockito.Mockito.when;

// Pruebas de la lógica de negocio de las noticias.
class NoticiaServiceTest {

    private NoticiaRepository repository;
    private NoticiaService service;

    @BeforeEach
    void preparar() {
        repository = mock(NoticiaRepository.class);
        service = new NoticiaService(repository);
        when(repository.save(any(Noticia.class))).thenAnswer(invocacion -> invocacion.getArgument(0));
    }

    @Test
    void crearIgnoraElIdQueVengaEnLaPeticion() {
        Noticia noticia = new Noticia();
        noticia.setId(50L);

        assertNull(service.crear(noticia).getId());
    }

    @Test
    void actualizarUsaElIdDeLaUrl() {
        when(repository.findById(3L)).thenReturn(Optional.of(new Noticia()));

        assertEquals(Long.valueOf(3), service.actualizar(3L, new Noticia()).getId());
    }

    @Test
    void obtenerUnaNoticiaInexistenteDevuelve404() {
        when(repository.findById(9L)).thenReturn(Optional.empty());

        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> service.obtener(9L));

        assertEquals(HttpStatus.NOT_FOUND, error.getStatusCode());
    }
}
