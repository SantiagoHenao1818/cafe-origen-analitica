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

## Diagnóstico de `clientesRecurrentes` (MiniReto 6)

### Verificación con los 12 datos del Día 1

Ejecutar `a.clientesRecurrentes(ventas)` sobre `src/datos.js` devuelve:

```
[ 'C01', 'C02', 'C03' ]
```

C01 tiene 3 registros, C02 tiene 3 registros y C03 tiene 2 registros; todos compraron más de una vez. El resto de clientes (C04 a C08) tienen un solo registro y no aparecen.

### Traza con 5 ventas

Supón este arreglo de 5 ventas:

| i | cliente |
|---|---------|
| 0 | C01 |
| 1 | C02 |
| 2 | C01 |
| 3 | C03 |
| 4 | C02 |

Ejecución paso a paso del ciclo anidado:

- `i=0` (C01): `j=1` (C02, no), `j=2` (C01, sí → push C01), `j=3` (C03, no), `j=4` (C02, no) → **4 comparaciones**
- `i=1` (C02): `j=2` (C01, no), `j=3` (C03, no), `j=4` (C02, sí → push C02) → **3 comparaciones**
- `i=2` (C01): `j=3` (C03, no), `j=4` (C02, no) → **2 comparaciones**
- `i=3` (C03): `j=4` (C02, no) → **1 comparación**
- `i=4`: sin ciclo interior → **0 comparaciones**

**Total: 10 comparaciones.**

### Generalización: ¿cuántas comparaciones con n ventas?

El ciclo exterior recorre `i` de `0` a `n-1`. Para cada `i`, el ciclo interior recorre `j` de `i+1` a `n-1`, haciendo `(n-1) - (i+1) + 1 = n - i - 1` comparaciones.

Total de comparaciones del ciclo anidado:

```
(n-1) + (n-2) + ... + 2 + 1 + 0 = n * (n - 1) / 2
```

Además, cada vez que se encuentra una coincidencia de cliente, se ejecuta `recurrentes.includes(...)`, que recorre el arreglo de recurrentes. En el peor caso eso suma más operaciones proporcionales al tamaño de `recurrentes`.

**Conclusión:** El número de operaciones crece como `n² / 2`, es decir, **O(n²)**.

### Tabla de tiempos de ejecución

Ejecutado con `node src/medirClientes.js` usando `generarVentasNo(n)` y `console.time` / `console.timeEnd`:

| n | recurrentes | tiempo (ms) |
|---|-------------|-------------|
| 1.000 | 260 | 9.861 |
| 2.000 | 537 | 16.798 |
| 4.000 | 1.083 | 49.220 |
| 8.000 | 2.143 | 213.080 |
| 16.000 | 4.268 | 909.007 |

### Análisis: ¿qué pasa cuando n se duplica?

| Paso | n | tiempo (ms) | ratio tiempo |
|------|---|-------------|--------------|
| 1 → 2 | 1.000 → 2.000 | 9.861 → 16.798 | ~1,7× |
| 2 → 3 | 2.000 → 4.000 | 16.798 → 49.220 | ~2,9× |
| 3 → 4 | 4.000 → 8.000 | 49.220 → 213.080 | ~4,3× |
| 4 → 5 | 8.000 → 16.000 | 213.080 → 909.007 | ~4,3× |

Para n ≥ 4.000, al duplicar n el tiempo se multiplica por aproximadamente **4**, que es el comportamiento esperado de una complejidad **O(n²)** (porque `2² = 4`). Los ratios menores en n pequeños se deben al costo fijo de arranque y al arranque en frío del motor de JavaScript.

### Estimación para volúmenes mayores

Usando la medición de n = 16.000 (909 ms):

- **n = 100.000**: factor `(100.000 / 16.000)² = 39,06`. Tiempo estimado: `909 ms × 39,06 ≈ 35.500 ms ≈ 35,5 segundos`.
- **n = 1.000.000**: factor `(1.000.000 / 16.000)² = 3.906`. Tiempo estimado: `909 ms × 3.906 ≈ 3.550.000 ms ≈ 59 minutos` (más de una hora).

### Medición real de n = 100.000

La estimación era de ~35,5 segundos (menos de dos minutos), por lo que se ejecutó:

- **n = 100.000**: tiempo real **46,6 segundos**, recurrentes = 26.772.

