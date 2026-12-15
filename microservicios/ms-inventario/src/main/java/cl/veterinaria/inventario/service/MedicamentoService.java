package cl.veterinaria.inventario.service;

import cl.veterinaria.inventario.model.ItemStock;
import cl.veterinaria.inventario.model.ItemStockRespuesta;
import cl.veterinaria.inventario.model.Medicamento;
import cl.veterinaria.inventario.repository.MedicamentoRepository;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
public class MedicamentoService {

    private final MedicamentoRepository repository;

    public MedicamentoService(MedicamentoRepository repository) {
        this.repository = repository;
    }

    public List<Medicamento> listar() {
        return repository.findAll(Sort.by("codigo"));
    }

    public Medicamento obtener(String codigo) {
        return repository.findById(codigo)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Medicamento no encontrado"));
    }

    // Crear: el código no puede repetirse.
    public Medicamento crear(Medicamento medicamento) {
        if (repository.existsById(medicamento.getCodigo())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe un medicamento con ese código");
        }
        return repository.save(medicamento);
    }

    // Actualizar: el código siempre es el de la URL.
    public Medicamento actualizar(String codigo, Medicamento medicamento) {
        obtener(codigo);
        medicamento.setCodigo(codigo);
        return repository.save(medicamento);
    }

    public void eliminar(String codigo) {
        obtener(codigo);
        repository.deleteById(codigo);
    }

    // Compra: descuenta el stock de cada medicamento. Si falta stock de alguno, no se descuenta nada (409).
    @Transactional
    public List<ItemStockRespuesta> descontar(List<ItemStock> items) {
        List<ItemStockRespuesta> resultado = new ArrayList<>();
        for (ItemStock item : items) {
            validar(item);
            Medicamento medicamento = obtener(item.codigo());
            if (medicamento.getStock() < item.cantidad()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "Stock insuficiente de " + medicamento.getNombre() + ": quedan " + medicamento.getStock() + " unidades.");
            }
            medicamento.setStock(medicamento.getStock() - item.cantidad());
            repository.save(medicamento);
            resultado.add(new ItemStockRespuesta(medicamento.getCodigo(), medicamento.getNombre(), medicamento.getPrecio(), item.cantidad()));
        }
        return resultado;
    }

    // Cancelación de un pedido: devuelve el stock.
    @Transactional
    public void reponer(List<ItemStock> items) {
        for (ItemStock item : items) {
            validar(item);
            Medicamento medicamento = obtener(item.codigo());
            medicamento.setStock(medicamento.getStock() + item.cantidad());
            repository.save(medicamento);
        }
    }

    private void validar(ItemStock item) {
        if (item.codigo() == null || item.cantidad() == null || item.cantidad() < 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cada producto necesita código y una cantidad de al menos 1.");
        }
    }
}
