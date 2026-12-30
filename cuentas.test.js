const { test } = require('node:test')
const assert = require('node:assert/strict')
const { liquidar } = require('./cuentas')

test('el redondeo nunca pierde centavos', () => {
  const entre = ['Ana', 'Beto', 'Caro']
  const pagos = liquidar(entre, [{ pago: 'Beto', importe: 100, entre }])
  assert.deepEqual(pagos, [
    { de: 'Ana', a: 'Beto', importe: 34 },
    { de: 'Caro', a: 'Beto', importe: 33 }
  ])
})

test('quien adelantó el dinero puede quedar fuera del reparto', () => {
  const pagos = liquidar(['Ana', 'Beto', 'Caro'], [
    { pago: 'Ana', importe: 120, entre: ['Beto', 'Caro'] },
    { pago: 'Caro', importe: 60, entre: ['Ana'] }
  ])
  assert.deepEqual(pagos, [{ de: 'Beto', a: 'Ana', importe: 60 }])
})

test('si cada quien puso su parte no hacen falta pagos', () => {
  const entre = ['Ana', 'Beto']
  assert.deepEqual(liquidar(entre, entre.map(pago => ({ pago, importe: 22, entre }))), [])
})
