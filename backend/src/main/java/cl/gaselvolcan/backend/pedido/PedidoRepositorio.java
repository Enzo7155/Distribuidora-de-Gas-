package cl.gaselvolcan.backend.pedido;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface PedidoRepositorio extends JpaRepository<Pedido,Long> {
 Optional<Pedido> findByCodigo(String codigo);
 List<Pedido> findByUsuarioIdOrderByIdDesc(Long id);
}