La medición real (46,6 s) es algo mayor que la estimación (35,5 s) porque `recurrentes.includes(...)` recorre un arreglo que crece a medida que se encuentran más clientes recurrentes, añadiendo costo extra no contemplado en la estimación base de `n²/2`.

### Costo oculto: `recurrentes.includes`

Además de los ciclos anidados (`O(n²)`), la línea `!recurrentes.includes(ventas[i].cliente)` recorre el arreglo `recurrentes` línea por línea. En el peor caso (muchos clientes recurrentes), `includes` es `O(r)` donde `r` es la cantidad de recurrentes encontrados hasta ese momento, y `r` puede crecer hasta `O(n)`. Eso hace que el costo real sea peor que `n²/2` simple: en el peor caso se acerca a `O(n³)` combinando el ciclo anidado con el `includes` lineal sobre un arreglo que crece.

### Conclusión para la gerente (sin tecnicismos)

El reporte de clientes recurrentes se vuelve lento porque la función compara cada venta con todas las demás ventas una por una. Si tienes 1.000 ventas, hace aproximadamente medio millón de comparaciones; con 100.000 ventas, hace unos 5.000 millones de comparaciones. Eso es por qué el reporte "se queda pensando varios minutos" con el historial anual: la cantidad de trabajo crece mucho más rápido que la cantidad de datos. Para un historial de un millón de ventas, el reporte podría tardar más de una hora en terminarse.

## Complejidad espacial de las funciones del motor (MiniReto 7)

### Comparación: encadenado vs una pasada

Se crearon dos versiones de `totalCiudad(ventas, ciudad)`:

**`totalCiudadCadena(ventas, ciudad)`** — encadena `map → filter → map → reduce`:

| Métrica | Cantidad |
|---------|----------|
| Recorridos completos del arreglo | 4 (uno por cada método) |
| Arreglos intermedios creados | 3 (resultado de cada `map` y `filter`) |
| Complejidad temporal | O(n) |
| Complejidad espacial | O(n) |

**`totalCiudadUnaPasada(ventas, ciudad)`** — un solo ciclo `for...of`, sin arreglos intermedios:

| Métrica | Cantidad |
|---------|----------|
| Recorridos completos del arreglo | 1 |
| Arreglos intermedios creados | 0 |
| Complejidad temporal | O(n) |
| Complejidad espacial | O(1) |

### Verificación con 10.000 ventas

Ambas funciones fueron ejecutadas con `generarVentasNo(10000)` y la ciudad `"medellín"`. Ambas devolvieron exactamente el mismo valor: **490.441.000**.

### ¿Por qué O(4n) se simplifica a O(n)?

La versión encadenada recorre el arreglo 4 veces, por lo que su costo temporal es proporcional a `4n`. En notación Big O, las constantes multiplicativas se eliminan porque no afectan el orden de crecimiento cuando n tiende a infinito:

```
O(4n) = O(n)
```

Esto significa que, asintóticamente, ambas versiones crecen linealmente con n. La diferencia no está en el orden de crecimiento del tiempo, sino en la cantidad de memoria adicional usada y en la constante oculta (4 veces más trabajo en la práctica).

### Clasificación de complejidad espacial de todas las funciones del motor

