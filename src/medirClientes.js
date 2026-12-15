const { generarVentasNo } = require("./generador.js");
const a = require("./analitica.js");

const tamanios = [1000, 2000, 4000, 8000, 16000];
const filas = [];

for (const n of tamanios) {
  const ventas = generarVentasNo(n);
  const inicio = process.hrtime.bigint();
  console.time(`clientesRecurrentes n=${n}`);
  const resultado = a.clientesRecurrentes(ventas);
  console.timeEnd(`clientesRecurrentes n=${n}`);
  const fin = process.hrtime.bigint();
  const tiempoMs = Number(fin - inicio) / 1_000_000;
  filas.push({ n, recurrentes: resultado.length, tiempoMs: tiempoMs.toFixed(3) });
}

console.table(filas);
