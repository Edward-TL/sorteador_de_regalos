export function contarRegalos(regalos) {
  let total = 0;
  for (const { cantidad } of regalos) {
    const unidades = Number(cantidad);
    if (!Number.isSafeInteger(unidades) || unidades < 1) return null;
    total += unidades;
  }
  return total;
}

export function sortear(personas, regalos) {
  const total = contarRegalos(regalos);
  if (total === null) {
    throw new Error('La cantidad de cada regalo debe ser un número entero mayor que cero.');
  }
  if (!personas.length) {
    throw new Error('Agrega al menos una persona para sortear.');
  }
  if (total !== personas.length) {
    const diferencia = Math.abs(personas.length - total);
    const ajuste = diferencia === 1 ? '1 regalo' : `${diferencia} regalos`;
    const verbo = total < personas.length
      ? diferencia === 1 ? 'Falta' : 'Faltan'
      : diferencia === 1 ? 'Sobra' : 'Sobran';
    throw new Error(`${verbo} ${ajuste}. Debe haber un regalo por persona.`);
  }

  const premios = regalos.flatMap(({ nombre, cantidad }) => Array(Number(cantidad)).fill(nombre));
  for (let index = premios.length - 1; index > 0; index -= 1) {
    const otro = Math.floor(Math.random() * (index + 1));
    [premios[index], premios[otro]] = [premios[otro], premios[index]];
  }

  return personas.map((persona, index) => ({ persona, premio: premios[index], abierto: false }));
}