| Función | Espacio adicional | Clasificación | Justificación |
|---------|-------------------|---------------|---------------|
| `valorVenta(venta)` | O(1) | Constante | Solo multiplica dos números y devuelve el resultado. |
| `totalVendido(ventas)` | O(1) | Constante | Usa un acumulador numérico, sin estructuras de datos proporcionales a n. |
| `totalVendidoM(ventas)` | O(n) | Lineal | `map` crea un nuevo arreglo de n elementos antes del `reduce`. |
| `unidadesVendidas(ventas)` | O(1) | Constante | Acumulador numérico en un ciclo `for...of`. |
| `unidadesVendidasM(ventas)` | O(n) | Lineal | `map` crea un nuevo arreglo de n elementos. |
| `ventaMayor(ventas)` | O(1) | Constante | Guarda dos referencias (venta actual y mejor venta), sin arreglos proporcionales a n. |
| `ticketPromedio(ventas)` | O(1) | Constante | Contador y reutiliza `totalVendido`, sin arreglos intermedios. |
| `ventasPorCiudad(ventas, ciudad)` | O(1) | Constante | Acumulador numérico, ciclo `for...of`. |
| `ventasPorCiudadM(ventas, ciudad)` | O(n) | Lineal | `filter` crea un arreglo intermedio proporcional a las coincidencias (peor caso O(n)). |
| `totalCiudadCadena(ventas, ciudad)` | O(n) | Lineal | Crea 3 arreglos intermedios (map, filter, map). |
| `totalCiudadUnaPasada(ventas, ciudad)` | O(1) | Constante | Un ciclo `for...of` con acumulador, sin arreglos intermedios. |
| `totalPorCiudad(ventas)` | O(c) | Lineal en ciudades distintas | Crea un objeto con una clave por ciudad distinta. En el peor caso (todas diferentes) es O(n). |
| `unidadesPorProducto(ventas)` | O(p) | Lineal en productos distintos | Objeto con una clave por producto distinto. Peor caso O(n). |
| `topProductosPorValor(ventas, k)` | O(n) | Lineal | Crea un objeto de valores por producto (O(n) en el peor caso) y luego un arreglo de entradas para ordenar (O(n)). |
| `ventasDelDia(ventas, fecha)` | O(n) | Lineal | `filter` crea un nuevo arreglo con las ventas del día. |
| `clientesRecurrentes(ventas)` | O(r) | Lineal en recurrentes | Crea un arreglo de clientes recurrentes. Peor caso O(n). |

**c = número de ciudades distintas, p = número de productos distintos, r = número de clientes recurrentes.**

### Decisión final: ¿qué versión dejar en el motor?

Se deja **`totalCiudadUnaPasada`** como la versión principal del motor.

**Justificación:**

1. **Recursos (decisivo para el servidor con memoria limitada):** La versión `totalCiudadUnaPasada` usa espacio O(1) y no crea arreglos intermedios. En un servidor con memoria limitada, crear 3 arreglos temporales por cada consulta de ciudad (como hace `totalCiudadCadena`) es un desperdicio innecesario que puede presionar el recolector de basura y aumentar el uso de memoria.

2. **Legibilidad:** Aunque `totalCiudadCadena` se lee de forma más declarativa y es más fácil de entender a simple vista, `totalCiudadUnaPasada` es igualmente clara: un ciclo `for...of` con una condición y un acumulador es un patrón estándar y mantenible.

3. **Rendimiento:** Además de ahorrar memoria, `totalCiudadUnaPasada` hace un solo recorrido en lugar de cuatro, lo que reduce la constante oculta del tiempo de ejecución.

Ambas funciones se mantienen exportadas para que el lector pueda compararlas, pero `totalCiudadUnaPasada` es la que se usa en el motor de producción.

## Revisión por compañero — RENDIMIENTO.md

### Observación del compañero

"En la tabla de RENDIMIENTO.md clasificas a `topProductosPorValor` como O(n log n) en tiempo por el `sort`, pero en la bitácora anterior la habías clasificado como O(n) en espacio sin mencionar que el ordenamiento también afecta el tiempo. Además, la proyección para 1.000.000 de ventas en funciones O(n) usa '~10 ms (estimado)' para n=10.000, pero no se muestra de dónde salió ese número. ¿Es una suposición o hay una medición real detrás?"

### Mi respuesta

Tienes razón en ambos puntos.

1. **`topProductosPorValor` y el sort:** El `sort` de JavaScript es O(m log m) donde m es el número de productos distintos (m ≤ n). En la tabla de RENDIMIENTO.md lo reflejé correctamente como O(n log n) en tiempo y O(n) en espacio. La bitácora anterior solo se enfocaba en el espacio; agrego aquí la corrección: el tiempo dominante no es el `reduce` (O(n)) sino el `sort` (O(m log m)).

2. **Proyección de funciones O(n):** Los ~10 ms para n=10.000 son una estimación razonable basada en que una operación simple en Node.js toma nanosegundos, pero no proviene de una medición con `console.time` específica para esas funciones en ese tamaño. Las únicas mediciones reales con `console.time` / `process.hrtime` son para `clientesRecurrentes` (n=1.000 a 100.000) y las operaciones contadas para las funciones instrumentadas (n=100 a 100.000). Debería aclarar en RENDIMIENTO.md que las proyecciones de tiempo para funciones O(n) son estimaciones derivadas del conteo de operaciones, no mediciones cronometradas directamente.

