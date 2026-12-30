const $ = selector => document.querySelector(selector)
const pesos = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })
const dinero = centavos => pesos.format(centavos / 100)
const form = $('#anotar')

const amigos = ['Fer', 'Diego', 'Ana', 'Luis', 'Pau']
let cuenta = {
  personas: amigos,
  gastos: [
    { concepto: 'Gasolina', pago: 'Fer', importe: 65000, entre: amigos },
    { concepto: 'Tacos', pago: 'Diego', importe: 44000, entre: amigos },
    { concepto: 'Casetas', pago: 'Ana', importe: 28000, entre: amigos },
    { concepto: 'Cafés', pago: 'Fer', importe: 15600, entre: ['Fer', 'Ana', 'Pau'] }
  ]
}
try {
  cuenta = JSON.parse(localStorage.getItem('vaquita')) ?? cuenta
} catch {}
let resumen = ''

function elemento(tipo, texto) {
  const el = document.createElement(tipo)
  el.textContent = texto
  return el
}

function quitar(etiqueta, accion) {
  const boton = elemento('button', '×')
  boton.className = 'quitar'
  boton.setAttribute('aria-label', 'Quitar ' + etiqueta)
  boton.onclick = accion
  return boton
}

function dibujar() {
  const { personas, gastos } = cuenta
  $('#aviso').textContent = ''
  $('#personas').replaceChildren()
  $('#gastos').replaceChildren()
  $('#pagos').replaceChildren()
  $('#abrir').disabled = !personas.length

  personas.forEach((nombre, i) => {
    const chip = elemento('span', nombre)
    if (!gastos.some(g => g.pago === nombre || g.entre.includes(nombre))) {
      chip.append(quitar(nombre, () => { personas.splice(i, 1); dibujar() }))
    }
    $('#personas').append(chip)
  })

  gastos.forEach((gasto, i) => {
    const fila = elemento('li', '')
    const dato = elemento('div', gasto.concepto)
    const grupo = gasto.entre.length === personas.length ? 'todos' : gasto.entre.join(', ')
    dato.append(elemento('small', 'Pagó ' + gasto.pago + ' · Entre ' + grupo))
    fila.append(dato, elemento('b', dinero(gasto.importe)), quitar(gasto.concepto, () => {
      gastos.splice(i, 1)
      dibujar()
    }))
    $('#gastos').append(fila)
  })
  if (!gastos.length) $('#gastos').textContent = 'Agrega a la banda y anota el primer gasto.'
  const total = dinero(gastos.reduce((suma, g) => suma + g.importe, 0))
  $('#total').textContent = total

  const pagos = liquidar(personas, gastos)
  const lineas = ['Total de gastos: ' + total]
  for (const { de, a, importe } of pagos) {
    const fila = elemento('li', '')
    const nombres = elemento('span', de)
    nombres.append(elemento('i', ' → '), a)
    fila.append(nombres, elemento('b', dinero(importe)))
    $('#pagos').append(fila)
    lineas.push(de + ' le paga ' + dinero(importe) + ' a ' + a)
  }
  if (!pagos.length) {
    const sinPagos = gastos.length ? 'Nadie debe nada.' : 'Aquí aparecerán los pagos pendientes.'
    $('#pagos').textContent = sinPagos
    lineas.push(sinPagos)
  }
  $('#copiar').disabled = !gastos.length
  resumen = lineas.join('\n')
  try {
    localStorage.setItem('vaquita', JSON.stringify(cuenta))
  } catch {
    $('#aviso').textContent = 'El navegador no permite guardar esta cuenta.'
  }
}

$('#agregar').onsubmit = e => {
  e.preventDefault()
  const nombre = $('#nombre').value.trim()
  if (!nombre || cuenta.personas.some(p => p.toLowerCase() === nombre.toLowerCase())) {
    $('#nombre').setCustomValidity('Usa un nombre distinto.')
    $('#nombre').reportValidity()
    return
  }
  cuenta.personas.push(nombre)
  $('#nombre').value = ''
  dibujar()
}
$('#nombre').oninput = e => e.target.setCustomValidity('')

$('#abrir').onclick = () => {
  form.reset()
  form.elements.pago.replaceChildren()
  $('#incluidos').replaceChildren()
  for (const nombre of cuenta.personas) {
    form.elements.pago.add(new Option(nombre, nombre))
    const label = elemento('label', nombre)
    const check = document.createElement('input')
    check.type = 'checkbox'
    check.name = 'entre'
    check.value = nombre
    check.checked = true
    label.prepend(check)
    $('#incluidos').append(label)
  }
  $('dialog').showModal()
}

form.onsubmit = e => {
  e.preventDefault()
  const datos = new FormData(form)
  const entre = datos.getAll('entre')
  const concepto = datos.get('concepto').trim()
  if (!concepto || !entre.length) return alert('Indica el concepto y elige al menos a una persona.')
  const importe = Math.round(Number(datos.get('importe')) * 100)
  cuenta.gastos.push({ concepto, importe, entre, pago: datos.get('pago') })
  $('dialog').close()
  dibujar()
}

$('#cancelar').onclick = () => $('dialog').close()
$('#nueva').onclick = () => {
  if (!confirm('¿Borrar la cuenta actual para empezar otra?')) return
  cuenta = { personas: [], gastos: [] }
  dibujar()
  $('#nombre').focus()
}
$('#copiar').onclick = async () => {
  try {
    await navigator.clipboard.writeText(resumen)
    $('#aviso').textContent = 'Cuentas copiadas.'
  } catch {
    prompt('Copia las cuentas', resumen)
  }
}
dibujar()
