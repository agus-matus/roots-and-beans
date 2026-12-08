export function validateContact(values){
  const errors = {};
  const name = values.name.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (name.length < 2 || name.length > 100){
    errors.name = 'El nombre debe tener entre 2 y 100 caracteres.';
  }
  if (!subject || subject.length > 100){
    errors.subject = 'Ingresa un asunto de hasta 100 caracteres.';
  }
  if (message.length < 10 || message.length > 500){
    errors.message = 'El mensaje debe tener entre 10 y 500 caracteres.';
  }
  return errors;
}

export function validateProduct(values){
  const errors = {};
  if (!values.name.trim() || values.name.trim().length > 100){
    errors.name = 'Ingresa un nombre de hasta 100 caracteres.';
  }
  if (!Number.isInteger(Number(values.price)) || Number(values.price) < 1 || Number(values.price) > 2147483647){
    errors.price = 'Ingresa un precio entero mayor que cero.';
  }
  return errors;
}