Ambas precisiones quedan registradas aquí para que el informe sea riguroso.


## Método de resolución aplicado a `clientesRecurrentes` (MiniReto 8)

### 1. Entender

- **Entradas:** un arreglo `ventas` de objetos con al menos el campo `cliente`.
- **Salidas:** un arreglo con los códigos de cliente que aparecen más de una vez en `ventas`.
- **Restricciones:** no modificar `ventas`; devolver cada cliente recurrente una sola vez; el orden de salida no está garantizado (se compara ordenado en las pruebas).

### 2. Ejemplos con casos borde

| Entrada | Salida esperada | Notas |
|---------|-----------------|-------|
| `[]` | `[]` | Arreglo vacío |
| `[{cliente:"C01"}]` | `[]` | Un solo registro, sin repetición |
| `[{cliente:"C01"},{cliente:"C01"}]` | `["C01"]` | Dos registros del mismo cliente |
| `[{cliente:"C01"},{cliente:"C02"},{cliente:"C01"},{cliente:"C03"},{cliente:"C02"}]` | `["C01","C02"]` | Varios recurrentes, orden arbitrario |
| Datos del Día 1 (12 ventas) | `["C01","C02","C03"]` | Caso real del proyecto |

### 3. Fuerza bruta y su complejidad

La versión original (`clientesRecurrentes`) usa dos ciclos anidados:

```
for i in 0..n-1:
  for j in i+1..n-1:
    if ventas[i].cliente == ventas[j].cliente:
      anotar cliente
```

- **Comparaciones:** n(n-1)/2 → **O(n²)** en tiempo.
- **Costo oculto:** `recurrentes.includes()` recorre el arreglo de resultados en cada hallazgo, acercándose a O(n³) en el peor caso.
- **Espacio:** O(r) donde r es la cantidad de clientes recurrentes.

### 4. Idea de optimización

En lugar de comparar cada par de ventas, recorrer las ventas **una sola vez** y recordar qué clientes ya se han visto. Si un cliente ya fue visto, es recurrente. Esto reduce el trabajo de O(n²) a O(n).

Se implementan dos variantes:

- **Set:** un `Set` de clientes vistos y otro `Set` de recurrentes. `Set.has()` y `Set.add()` son O(1) promedio.
- **Map:** un `Map` que cuenta cuántas compras hizo cada cliente; al final se filtran los que tienen más de 1.

### 5. Implementar

```js
function clientesRecurrentesSet(ventas) {
  const vistos = new Set();
  const recurrentes = new Set();
  for (const venta of (ventas || [])) {
    const cliente = venta.cliente;
    if (vistos.has(cliente)) {
      recurrentes.add(cliente);
    } else {
      vistos.add(cliente);
    }
  }
  return [...recurrentes];
}

function comprasPorCliente(ventas) {
  const conteo = new Map();
  for (const venta of (ventas || [])) {
    const cliente = venta.cliente;
    conteo.set(cliente, (conteo.get(cliente) || 0) + 1);
  }
  return conteo;
}

function clientesRecurrentesMap(ventas) {
  const conteo = comprasPorCliente(ventas);
  const recurrentes = [];
  for (const [cliente, compras] of conteo) {
    if (compras > 1) recurrentes.push(cliente);
  }
  return recurrentes;
}
```

### 6. Probar

- **Datos del Día 1:** las tres versiones devuelven `['C01','C02','C03']` (ordenado).
- **5.000 ventas generadas:** las tres versiones devuelven 1344 clientes idénticos (ordenados).
- **Medición de tiempos:**

| n | Original (O(n²)) | Set (O(n)) | Map (O(n)) |
|---|-----------------|------------|------------|
| 1.000 | 2.655 ms | 0.304 ms | 0.535 ms |
| 10.000 | 359.433 ms | 3.049 ms | 0.574 ms |
| 100.000 | omitido (demasiado lento) | 37.325 ms | 9.324 ms |

**Resultado:** Set y Map procesan 100.000 ventas en menos de un segundo. La original es inviable en ese volumen.

### Intercambio entre tiempo y memoria

