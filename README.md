# Café Origen Analítica — v0.1

Motor de analítica de ventas para una cafetería de café de origen colombiano.

## ¿Qué es este proyecto?

Es un módulo en JavaScript (Node.js) que calcula métricas de negocio a partir de un conjunto de registros de venta: total vendido, unidades, venta de mayor valor, ticket promedio, ventas por ciudad, unidades por producto y top de productos por valor. Incluye un reporte por consola listo para que la gerente lo ejecute sin tocar el código.

## Datos

`src/datos.js` contiene 12 ventas con los campos: `id`, `fecha`, `cliente`, `producto`, `ciudad`, `cantidad` y `precio` (en COP).

## Cómo ejecutarlo

Desde la raíz del proyecto:

```
node src/reporte.js
```

El script imprime las secciones: resumen general, ventas por ciudad, unidades por producto, top 3 de productos por valor y el resumen de un día con ventas y de un día sin ventas.

## ¿Qué preguntas responde?

- ¿Cuál fue el total vendido y cuántas unidades se movieron?
- ¿Cuál es el ticket promedio de compra?
- ¿Cuál fue la venta de mayor valor?
- ¿Cuánto se vendió por ciudad?
- ¿Cuántas unidades se vendieron por producto?
- ¿Cuáles son los 3 productos que más ingresos generaron?
- ¿Cómo se ve un día con ventas frente a un día sin ventas?

## Funciones del motor

Todas en `src/analitica.js`, puras y listas para importar con `require`:
- `valorVenta(venta)`
- `totalVendido(ventas)` / `totalVendidoM(ventas)`
- `unidadesVendidas(ventas)` / `unidadesVendidasM(ventas)`
- `ventaMayor(ventas)`
- `ticketPromedio(ventas)`
- `ventasPorCiudad(ventas, ciudad)` / `ventasPorCiudadM(ventas, ciudad)`
- `totalPorCiudad(ventas)`
- `unidadesPorProducto(ventas)`
- `topProductosPorValor(ventas, k)`
- `ventasDelDia(ventas, fecha)`

## Bitácora de depuración

Véase `bitacora.md` para el diccionario de datos, casos borde, trazas y el registro de los dos errores corregidos (grupos duplicados de ciudad y NaN en ticket promedio).
