# Café Origen Analítica — v1.0

Motor de analítica de ventas para una cafetería de café de origen colombiano, con reporte por consola listo para que la gerente lo ejecute sin tocar el código.

## ¿Qué es este proyecto?

Es un módulo en JavaScript (Node.js) que calcula métricas de negocio a partir de un conjunto de registros de venta: total vendido, unidades, venta de mayor valor, ticket promedio, ventas por ciudad, unidades por producto, top de productos por valor, clientes recurrentes, producto estrella por ciudad, combo de regalo sugerido, cliente para cupón de regreso y mejor semana de ventas.

Todas las funciones del motor son **O(n) o mejor en tiempo** (ninguna es O(n²)), lo que permite ejecutar el reporte con volúmenes grandes de datos en menos de un segundo.

## Datos

`src/datos.js` contiene 12 ventas con los campos: `id`, `fecha`, `cliente`, `producto`, `ciudad`, `cantidad` y `precio` (en COP).

## Cómo ejecutarlo

Desde la raíz del proyecto:

### Con los datos del Día 1 (12 ventas de prueba)
```
node src/reporte.js
```

### Con n ventas generadas sintéticamente
```
node src/reporte.js 100000
```

El parámetro opcional es el número de ventas a generar con `generarVentasNo(n)`. Si se omite, se usan los 12 datos del Día 1.

## ¿Qué preguntas responde?

- ¿Cuál fue el total vendido y cuántas unidades se movieron?
- ¿Cuál es el ticket promedio de compra?
- ¿Cuál fue la venta de mayor valor?
- ¿Cuánto se vendió por ciudad?
- ¿Cuántas unidades se vendieron por producto?
- ¿Cuáles son los 3 productos que más ingresos generaron?
- ¿Cómo se ve un día con ventas frente a un día sin ventas?
- ¿Qué clientes compraron más de una vez (clientes recurrentes)?
- ¿Cuál es el producto estrella de cada ciudad?
- ¿Qué dos productos suman exactamente el valor de una tarjeta regalo de $87.000?
- ¿Cuál fue el primer cliente que compró una sola vez (para enviarle un cupón de regreso)?
- ¿Cuál fue la mejor semana de ventas de septiembre (7 días consecutivos con mayor total)?

## Estructura del proyecto

```
cafe-origen-analitica/
├── README.md                 # Documentación del producto
├── RENDIMIENTO.md            # Informe de complejidad y mediciones
├── bitacora.md               # Bitácora de desarrollo y depuración
├── src/
│   ├── datos.js              # 12 ventas de prueba del Día 1
│   ├── catalogo.js           # Catálogo de 8 productos con precios
│   ├── generador.js          // generarVentasNo(n): genera n ventas sintéticas
│   ├── analitica.js          # Motor de analítica (todas las funciones)
│   ├── reporte.js            # Reporte por consola (v1.0)
│   ├── explorar.js           # Script de exploración de datos
│   └── verificar.js          # Comparativa imperativa vs funcional
```

## Funciones del motor

Todas en `src/analitica.js`, puras y listas para importar con `require`:

- `valorVenta(venta)` / `totalVendido(ventas)` / `totalVendidoM(ventas)`
- `unidadesVendidas(ventas)` / `unidadesVendidasM(ventas)`
- `ventaMayor(ventas)` / `ticketPromedio(ventas)`
- `ventasPorCiudad(ventas, ciudad)` / `ventasPorCiudadM(ventas, ciudad)`
- `totalPorCiudad(ventas)` / `unidadesPorProducto(ventas)`
- `topProductosPorValor(ventas, k)` / `ventasDelDia(ventas, fecha)`
- `clientesRecurrentes(ventas)` (original O(n²)) / `clientesRecurrentesSet(ventas)` / `clientesRecurrentesMap(ventas)` / `comprasPorCliente(ventas)`
- `totalCiudadCadena(ventas, ciudad)` / `totalCiudadUnaPasada(ventas, ciudad)`
- `comboRegaloFuerzaBruta(catalogo, valor)` / `comboRegalo(catalogo, valor)`
- `productoEstrellaPorCiudad(ventas)` / `primerClienteUnico(ventas)`
- `mejorSemanaBruta(dias, k)` / `mejorSemana(dias, k)` / `parMasCercano(precios, presupuesto)`

## Bitácora de depuración y rendimiento

Véase `bitacora.md` para el diccionario de datos, casos borde, trazas a mano, registro de depuración, método de resolución y resumen de los 12 MiniRetos.

Véase `RENDIMIENTO.md` para la tabla de complejidades, comparativa v0.1 vs v1.0, proyecciones y plan de optimización.
