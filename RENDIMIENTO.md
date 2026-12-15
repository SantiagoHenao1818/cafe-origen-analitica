# RENDIMIENTO.md — Café Origen Analítica v0.2

Informe de complejidad temporal y espacial de todas las funciones del motor de analítica, con mediciones reales y proyecciones para volúmenes mayores.

## 1. Tabla de funciones del motor

| Función | Qué hace | Complejidad temporal | Complejidad espacial | Justificación | Ops / tiempo con n=10.000 |
|---------|----------|----------------------|----------------------|---------------|---------------------------|
| `valorVenta(venta)` | Multiplica `cantidad × precio` de una venta | O(1) | O(1) | Una sola multiplicación, sin depender de n. | 1 op |
| `totalVendido(ventas)` | Suma el valor de todas las ventas | O(n) | O(1) | Un ciclo `for...of` sobre n ventas; solo un acumulador numérico. | 10.000 ops |
| `totalVendidoM(ventas)` | Suma el valor de todas las ventas (versión funcional) | O(n) | O(n) | `map` crea un arreglo intermedio de n elementos; `reduce` lo recorre. | 10.000 ops + 1 arreglo de 10.000 |
| `unidadesVendidas(ventas)` | Suma las cantidades de todas las ventas | O(n) | O(1) | Un ciclo `for...of` sobre n ventas; solo un acumulador numérico. | 10.000 ops |
| `unidadesVendidasM(ventas)` | Suma las cantidades (versión funcional) | O(n) | O(n) | `map` crea un arreglo intermedio de n elementos. | 10.000 ops + 1 arreglo de 10.000 |
| `ventaMayor(ventas)` | Devuelve la venta de mayor valor | O(n) | O(1) | Un ciclo sobre n ventas; guarda referencias a dos ventas, no estructuras proporcionales a n. | ~20.000 ops (≈2n-1) |
| `ticketPromedio(ventas)` | Promedio de ticket por ventas válidas (cantidad > 0) | O(n) | O(1) | Un ciclo para contar válidas; reutiliza `totalVendido` (otro O(n), pero las constantes se eliminan). | ~10.000 ops |
| `ventasPorCiudad(ventas, ciudad)` | Suma ventas de una ciudad dada | O(n) | O(1) | Un ciclo `for...of` sobre n ventas; acumulador numérico. | 10.000 ops |
| `ventasPorCiudadM(ventas, ciudad)` | Suma ventas de una ciudad (versión funcional) | O(n) | O(n) | `filter` crea un arreglo intermedio con las coincidencias (peor caso O(n)). | 10.000 ops + arreglo intermedio |
| `totalCiudadCadena(ventas, ciudad)` | Suma ventas de ciudad encadenando map/filter/map/reduce | O(n) | O(n) | 4 recorridos sobre n (constante eliminada: O(4n)=O(n)); 3 arreglos intermedios creados. | 4×10.000 recorridos + 3 arreglos |
| `totalCiudadUnaPasada(ventas, ciudad)` | Suma ventas de ciudad con un solo ciclo | O(n) | O(1) | Un solo ciclo `for...of` sobre n ventas; acumulador numérico, sin arreglos intermedios. | 10.000 ops |
| `totalPorCiudad(ventas)` | Agrupa ventas totales por ciudad | O(n) | O(c) | Un ciclo sobre n ventas; objeto con una clave por ciudad distinta (c ≤ n). | 10.000 ops |
| `unidadesPorProducto(ventas)` | Agrupa unidades vendidas por producto | O(n) | O(p) | Un ciclo sobre n ventas; objeto con una clave por producto distinto (p ≤ n). | 10.000 ops |
| `topProductosPorValor(ventas, k)` | Top k productos por valor acumulado | O(n log n) | O(n) | Reduce O(n) para acumular; `Object.entries` + `sort` O(m log m) donde m ≤ n; `slice` O(k). | 10.000 ops + ordenamiento |
| `ventasDelDia(ventas, fecha)` | Filtra ventas de una fecha específica | O(n) | O(n) | `filter` recorre n ventas y crea un nuevo arreglo con las coincidencias. | 10.000 ops + arreglo resultado |
| `clientesRecurrentes(ventas)` | Clientes que compraron más de una vez | O(n²) | O(r) | Ciclos anidados: n(n-1)/2 comparaciones; `includes` añade costo lineal en el peor caso. | ~50 millones de ops (n=10.000) |
| `primeraVenta(ventas)` | Devuelve la primera venta | O(1) | O(1) | Acceso directo a `ventas[0]`, sin depender de n. | 1 op |

**Leyenda:** n = número de ventas; c = ciudades distintas; p = productos distintos; r = clientes recurrentes.

## 2. Proyección de tiempo para 1.000.000 de ventas

Las estimaciones se calculan a partir de las mediciones reales de los MiniRetos 5, 6 y 7, no son suposiciones.

### Funciones lineales O(n)

