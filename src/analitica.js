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

function totalVendidoM(ventas) {
  return (ventas || [])
    .map(valorVenta)
    .reduce((total, valor) => total + valor, 0);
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

function unidadesVendidasM(ventas) {
  return (ventas || [])
    .map((venta) => venta.cantidad)
    .reduce((unidades, cantidad) => unidades + cantidad, 0);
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

function normalizarCiudad(ciudad) {
  return ciudad.trim().toLowerCase();
}

function ventasPorCiudad(ventas, ciudad) {
  if (!ventas || ventas.length === 0 || !ciudad) {
    return 0;
  }

  const ciudadBuscada = normalizarCiudad(ciudad);
  let totalCiudad = 0;

  for (const venta of ventas) {
    if (normalizarCiudad(venta.ciudad) === ciudadBuscada) {
      totalCiudad += valorVenta(venta);
    }
  }

  return totalCiudad;
}

function ventasPorCiudadM(ventas, ciudad) {
  if (!ciudad) {
    return 0;
  }

  const ciudadBuscada = normalizarCiudad(ciudad);
  return (ventas || [])
    .filter((venta) => normalizarCiudad(venta.ciudad) === ciudadBuscada)
    .map(valorVenta)
    .reduce((total, valor) => total + valor, 0);
}

const ciudadesCanonicas = {
  medellín: "Medellín",
  bogotá: "Bogotá",
  cali: "Cali",
  pereira: "Pereira",
};

function nombreCiudadCanonico(ciudad) {
  const normalizada = normalizarCiudad(ciudad);
  return ciudadesCanonicas[normalizada] || ciudad.trim();
}

function totalPorCiudad(ventas) {
  return (ventas || []).reduce((totales, venta) => {
    const ciudad = nombreCiudadCanonico(venta.ciudad);
    totales[ciudad] = (totales[ciudad] || 0) + valorVenta(venta);
    return totales;
  }, {});
}

function unidadesPorProducto(ventas) {
  return (ventas || []).reduce((totales, venta) => {
    totales[venta.producto] = (totales[venta.producto] || 0) + venta.cantidad;
    return totales;
  }, {});
}

function topProductosPorValor(ventas, k) {
  const valoresPorProducto = (ventas || []).reduce((totales, venta) => {
    totales[venta.producto] = (totales[venta.producto] || 0) + valorVenta(venta);
    return totales;
  }, {});

  const productos = [
    ...Object.entries(valoresPorProducto)
      .map(([producto, valor]) => ({ producto, valor })),
  ];

  return productos
    .sort((a, b) => b.valor - a.valor)
    .slice(0, k);
}

function ventasDelDia(ventas, fecha) {
  return (ventas || []).filter((venta) => venta.fecha === fecha);
}

function clientesRecurrentes(ventas) {
  const recurrentes = [];
  for (let i = 0; i < ventas.length; i++) {
    for (let j = i + 1; j < ventas.length; j++) {
      if (ventas[i].cliente === ventas[j].cliente && !recurrentes.includes(ventas[i].cliente)) {
        recurrentes.push(ventas[i].cliente);
      }
    }
  }
  return recurrentes;
}

function totalCiudadCadena(ventas, ciudad) {
  const ciudadBuscada = normalizarCiudad(ciudad);
  return (ventas || [])
    .map((venta) => ({ ...venta, ciudad: normalizarCiudad(venta.ciudad) }))
    .filter((venta) => venta.ciudad === ciudadBuscada)
    .map((venta) => valorVenta(venta))
    .reduce((total, valor) => total + valor, 0);
}

function totalCiudadUnaPasada(ventas, ciudad) {
  const ciudadBuscada = normalizarCiudad(ciudad);
  let total = 0;
  for (const venta of (ventas || [])) {
    if (normalizarCiudad(venta.ciudad) === ciudadBuscada) {
      total += valorVenta(venta);
    }
  }
  return total;
}

function clientesRecurrentesSet(ventas) {
  const vistos = new Set();
  const recurrentes = new Set();
  for (const venta of (ventas || [])) {
    const cliente = venta.cliente;
    if (vistos.has(cliente)) {
      recurrentes.add(cliente);
    } else {
      vistos.add(cliente);
    }
  }
  return [...recurrentes];
}

function comprasPorCliente(ventas) {
  const conteo = new Map();
  for (const venta of (ventas || [])) {
    const cliente = venta.cliente;
    conteo.set(cliente, (conteo.get(cliente) || 0) + 1);
  }
  return conteo;
}

function clientesRecurrentesMap(ventas) {
  const conteo = comprasPorCliente(ventas);
  const recurrentes = [];
  for (const [cliente, compras] of conteo) {
    if (compras > 1) {
      recurrentes.push(cliente);
    }
  }
  return recurrentes;
}

function comboRegaloFuerzaBruta(catalogo, valor) {
  for (let i = 0; i < catalogo.length; i++) {
    for (let j = i + 1; j < catalogo.length; j++) {
      if (catalogo[i].precio + catalogo[j].precio === valor) {
        return [catalogo[i], catalogo[j]];
      }
    }
  }
  return null;
}

function comboRegalo(catalogo, valor) {
  const vistos = new Map();
  for (const producto of catalogo) {
    const complemento = valor - producto.precio;
    if (vistos.has(complemento)) {
      return [vistos.get(complemento), producto];
    }
    vistos.set(producto.precio, producto);
  }
  return null;
}

function productoEstrellaPorCiudad(ventas) {
  const porCiudad = new Map();
  for (const venta of (ventas || [])) {
    let conteoProducto = porCiudad.get(venta.ciudad);
    if (!conteoProducto) {
      conteoProducto = new Map();
      porCiudad.set(venta.ciudad, conteoProducto);
    }
    conteoProducto.set(venta.producto, (conteoProducto.get(venta.producto) || 0) + 1);
  }
  const resultado = {};
  for (const [ciudad, conteoProducto] of porCiudad) {
    let mejorProducto = null;
    let mejorFrecuencia = 0;
    for (const [producto, frecuencia] of conteoProducto) {
      if (frecuencia > mejorFrecuencia) {
        mejorFrecuencia = frecuencia;
        mejorProducto = producto;
      }
    }
    resultado[ciudad] = mejorProducto;
  }
  return resultado;
}

function primerClienteUnico(ventas) {
  const conteo = new Map();
  for (const venta of (ventas || [])) {
    conteo.set(venta.cliente, (conteo.get(venta.cliente) || 0) + 1);
  }
  for (const venta of (ventas || [])) {
    if (conteo.get(venta.cliente) === 1) {
      return venta.cliente;
    }
  }
  return null;
}

function mejorSemanaBruta(dias, k) {
  if (!dias || dias.length === 0 || k <= 0 || k > dias.length) return null;
  let mejorTotal = -Infinity;
  let mejorInicio = -1;
  for (let i = 0; i <= dias.length - k; i++) {
    let suma = 0;
    for (let j = i; j < i + k; j++) {
      suma += dias[j];
    }
    if (suma > mejorTotal) {
      mejorTotal = suma;
      mejorInicio = i;
    }
  }
  return { inicio: mejorInicio, total: mejorTotal };
}

function mejorSemana(dias, k) {
  if (!dias || dias.length === 0 || k <= 0 || k > dias.length) return null;
  let totalVentana = 0;
  for (let i = 0; i < k; i++) {
    totalVentana += dias[i];
  }
  let mejorTotal = totalVentana;
  let mejorInicio = 0;
  for (let i = k; i < dias.length; i++) {
    totalVentana += dias[i] - dias[i - k];
    if (totalVentana > mejorTotal) {
      mejorTotal = totalVentana;
      mejorInicio = i - k + 1;
    }
  }
  return { inicio: mejorInicio, total: mejorTotal };
}

function parMasCercano(precios, presupuesto) {
  if (!precios || precios.length < 2 || presupuesto <= 0) return null;
  const ordenados = [...precios].sort((a, b) => a.precio - b.precio);
  let izquierda = 0;
  let derecha = ordenados.length - 1;
  let mejor = null;
  let mejorSuma = -Infinity;
  while (izquierda < derecha) {
    const suma = ordenados[izquierda].precio + ordenados[derecha].precio;
    if (suma <= presupuesto) {
      if (suma > mejorSuma) {
        mejorSuma = suma;
        mejor = [ordenados[izquierda], ordenados[derecha]];
      }
      izquierda++;
    } else {
      derecha--;
    }
  }
  return mejor;
}

module.exports = {
  valorVenta,
  totalVendido,
  totalVendidoM,
  unidadesVendidas,
  unidadesVendidasM,
  ventaMayor,
  ticketPromedio,
  ventasPorCiudad,
  ventasPorCiudadM,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
  ventasDelDia,
  clientesRecurrentes,
  totalCiudadCadena,
  totalCiudadUnaPasada,
  clientesRecurrentesSet,
  comprasPorCliente,
  clientesRecurrentesMap,
  comboRegaloFuerzaBruta,
  comboRegalo,
  productoEstrellaPorCiudad,
  primerClienteUnico,
  mejorSemanaBruta,
  mejorSemana,
  parMasCercano,
};