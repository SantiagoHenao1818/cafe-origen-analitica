function totalVendidoInstrumentado(ventas, contador) {
  let total = 0;
  for (const venta of ventas) {
    contador.ops += 1;
    total += venta.cantidad * venta.precio;
  }
  return total;
}

function ventaMayorInstrumentado(ventas, contador) {
  if (!ventas || ventas.length === 0) return null;
  let mejorVenta = ventas[0];
  let mayorValor = ventas[0].cantidad * ventas[0].precio;
  contador.ops += 1;
  for (let i = 1; i < ventas.length; i++) {
    contador.ops += 1;
    const total = ventas[i].cantidad * ventas[i].precio;
    contador.ops += 1;
    if (total > mayorValor) {
      mayorValor = total;
      mejorVenta = ventas[i];
    }
  }
  return mejorVenta;
}

function totalPorCiudadInstrumentado(ventas, contador) {
  const totales = {};
  for (const venta of ventas) {
    contador.ops += 1;
    const ciudad = venta.ciudad.trim().toLowerCase();
    totales[ciudad] = (totales[ciudad] || 0) + venta.cantidad * venta.precio;
  }
  return totales;
}

function primeraVenta(ventas, contador) {
  contador.ops += 1;
  return ventas[0];
}

module.exports = {
  totalVendidoInstrumentado,
  ventaMayorInstrumentado,
  totalPorCiudadInstrumentado,
  primeraVenta,
};
