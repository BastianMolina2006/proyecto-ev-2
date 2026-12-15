package cl.veterinaria.carrito.service;

import cl.veterinaria.carrito.model.ProductoInventario;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

// Consulta a inventario-service (GET públicos) para obtener el precio y el stock reales.
@Component
public class InventarioClient {

    private final RestClient rest;
    private final ObjectMapper mapper = new ObjectMapper();

    public InventarioClient(@Value("${inventario.url}") String url) {
        this.rest = RestClient.builder().baseUrl(url).build();
    }

    public ProductoInventario medicamento(String codigo) {
        return pedir("/api/v1/medicamentos/{codigo}", codigo);
    }

    public ProductoInventario servicio(String codigo) {
        return pedir("/api/v1/servicios/{codigo}", codigo);
    }

    private ProductoInventario pedir(String ruta, String codigo) {
        try {
            return rest.get().uri(ruta, codigo).retrieve().body(ProductoInventario.class);
        } catch (RestClientResponseException e) {
            throw traducir(e);
        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "El servicio de inventario no está disponible.");
        }
    }

    // Convierte el error de inventario en un error con el mismo código y mensaje.
    private ResponseStatusException traducir(RestClientResponseException e) {
        String mensaje = "Error en el servicio de inventario";
        try {
            JsonNode json = mapper.readTree(e.getResponseBodyAsString());
            if (json.hasNonNull("message")) {
                mensaje = json.get("message").asText();
            }
        } catch (Exception ignorada) {
            // la respuesta no traía JSON
        }
        return new ResponseStatusException(HttpStatus.valueOf(e.getStatusCode().value()), mensaje);
    }
}
