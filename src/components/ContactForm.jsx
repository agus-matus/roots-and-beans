import { useState } from 'react';
import { Button, Form } from 'react-bootstrap';
import { validateContact } from '../lib/validation.js';

const emptyForm = { name: '', subject: '', message: '' };

export default function ContactForm(){
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  function handleChange(event){
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
  }

  function handleSubmit(event){
    event.preventDefault();
    const nextErrors = validateContact(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0){
      return;
    }
    const subject = encodeURIComponent(form.subject.trim());
    const body = encodeURIComponent(`Nombre: ${form.name.trim()}\n\n${form.message.trim()}`);
    window.open(`mailto:ma.toledod@duocuc.cl?subject=${subject}&body=${body}`, '_self');
  }

  return (
    <Form className="contact-form bg-white border rounded-2 p-4" noValidate onSubmit={handleSubmit}>
      <div className="mb-3">
        <Form.Label htmlFor="name">Nombre</Form.Label>
        <Form.Control id="name" name="name" type="text" autoComplete="name" maxLength={100} value={form.name} onChange={handleChange} aria-invalid={Boolean(errors.name)} />
        {errors.name && <p className="error mt-1">{errors.name}</p>}
      </div>
      <div className="mb-3">
        <Form.Label htmlFor="subject">Asunto</Form.Label>
        <Form.Control id="subject" name="subject" type="text" maxLength={100} value={form.subject} onChange={handleChange} aria-invalid={Boolean(errors.subject)} />
        {errors.subject && <p className="error mt-1">{errors.subject}</p>}
      </div>
      <div className="mb-3">
        <Form.Label htmlFor="message">Mensaje</Form.Label>
        <Form.Control as="textarea" id="message" name="message" rows={4} maxLength={500} value={form.message} onChange={handleChange} aria-invalid={Boolean(errors.message)} />
        {errors.message && <p className="error mt-1">{errors.message}</p>}
      </div>
      <Button variant="coffee" type="submit">Enviar</Button>
    </Form>
  );
}