- **Tiempo:** ambas versiones optimizadas son O(n), frente a O(n²) de la original. Al multiplicar n por 10, el tiempo crece aproximadamente 10 veces (no 100).
- **Memoria:** las versiones optimizadas usan espacio adicional O(n) en el peor caso (Set de vistos o Map de conteo), mientras que la original usa O(r) (solo los recurrentes). Es decir, se gana velocidad a cambio de usar más memoria proporcional a los datos.
- En un servidor con memoria limitada, este intercambio suele valer la pena: evitar que el reporte tarde minutos u horas compensa el uso moderado de memoria adicional.



## Búsqueda de complementos y conteo de frecuencias (MiniReto 9)

### src/catalogo.js

Se representa el catálogo como un arreglo de objetos con campos `producto` y `precio`:

| Producto | Precio |
|----------|--------|
| Origen Nariño 250 g | 26.000 |
| Origen Huila 500 g | 42.000 |
| Origen Sierra 500 g | 45.000 |
| Filtros de papel x100 | 18.000 |
| Taza de cerámica | 35.000 |
| Origen Huila 1 kg | 79.000 |
| Prensa francesa | 95.000 |
| Molino manual | 120.000 |

### comboRegalo — fuerza bruta

```js
function comboRegaloFuerzaBruta(catalogo, valor) {
  for (let i = 0; i < catalogo.length; i++) {
    for (let j = i + 1; j < catalogo.length; j++) {
      if (catalogo[i].precio + catalogo[j].precio === valor) {
        return [catalogo[i], catalogo[j]];
      }
    }
  }
  return null;
}
```

- **Complejidad temporal:** O(n²) — compara todos los pares de productos.
- **Complejidad espacial:** O(1) — no crea estructuras adicionales.
- **Casos borde:** devuelve `null` cuando no existe combinación.

### comboRegalo — versión optimizada con Map

```js
function comboRegalo(catalogo, valor) {
  const vistos = new Map();
  for (const producto of catalogo) {
    const complemento = valor - producto.precio;
    if (vistos.has(complemento)) {
      return [vistos.get(complemento), producto];
    }
    vistos.set(producto.precio, producto);
  }
  return null;
}
```

- **Complejidad temporal:** O(n) — recorre el catálogo una sola vez.
- **Complejidad espacial:** O(n) — el Map puede almacenar hasta n precios.

### Traza de `comboRegalo(catalogo, 87000)`

| Paso | Producto | Precio | Complemento (87.000 − precio) | ¿Está en Map? | Acción |
|------|----------|--------|------------------------------|---------------|--------|
| 1 | Origen Nariño 250 g | 26.000 | 61.000 | No | Agregar 26.000 → Nariño |
| 2 | Origen Huila 500 g | 42.000 | 45.000 | No | Agregar 42.000 → Huila 500 g |
| 3 | Origen Sierra 500 g | 45.000 | 42.000 | **Sí** | Devolver [Huila 500 g, Sierra 500 g] |

### Resultados de prueba

| Valor | Resultado | ¿Válido? |
|-------|-----------|----------|
| 87.000 | [Origen Huila 500 g, Origen Sierra 500 g] | 42.000 + 45.000 = 87.000 ✓ |
| 61.000 | [Origen Nariño 250 g, Taza de cerámica] | 26.000 + 35.000 = 61.000 ✓ |
| 999.000 | null | Sin combinación posible ✓ |

### productoEstrellaPorCiudad(ventas)

```js
function productoEstrellaPorCiudad(ventas) {
  const porCiudad = new Map();
  for (const venta of (ventas || [])) {
    let conteoProducto = porCiudad.get(venta.ciudad);
    if (!conteoProducto) {
      conteoProducto = new Map();
      porCiudad.set(venta.ciudad, conteoProducto);
    }
    conteoProducto.set(venta.producto, (conteoProducto.get(venta.producto) || 0) + 1);
  }
  const resultado = {};
  for (const [ciudad, conteoProducto] of porCiudad) {
    let mejorProducto = null;
    let mejorFrecuencia = 0;
    for (const [producto, frecuencia] of conteoProducto) {
      if (frecuencia > mejorFrecuencia) {
        mejorFrecuencia = frecuencia;
        mejorProducto = producto;
      }
    }
    resultado[ciudad] = mejorProducto;
  }
  return resultado;
}
```

- **Complejidad temporal:** O(n) — un recorrido para contar, otro para encontrar el máximo por ciudad.
- **Complejidad espacial:** O(c × p) donde c es ciudades distintas y p productos distintos por ciudad. Peor caso O(n).
- **Regla de desempate:** si varios productos tienen la misma frecuencia máxima en una ciudad, se devuelve el primero que alcanza esa frecuencia en el recorrido del Map (orden de inserción).
- **Casos borde:** arreglo vacío devuelve `{}`.

