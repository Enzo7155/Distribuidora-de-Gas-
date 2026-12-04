package cl.gaselvolcan.backend.pedido;
import cl.gaselvolcan.backend.producto.*;
import cl.gaselvolcan.backend.usuario.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.*;
import java.time.Instant;
import java.math.BigDecimal;
@Service public class PedidoServicio {
 private final PedidoRepositorio pedidos; private final ProductoRepositorio productos; private final UsuarioRepositorio usuarios;
 public PedidoServicio(PedidoRepositorio p,ProductoRepositorio pr,UsuarioRepositorio u){pedidos=p;productos=pr;usuarios=u;}
 public record Item(@NotNull Long productoId,@Min(1) @Max(10000) int cantidad){}
 public record Solicitud(@NotEmpty @Size(max=100) List<@NotNull @Valid Item> items){}
 public Long usuario(String correo){return usuarios.findByCorreo(correo).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED)).id;}
 @Transactional public Pedido crear(String correo,Solicitud solicitud){
  Pedido p=new Pedido();p.usuarioId=usuario(correo);p.codigo="EV-"+UUID.randomUUID().toString().toUpperCase(Locale.ROOT);p.fecha=Instant.now();p.estado=Pedido.Estado.REGISTRADO;p.total=BigDecimal.ZERO;
  Map<Long,Integer> cantidades=new TreeMap<>();for(Item i:solicitud.items())cantidades.merge(i.productoId(),i.cantidad(),Integer::sum);
  for(var i:cantidades.entrySet()){Producto prod=productos.bloquear(i.getKey()).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Producto no encontrado"));if(prod.getStock()<i.getValue())throw new ResponseStatusException(HttpStatus.CONFLICT,"Stock insuficiente: "+prod.getNombre());prod.descontar(i.getValue());DetallePedido d=new DetallePedido();d.productoId=prod.getId();d.nombre=prod.getNombre();d.cantidad=i.getValue();d.precio=prod.getPrecio();p.detalles.add(d);p.total=p.total.add(d.precio.multiply(BigDecimal.valueOf(d.cantidad)));}
  return pedidos.save(p);
 }
 public Pedido buscar(String codigo){return pedidos.findByCodigo(codigo).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND,"Pedido no encontrado"));}
 @Transactional public Pedido cambiar(Long id,Pedido.Estado estado){Pedido p=pedidos.findById(id).orElseThrow(()->new ResponseStatusException(HttpStatus.NOT_FOUND));if(estado.ordinal()!=p.estado.ordinal()+1 && estado!=p.estado)throw new ResponseStatusException(HttpStatus.CONFLICT,"Transición no válida");p.estado=estado;return p;}
}
