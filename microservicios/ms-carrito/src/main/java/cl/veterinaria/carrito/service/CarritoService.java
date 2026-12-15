package cl.veterinaria.carrito.service;

import cl.veterinaria.carrito.model.CarritoItem;
import cl.veterinaria.carrito.model.ProductoInventario;
import cl.veterinaria.carrito.repository.CarritoItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class CarritoService {

    private final CarritoItemRepository repository;
    private final InventarioClient inventario;

    public CarritoService(CarritoItemRepository repository, InventarioClient inventario) {
        this.repository = repository;
        this.inventario = inventario;
    }

    public List<CarritoItem> listar(String usuario) {
        return repository.findByUsuarioCorreoOrderByFechaAgregadoDesc(usuario);
    }

    // Agregar: el nombre y el precio salen de inventario, no de lo que envíe el navegador.
    public CarritoItem agregar(String usuario, String tipo, String codigo, int cantidad) {
        String tipoNormalizado = tipo.trim().toUpperCase();
        CarritoItem existente = repository
                .findByUsuarioCorreoAndTipoAndCodigo(usuario, tipoNormalizado, codigo).orElse(null);

        if (tipoNormalizado.equals("MEDICAMENTO")) {
            ProductoInventario producto = inventario.medicamento(codigo);
            int total = cantidad + (existente != null ? existente.getCantidad() : 0);
            validarStock(producto, total);
            CarritoItem item = existente != null ? existente : nuevoItem(usuario, tipoNormalizado, producto);
            item.setPrecio(producto.precio());
            item.setCantidad(total);
            return repository.save(item);
        }

        if (tipoNormalizado.equals("SERVICIO")) {
            if (existente != null) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Este servicio ya está en tu carrito.");
            }
            ProductoInventario servicio = inventario.servicio(codigo);
            CarritoItem item = nuevoItem(usuario, tipoNormalizado, servicio);
            item.setCantidad(1); // cada servicio se reserva de a uno
            return repository.save(item);
        }

        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "El tipo debe ser MEDICAMENTO o SERVICIO.");
    }

    // Cambiar la cantidad (solo medicamentos).
    public CarritoItem cambiarCantidad(String usuario, Long id, int cantidad) {
        CarritoItem item = buscarPropio(usuario, id);
        if (!item.getTipo().equals("MEDICAMENTO")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Los servicios se reservan de a uno.");
        }
        validarStock(inventario.medicamento(item.getCodigo()), cantidad);
        item.setCantidad(cantidad);
        return repository.save(item);
    }

    public void quitar(String usuario, Long id) {
        repository.delete(buscarPropio(usuario, id));
    }

    @Transactional
    public void vaciar(String usuario) {
        repository.deleteByUsuarioCorreo(usuario);
    }

    // ---- Administración ----
    public List<CarritoItem> listarTodos() {
        return repository.findAllByOrderByUsuarioCorreoAscFechaAgregadoDesc();
    }

    @Transactional
    public void vaciarDeUsuario(String correo) {
        repository.deleteByUsuarioCorreo(correo);
    }

    // ---- Auxiliares ----
    private CarritoItem buscarPropio(String usuario, Long id) {
        return repository.findByIdAndUsuarioCorreo(id, usuario)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "El producto no está en tu carrito."));
    }

    private CarritoItem nuevoItem(String usuario, String tipo, ProductoInventario producto) {
        CarritoItem item = new CarritoItem();
        item.setUsuarioCorreo(usuario);
        item.setTipo(tipo);
        item.setCodigo(producto.codigo());
        item.setNombre(producto.nombre());
        item.setPrecio(producto.precio());
        return item;
    }

    private void validarStock(ProductoInventario producto, int cantidadPedida) {
        int stock = producto.stock() == null ? 0 : producto.stock();
        if (cantidadPedida > stock) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Stock insuficiente de " + producto.nombre() + ": quedan " + stock + " unidades.");
        }
    }
}
