package cl.gaselvolcan.backend.usuario;
import jakarta.persistence.*;
@Entity
@Table(name="usuarios")
public class Usuario {
 @Id @GeneratedValue(strategy=GenerationType.IDENTITY) public Long id;
 @Column(nullable=false,unique=true,length=100) public String correo;
 @Column(nullable=false) public String nombre;
 public String run, apellidos, fechaNacimiento, region, comuna, direccion;
 @Column(nullable=false) public String passwordHash;
 @Column(nullable=false) public String rol;
}
