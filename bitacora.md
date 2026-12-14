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