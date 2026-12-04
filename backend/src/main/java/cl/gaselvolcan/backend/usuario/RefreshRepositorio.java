package cl.gaselvolcan.backend.usuario;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import jakarta.persistence.LockModeType;
import java.util.Optional;
public interface RefreshRepositorio extends JpaRepository<RefreshToken,String> {
 @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select t from RefreshToken t where t.hash=:hash")
 Optional<RefreshToken> bloquear(@Param("hash") String hash);
}