Con n = 10.000, las funciones lineales ejecutan ~10.000 operaciones. El tiempo real para estas funciones es milisegundos (casi instantáneo). Al multiplicar n por 100 (de 10.000 a 1.000.000), el tiempo se multiplica por 100:

| Función | Tiempo con n=10.000 | Proyección n=1.000.000 | Criterio |
|---------|---------------------|------------------------|----------|
| `totalVendido` | ~10 ms (estimado) | ~1 s | O(n): ×100 |
| `ventaMayor` | ~20 ms (estimado) | ~2 s | O(n): ×100 |
| `totalPorCiudad` | ~10 ms (estimado) | ~1 s | O(n): ×100 |
| `primeraVenta` | <1 ms | <1 ms | O(1): no crece |
| `totalCiudadUnaPasada` | ~10 ms (estimado) | ~1 s | O(n): ×100 |

### Función cuadrática O(n²): `clientesRecurrentes`

Medición real con n = 16.000: **909 ms** (0.909 s).
Medición real con n = 100.000: **46,634 ms** (46.6 s).

Factor de crecimiento desde n = 16.000 hasta n = 1.000.000:

```
(1.000.000 / 16.000)² = 3.906
```

Tiempo estimado para n = 1.000.000:

```
909 ms × 3.906 ≈ 3.550.000 ms ≈ 59 minutos
```

| Función | Tiempo real medido | Proyección n=1.000.000 | Criterio |
|---------|--------------------|------------------------|----------|
| `clientesRecurrentes` | 46.6 s con n=100.000 | ~59 minutos | O(n²): ×3.906 desde n=16.000 |

**Conclusión de proyección:** Todas las funciones lineales responden en segundos o menos con un millón de ventas. `clientesRecurrentes` es la excepción: tardaría aproximadamente una hora, lo que la hace inviable en producción con históricos grandes.

## 3. Riesgos ordenados de mayor a menor

El criterio de riesgo combina dos factores: (1) la complejidad temporal (qué tan rápido crece el trabajo al aumentar n) y (2) el impacto en el servidor con memoria limitada (cuánta memoria adicional se necesita).

| Riesgo | Función | Motivo | Criterio aplicado |
|--------|---------|--------|-------------------|
| 🔴 Crítico | `clientesRecurrentes` | O(n²) en tiempo; con n=1.000.000 tardaría ~59 minutos. | Mayor crecimiento temporal; el trabajo crece cuadráticamente con los datos. |
| 🟠 Alto | `totalVendidoM`, `unidadesVendidasM`, `ventasPorCiudadM`, `totalCiudadCadena`, `ventasDelDia` | O(n) en espacio adicional (crean arreglos proporcionales a n). Con n=1.000.000, cada uno crea un arreglo de hasta 1 millón de elementos. | Memoria lineal que se duplica con el volumen de datos. |
| 🟡 Medio | `totalPorCiudad`, `unidadesPorProducto`, `topProductosPorValor`, `clientesRecurrentes` (espacio) | Espacio proporcional a entidades distintas (ciudades, productos, recurrentes). En el peor caso se acerca a O(n). | Memoria proporcional a la cardinalidad de agrupación. |
| 🟢 Bajo | `valorVenta`, `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad`, `totalCiudadUnaPasada`, `primeraVenta` | O(1) en espacio; O(n) o O(1) en tiempo. | No crean estructuras adicionales; el trabajo crece linealmente o es constante. |

**Función de mayor riesgo:** `clientesRecurrentes` — es la única con crecimiento cuadrático en tiempo, lo que la hace inusable con históricos anuales grandes.

## 4. Plan de optimización (función de mayor riesgo: `clientesRecurrentes`)

Esta sección describe la idea de mejora sin implementarla todavía.

### ¿Qué trabajo se repite?

La implementación actual compara cada venta con todas las demás ventas posteriores (ciclos anidados). Para cada par de ventas con el mismo cliente, además recorre el arreglo `recurrentes` con `.includes()` para verificar si ese cliente ya fue anotado. Eso significa que:

- El mismo cliente se compara muchas veces innecesariamente.
- Cada nueva coincidencia dispara un recorrido lineal sobre `recurrentes`.

### ¿Qué información se podría guardar para no buscarla de nuevo?

En lugar de comparar pares, se podría recorrer las ventas **una sola vez** y guardar en un diccionario (objeto o `Map`) cuántas veces aparece cada cliente:

```
cliente → cantidad de compras
```

Luego, se filtra el diccionario para conservar solo los clientes con contador mayor a 1. Esto reduce el trabajo de:

- O(n²) comparaciones de pares → O(n) recorridos simples.
- O(r) búsquedas con `.includes()` por cada coincidencia → O(1) actualización de contador en el diccionario.

La idea es sustituir los ciclos anidados por un pase lineal con un mapa de conteo, y luego un segundo pase sobre las claves del mapa (que son a lo sumo n, pero en la práctica mucho menos).

---

## 5. Revisión por compañero

Este informe fue compartido con un compañero para revisión. Su respuesta y mi respuesta se registran a continuación en la bitácora.
