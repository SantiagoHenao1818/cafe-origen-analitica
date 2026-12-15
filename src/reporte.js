const ventas = require("./datos.js");
const a = require("./analitica.js");

const COP = (valor) =>
  valor.toLocaleString("es-CO", { style: "currency", currency: "COP" });

const separador = "=".repeat(60);

console.log(separador);
console.log("   REPORTE DE VENTAS — CAFÉ ORIGEN ANALÍTICA v0.1");
console.log(separador);
console.log("");

// 1. Resumen general
console.log("1. RESUMEN GENERAL");
console.log("-".repeat(60));
const totalVentas = a.totalVendido(ventas);
const totalUnidades = a.unidadesVendidas(ventas);
const ticket = a.ticketPromedio(ventas);
const mejor = a.ventaMayor(ventas);
console.log(`Total de ventas:     ${COP(totalVentas)}`);
console.log(`Unidades vendidas:   ${totalUnidades.toLocaleString("es-CO")}`);
console.log(`Ticket promedio:     ${COP(ticket)}`);
console.log(
  `Venta mayor valor:   ${mejor.producto} — ${COP(a.valorVenta(mejor))} (${mejor.ciudad})`
);
console.log("");

// 2. Ventas por ciudad
console.log("2. VENTAS POR CIUDAD");
console.log("-".repeat(60));
const porCiudad = a.totalPorCiudad(ventas);
const filasCiudad = Object.entries(porCiudad).map(([ciudad, valor]) => ({
  Ciudad: ciudad,
  Ventas: COP(valor),
}));
console.table(filasCiudad);
console.log("");

// 3. Unidades por producto
console.log("3. UNIDADES POR PRODUCTO");
console.log("-".repeat(60));
const porProducto = a.unidadesPorProducto(ventas);
const filasProducto = Object.entries(porProducto).map(([producto, unidades]) => ({
  Producto: producto,
  Unidades: unidades.toLocaleString("es-CO"),
}));
console.table(filasProducto);
console.log("");

// 4. Top 3 productos por valor
console.log("4. TOP 3 PRODUCTOS POR VALOR");
console.log("-".repeat(60));
const top3 = a.topProductosPorValor(ventas, 3);
const filasTop = top3.map(({ producto, valor }) => ({
  Producto: producto,
  Valor: COP(valor),
}));
console.table(filasTop);
console.log("");

// 5. Resumen por día (con y sin ventas)
console.log("5. RESUMEN POR DÍA");
console.log("-".repeat(60));

const diaConVentas = "2026-09-01";
const diaSinVentas = "2026-09-20";

const mostrarDia = (fecha) => {
  const delDia = a.ventasDelDia(ventas, fecha);
  const total = a.totalVendido(delDia);
  const unidades = a.unidadesVendidas(delDia);
  const ticketDia = a.ticketPromedio(delDia);
  console.log(`Fecha: ${fecha}`);
  console.log(`  Registros:     ${delDia.length}`);
  console.log(`  Total ventas:  ${COP(total)}`);
  console.log(`  Unidades:      ${unidades.toLocaleString("es-CO")}`);
  console.log(`  Ticket promedio: ${COP(ticketDia)}`);
  console.log("");
};

mostrarDia(diaConVentas);
mostrarDia(diaSinVentas);

console.log(separador);
console.log("Fin del reporte.");
console.log(separador);
