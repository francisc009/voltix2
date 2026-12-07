# VOLTIX · Sistema de Inventario

> Nuevo diseño neón (lima #B2F601, azul cielo #62C0F6, pizarra #343645, ámbar para «stock bajo» y rosa/coral #FF5C7A para agotados y el botón Enviar de la IA).

Materiales Eléctricos de Villa S.A. de C.V. — Flask + **MySQL** (administrable con **MySQL Workbench**) + frontend sin dependencias.

## Puesta en marcha

1. Ten **MySQL Server** y **MySQL Workbench** instalados y MySQL encendido.
2. En el primer inicio de Windows, se creará `.env` desde `.env.example` y se abrirá en el Bloc de notas. Escribe tu usuario y contraseña de MySQL (`DB_USER`, `DB_PASSWORD`). La base `voltek` se crea sola. El puerto predeterminado es 3307; cámbialo si tu servidor usa otro.
   Si ya tenías una base llamada `voltek` de la versión anterior, usa otro nombre en `DB_NAME` (por ejemplo `voltix2`).
3. **Windows:** doble clic en `iniciar.bat`  ·  **Mac/Linux:** `./iniciar.sh`

Se instala lo necesario, se abre el navegador en http://127.0.0.1:5000 y, en el primer arranque, se crean las tablas con datos de ejemplo. Deja abierta la ventana negra mientras uses el sistema.

Manualmente:

```bash
python -m venv venv && source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

### Verlo en Workbench
Abre tu conexión local → en *Schemas* aparece `voltek` (o el nombre que elegiste) con las tablas `productos`, `proveedores`, `entradas`, `salidas`, `usuarios`, `permisos`, `config` e `historial`. Para respaldar: *Server → Data Export*.

| Quiero…                         | Comando                          |
|---------------------------------|----------------------------------|
| Empezar con la base **vacía**   | `python app.py init-db --force --vacia` (crea el usuario `admin` con una contraseña aleatoria que se muestra una sola vez) |
| Recargar los datos de ejemplo   | `python app.py init-db --force`  |
| Copia de seguridad              | `python app.py backup` (usa `mysqldump`; si no lo encuentra, usa Workbench) |

`init-db --force` **borra todos los datos** de esa base.

## Acceso inicial (datos de ejemplo)

| Usuario    | Rol           | Contraseña    |
|------------|---------------|---------------|
| `jlopez`   | Administrador | `Voltek2026!` |
| `mruiz`    | Almacenista   | `Voltek2026!` |
| `sherrera` | Consulta      | `Voltek2026!` |

**Cambia estas contraseñas** desde el módulo Usuarios.

## Novedades del diseño VOLTIX

- Tema neón con fondo desenfocado animado, cuadrícula y marca de agua «VOLTIX».
- **Registro de entradas/salidas único**: tarjeta con borde animado, medidor de existencias (actual → nuevo, con marca del mínimo), cantidad con botones − / + y animación de confirmación al guardar.
- **VOLTIX AI**: responde a «hola», «gracias», «ayuda», «adiós», sugiere preguntas con botones clicables, y los mensajes del usuario y el botón **Enviar** destacan en rosa.
- `schema.sql` es el esquema de SQLite (`DB_ENGINE=sqlite`); `schema_mysql.sql` contiene únicamente las tablas de MySQL y respeta el valor de `DB_NAME` configurado en `.env`.

## Novedades anteriores

- **MySQL** con transacciones, llaves foráneas y bloqueo de fila al mover el stock (dos personas no pueden dejar el inventario negativo).
- **Historial de cambios** (nuevo módulo, mismo diseño): registra *quién, cuándo, qué y el antes → después* de todo lo que se crea, edita o elimina (productos, proveedores, usuarios, permisos, configuración), además de entradas, salidas y accesos (incluidos los intentos fallidos). Se puede filtrar, ver el detalle y exportar a CSV. En el detalle de cada producto aparecen sus últimos cambios. Solo lo ve quien tenga permiso «Historial» (por defecto, el Administrador).
- **VOLTIX AI conectada a proveedores e historial** (sigue siendo solo consulta; respeta los permisos de cada rol):
  - «¿Qué proveedor surte el cable THW?» · «Contacto de Truper Dist.» · «¿Qué surte Tubos y Más?» · «Proveedores inactivos»
  - «¿A qué proveedor le pido lo que falta?» → pedidos sugeridos agrupados por proveedor, con contacto, teléfono y cantidad; avisa si el proveedor está inactivo.
  - «¿Qué cambios se hicieron hoy?» · «¿Quién modificó la pinza de electricista?» · «Historial del foco LED 9W» · «¿Qué hizo María esta semana?» · «Accesos fallidos»
  - Con `ANTHROPIC_API_KEY` en `.env` la IA redacta con Claude usando únicamente los datos consultados; sin clave usa respuestas locales.
- Mejoras: búsqueda de productos más tolerante en la IA, bloqueo temporal tras 5 contraseñas incorrectas, siempre queda al menos un Administrador activo, las unidades de los formularios salen de Configuración, «aplicar mínimo a todos» ya no toca productos dados de baja, `SECRET_KEY` propia generada automáticamente.

## Configuración (`.env`)

Ver `.env.example`. `DB_ENGINE=sqlite` permite usar un archivo local (`data/voltek.db`) en lugar de MySQL, sin instalar nada. `HOST=0.0.0.0` permite entrar desde otras computadoras de tu red local (solo en una red de confianza).

## Notas

- Eliminar un producto es baja lógica (conserva el historial de movimientos).
- Los datos de la versión anterior **no se migran solos**: exporta tus productos/proveedores a CSV desde Workbench (*Table Data Export Wizard*) y avísame si quieres un importador.
- Para uso en red o internet, sirve la app con un servidor WSGI (waitress/gunicorn) detrás de HTTPS.
