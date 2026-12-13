for (const img of document.querySelectorAll('.frame img')) {
  const fallback = () => {
    img.hidden = true;
    img.parentElement.dataset.label = img.alt;
    img.parentElement.classList.add('failed');
  };
  img.addEventListener('error', fallback, {once:true});
  if (img.complete && !img.naturalWidth) fallback();
}
for (const form of document.querySelectorAll('form')) {
  const status = form.querySelector('[role=status]');
  const message = () => {
    for (const field of form.querySelectorAll('[required]')) {
      field.setCustomValidity('');
      if (field.validity.valueMissing) {
        field.setCustomValidity('Please complete this field.');
      } else if (field.validity.typeMismatch) {
        field.setCustomValidity('Please enter a valid email address.');
      }
      if (!field.checkValidity()) {
        status.textContent = field.validationMessage;
        status.classList.add('error');
        field.focus();
        return null;
      }
    }
    status.classList.remove('error');
    const data = new FormData(form);
    return ['To: mike@fabarchitects.co.uk', 'Subject: FAB Architects project enquiry', '', 'Name: ' + data.get('name').trim(), 'Reply to: ' + data.get('email').trim(), 'Location: ' + data.get('location').trim(), '', data.get('brief').trim()].join('\n');
  };
  for (const field of form.querySelectorAll('[required]')) {
    field.addEventListener('input', () => {
      field.setCustomValidity('');
      status.textContent = '';
      status.classList.remove('error');
    });
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const text = message();
    if (!text) return;
    status.classList.remove('error');
    status.textContent = 'Sending your enquiry…';
    const submit = form.querySelector('[type=submit]');
    submit.disabled = true;
    try {
      const response = await fetch(form.action, {method: 'POST', body: new FormData(form), headers: {Accept: 'application/json'}});
      if (!response.ok) throw new Error('Request failed');
      form.reset();
      status.textContent = 'Enquiry sent successfully to Mike Bell. Thank you.';
    } catch {
      status.textContent = 'We could not send the enquiry right now. Please copy the text or email mike@fabarchitects.co.uk directly.';
      status.classList.add('error');
    } finally {
      submit.disabled = false;
    }
  });
  form.querySelector('.copy').addEventListener('click', async () => {
    const text = message();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Enquiry text and Mike Bell’s email copied. Paste it into your preferred email app.';
    } catch {
      status.textContent = 'Copy was blocked by your browser. Select and copy the text shown below.';
      const preview = document.createElement('textarea');
      preview.className = 'copy-preview';
      preview.setAttribute('aria-label', 'Enquiry text to copy');
      preview.value = text;
      form.querySelector('.copy-preview')?.remove();
      status.after(preview);
      preview.focus();
      preview.select();
    }
  });
}
