# Integración React – Spring Boot

React utiliza fetch mediante src/lib/api.js y VITE_API_URL (por defecto http://localhost:8080/api). Spring Boot usa JPA y H2 persistente; el backend conserva la opción DB_URL para otro motor. Configure CORS_ORIGINS para el origen real del frontend.

## Autenticación
POST /auth/registro, POST /auth/login, GET /auth/me. Login emite JWT de acceso de una hora y refresh opaco de siete días, cuyo hash se guarda en la BD. POST /auth/refresh recibe refreshToken y lo rota; el cliente reintenta una sola vez las solicitudes con 401. POST /auth/logout revoca el refresh. El JWT de acceso emitido conserva su validez hasta expirar. Roles USER y ADMIN.

## Pedidos
POST /pedidos recibe items (productoId, cantidad); requiere token. El servidor agrupa productos repetidos, bloquea filas por ID, valida stock, calcula precios y registra pedido/detalles en una transacción. Si no hay stock retorna 409 y revierte la operación. GET /pedidos lista pedidos propios. GET /pedidos/seguimiento/{codigo} muestra estado sin datos personales. GET /admin/pedidos y PUT /admin/pedidos/{id}/estado requieren ADMIN. No hay pago electrónico ni GPS real.

## Comprobación
Swagger: http://localhost:8080/swagger-ui/index.html. Importar la colección Postman y ejecutar registro/login/refresh, catálogo, pedido, seguimiento y administración. Las pruebas MockMvc usan H2 en memoria. Ejecutar mvnw.cmd clean test y npm run test / npm run build. Verificar los resultados antes de integrar.

## Despliegue
Los valores por defecto son públicos y únicamente de demostración local. En EC2 definir JWT_SECRET con clave aleatoria, ADMIN_EMAIL, ADMIN_PASSWORD, DB_URL y CORS_ORIGINS; no usar las credenciales de ejemplo en un servidor público. Un administrador ya existente no cambia automáticamente de contraseña al cambiar la variable.

## API versionada y vendedor
API recomendada: `/api/v1`. El rol VENDEDOR accede exclusivamente a las vistas de consulta de productos y pedidos, sin edición. Cuenta de demostración: vendedor@duoc.cl / Venta456. Pendiente: capturas y validación.
