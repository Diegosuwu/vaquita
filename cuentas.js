// Todos los importes están en centavos.
function liquidar(personas, gastos) {
  const saldos = new Map(personas.map(nombre => [nombre, 0]))
  for (const { pago, importe, entre } of gastos) {
    saldos.set(pago, saldos.get(pago) + importe)
    const parte = Math.floor(importe / entre.length)
    const resto = importe % entre.length
    entre.forEach((nombre, i) => {
      const debe = parte + (i < resto ? 1 : 0)
      saldos.set(nombre, saldos.get(nombre) - debe)
    })
  }

  const lista = Array.from(saldos, ([nombre, saldo]) => ({ nombre, saldo }))
  lista.sort((a, b) => a.saldo - b.saldo)
  const pagos = []
  let i = 0
  let j = lista.length - 1
  while (i < j && lista[i].saldo < 0) {
    const importe = Math.min(-lista[i].saldo, lista[j].saldo)
    pagos.push({ de: lista[i].nombre, a: lista[j].nombre, importe })
    lista[i].saldo += importe
    lista[j].saldo -= importe
    if (!lista[i].saldo) i++
    if (!lista[j].saldo) j--
  }
  return pagos
}

if (typeof module !== 'undefined') module.exports = { liquidar }
