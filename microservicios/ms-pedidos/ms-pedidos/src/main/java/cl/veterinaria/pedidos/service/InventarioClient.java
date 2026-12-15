package cl.veterinaria.pedidos.service;

import cl.veterinaria.pedidos.model.ItemInventario;
import cl.veterinaria.pedidos.model.ItemPedido;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

// Llama a inventario-service reenviando el token del usuario que hizo la compra.
@Component
public class InventarioClient {

    private final RestClient rest;
    private final ObjectMapper mapper = new ObjectMapper();

    public InventarioClient(@Value("${inventario.url}") String url) {
        this.rest = RestClient.builder().baseUrl(url).build();
    }

    // Descuenta el stock y devuelve nombre y precio reales de cada medicamento.
    public List<ItemInventario> descontar(String token, List<ItemPedido> items) {
        try {
            return rest.post().uri("/api/v1/medicamentos/descontar")
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(items)
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<ItemInventario>>() {});
        } catch (RestClientResponseException e) {
            throw traducir(e);
        } catch (ResourceAccessException e) {
            throw noDisponible();
        }
    }

    // Devuelve el stock al cancelar un pedido (inventario lo permite solo al administrador).
    public void reponer(String token, List<ItemPedido> items) {
        try {
            rest.post().uri("/api/v1/medicamentos/reponer")
                    .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(items)
                    .retrieve()
                    .toBodilessEntity();
        } catch (RestClientResponseException e) {
            throw traducir(e);
        } catch (ResourceAccessException e) {
            throw noDisponible();
        }
    }

    private ResponseStatusException noDisponible() {
        return new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "El servicio de inventario no está disponible.");
    }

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
