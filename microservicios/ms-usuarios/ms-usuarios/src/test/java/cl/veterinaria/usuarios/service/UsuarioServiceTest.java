package cl.veterinaria.usuarios.service;

import cl.veterinaria.usuarios.model.LoginResponse;
import cl.veterinaria.usuarios.model.Usuario;
import cl.veterinaria.usuarios.repository.UsuarioRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

// Pruebas de la lógica de negocio de los usuarios: registro, login, renovación de token y roles.
class UsuarioServiceTest {

    private UsuarioRepository repository;
    private PasswordEncoder encoder;
    private JwtService jwtService;
    private UsuarioService service;

    @BeforeEach
    void preparar() {
        repository = mock(UsuarioRepository.class);
        encoder = mock(PasswordEncoder.class);
        jwtService = mock(JwtService.class);
        service = new UsuarioService(repository, encoder, jwtService);
        when(repository.save(any(Usuario.class))).thenAnswer(invocacion -> invocacion.getArgument(0));
    }

    private Usuario usuarioNuevo(String clave) {
        Usuario u = new Usuario();
        u.setRun("12345678-9");
        u.setNombre("Ana");
        u.setApellidos("Pérez");
        u.setCorreo("ana@email.com");
        u.setClave(clave);
        u.setTipoUsuario("Administrador"); // intento de registrarse como administrador
        return u;
    }

    @Test
    void elRegistroPublicoSiempreCreaUnClienteConLaClaveEncriptada() {
        when(encoder.encode("abcd1234")).thenReturn("HASH");

        Usuario guardado = service.registrar(usuarioNuevo("abcd1234"));

        assertEquals("Cliente", guardado.getTipoUsuario());
        assertEquals("HASH", guardado.getClave());
    }

    @Test
    void rechazaUnCorreoYaRegistrado() {
        when(repository.findByCorreoIgnoreCase("ana@email.com")).thenReturn(Optional.of(new Usuario()));

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.registrar(usuarioNuevo("abcd1234")));

        assertEquals(HttpStatus.CONFLICT, error.getStatusCode());
    }

    @Test
    void rechazaUnaClaveDemasiadoCorta() {
        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.registrar(usuarioNuevo("123")));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
    }

    @Test
    void elLoginEntregaUnTokenSiLaClaveCoincide() {
        Usuario usuario = usuarioNuevo("HASH");
        when(repository.findByCorreoIgnoreCase("ana@email.com")).thenReturn(Optional.of(usuario));
        when(encoder.matches("abcd1234", "HASH")).thenReturn(true);
        when(jwtService.generarToken(usuario)).thenReturn("token-de-prueba");

        LoginResponse respuesta = service.login("ana@email.com", "abcd1234");

        assertEquals("token-de-prueba", respuesta.token());
    }

    @Test
    void elLoginRechazaUnaClaveIncorrecta() {
        Usuario usuario = usuarioNuevo("HASH");
        when(repository.findByCorreoIgnoreCase("ana@email.com")).thenReturn(Optional.of(usuario));
        when(encoder.matches("mala", "HASH")).thenReturn(false);

        ResponseStatusException error = assertThrows(ResponseStatusException.class,
                () -> service.login("ana@email.com", "mala"));

        assertEquals(HttpStatus.UNAUTHORIZED, error.getStatusCode());
    }

    @Test
    void renovarElTokenEntregaUnoNuevo() {
        Usuario usuario = usuarioNuevo("HASH");
        when(repository.findByCorreoIgnoreCase("ana@email.com")).thenReturn(Optional.of(usuario));
        when(jwtService.generarToken(usuario)).thenReturn("token-nuevo");

        assertEquals("token-nuevo", service.renovarToken("ana@email.com").token());
    }

    @Test
    void soloSePermitenLosRolesClienteVendedorYAdministrador() {
        Usuario existente = new Usuario();
        existente.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(existente));
        Usuario datos = usuarioNuevo(null);
        datos.setTipoUsuario("Veterinario");

        ResponseStatusException error = assertThrows(ResponseStatusException.class, () -> service.actualizar(1L, datos));

        assertEquals(HttpStatus.BAD_REQUEST, error.getStatusCode());
    }
}
