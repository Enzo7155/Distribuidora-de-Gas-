package cl.gaselvolcan.backend.pedido;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.http.HttpStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import java.util.*;
@RestController @RequestMapping({"/api", "/api/v1"}) public class PedidoControlador {
 private final PedidoServicio servicio;private final PedidoRepositorio repo;
 public PedidoControlador(PedidoServicio s,PedidoRepositorio r){servicio=s;repo=r;}
 @PostMapping("/pedidos") @ResponseStatus(HttpStatus.CREATED) public Pedido crear(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody PedidoServicio.Solicitud d){return servicio.crear(jwt.getSubject(),d);}
 @GetMapping("/pedidos") public List<Pedido> propios(@AuthenticationPrincipal Jwt jwt){return repo.findByUsuarioIdOrderByIdDesc(servicio.usuario(jwt.getSubject()));}
 @GetMapping("/pedidos/seguimiento/{codigo}") public Map<String,Object> seguimiento(@PathVariable String codigo){var p=servicio.buscar(codigo.toUpperCase(Locale.ROOT));return Map.of("codigo",p.codigo,"estado",p.estado,"fecha",p.fecha);}
 @GetMapping("/admin/pedidos") public List<Pedido> todos(){return repo.findAll();}
 public record Cambio(@NotNull Pedido.Estado estado){}
 @PutMapping("/admin/pedidos/{id}/estado") public Pedido estado(@PathVariable Long id,@Valid @RequestBody Cambio d){return servicio.cambiar(id,d.estado());}
}
