package cl.gaselvolcan.backend;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.http.MediaType;
import cl.gaselvolcan.backend.producto.ProductoRepositorio;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.*;
import java.util.regex.*;
@SpringBootTest(properties={"spring.datasource.url=jdbc:h2:mem:integrationtest;DB_CLOSE_DELAY=-1","spring.jpa.hibernate.ddl-auto=create-drop","app.admin.correo=admin@test.cl","app.admin.password=Admin456","app.jwt.secret=integration-test-secret-key-long-enough-2026"})
@AutoConfigureMockMvc class IntegracionTests {
 @Autowired MockMvc mvc; @Autowired ProductoRepositorio productos;
 String campo(String body,String name){Matcher m=Pattern.compile("\""+name+"\"\\s*:\\s*\"([^\"]+)\"").matcher(body);assertTrue(m.find(),body);return m.group(1);}
 String login(String correo,String pass)throws Exception{return mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{\"correo\":\""+correo+"\",\"password\":\""+pass+"\"}")).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();}
 @Test void flujoCompleto()throws Exception{
  mvc.perform(get("/api/usuarios")).andExpect(status().isUnauthorized());
  mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content("{\"correo\":\"admin@test.cl\",\"password\":\"mal\"}")).andExpect(status().isUnauthorized());
  mvc.perform(post("/api/auth/registro").contentType(MediaType.APPLICATION_JSON).content("{\"correo\":\"cliente@test.cl\",\"nombre\":\"Cliente\",\"password\":\"Prueba123\"}")).andExpect(status().isCreated());
  String sesion=login("cliente@test.cl","Prueba123"), token=campo(sesion,"token"), refresh=campo(sesion,"refreshToken");
  mvc.perform(get("/api/usuarios").header("Authorization","Bearer "+token)).andExpect(status().isForbidden());
  mvc.perform(get("/api/auth/me").header("Authorization","Bearer invalido")).andExpect(status().isUnauthorized());
  String body="{\"refreshToken\":\""+refresh+"\"}";
  String nueva=mvc.perform(post("/api/auth/refresh").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
  mvc.perform(post("/api/auth/refresh").contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isUnauthorized());
  token=campo(nueva,"token");
  var p=productos.findAll().stream().filter(x->x.getStock()>0).findFirst().orElseThrow();int stock=p.getStock();
  String pedido="{\"items\":[{\"productoId\":"+p.getId()+",\"cantidad\":1}]}";
  String creado=mvc.perform(post("/api/pedidos").header("Authorization","Bearer "+token).contentType(MediaType.APPLICATION_JSON).content(pedido)).andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
  assertEquals(stock-1,productos.findById(p.getId()).orElseThrow().getStock().intValue());
  mvc.perform(post("/api/pedidos").header("Authorization","Bearer "+token).contentType(MediaType.APPLICATION_JSON).content(pedido.replace("\"cantidad\":1","\"cantidad\":"+stock))).andExpect(status().isConflict());
  mvc.perform(get("/api/pedidos/seguimiento/"+campo(creado,"codigo"))).andExpect(status().isOk()).andExpect(jsonPath("$.estado").value("REGISTRADO"));
  String admin=campo(login("admin@test.cl","Admin456"),"token");
  mvc.perform(get("/api/admin/pedidos").header("Authorization","Bearer "+admin)).andExpect(status().isOk());
  mvc.perform(get("/api/usuarios").header("Authorization","Bearer "+admin)).andExpect(status().isOk());
 }
 @Test void vendedorSoloLectura() throws Exception {
  String token=campo(login("vendedor@duoc.cl","Venta456"),"token");
  String auth="Bearer "+token;
  mvc.perform(get("/api/v1/productos").header("Authorization",auth)).andExpect(status().isOk());
  mvc.perform(get("/api/v1/admin/pedidos").header("Authorization",auth)).andExpect(status().isOk());
  mvc.perform(get("/api/v1/usuarios").header("Authorization",auth)).andExpect(status().isForbidden());
  mvc.perform(delete("/api/v1/productos/1").header("Authorization",auth)).andExpect(status().isForbidden());
  mvc.perform(put("/api/v1/admin/pedidos/1/estado").header("Authorization",auth).contentType(MediaType.APPLICATION_JSON).content("{}" )).andExpect(status().isForbidden());
  mvc.perform(post("/api/v1/pedidos").header("Authorization",auth).contentType(MediaType.APPLICATION_JSON).content("{}")).andExpect(status().isForbidden());
 }
}
