package cl.gaselvolcan.backend.usuario;
import jakarta.persistence.*;
import java.time.Instant;
@Entity public class RefreshToken {
 @Id public String hash;
 @Column(nullable=false) public String correo;
 @Column(nullable=false) public Instant vence;
}
