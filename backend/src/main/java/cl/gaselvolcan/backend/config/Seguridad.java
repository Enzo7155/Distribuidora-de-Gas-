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
 @Bean SecurityFilterChain security(HttpSecurity http) throws Exception {
  var roles=new JwtGrantedAuthoritiesConverter(); roles.setAuthoritiesClaimName("rol"); roles.setAuthorityPrefix("ROLE_");
  var converter=new JwtAuthenticationConverter(); converter.setJwtGrantedAuthoritiesConverter(roles);
  return http.cors(Customizer.withDefaults()).csrf(c->c.disable())
   .sessionManagement(s->s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
   .authorizeHttpRequests(a->a.requestMatchers(HttpMethod.OPTIONS,"/**").permitAll()
    .requestMatchers("/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs", "/v3/api-docs/**", "/v3/api-docs.yaml").permitAll()
    .requestMatchers(HttpMethod.POST,"/api/auth/login","/api/auth/registro").permitAll()
    .requestMatchers(HttpMethod.GET,"/api/productos","/api/productos/**","/api/salud").permitAll()
    .requestMatchers("/api/productos/**","/api/usuarios/**").hasRole("ADMIN")
    .requestMatchers("/api/auth/me").authenticated().anyRequest().denyAll())
   .oauth2ResourceServer(o->o.jwt(k->k.jwtAuthenticationConverter(converter))).build();
 }
}
