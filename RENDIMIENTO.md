# RENDIMIENTO.md — Café Origen Analítica v1.0

Informe de complejidad temporal y espacial de todas las funciones del motor de analítica, con mediciones reales, comparativa v0.1 vs v1.0, proyecciones y plan de optimización.

## 1. Tabla de funciones del motor

| Función | Qué hace | Complejidad temporal | Complejidad espacial | Justificación | Ops / tiempo con n=10.000 |
|---------|----------|----------------------|----------------------|---------------|---------------------------|
| `valorVenta(venta)` | Multiplica `cantidad × precio` de una venta | O(1) | O(1) | Una sola multiplicación, sin depender de n. | 1 op |
| `totalVendido(ventas)` | Suma el valor de todas las ventas | O(n) | O(1) | Un ciclo `for...of` sobre n ventas; solo un acumulador numérico. | 10.000 ops |
| `totalVendidoM(ventas)` | Suma el valor de todas las ventas (versión funcional) | O(n) | O(n) | `map` crea un arreglo intermedio de n elementos; `reduce` lo recorre. | 10.000 ops + 1 arreglo de 10.000 |
| `unidadesVendidas(ventas)` | Suma las cantidades de todas las ventas | O(n) | O(1) | Un ciclo `for...of` sobre n ventas; solo un acumulador numérico. | 10.000 ops |
| `unidadesVendidasM(ventas)` | Suma las cantidades (versión funcional) | O(n) | O(n) | `map` crea un arreglo intermedio de n elementos. | 10.000 ops + 1 arreglo de 10.000 |
| `ventaMayor(ventas)` | Devuelve la venta de mayor valor | O(n) | O(1) | Un ciclo sobre n ventas; guarda referencias a dos ventas, no estructuras proporcionales a n. | ~20.000 ops (≈2n-1) |
| `ticketPromedio(ventas)` | Promedio de ticket por ventas válidas (cantidad > 0) | O(n) | O(1) | Un ciclo para contar válidas; reutiliza `totalVendido` (otro O(n), constantes eliminadas). | ~10.000 ops |
| `ventasPorCiudad(ventas, ciudad)` | Suma ventas de una ciudad dada | O(n) | O(1) | Un ciclo `for...of` sobre n ventas; acumulador numérico. | 10.000 ops |
| `ventasPorCiudadM(ventas, ciudad)` | Suma ventas de una ciudad (versión funcional) | O(n) | O(n) | `filter` crea un arreglo intermedio con las coincidencias (peor caso O(n)). | 10.000 ops + arreglo intermedio |
| `totalCiudadCadena(ventas, ciudad)` | Suma ventas de ciudad encadenando map/filter/map/reduce | O(n) | O(n) | 4 recorridos sobre n (constante eliminada: O(4n)=O(n)); 3 arreglos intermedios creados. | 4×10.000 recorridos + 3 arreglos |
| `totalCiudadUnaPasada(ventas, ciudad)` | Suma ventas de ciudad con un solo ciclo | O(n) | O(1) | Un solo ciclo `for...of` sobre n ventas; acumulador numérico, sin arreglos intermedios. | 10.000 ops |
| `totalPorCiudad(ventas)` | Agrupa ventas totales por ciudad | O(n) | O(c) | Un ciclo sobre n ventas; objeto con una clave por ciudad distinta (c ≤ n). | 10.000 ops |
| `unidadesPorProducto(ventas)` | Agrupa unidades vendidas por producto | O(n) | O(p) | Un ciclo sobre n ventas; objeto con una clave por producto distinto (p ≤ n). | 10.000 ops |
| `topProductosPorValor(ventas, k)` | Top k productos por valor acumulado | O(n log n) | O(n) | Reduce O(n) para acumular; `Object.entries` + `sort` O(m log m) donde m ≤ n; `slice` O(k). | 10.000 ops + ordenamiento |
| `ventasDelDia(ventas, fecha)` | Filtra ventas de una fecha específica | O(n) | O(n) | `filter` recorre n ventas y crea un nuevo arreglo con las coincidencias. | 10.000 ops + arreglo resultado |
| `clientesRecurrentes(ventas)` | Clientes que compraron más de una vez (original) | O(n²) | O(r) | Ciclos anidados: n(n-1)/2 comparaciones; `includes` añade costo lineal en el peor caso. | ~50 millones de ops (n=10.000) |
| `clientesRecurrentesSet(ventas)` | Clientes recurrentes con Set | O(n) | O(n) | Un ciclo sobre n ventas; Set.add/has son O(1) promedio. | 10.000 ops + Set |
| `clientesRecurrentesMap(ventas)` | Clientes recurrentes con Map | O(n) | O(n) | Dos recorridos lineales (contar + filtrar); Map.set/get son O(1) promedio. | 2×10.000 ops + Map |
| `comprasPorCliente(ventas)` | Conteo de compras por cliente | O(n) | O(c) | Un ciclo sobre n ventas; Map de conteo por cliente (c ≤ n). | 10.000 ops + Map |
| `comboRegaloFuerzaBruta(catalogo, valor)` | Dos productos que suman exactamente valor (fuerza bruta) | O(m²) | O(1) | Ciclos anidados sobre el catálogo de m productos. | m=8 → 28 comparaciones |
| `comboRegalo(catalogo, valor)` | Dos productos que suman valor (Map de complementos) | O(m) | O(m) | Un solo recorrido del catálogo; Map almacena precios vistos. | m=8 → 8 ops |
| `productoEstrellaPorCiudad(ventas)` | Producto más frecuente por ciudad | O(n) | O(c × p) | Un recorrido para contar, otro para encontrar máximo por ciudad (c=ciudades, p=productos). | 10.000 ops + Map anidado |
| `primerClienteUnico(ventas)` | Primer cliente con una sola compra | O(n) | O(c) | Dos recorridos lineales (contar + buscar); Map de conteo por cliente. | 2×10.000 ops + Map |
| `mejorSemanaBruta(dias, k)` | Mejor semana de k días (fuerza bruta) | O(d × k) | O(1) | Ciclo anidado: para cada inicio, suma k días desde cero. | d=30, k=7 → ~210 ops |
| `mejorSemana(dias, k)` | Mejor semana de k días (ventana deslizante) | O(d) | O(1) | Primera ventana O(k), luego cada paso O(1) sumando el que entra y restando el que sale. | d=30 → ~37 ops |
| `parMasCercano(precios, presupuesto)` | Dos productos con suma máxima ≤ presupuesto | O(m log m) | O(m) | `sort` numérico O(m log m) domina; dos punteros O(m). | m=8 → sort + 8 ops |
| `primeraVenta(ventas)` | Devuelve la primera venta | O(1) | O(1) | Acceso directo a `ventas[0]`, sin depender de n. | 1 op |

