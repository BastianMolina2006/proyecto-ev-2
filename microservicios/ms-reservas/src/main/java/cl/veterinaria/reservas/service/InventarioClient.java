package cl.veterinaria.reservas.service;

import cl.veterinaria.reservas.model.ServicioInventario;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

// Consulta a inventario-service (GET público) el nombre y el precio real del servicio.
@Component
public class InventarioClient {

    private final RestClient rest;
    private final ObjectMapper mapper = new ObjectMapper();

    public InventarioClient(@Value("${inventario.url}") String url) {
        this.rest = RestClient.builder().baseUrl(url).build();
    }

    public ServicioInventario servicio(String codigo) {
        try {
            return rest.get().uri("/api/v1/servicios/{codigo}", codigo).retrieve().body(ServicioInventario.class);
        } catch (RestClientResponseException e) {
            String mensaje = "Error en el servicio de inventario";
            try {
                JsonNode json = mapper.readTree(e.getResponseBodyAsString());
                if (json.hasNonNull("message")) {
                    mensaje = json.get("message").asText();
                }
            } catch (Exception ignorada) {
                // la respuesta no traía JSON
            }
            throw new ResponseStatusException(HttpStatus.valueOf(e.getStatusCode().value()), mensaje);
        } catch (ResourceAccessException e) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "El servicio de inventario no está disponible.");
        }
    }
}