### primerClienteUnico(ventas)

```js
function primerClienteUnico(ventas) {
  const conteo = new Map();
  for (const venta of (ventas || [])) {
    conteo.set(venta.cliente, (conteo.get(venta.cliente) || 0) + 1);
  }
  for (const venta of (ventas || [])) {
    if (conteo.get(venta.cliente) === 1) {
      return venta.cliente;
    }
  }
  return null;
}
```

- **Complejidad temporal:** O(n) — dos recorridos lineales (2n se simplifica a O(n)).
- **Complejidad espacial:** O(c) donde c es clientes distintos. Peor caso O(n).
- **Resultado con datos del Día 1:** `C04` (aparece una sola vez en el registro id 4).
- **Casos borde:** arreglo vacío o sin clientes únicos devuelve `null`.

### Clasificación de las tres funciones

| Función | Tiempo | Espacio | Justificación |
|---------|--------|---------|---------------|
| `comboRegalo` | O(n) | O(n) | Un solo recorrido del catálogo; Map almacena precios vistos. |
| `productoEstrellaPorCiudad` | O(n) | O(c × p) | Dos recorridos lineales; Map anidado por ciudad y producto. |
| `primerClienteUnico` | O(n) | O(c) | Dos recorridos lineales; Map de conteo por cliente. |

Todas son **O(n) en tiempo** porque evitan ciclos anidados y usan búsquedas O(1) en Map/Set.


## Ventana deslizante y dos punteros (MiniReto 10)

### ventasDiarias (datos de septiembre)

El arreglo de 30 días es necesario como entrada de `mejorSemana(dias, k)`:

```
[320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
 480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
 710, 380, 360, 440, 500, 590, 650, 720, 400, 370]
```

### mejorSemanaBruta — fuerza bruta

```js
function mejorSemanaBruta(dias, k) {
  if (!dias || dias.length === 0 || k <= 0 || k > dias.length) return null;
  let mejorTotal = -Infinity;
  let mejorInicio = -1;
  for (let i = 0; i <= dias.length - k; i++) {
    let suma = 0;
    for (let j = i; j < i + k; j++) {
      suma += dias[j];
    }
    if (suma > mejorTotal) {
      mejorTotal = suma;
      mejorInicio = i;
    }
  }
  return { inicio: mejorInicio, total: mejorTotal };
}
```

- **Complejidad temporal:** O(n × k) — para cada posición inicial, suma k elementos desde cero.
- **Complejidad espacial:** O(1).

### mejorSemana — ventana deslizante

```js
function mejorSemana(dias, k) {
  if (!dias || dias.length === 0 || k <= 0 || k > dias.length) return null;
  let totalVentana = 0;
  for (let i = 0; i < k; i++) {
    totalVentana += dias[i];
  }
  let mejorTotal = totalVentana;
  let mejorInicio = 0;
  for (let i = k; i < dias.length; i++) {
    totalVentana += dias[i] - dias[i - k];
    if (totalVentana > mejorTotal) {
      mejorTotal = totalVentana;
      mejorInicio = i - k + 1;
    }
  }
  return { inicio: mejorInicio, total: mejorTotal };
}
```

- **Complejidad temporal:** O(n) — primera ventana O(k), luego cada paso O(1), total O(n).
- **Complejidad espacial:** O(1).

### Tres primeras posiciones de la ventana (k=7)

| Inicio | Días incluidos | Suma |
|--------|---------------|------|
| 0 | días 0-6: 320+410+280+390+510+620+700 | 3230 |
| 1 | días 1-7: 410+280+390+510+620+700+300 | 3210 |
| 2 | días 2-8: 280+390+510+620+700+300+290 | 3090 |

### Resultado con datos de septiembre (k=7)

- **Mejor semana:** día de inicio 24 (índice 23), total **3670** (días 24-30: 500+590+650+720+400+370... en realidad días índice 23 a 29: 440+500+590+650+720+400+370 = 3670).
- Ambas versiones (fuerza bruta y ventana deslizante) devuelven el mismo resultado.

### Comparación con 100.000 días generados al azar

