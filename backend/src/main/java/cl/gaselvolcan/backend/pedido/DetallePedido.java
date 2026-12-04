package cl.gaselvolcan.backend.pedido;
import jakarta.persistence.*;
import java.math.BigDecimal;
@Entity public class DetallePedido {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 public Long productoId; public String nombre; public int cantidad; public BigDecimal precio;
}
