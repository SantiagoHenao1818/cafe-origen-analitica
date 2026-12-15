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

## Preguntas de colecciones por función

### `valorVenta(venta)`

- **¿Qué recorro?** No recorro una colección; recibo una venta.
- **¿Qué filtro?** Ninguno.
- **¿Qué transformo?** Multiplico `cantidad` por `precio`.
- **¿Qué acumulo?** Devuelvo el valor de esa venta.
- **¿Cómo agrupo?** No agrupo.

### `totalVendido(ventas)`

- **¿Qué recorro?** Todas las ventas con `for...of`.
- **¿Qué filtro?** Ninguno.
- **¿Qué transformo?** Convierto cada venta a su valor con `valorVenta`.
- **¿Qué acumulo?** Sumo cada valor en `total`.
- **¿Cómo agrupo?** No agrupo; obtengo un total global.

### `totalVendidoM(ventas)`

- **¿Qué recorro?** Todas las ventas con `map`.
- **¿Qué filtro?** Ninguno.
- **¿Qué transformo?** `map(valorVenta)` convierte cada venta en su valor.
- **¿Qué acumulo?** `reduce` suma los valores con inicial `0`.
- **¿Cómo agrupo?** No agrupo; obtengo un total global.

### `unidadesVendidas(ventas)`

- **¿Qué recorro?** Todas las ventas con `for...of`.
- **¿Qué filtro?** Ninguno.
- **¿Qué transformo?** Leo `venta.cantidad`.
- **¿Qué acumulo?** Sumo las cantidades en `unidades`.
- **¿Cómo agrupo?** No agrupo; obtengo un total global.

### `unidadesVendidasM(ventas)`

- **¿Qué recorro?** Todas las ventas con `map`.
- **¿Qué filtro?** Ninguno.
- **¿Qué transformo?** `map` extrae `venta.cantidad`.
- **¿Qué acumulo?** `reduce` suma las cantidades con inicial `0`.
- **¿Cómo agrupo?** No agrupo; obtengo un total global.

### `ventaMayor(ventas)`

- **¿Qué recorro?** Todas las ventas con `for...of`.
- **¿Qué filtro?** Ninguno.
- **¿Qué transformo?** Convierto cada venta a su valor.
- **¿Qué acumulo?** Conservo la venta cuyo valor supera al mayor encontrado.
- **¿Cómo agrupo?** No agrupo; selecciono una venta.

### `ticketPromedio(ventas)`

- **¿Qué recorro?** Todas las ventas con `for...of`.
- **¿Qué filtro?** Cuento solo ventas con `cantidad > 0`.
- **¿Qué transformo?** Reutilizo `totalVendido` para obtener el monto global.
- **¿Qué acumulo?** Cuento las ventas válidas y divido el total entre ellas.
- **¿Cómo agrupo?** No agrupo; calculo el promedio global.

### `ventasPorCiudad(ventas, ciudad)`

- **¿Qué recorro?** Todas las ventas con `for...of`.
- **¿Qué filtro?** Comparo la ciudad normalizada con la ciudad buscada.
- **¿Qué transformo?** Convierto las ventas coincidentes a su valor.
- **¿Qué acumulo?** Sumo los valores en `totalCiudad`.
- **¿Cómo agrupo?** Agrupo implícitamente por coincidencia con una ciudad.

### `ventasPorCiudadM(ventas, ciudad)`

- **¿Qué recorro?** Todas las ventas con `filter`, `map` y `reduce`.
- **¿Qué filtro?** `filter` conserva ciudades normalizadas iguales a la buscada.
- **¿Qué transformo?** `map(valorVenta)` convierte las coincidencias en valores.
- **¿Qué acumulo?** `reduce` suma los valores con inicial `0`.
- **¿Cómo agrupo?** Agrupo implícitamente por coincidencia con una ciudad.

### `totalPorCiudad(ventas)`

- **¿Qué recorro?** Todas las ventas con `reduce`.
- **¿Qué filtro?** Ninguno.
- **¿Qué transformo?** Normalizo la ciudad y calculo el valor de cada venta.
- **¿Qué acumulo?** Sumo el valor en la clave de la ciudad.
- **¿Cómo agrupo?** Uso un objeto como diccionario, con la ciudad normalizada como clave.

### `unidadesPorProducto(ventas)`

- **¿Qué recorro?** Todas las ventas con `reduce`.
- **¿Qué filtro?** Ninguno.
- **¿Qué transformo?** Leo la cantidad de cada venta.
- **¿Qué acumulo?** Sumo la cantidad en la clave del producto.
- **¿Cómo agrupo?** Uso un objeto como diccionario, con el producto como clave.

### `topProductosPorValor(ventas, k)`

- **¿Qué recorro?** Todas las ventas con `reduce`; luego recorro las entradas del diccionario.
- **¿Qué filtro?** Ninguno.
- **¿Qué transformo?** Calculo valores por venta, convierto entradas a objetos y copio el arreglo con `...` antes de ordenar.
- **¿Qué acumulo?** Acumulo el valor generado por producto.
- **¿Cómo agrupo?** Agrupo por producto en un diccionario y luego ordeno por valor descendente.

## Predicción de complejidad (antes de medir)

Si `n` se multiplica por 10, mi predicción es:

| Función | Clasificación predicha | ¿Cuánto se multiplican las operaciones cuando n × 10? | Justificación |
|---------|------------------------|------------------------------------------------------|---------------|
| `totalVendidoInstrumentado` | O(n) | × 10 | Recorre una vez el arreglo de n ventas; cada visita suma 1 al contador. |
| `ventaMayorInstrumentado` | O(n) | × 10 | Recorre una vez el arreglo de n ventas; por cada visita hace una comparación. |
| `totalPorCiudadInstrumentado` | O(n) | × 10 | Recorre una vez el arreglo de n ventas; cada visita normaliza y acumula en un diccionario. |
| `primeraVenta` | O(1) | × 1 (no crece) | Accede solo al primer elemento, sin importar cuán grande sea n. |

## Resultados de la medición

Ejecutado con `node src/medir.js` para n = 100, 1.000, 10.000 y 100.000:

| n | totalVendido | ventaMayor | totalPorCiudad | primeraVenta |
|---|-------------|------------|----------------|--------------|
| 100 | 100 | 199 | 100 | 1 |
| 1.000 | 1.000 | 1.999 | 1.000 | 1 |
| 10.000 | 10.000 | 19.999 | 10.000 | 1 |
| 100.000 | 100.000 | 199.999 | 100.000 | 1 |

## Comparación predicción vs resultados y clasificación Big O

| Función | Predicción | Resultado real | ¿Se cumplió? | Clasificación | Justificación |
|---------|------------|----------------|--------------|---------------|---------------|
| `totalVendidoInstrumentado` | O(n), ×10 | 100 → 100.000 (exactamente ×10 por cada década) | Sí | O(n) | Un solo ciclo `for...of` sobre n elementos; cada visita suma 1 al contador. Las operaciones crecen linealmente con n. |
| `ventaMayorInstrumentado` | O(n), ×10 | 199 → 199.999 (≈2n-1, crece ×10 por década) | Sí | O(n) | Un solo ciclo sobre n elementos; por cada visita hace una comparación y posiblemente una asignación. El factor 2 no cambia la clase asintótica. |
| `totalPorCiudadInstrumentado` | O(n), ×10 | 100 → 100.000 (exactamente ×10 por cada década) | Sí | O(n) | Un solo ciclo sobre n elementos; cada visita normaliza la ciudad y acumula en un diccionario. El acceso al diccionario es O(1) promedio. |
| `primeraVenta` | O(1), ×1 | 1 → 1 → 1 → 1 (no crece) | Sí | O(1) | Accede únicamente a `ventas[0]`, independientemente de n. El contador se incrementa una sola vez. |

**Conclusión:** Las tres funciones de recorrido muestran crecimiento lineal (O(n)): cuando n se multiplica por 10, las operaciones se multiplican por 10. La función de acceso directo muestra crecimiento constante (O(1)): las operaciones se mantienen en 1 sin importar n.


## Registro de depuración — Errores reportados por la gerente

### Error 1: "Bogotá aparecía dos veces"

- **Síntoma:** En el reporte de ventas por ciudad, "Bogotá" aparece como dos grupos separados en lugar de uno.
- **Entrada que lo produce:** Registros con ciudad `"Bogotá"` (id 2, 6) y `"Bogotá "` con espacio al final (id 12), agrupados por el nombre crudo sin normalizar.
- **Hipótesis:** La función de agrupación usa `venta.ciudad` directamente como clave del diccionario, sin aplicar `.trim()` ni `.toLowerCase()`, por lo que `"Bogotá"` y `"Bogotá "` se tratan como claves distintas.
- **Prueba realizada:** Ejecutar `totalPorCiudad(ventas)` sobre `datos.js` y contar claves que comienzan con "bogot"; en la versión preliminar devuelve dos claves (`"Bogotá"` y `"Bogotá "`).
- **Causa:** Falta de normalización de ciudad antes de agrupar; espacios trailing y mayúsculas generan claves duplicadas.
- **Corrección:** Usar `nombreCiudadCanonico(venta.ciudad)` (que hace `trim().toLowerCase()` y mapea al nombre canónico) como clave de agrupación en `totalPorCiudad`. En v0.1 todas las variantes de Bogotá caen bajo una sola clave `"Bogotá"`.
- **Demostración:** `Object.keys(a.totalPorCiudad(ventas)).filter(c => c.toLowerCase().startsWith("bogot")).length === 1` (una sola entrada, sin NaN ni undefined).

### Error 2: "ticket promedio daba NaN cuando filtraba un día sin ventas"

- **Síntoma:** Al filtrar un día sin ventas y calcular el ticket promedio, el resultado es `NaN`.
- **Entrada que lo produce:** `ticketPromedio(ventasDelDia(ventas, "2026-09-20"))` donde ese día no tiene registros.
- **Hipótesis:** `ventasDelDia` devuelve `undefined` y `ticketPromedio` divide el total entre cero sin proteger, produciendo `0 / 0 = NaN`.
- **Prueba realizada:** Llamar a `ticketPromedio` con el arreglo de un día sin ventas; en la versión preliminar imprime `NaN`.
- **Causa:** División `total / ventasValidas` con `ventasValidas === 0` sin el guard previo, y `ventasDelDia` retornando `undefined`.
- **Corrección:** `ventasDelDia` siempre devuelve un arreglo (`(ventas || []).filter(...)`), nunca `undefined`. `ticketPromedio` guarda `if (ventasValidas === 0) return 0;` antes de dividir.
- **Demostración:** `a.ticketPromedio(a.ventasDelDia(ventas, "2026-09-20")) === 0`; el reporte imprime `$0.00 COP` para el día sin ventas, nunca `NaN`.