| n | Fuerza bruta | Ventana deslizante | ¿Coinciden? |
|---|-------------|-------------------|-------------|
| 100.000 | 1.77 ms | 0.72 ms | Sí |

La ventana deslizante es aproximadamente 2.5× más rápida en este caso, y la diferencia crece con n porque la fuerza bruta es O(n × k) mientras que la ventana es O(n).

### parMasCercano — dos punteros sobre precios ordenados

```js
function parMasCercano(precios, presupuesto) {
  if (!precios || precios.length < 2 || presupuesto <= 0) return null;
  const ordenados = [...precios].sort((a, b) => a.precio - b.precio);
  let izquierda = 0;
  let derecha = ordenados.length - 1;
  let mejor = null;
  let mejorSuma = -Infinity;
  while (izquierda < derecha) {
    const suma = ordenados[izquierda].precio + ordenados[derecha].precio;
    if (suma <= presupuesto) {
      if (suma > mejorSuma) {
        mejorSuma = suma;
        mejor = [ordenados[izquierda], ordenados[derecha]];
      }
      izquierda++;
    } else {
      derecha--;
    }
  }
  return mejor;
}
```

- **Complejidad temporal:** O(n log n) — el `sort` domina; el recorrido de dos punteros es O(n).
- **Complejidad espacial:** O(n) — copia del arreglo para ordenar.

### Traza de `parMasCercano(catalogo, 100000)`

Precios ordenados: 18000, 26000, 35000, 42000, 45000, 79000, 95000, 120000.

| Paso | Izquierda | Derecha | Suma | ¿<= 100000? | Acción |
|------|-----------|---------|------|-------------|--------|
| 1 | 18000 (Filtros) | 120000 (Molino) | 138000 | No | derecha-- (bajar suma) |
| 2 | 18000 (Filtros) | 95000 (Prensa) | 113000 | No | derecha-- |
| 3 | 18000 (Filtros) | 79000 (Huila 1 kg) | 97000 | **Sí** | mejor=[Filtros, Huila 1 kg], izquierda++ |
| 4 | 26000 (Nariño) | 79000 (Huila 1 kg) | 105000 | No | derecha-- |
| 5 | 26000 (Nariño) | 45000 (Sierra) | 71000 | Sí, pero < 97000 | izquierda++ |
| 6 | 35000 (Taza) | 45000 (Sierra) | 80000 | Sí, pero < 97000 | izquierda++ |
| 7 | 42000 (Huila 500g) | 45000 (Sierra) | 87000 | Sí, pero < 97000 | izquierda++ |
| 8 | izquierda >= derecha | - | - | - | Fin |

**Resultado:** Filtros de papel x100 (18000) + Origen Huila 1 kg (79000) = **97000**.

### Resultados de prueba

| Presupuesto | Resultado | Suma | Válido |
|-------------|-----------|------|--------|
| 100.000 | Filtros de papel x100 + Origen Huila 1 kg | 97.000 | ✓ No supera el presupuesto |
| 140.000 | Origen Sierra 500 g + Prensa francesa | 140.000 | ✓ Exacto al presupuesto |
| 40.000 | null | - | ✓ Sin solución posible |

### Clasificación de complejidad

| Función | Tiempo | Espacio | Justificación |
|---------|--------|---------|---------------|
| `mejorSemanaBruta` | O(n × k) | O(1) | Ciclo anidado: para cada inicio, suma k elementos desde cero. |
| `mejorSemana` | O(n) | O(1) | Una pasada inicial O(k) + una pasada deslizante O(n-k), cada paso O(1). |
| `parMasCercano` | O(n log n) | O(n) | `sort` numérico O(n log n) domina; dos punteros O(n). |

`mejorSemana` es **O(n)** porque cada elemento se visita como máximo dos veces (una al entrar a la ventana, una al salir). `parMasCercano` es **O(n log n)** porque el ordenamiento es el costo dominante; sin el sort, los dos punteros serían O(n).


# Resumen final — Café Origen Analítica v1.0

## Resumen de los 12 MiniRetos de la semana

