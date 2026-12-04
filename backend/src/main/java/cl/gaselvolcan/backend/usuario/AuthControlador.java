package cl.gaselvolcan.backend.usuario;
import java.time.Instant;
import java.util.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.http.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
@RestController
@RequestMapping("/api")
public class AuthControlador {
 private final UsuarioRepositorio repo; private final PasswordEncoder encoder; private final JwtEncoder jwt;
 public AuthControlador(UsuarioRepositorio repo, PasswordEncoder encoder, JwtEncoder jwt){this.repo=repo;this.encoder=encoder;this.jwt=jwt;}
 public record Registro(@NotBlank @Email @Size(max=100) String correo,@NotBlank @Size(max=100) String nombre,@NotBlank @Size(min=4,max=10) String password,String run,String apellidos,String fechaNacimiento,String region,String comuna,String direccion){}
 public record Login(@NotBlank @Email String correo,@NotBlank @Size(max=72) String password){}
 public record Vista(Long id,String correo,String nombre,String run,String rol){}
 private Vista vista(Usuario u){return new Vista(u.id,u.correo,u.nombre,u.run,u.rol);}
 private String normal(String correo){return correo.trim().toLowerCase(Locale.ROOT);}
 @PostMapping("/auth/registro") @ResponseStatus(HttpStatus.CREATED)
 public Vista registro(@Valid @RequestBody Registro d){
  if(repo.findByCorreo(normal(d.correo())).isPresent()) throw new ResponseStatusException(HttpStatus.CONFLICT,"Correo ya registrado");
  Usuario u=new Usuario(); u.correo=normal(d.correo());u.nombre=d.nombre();u.passwordHash=encoder.encode(d.password());u.rol="USER";u.run=d.run();u.apellidos=d.apellidos();u.fechaNacimiento=d.fechaNacimiento();u.region=d.region();u.comuna=d.comuna();u.direccion=d.direccion();return vista(repo.save(u));
 }
 @PostMapping("/auth/login") public Map<String,Object> login(@Valid @RequestBody Login d){
  Usuario u=repo.findByCorreo(normal(d.correo())).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Credenciales incorrectas"));
  if(!encoder.matches(d.password(),u.passwordHash)) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Credenciales incorrectas");
  Instant now=Instant.now(); var claims=JwtClaimsSet.builder().subject(u.correo).issuedAt(now).expiresAt(now.plusSeconds(3600)).claim("rol",u.rol).build();
  String token=jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue(); return Map.of("token",token,"usuario",vista(u));
 }
 @GetMapping("/auth/me") public Vista me(@AuthenticationPrincipal Jwt token){return vista(repo.findByCorreo(token.getSubject()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED)));}
 @GetMapping("/usuarios") public List<Vista> usuarios(){return repo.findAll().stream().map(this::vista).toList();}
 @Bean CommandLineRunner admin(@Value("${app.admin.correo}") String correo,@Value("${app.admin.password}") String password){return args->{if(!correo.isBlank()&&!password.isBlank()&&repo.findByCorreo(normal(correo)).isEmpty()){Usuario u=new Usuario();u.correo=normal(correo);u.nombre="Administrador";u.rol="ADMIN";u.passwordHash=encoder.encode(password);repo.save(u);}};}
}
