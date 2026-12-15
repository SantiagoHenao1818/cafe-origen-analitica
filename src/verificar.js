const ventas = require("./datos.js");
const a = require("./analitica.js");

function comparar(nombre, ciclo, metodos) {
  const resultado = ciclo === metodos ? "OK" : "DIFERENTE";
  console.log(`${nombre}: ${resultado}`);
}

comparar(
  "totalVendido",
  a.totalVendido(ventas),
  a.totalVendidoM(ventas)
);

comparar(
  "unidadesVendidas",
  a.unidadesVendidas(ventas),
  a.unidadesVendidasM(ventas)
);

comparar(
  "ventasPorCiudad",
  a.ventasPorCiudad(ventas, " medellín "),
  a.ventasPorCiudadM(ventas, " medellín ")
);