| MiniReto | Objetivo | Resultado clave |
|----------|----------|-----------------|
| 1 | Analítica básica con versiones imperativa y funcional | `analitica.js` con 11 funciones, normalización de ciudades, manejo de cantidad 0 |
| 2 | Reporte por consola v0.1 | `reporte.js` con 4 secciones, formato COP con toLocaleString, console.table |
| 3 | Depuración de errores reportados | Corregidos: grupos duplicados de ciudad (normalización) y NaN en ticket promedio (guard de división por cero) |
| 4 | Documentación del proyecto | `README.md` con descripción, ejecución y preguntas que responde |
| 5 | Generador de ventas y medición de complejidad | `generador.js`, `instrumentado.js`, `medir.js`; tres funciones O(n), una O(1) |
| 6 | Diagnóstico de clientes recurrentes O(n²) | Identificado costo oculto de `.includes()`, estimación de ~59 minutos para 1M ventas |
| 7 | Comparativa encadenado vs una pasada | `totalCiudadCadena` (O(n) tiempo, O(n) espacio) vs `totalCiudadUnaPasada` (O(n) tiempo, O(1) espacio) |
| 8 | Clientes recurrentes optimizados con Set y Map | `clientesRecurrentesSet` y `clientesRecurrentesMap`, ambas O(n), procesan 100k en <1s |
| 9 | Búsqueda de complementos y conteo de frecuencias | `catalogo.js`, `comboRegalo` con Map (O(n)), `productoEstrellaPorCiudad` (O(n)), `primerClienteUnico` (O(n)) |
| 10 | Ventana deslizante y dos punteros | `mejorSemana` con ventana deslizante (O(n)), `parMasCercano` con dos punteros (O(n log n)) |
| 11 | Integración en reporte final v1.0 | `reporte.js` con 10 secciones, soporte para process.argv, todas las funciones O(n) o mejor |
| 12 | Documentación, comparativa y lanzamiento | `RENDIMIENTO.md` actualizado, `README.md` como documentación del producto, bitácora cerrada |

## Estrategia de resolución aplicada en cada optimización

### Patrón 1: Reemplazar ciclos anidados por Map/Set (MiniRetos 6, 8, 9)
Cuando se necesita buscar si un elemento ya apareció, usar un `Map` o `Set` en lugar de ciclos anidados. Esto reduce O(n²) a O(n) a cambio de O(n) de espacio adicional. Aplicado a:
- `clientesRecurrentes`: de O(n²) con ciclos anidados a O(n) con Set/Map
- `comboRegalo`: de O(m²) con fuerza bruta a O(m) con Map de complementos

### Patrón 2: Ventana deslizante en lugar de recálculo desde cero (MiniReto 10)
Cuando se necesita calcular un acumulado sobre bloques consecutivos de tamaño k, mantener el acumulado y actualizarlo sumando el que entra y restando el que sale. Reduce O(n × k) a O(n). Aplicado a:
- `mejorSemana`: de O(n × k) con fuerza bruta a O(n) con ventana deslizante

### Patrón 3: Dos punteros sobre arreglo ordenado (MiniReto 10)
Cuando se necesita encontrar dos elementos cuya suma esté más cerca de un valor objetivo sin superarlo, ordenar el arreglo y usar dos punteros desde los extremos. O(n log n) por el sort, O(n) por el recorrido. Aplicado a:
- `parMasCercano`: dos punteros sobre precios ordenados

### Patrón 4: Una pasada en lugar de encadenar métodos (MiniReto 7)
Cuando se necesita filtrar, transformar y acumular, usar un solo ciclo `for...of` en lugar de `map → filter → map → reduce`. Reduce de 3 arreglos intermedios a 0, de O(n) espacio a O(1) espacio. Aplicado a:
- `totalCiudadUnaPasada`: de 3 arreglos intermedios a 0, de O(n) espacio a O(1)

## Decisiones de diseño

- Se mantienen tanto las versiones originales como las optimizadas en el motor para fines educativos y comparativos.
- El reporte v1.0 usa exclusivamente las versiones optimizadas (`clientesRecurrentesMap`, `totalCiudadUnaPasada`, `comboRegalo`, etc.).
- Ninguna función del reporte v1.0 es O(n²); el reporte completa con 100.000 ventas en ~55 ms, muy por debajo del límite de 5 segundos.

## Estado del repositorio

- Rama: `main`
- Commit de lanzamiento v1.0: pendiente de push
- Repositorio: https://github.com/SantiagoHenao1818/cafe-origen-analitica.git
- Verificación: `node src/reporte.js` y `node src/reporte.js 100000` ejecutan sin errores.



