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
    if (capital) {
      capital.min = isCompany ? '1' : '0';
      capital.disabled = !isCompany;
    }

    fields.forEach(field => {
      if (field.disabled) {
        field.setCustomValidity('');
        field.removeAttribute('aria-invalid');
        return;
      }
      const value = field.value.trim();
      let message = '';
      if (field.validity && field.validity.badInput) {
        message = 'Introduce una cantidad numérica válida.';
      } else if (value !== '' && !Number.isFinite(Number(value))) {
        message = 'Introduce una cantidad numérica válida.';
      } else if (value !== '' && Number(value) < 0) {
        message = 'No se admiten importes negativos.';
      } else if (field.id === 'co-capital' && isCompany && value === '') {
        message = 'Introduce el capital social de la SL/SLU (mínimo 1 €).';
      } else if (field.id === 'co-capital' && isCompany && Number(value) < 1) {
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

  /* Muestra opciones de operaciones internacionales según la respuesta del usuario. */
  const result = byId('wiz-result');
  const internationalToggle = byId('wiz-eu');
  const internationalWrap = byId('wiz-intl-detail-wrap');
  const internationalSelect = byId('wiz-intl-detail');
  const updateInternationalVisibility = () => {
    if (!internationalToggle || !internationalWrap) return;
    internationalWrap.hidden = internationalToggle.value !== 'yes';
  };
  if (internationalToggle) internationalToggle.addEventListener('change', () => {
    updateInternationalVisibility();
    renderInternationalGroup(true);
  });
  if (internationalSelect) internationalSelect.addEventListener('change', () => renderInternationalGroup(true));
  updateInternationalVisibility();

  const internationalTasks = {
    'ue-bienes': {
      title: 'Operaciones intracomunitarias de bienes',
      tasks: [
        ['Comprobar si la compra o venta reúne los requisitos de una adquisición o entrega intracomunitaria de bienes.','La calificación depende, entre otros factores, del transporte, la condición de las partes y el territorio de llegada o salida.'],
        ['Solicitar el alta en el ROI y comprobar el NIF-IVA de la contraparte en VIES cuando resulte exigible.','La exención de determinadas entregas intracomunitarias exige, entre otros requisitos, un NIF-IVA válido del cliente y la información correspondiente.'],
        ['Conservar factura y pruebas del transporte de los bienes.','Guarda contratos, albaranes, documentos de transporte y justificantes relacionados con la operación.'],
        ['Revisar la declaración en el modelo 303 y el modelo 349 cuando procedan.','El modelo 349 incluye determinadas entregas y adquisiciones intracomunitarias; verifica la clave y periodicidad aplicables.']
      ]
    },
    'ue-servicios': {
      title: 'Servicios prestados o recibidos dentro de la UE',
      tasks: [
        ['Determinar si el cliente o proveedor actúa como empresario o particular y localizar el servicio a efectos del IVA.','La regla general B2B atiende al establecimiento del destinatario y la B2C al del prestador, pero existen excepciones.'],
        ['Comprobar si debes solicitar ROI/NIF-IVA y validar el número de la contraparte en VIES.','La obligación depende del tipo de servicio y de las reglas de localización; no todos los servicios exigen lo mismo.'],
        ['Determinar quién es el sujeto pasivo y si procede inversión del sujeto pasivo.','Distingue servicios recibidos de proveedores de otros Estados miembros y servicios prestados a empresarios de la UE.'],
        ['Revisar la inclusión en el modelo 349 y la declaración del IVA en el modelo 303 cuando proceda.','El modelo 349 solo recoge las operaciones que cumplen sus requisitos legales.']
      ]
    },
    'third-import': {
      title: 'Importación de bienes desde países no pertenecientes a la UE',
      tasks: [
        ['Comprobar si necesitas número EORI antes de presentar la declaración aduanera.','El EORI es una identificación aduanera y no sustituye al NIF-IVA/VIES.'],
        ['Preparar la clasificación arancelaria, origen, valor en aduana y documentación comercial.','Comprueba derechos arancelarios, restricciones, licencias y si necesitas representante aduanero.'],
        ['Organizar la declaración aduanera y la liquidación del IVA de importación.','El IVA de importación se liquida en Aduana, salvo regímenes o procedimientos específicos.'],
        ['Conservar DUA/declaración, factura, justificante de pago y documentos de transporte.','Revisa su reflejo contable y, si procede, la deducción del IVA soportado.']
      ]
    },
    'third-export': {
      title: 'Exportación de bienes a países no pertenecientes a la UE',
      tasks: [
        ['Comprobar el EORI y preparar la declaración aduanera de exportación.','Revisa clasificación arancelaria, origen, valor, licencias y posibles restricciones a la exportación.'],
        ['Conservar la prueba de salida efectiva de los bienes del territorio aduanero de la UE.','La exención de IVA de exportación exige acreditar los requisitos legales de la operación.'],
        ['Revisar la factura, el tratamiento de IVA y la documentación de transporte y aduanas.','No apliques la exención sin disponer de pruebas y documentación suficientes.']
      ]
    },
    'third-services': {
      title: 'Servicios con países no pertenecientes a la UE',
      tasks: [
        ['Determinar si el destinatario es empresario o particular y aplicar las reglas de localización del servicio.','Revisa las reglas generales y las excepciones de los artículos 69 y 70 de la Ley del IVA.'],
        ['Si recibes servicios de un proveedor no establecido, comprobar si el servicio se localiza en España y si procede inversión del sujeto pasivo.','El tratamiento depende del servicio concreto y de las reglas de localización.'],
        ['Si prestas servicios fuera de España, comprobar las obligaciones fiscales y de registro en el país del cliente.','Puede haber impuestos indirectos o requisitos locales en destino.'],
        ['Revisar factura, documentación contractual y declaración de IVA que corresponda.','No se presenta el modelo 349 por operaciones con países terceros.']
      ]
    },
    'special-territories': {
      title: 'Operaciones con Canarias, Ceuta o Melilla',
      tasks: [
        ['Identificar el territorio de destino u origen y si la operación comprende bienes o servicios.','Canarias está fuera del territorio IVA armonizado, aunque forma parte del territorio aduanero de la UE; Ceuta y Melilla están fuera del territorio IVA y de la unión aduanera.'],
        ['Determinar el impuesto indirecto aplicable en destino.','En Canarias se aplica IGIC; en Ceuta y Melilla, IPSI. No trates estas operaciones como entregas o adquisiciones intracomunitarias ordinarias a efectos del IVA.'],
        ['Si se mueven bienes, comprobar documentación de transporte, declaración aduanera o documento de circulación que proceda y prueba de salida/entrada.','Los trámites concretos dependen del territorio, mercancía, operación y régimen aplicable.'],
        ['Revisar la factura, el modelo 303 y las obligaciones locales que correspondan.','No incluyas automáticamente estas operaciones en ROI/VIES o modelo 349; confirma el tratamiento específico de la operación.']
      ]
    },
    'mixed': {
      title: 'Operaciones internacionales mixtas o todavía no definidas',
      tasks: [
        ['Separar cada operación por país, tipo de operación, bienes o servicios, compra o venta y condición B2B/B2C.'],
        ['Distinguir operaciones intracomunitarias de operaciones con terceros países.','ROI/VIES y EORI son registros distintos y no se sustituyen entre sí.'],
        ['Determinar para cada operación la localización del IVA, el sujeto pasivo, las declaraciones y las pruebas documentales.'],
        ['Solicitar revisión fiscal o aduanera antes de emitir la primera factura o despachar mercancía.']
      ]
    }
  };

  function renderInternationalGroup(force = false) {
    if (!result || !internationalToggle) return;
    const groups = [...result.querySelectorAll('.wizard-group')];
    const generic = groups.find(group => /operaciones internacionales/i.test(group.querySelector('h4')?.textContent || ''));
    const previous = result.querySelector('#wiz-international-generated');
    if (!generic && !force) return;
    if (generic) generic.remove();
    if (previous) previous.remove();
    if (internationalToggle.value !== 'yes') {
      updateProgress();
      return;
    }

    const config = internationalTasks[internationalSelect?.value] || {
      title: 'Operaciones internacionales: clasificación pendiente',
      tasks: [
        ['Antes de operar, identifica si se trata de bienes o servicios, compra o venta, país UE o tercero y cliente empresario o particular.'],
        ['No confundas ROI/VIES (IVA intracomunitario) con EORI (formalidades aduaneras).'],
        ['Comprueba localización del IVA, declaraciones, aduanas y documentación con AEAT o asesor especializado.']
      ]
    };
    const section = document.createElement('section');
    section.className = 'wizard-group';
    section.id = 'wiz-international-generated';
    const heading = document.createElement('h4');
    heading.textContent = config.title;
    section.appendChild(heading);
    config.tasks.forEach((entry,index) => {
      const label = document.createElement('label');
      label.className = 'wizard-task';
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'wiz-check';
      checkbox.id = 'wiz-intl-task-' + index;
      const textWrap = document.createElement('span');
      const strong = document.createElement('b');
      strong.textContent = entry[0];
      textWrap.appendChild(strong);
      if (entry[1]) {
        const small = document.createElement('small');
        small.textContent = entry[1];
        textWrap.appendChild(small);
      }
      label.appendChild(checkbox);
      label.appendChild(textWrap);
      checkbox.addEventListener('change', updateProgress);
      section.appendChild(label);
    });
    const progress = result.querySelector('#wiz-progress');
    if (progress) result.insertBefore(section,progress);
    else result.appendChild(section);
    updateProgress();
  }

  function updateProgress() {
    if (!result) return;
    const all = [...result.querySelectorAll('.wiz-check')];
    const done = all.filter(item => item.checked).length;
    const progress = result.querySelector('#wiz-progress');
    if (progress) progress.textContent = done + ' de ' + all.length + ' tareas completadas';
  }

  /* Quita la tarea repetida de apertura del centro si ya aparece en el bloque del local. */
  function cleanDuplicate() {
    if (!result) return;
    const groups = [...result.querySelectorAll('.wizard-group')];
    const premisesGroup = groups.find(group => /local o establecimiento/i.test(group.querySelector('h4')?.textContent || ''));
    const hiringGroup = groups.find(group => /contratación de personal/i.test(group.querySelector('h4')?.textContent || ''));
    if (!premisesGroup || !hiringGroup) return;
    const hasPremisesTask = [...premisesGroup.querySelectorAll('.wizard-task')].some(task => /comunicación de apertura del centro de trabajo/i.test(task.textContent));
    if (!hasPremisesTask) return;
    [...hiringGroup.querySelectorAll('.wizard-task')].forEach(task => {
      if (/comunicación de apertura del centro de trabajo/i.test(task.textContent)) task.remove();
    });
  }

  if (result && typeof MutationObserver !== 'undefined') {
    const observer = new MutationObserver(() => {
      renderInternationalGroup();
      cleanDuplicate();
    });
    observer.observe(result,{childList:true,subtree:true});
    renderInternationalGroup();
    cleanDuplicate();
  }
})();
