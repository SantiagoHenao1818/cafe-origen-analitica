function valorVenta(venta) {
  return venta.cantidad * venta.precio;
}

function totalVendido(ventas) {
  if (!ventas || ventas.length === 0) {
    return 0;
  }

  let total = 0;
  for (const venta of ventas) {
    total += valorVenta(venta);
  }
  return total;
}

function unidadesVendidas(ventas) {
  if (!ventas || ventas.length === 0) {
    return 0;
  }

  let unidades = 0;
  for (const venta of ventas) {
    unidades += venta.cantidad;
  }
  return unidades;
}

function ventaMayor(ventas) {
  if (!ventas || ventas.length === 0) {
    return null;
  }

  let mejorVenta = ventas[0];
  let mayorValor = valorVenta(ventas[0]);

  for (const venta of ventas) {
    const total = valorVenta(venta);
    if (total > mayorValor) {
      mayorValor = total;
      mejorVenta = venta;
    }
  }

  return mejorVenta;
}

function ticketPromedio(ventas) {
  if (!ventas || ventas.length === 0) {
    return 0;
  }

  let ventasValidas = 0;

  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      ventasValidas += 1;
    }
  }

  if (ventasValidas === 0) {
    return 0;
  }

  return totalVendido(ventas) / ventasValidas;
}

function ventasPorCiudad(ventas, ciudad) {
  if (!ventas || ventas.length === 0 || !ciudad) {
    return 0;
  }

  const ciudadBuscada = ciudad.trim().toLowerCase();
  let totalCiudad = 0;

  for (const venta of ventas) {
    const ciudadVenta = venta.ciudad.trim().toLowerCase();
    if (ciudadVenta === ciudadBuscada) {
      totalCiudad += valorVenta(venta);
    }
  }

  return totalCiudad;
}

module.exports = {
  valorVenta,
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasPorCiudad,
};