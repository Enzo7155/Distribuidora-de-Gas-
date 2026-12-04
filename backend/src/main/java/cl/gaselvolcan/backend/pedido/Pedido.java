package cl.gaselvolcan.backend.pedido;
import jakarta.persistence.*;
import java.time.Instant;
import java.math.BigDecimal;
import java.util.*;
@Entity public class Pedido {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @Column(nullable=false,unique=true) public String codigo;
 @Column(nullable=false) public Long usuarioId;
 public Instant fecha;
 @Enumerated(EnumType.STRING) public Estado estado;
 public BigDecimal total;
 @OneToMany(cascade=CascadeType.ALL,fetch=FetchType.EAGER) @JoinColumn(name="pedido_id") public List<DetallePedido> detalles=new ArrayList<>();
 public enum Estado {REGISTRADO, ASIGNADO, EN_CAMINO, ENTREGADO}
}
