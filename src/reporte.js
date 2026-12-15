const { generarVentasNo } = require("./generador.js");
const catalogo = require("./catalogo.js");
const a = require("./analitica.js");

const COP = (valor) =>
  valor.toLocaleString("es-CO", { style: "currency", currency: "COP" });

const separador = "=".repeat(60);

const n = process.argv[2] ? parseInt(process.argv[2], 10) : null;
const ventas = n ? generarVentasNo(n) : require("./datos.js");
const esDatosGenerados = !!n;

console.log(separador);
console.log(`   REPORTE DE VENTAS — CAFÉ ORIGEN ANALÍTICA v1.0`);
console.log(`   Datos: ${esDatosGenerados ? n + " ventas generadas" : "12 ventas del Día 1"}`);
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

// 5. Resumen por día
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

// 6. Clientes recurrentes
console.log("6. CLIENTES RECURRENTES");
console.log("-".repeat(60));
const recurrentes = a.clientesRecurrentesMap(ventas);
console.log(`Clientes con más de una compra: ${recurrentes.length}`);
if (recurrentes.length > 0) {
  console.log(`Listado: ${recurrentes.join(", ")}`);
}
console.log("");

// 7. Producto estrella por ciudad
console.log("7. PRODUCTO ESTRELLA POR CIUDAD");
console.log("-".repeat(60));
const estrellas = a.productoEstrellaPorCiudad(ventas);
const filasEstrellas = Object.entries(estrellas).map(([ciudad, producto]) => ({
  Ciudad: ciudad,
  "Producto estrella": producto,
}));
console.table(filasEstrellas);
console.log("");

// 8. Combo de regalo sugerido ($87.000)
console.log("8. COMBO DE REGALO SUGERIDO ($87.000)");
console.log("-".repeat(60));
const combo = a.comboRegalo(catalogo, 87000);
if (combo) {
  const suma = combo[0].precio + combo[1].precio;
  console.log(
    `Sugerencia: ${combo[0].producto} (${COP(combo[0].precio)}) + ${combo[1].producto} (${COP(combo[1].precio)}) = ${COP(suma)}`
  );
} else {
  console.log("No existe combinación de dos productos que sume exactamente $87.000.");
}
console.log("");

// 9. Cliente para cupón de regreso
console.log("9. CLIENTE PARA CUPÓN DE REGRESO");
console.log("-".repeat(60));
const clienteUnico = a.primerClienteUnico(ventas);
if (clienteUnico) {
  console.log(
    `Primer cliente con una sola compra en el historial: ${clienteUnico}`
  );
} else {
  console.log("No hay clientes con una sola compra en el historial.");
}
console.log("");

// 10. Mejor semana de septiembre
console.log("10. MEJOR SEMANA DE SEPTIEMBRE");
console.log("-".repeat(60));
const ventasDiarias = [320, 410, 280, 390, 510, 620, 700, 300, 290, 450,
480, 530, 610, 680, 350, 330, 420, 470, 560, 640,
710, 380, 360, 440, 500, 590, 650, 720, 400, 370];
const mejorSemanaResultado = a.mejorSemana(ventasDiarias, 7);
const diaInicio = mejorSemanaResultado.inicio + 1;
const diaFin = mejorSemanaResultado.inicio + 7;
console.log(`Mejor semana: días ${diaInicio} al ${diaFin} de septiembre`);
console.log(`Total de la semana: ${COP(mejorSemanaResultado.total)}`);
console.log("");

console.log(separador);
console.log("Fin del reporte.");
console.log(separador);
