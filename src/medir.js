const { generarVentasNo } = require("./generador.js");
const {
  totalVendidoInstrumentado,
  ventaMayorInstrumentado,
  totalPorCiudadInstrumentado,
  primeraVenta,
} = require("./instrumentado.js");

const tamanios = [100, 1000, 10000, 100000];
const filas = [];

for (const n of tamanios) {
  const ventas = generarVentasNo(n);

  const c1 = { ops: 0 };
  const c2 = { ops: 0 };
  const c3 = { ops: 0 };
  const c4 = { ops: 0 };

  totalVendidoInstrumentado(ventas, c1);
  ventaMayorInstrumentado(ventas, c2);
  totalPorCiudadInstrumentado(ventas, c3);
  primeraVenta(ventas, c4);

  filas.push({
    n,
    totalVendido: c1.ops,
    ventaMayor: c2.ops,
    totalPorCiudad: c3.ops,
    primeraVenta: c4.ops,
  });
}

console.table(filas);