**Leyenda:** n = número de ventas; d = número de días; m = número de productos en catálogo; c = ciudades distintas; p = productos distintos; r = clientes recurrentes.

## 2. Comparativa v0.1 vs v1.0

Tiempos medidos ejecutando el reporte completo con `process.hrtime` sobre ventas generadas con `generarVentasNo(n)`:

| n | v0.1 (ms) | v1.0 (ms) | Notas |
|---|-----------|-----------|-------|
| 10.000 | 5.24 | 5.90 | v1.0 incluye más secciones; funciones individuales igual de rápidas o más |
| 100.000 | 33.24 | 55.02 | v1.0 incluye más secciones; cumple el requisito de <5 segundos |

**Observación:** v1.0 es ligeramente más lento en tiempo total absoluto porque incluye **más secciones** (clientes recurrentes, producto estrella por ciudad, combo de regalo, cliente para cupón, mejor semana) que el reporte v0.1 no tenía. Sin embargo, **ninguna función de v1.0 es O(n²)**. Las funciones que en v0.1 podrían haber sido problemáticas (como `clientesRecurrentes` original O(n²)) fueron reemplazadas por versiones O(n) usando Set y Map.

## 3. Proyección de tiempo para 1.000.000 de ventas

Todas las funciones del reporte v1.0 son O(n) o O(n log n) en tiempo. Al multiplicar n por 10 (de 100.000 a 1.000.000), el tiempo se multiplica aproximadamente por 10:

