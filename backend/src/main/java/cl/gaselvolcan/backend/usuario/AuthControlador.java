package cl.gaselvolcan.backend.usuario;
import java.time.Instant;
import java.security.*;
import java.nio.charset.StandardCharsets;
import org.springframework.transaction.annotation.Transactional;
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
@RequestMapping({"/api", "/api/v1"})
public class AuthControlador {
 private final UsuarioRepositorio repo; private final PasswordEncoder encoder; private final JwtEncoder jwt; private final RefreshRepositorio refresh;
 public AuthControlador(UsuarioRepositorio repo, PasswordEncoder encoder, JwtEncoder jwt,RefreshRepositorio refresh){this.repo=repo;this.encoder=encoder;this.jwt=jwt;this.refresh=refresh;}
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
 @Transactional @PostMapping("/auth/login") public Map<String,Object> login(@Valid @RequestBody Login d){
  Usuario u=repo.findByCorreo(normal(d.correo())).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Credenciales incorrectas"));
  if(!encoder.matches(d.password(),u.passwordHash)) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,"Credenciales incorrectas");
  return emitir(u);
 }
 private Map<String,Object> emitir(Usuario u){
  Instant now=Instant.now(); var claims=JwtClaimsSet.builder().subject(u.correo).issuedAt(now).expiresAt(now.plusSeconds(3600)).claim("rol",u.rol).build();
  String token=jwt.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),claims)).getTokenValue(); byte[] bytes=new byte[32]; new SecureRandom().nextBytes(bytes); String raw=Base64.getUrlEncoder().withoutPadding().encodeToString(bytes); RefreshToken t=new RefreshToken();t.hash=hash(raw);t.correo=u.correo;t.vence=now.plusSeconds(604800);refresh.save(t);return Map.of("token",token,"refreshToken",raw,"usuario",vista(u));
 }
 private String hash(String s){try{return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(s.getBytes(StandardCharsets.UTF_8)));}catch(NoSuchAlgorithmException e){throw new IllegalStateException(e);}}
 public record Renovacion(@NotBlank @Size(max=200) String refreshToken){}
 @Transactional @PostMapping("/auth/refresh") public Map<String,Object> renovar(@Valid @RequestBody Renovacion d){var t=refresh.bloquear(hash(d.refreshToken())).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));if(!t.vence.isAfter(Instant.now()))throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);var u=repo.findByCorreo(t.correo).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED));refresh.delete(t);return emitir(u);}
 @Transactional @PostMapping("/auth/logout") @ResponseStatus(HttpStatus.NO_CONTENT) public void logout(@Valid @RequestBody Renovacion d){refresh.bloquear(hash(d.refreshToken())).ifPresent(refresh::delete);}
 @GetMapping("/auth/me") public Vista me(@AuthenticationPrincipal Jwt token){return vista(repo.findByCorreo(token.getSubject()).orElseThrow(()->new ResponseStatusException(HttpStatus.UNAUTHORIZED)));}
 @GetMapping("/usuarios") public List<Vista> usuarios(){return repo.findAll().stream().map(this::vista).toList();}
 @Bean CommandLineRunner admin(@Value("${app.admin.correo}") String correo,@Value("${app.admin.password}") String password){return args->{if(!correo.isBlank()&&!password.isBlank()&&repo.findByCorreo(normal(correo)).isEmpty()){Usuario u=new Usuario();u.correo=normal(correo);u.nombre="Administrador";u.rol="ADMIN";u.passwordHash=encoder.encode(password);repo.save(u);}};}
 @Bean CommandLineRunner vendedor(@Value("${app.vendedor.correo}") String correo,@Value("${app.vendedor.password}") String password){return args->{if(!correo.isBlank()&&!password.isBlank()&&repo.findByCorreo(normal(correo)).isEmpty()){Usuario u=new Usuario();u.correo=normal(correo);u.nombre="Vendedor";u.rol="VENDEDOR";u.passwordHash=encoder.encode(password);repo.save(u);}};}
}
