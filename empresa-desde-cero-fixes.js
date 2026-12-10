/* Correcciones aisladas de la sección «Tu empresa desde 0». No modifica módulos compartidos. */
(()=> {
  const ids = ['advice','notary','registry','name','digital','licenses','equipment','other','capital','social','monthly','rent','running'];
  const byId = id => document.getElementById(id);
  const fields = ids.map(id => byId('co-' + id)).filter(Boolean);
  const form = byId('co-form');
  const status = byId('co-validation');
  const totals = ['co-total-start','co-total-capital','co-total-month'].map(byId);

  function validateSimulator() {
    if (!form || !status) return;
    const isCompany = form.value === 'sl';
    const errors = [];
    const capital = byId('co-capital');
    if (capital) capital.min = isCompany ? '1' : '0';

    fields.forEach(field => {
      const value = field.value.trim();
      let message = '';
      if (field.validity && field.validity.badInput) {
        message = 'Introduce una cantidad numérica válida.';
      } else if (value !== '' && !Number.isFinite(Number(value))) {
        message = 'Introduce una cantidad numérica válida.';
      } else if (value !== '' && Number(value) < 0) {
        message = 'No se admiten importes negativos.';
      } else if (field.id === 'co-capital' && isCompany && value !== '' && Number(value) < 1) {
        message = 'El capital social de una SL/SLU no puede ser inferior a 1 €.';
      }
      field.setCustomValidity(message);
      if (message) {
        field.setAttribute('aria-invalid','true');
        errors.push(field.labels && field.labels[0] ? field.labels[0].childNodes[0].textContent.trim() + ': ' + message : message);
      } else {
        field.removeAttribute('aria-invalid');
      }
    });

    if (errors.length) {
      status.hidden = false;
      status.textContent = errors.join(' ');
      totals.forEach(total => { if (total) total.textContent = 'Revisar datos'; });
      const explanation = byId('co-explain');
      if (explanation) explanation.textContent = 'Corrige los importes señalados para obtener un cálculo fiable. Los valores negativos no se convierten silenciosamente en cero.';
    } else {
      status.hidden = true;
      status.textContent = '';
    }
  }

  fields.forEach(field => {
    field.addEventListener('input', validateSimulator);
    field.addEventListener('change', validateSimulator);
  });
  if (form) form.addEventListener('change', validateSimulator);
  const reset = byId('co-reset');
  if (reset) reset.addEventListener('click', validateSimulator);
  validateSimulator();

  /* Quita la tarea repetida de apertura del centro si ya aparece en el bloque del local. */
  const result = byId('wiz-result');
  if (result && typeof MutationObserver !== 'undefined') {
    const cleanDuplicate = () => {
      const groups = [...result.querySelectorAll('.wizard-group')];
      const premisesGroup = groups.find(group => /local o establecimiento/i.test(group.querySelector('h4')?.textContent || ''));
      const hiringGroup = groups.find(group => /contratación de personal/i.test(group.querySelector('h4')?.textContent || ''));
      if (!premisesGroup || !hiringGroup) return;
      const hasPremisesTask = [...premisesGroup.querySelectorAll('.wizard-task')].some(task => /comunicación de apertura del centro de trabajo/i.test(task.textContent));
      if (!hasPremisesTask) return;
      [...hiringGroup.querySelectorAll('.wizard-task')].forEach(task => {
        if (/comunicación de apertura del centro de trabajo/i.test(task.textContent)) task.remove();
      });
    };
    new MutationObserver(cleanDuplicate).observe(result,{childList:true,subtree:true});
    cleanDuplicate();
  }
})();