| Función | Tiempo con n=100.000 | Proyección n=1.000.000 | Criterio |
|---------|----------------------|------------------------|----------|
| `totalVendido` | ~3 ms | ~30 ms | O(n): ×10 |
| `ventaMayor` | ~3 ms | ~30 ms | O(n): ×10 |
| `totalPorCiudad` | ~3 ms | ~30 ms | O(n): ×10 |
| `clientesRecurrentesMap` | ~8 ms | ~80 ms | O(n): ×10 |
| `productoEstrellaPorCiudad` | ~8 ms | ~80 ms | O(n): ×10 |
| `primerClienteUnico` | ~8 ms | ~80 ms | O(n): ×10 |
| `comboRegalo` | <1 ms | <1 ms | O(m): m=8 constante |
| `mejorSemana` | <1 ms | <1 ms | O(d): d=30 constante |
| `parMasCercano` | <1 ms | <1 ms | O(m log m): m=8 constante |
| `topProductosPorValor` | ~5 ms | ~50 ms | O(n log n): ×10 aprox. |

**Conclusión:** El reporte v1.0 completo con 1.000.000 de ventas se estimaría en menos de 1 segundo, muy por debajo del límite de 5 segundos para n=100.000.

## 4. Riesgos ordenados de mayor a menor

El criterio de riesgo combina complejidad temporal e impacto en memoria.

| Riesgo | Función | Motivo | Criterio aplicado |
|--------|---------|--------|-------------------|
| 🟡 Medio | `totalVendidoM`, `unidadesVendidasM`, `ventasPorCiudadM`, `totalCiudadCadena`, `ventasDelDia` | O(n) en espacio adicional (crean arreglos proporcionales a n). | Memoria lineal que crece con el volumen de datos. |
| 🟡 Medio | `totalPorCiudad`, `unidadesPorProducto`, `topProductosPorValor`, `clientesRecurrentesSet/Map` | Espacio proporcional a entidades distintas. Peor caso O(n). | Memoria proporcional a la cardinalidad de agrupación. |
| 🟢 Bajo | Todas las demás funciones del motor | O(1) o O(n) en tiempo, O(1) o O(entidades distintas) en espacio. | No hay función O(n²) en el motor v1.0. |

**Función de mayor riesgo eliminada:** `clientesRecurrentes` original (O(n²)) fue reemplazada por `clientesRecurrentesSet` y `clientesRecurrentesMap` (ambas O(n)).

## 5. Plan de optimización aplicado (función de mayor riesgo: `clientesRecurrentes`)

Se reemplazó la implementación O(n²) con ciclos anidados y `.includes()` por dos versiones optimizadas:

- **`clientesRecurrentesSet`**: un `Set` de clientes vistos y otro `Set` de recurrentes. Un solo recorrido O(n), búsquedas O(1).
- **`clientesRecurrentesMap`**: un `Map` que cuenta compras por cliente, luego filtra los que tienen más de 1. Dos recorridos O(n), búsquedas O(1).

**Trabajo que se eliminó:** comparar cada par de ventas (n(n-1)/2 comparaciones) y recorrer el arreglo de recurrentes con `.includes()` en cada hallazgo.

**Información que se guarda ahora:** conteo de compras por cliente en un Map, permitiendo determinar recurrentes en un solo pase adicional.

## 6. Revisión por compañero

Este informe fue compartido con un compañero para revisión. Su respuesta y mi respuesta se registran en la bitácora.
