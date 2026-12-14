# Bitácora — Cafe Origen Analitica

## Diccionario de datos

- **id** (`number`): Identificador numérico único de cada registro de venta (del 1 al 12).
- **fecha** (`string`): Fecha de la operación en formato `YYYY-MM-DD`.
- **cliente** (`string`): Código del cliente que realiza la compra (`C01` a `C08`).
- **producto** (`string`): Nombre del producto o accesorio comercializado.
- **ciudad** (`string`): Ciudad asociada a la venta.
- **cantidad** (`number`): Cantidad de unidades registradas en la venta.
- **precio** (`number`): Valor unitario del producto en COP.

## Casos borde detectados

1. **Formato y espacios en `ciudad` (`id: 5`, `id: 11`, `id: 12`)**
   - **Hallazgo:** `"medellín"` aparece en minúscula (`id: 5`), y `"Medellín "` (`id: 11`) y `"Bogotá "` (`id: 12`) tienen espacios trailing.
   - **Decisión:** Aplicar `.trim()` y normalizar el nombre de la ciudad antes de agrupar o filtrar en `analitica.js`.

2. **Venta con `cantidad: 0` (`id: 8`)**
   - **Hallazgo:** El registro con `id: 8` (`Cali`, `Origen Huila 500 g`, cliente `C06`) tiene `cantidad: 0`, generando ingreso `0` en esa fila.
   - **Decisión:** Mantener `datos.js` sin alterar y decidir en `analitica.js` cómo tratar filas con `cantidad <= 0` (por ejemplo, excluirlas de promedios de ticket/unidades si representan operaciones no efectivas, o aclararlo en el reporte).

3. **Clientes con múltiples registros y caso `cantidad: 0` (`C01`, `C02`, `C03`, `C06`)**
   - **Hallazgo:** Varios códigos de cliente repiten compras en distintos días/productos, y `C06` solo figura en un registro con `cantidad: 0`.
   - **Decisión:** Consolidar métricas por `cliente` sumando subtotales y unidades, dejando explícito el criterio aplicado a registros con `cantidad: 0`.

   ## Casos borde detectados dia 2
   ## Plan en pseudocódigo por indicador

1. **valorVenta(venta)**
   - **Recorre:** No recorre un arreglo; recibe un solo objeto `venta`.
   - **Condición:** Ninguna (multiplica `venta.cantidad` por `venta.precio`).
   - **Acumula:** Devuelve el resultado de `venta.cantidad * venta.precio`.
   - **Valor inicial:** No aplica acumulador.

2. **totalVendido(ventas)**
   - **Recorre:** Cada `venta` de `ventas` con `for...of`.
   - **Condición:** Ninguna (suma el valor de cada registro; si `cantidad` es `0`, aporta `0`).
   - **Acumula:** `total = total + valorVenta(venta)`.
   - **Valor inicial:** `total = 0`.

3. **unidadesVendidas(ventas)**
   - **Recorre:** Cada `venta` de `ventas` con `for...of`.
   - **Condición:** Ninguna (suma `venta.cantidad`).
   - **Acumula:** `unidades = unidades + venta.cantidad`.
   - **Valor inicial:** `unidades = 0`.

4. **ventaMayor(ventas)**
   - **Recorre:** Cada `venta` de `ventas` con `for...of`.
   - **Condición:** Si `mayor === null` o `valorVenta(venta) > valorVenta(mayor)`.
   - **Acumula:** Actualiza `mayor = venta` con el registro completo de mayor valor.
   - **Valor inicial:** `mayor = null`.

5. **ticketPromedio(ventas)**
   - **Recorre:** Cada `venta` de `ventas` con `for...of` (y reutiliza `totalVendido(ventas)`).
   - **Condición:** Contar como venta válida cuando `venta.cantidad > 0`.
   - **Acumula:** `validas = validas + 1`; al final divide `totalVendido(ventas) / validas` (si `validas === 0`, devuelve `0`).
   - **Valor inicial:** `validas = 0`.

6. **ventasPorCiudad(ventas, ciudad)**
   - **Recorre:** Cada `venta` de `ventas` con `for...of`.
   - **Condición:** Normalizar `venta.ciudad` y `ciudad` con `.trim().toLowerCase()` y comparar si son iguales.
   - **Acumula:** `totalCiudad = totalCiudad + valorVenta(venta)`.
   - **Valor inicial:** `totalCiudad = 0`.

## Comportamiento con arreglo vacío (`[]`)

- `totalVendido([])` -> `0` (no hay montos acumulados).
- `unidadesVendidas([])` -> `0` (no hay unidades acumuladas).
- `ventaMayor([])` -> `null` (no existe ningún registro que devolver).
- `ticketPromedio([])` -> `0` (hay `0` ventas válidas y se evita dividir entre `0`).
- `ventasPorCiudad([], "Medellín")` -> `0` (no hay ventas en la ciudad).

## Tablas de traza a mano

### Traza 1: `unidadesVendidas` con los primeros 4 registros (`id` 1 a 4)

| Paso | `venta` (`id`) | `venta.cantidad` | Condición | `unidades` (acumulado) |
| :--- | :--- | :--- | :--- | :--- |
| Inicio | - | - | - | `0` |
| 1 | `id: 1` | `2` | Sin filtro | `2` |
| 2 | `id: 2` | `1` | Sin filtro | `3` |
| 3 | `id: 3` | `1` | Sin filtro | `4` |
| 4 | `id: 4` | `1` | Sin filtro | `5` |

### Traza 2: `ventasPorCiudad` para `" medellín "` con los primeros 5 registros (`id` 1 a 5)

| Paso | `venta` (`id`) | `venta.ciudad` normalizada | Ciudad buscada normalizada | Coincide | `totalCiudad` (`valorVenta`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Inicio | - | - | `"medellín"` | - | `0` |
| 1 | `id: 1` | `"medellín"` | `"medellín"` | Sí | `84000` (`2 * 42000`) |
| 2 | `id: 2` | `"bogotá"` | `"medellín"` | No | `84000` |
| 3 | `id: 3` | `"cali"` | `"medellín"` | No | `84000` |
| 4 | `id: 4` | `"medellín"` | `"medellín"` | Sí | `126000` (`84000 + 1 * 42000`) |
| 5 | `id: 5` | `"medellín"` | `"medellín"` | Sí | `261000` (`126000 + 3 * 45000`) |