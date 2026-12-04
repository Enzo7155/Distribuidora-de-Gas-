package cl.gaselvolcan.backend.config;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import javax.crypto.spec.SecretKeySpec;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.oauth2.server.resource.authentication.*;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.config.Customizer;
@Configuration
public class Seguridad {
 @Bean SecretKeySpec jwtKey(@Value("${app.jwt.secret}") String secret) {
  byte[] key=secret.getBytes(StandardCharsets.UTF_8);
  if(key.length==0){ key=new byte[32]; new SecureRandom().nextBytes(key); }
  if(key.length<32) throw new IllegalArgumentException("JWT_SECRET requiere al menos 32 bytes");
  return new SecretKeySpec(key,"HmacSHA256");
 }
 @Bean JwtEncoder jwtEncoder(SecretKeySpec key){return new NimbusJwtEncoder(new ImmutableSecret<>(key));}
 @Bean JwtDecoder jwtDecoder(SecretKeySpec key){return NimbusJwtDecoder.withSecretKey(key).build();}
 @Bean PasswordEncoder passwordEncoder(){return new BCryptPasswordEncoder();}
 private static String[] rutas(String... paths){return java.util.Arrays.stream(paths).flatMap(p->java.util.stream.Stream.of("/api"+p,"/api/v1"+p)).toArray(String[]::new);}
 @Bean SecurityFilterChain security(HttpSecurity http) throws Exception {
  var roles=new JwtGrantedAuthoritiesConverter(); roles.setAuthoritiesClaimName("rol"); roles.setAuthorityPrefix("ROLE_");
  var converter=new JwtAuthenticationConverter(); converter.setJwtGrantedAuthoritiesConverter(roles);
  return http.cors(Customizer.withDefaults()).csrf(c->c.disable())
   .sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
   .authorizeHttpRequests(a->a.requestMatchers(HttpMethod.OPTIONS,"/**").permitAll()
    .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs", "/v3/api-docs/**", "/v3/api-docs.yaml").permitAll()
    .requestMatchers(HttpMethod.POST,rutas("/auth/login","/auth/registro","/auth/refresh","/auth/logout")).permitAll()
    .requestMatchers(HttpMethod.GET,rutas("/productos","/productos/**","/salud","/pedidos/seguimiento/**")).permitAll()
    .requestMatchers(HttpMethod.GET,rutas("/admin/pedidos","/admin/pedidos/**")).hasAnyRole("ADMIN","VENDEDOR")
    .requestMatchers(rutas("/productos","/productos/**","/usuarios","/usuarios/**","/admin/pedidos","/admin/pedidos/**")).hasRole("ADMIN")
    .requestMatchers(rutas("/pedidos","/pedidos/**")).hasRole("USER")
    .requestMatchers(rutas("/auth/me")).authenticated().anyRequest().denyAll())
   .oauth2ResourceServer(o->o.jwt(k->k.jwtAuthenticationConverter(converter))).build();
 }
}
