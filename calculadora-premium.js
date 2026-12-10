  (() => {
    const $ = id => document.getElementById(id);
    const money = n => new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n);

    const num = id => Math.max(0,Number($(id).value)||0);

    // Catálogo local y versionado: no depende de una API externa en cada visita.
    const vehicleCatalogUrl = new URL('vehicles-catalog.json?v=20261208-3', document.baseURI);
    let vehicleMakes = [];
    let vehicleModels = [];
    const vehicleKindsByClass = {
      turismo: ['car'],
      todoterreno: ['car'],
      motocicleta: ['motorcycle','moped'],
      quad: [],
      autocaravana: ['car','van'],
      embarcacion: [],
      otro: ['car','motorcycle','moped','van','truck','bus']
    };
    const brandSelect = $('itp-marca');
    const modelSelect = $('itp-modelo');
    const brandOther = $('itp-marca-otro');
    const modelOther = $('itp-modelo-otro');
    const modelOption = (label, value='') => new Option(label, value);
    function refreshVehicleMakes() {
      const kinds = vehicleKindsByClass[$('itp-clase').value] || [];
      brandSelect.replaceChildren(modelOption(kinds.length ? 'Selecciona una marca' : 'Catálogo no disponible para esta clase'));
      const available = vehicleMakes.filter(make => make[2].some(kind => kinds.includes(kind)));
      available.sort((a,b) => a[1].localeCompare(b[1], 'es', {sensitivity:'base'}));
      available.forEach(make => brandSelect.add(modelOption(make[1], make[0])));
      if (kinds.length) brandSelect.add(modelOption('Otra marca / no aparece en el catálogo', '__other__'));
      brandSelect.disabled = !kinds.length || !vehicleMakes.length;
      modelSelect.replaceChildren(modelOption('Primero selecciona una marca'));
      modelSelect.disabled = true;
      // Embarcaciones y clases sin catálogo se pueden seguir introduciendo manualmente.
      brandOther.hidden = !!kinds.length;
      modelOther.hidden = !!kinds.length;
      brandOther.value = '';
      modelOther.value = '';
    }
    function refreshVehicleModels() {
      const makeSlug = brandSelect.value;
      modelSelect.replaceChildren(modelOption('Selecciona un modelo'));
      modelOther.hidden = true;
      modelOther.value = '';
      if (makeSlug === '__other__') {
        modelSelect.disabled = true;
        modelSelect.replaceChildren(modelOption('Escribe el modelo en el campo manual'));
        modelOther.hidden = false;
        return;
      }
      const kinds = vehicleKindsByClass[$('itp-clase').value] || [];
      const matches = vehicleModels.filter(model => model[0] === makeSlug && kinds.includes(model[3]));
      matches.sort((a,b) => a[2].localeCompare(b[2], 'es', {numeric:true, sensitivity:'base'}));
      matches.forEach(model => modelSelect.add(modelOption(model[2], model[1])));
      modelSelect.add(modelOption('Otro modelo / no aparece en el catálogo', '__other__'));
      modelSelect.disabled = !makeSlug;
    }
    brandSelect.addEventListener('change', () => {
      const isOther = brandSelect.value === '__other__';
      brandOther.hidden = !isOther;
      if (isOther) {
        modelSelect.disabled = true;
        modelSelect.replaceChildren(modelOption('Escribe el modelo en el campo manual'));
        modelOther.hidden = false;
      } else {
        refreshVehicleModels();
      }
    });
    modelSelect.addEventListener('change', () => {
      const isOther = modelSelect.value === '__other__';
      modelOther.hidden = !isOther;
      if (!isOther) modelOther.value = '';
    });
    $('itp-clase').addEventListener('change', refreshVehicleMakes);
    fetch(vehicleCatalogUrl, { cache: 'no-store' }).then(response => {
      if (!response.ok) throw new Error('No se pudo cargar el catálogo de vehículos');
      return response.json();
    }).then(catalog => {
      vehicleMakes = Array.isArray(catalog.makes) ? catalog.makes : [];
      vehicleModels = Array.isArray(catalog.models) ? catalog.models : [];
      if (!vehicleMakes.length || !vehicleModels.length) throw new Error('El catálogo recibido está vacío o incompleto');
      refreshVehicleMakes();
      const status = $('itp-catalog-status');
      if (status) status.textContent = `Catálogo listo: ${vehicleMakes.length.toLocaleString('es-ES')} marcas y ${vehicleModels.length.toLocaleString('es-ES')} modelos. Selecciona la clase, la marca y después el modelo.`;
    }).catch(error => {
      console.warn('Catálogo de vehículos no disponible:', error);
      brandSelect.replaceChildren(modelOption('Catálogo no disponible · introduce los datos manualmente'));
      brandSelect.disabled = true;
      modelSelect.replaceChildren(modelOption('Introduce el modelo manualmente'));
      modelSelect.disabled = true;
      brandOther.hidden = false;
      modelOther.hidden = false;
      const status = $('itp-catalog-status');
      if (status) status.textContent = 'No se pudo cargar el catálogo. Puedes escribir manualmente la marca y el modelo; revisa tu conexión si quieres usar el listado completo.';
    });
    let selectedBoeVehicleId = null;
    const clearBoeSelection = () => { selectedBoeVehicleId = null; };
    [brandSelect, modelSelect, brandOther, modelOther, $('itp-clase'), $('itp-clase-premium'), $('itp-cilindrada'), $('itp-potencia-kw'), $('itp-potencia'), $('itp-motor'), $('itp-tabla-inicial')].forEach(field => {
      field?.addEventListener('input', clearBoeSelection);
      field?.addEventListener('change', clearBoeSelection);
    });
    const boeSearchButton = $('itp-boe-search');
    boeSearchButton?.addEventListener('click', async () => {
      const status = $('itp-boe-status');
      const resultsBox = $('itp-boe-results');
      const brand = !brandOther.hidden
        ? brandOther.value.trim()
        : (brandSelect.selectedOptions?.[0]?.textContent || '').trim();
      const model = !modelOther.hidden
        ? modelOther.value.trim()
        : (modelSelect.selectedOptions?.[0]?.textContent || '').trim();
      if (!brand || !model) {
        status.textContent = 'Selecciona o escribe primero la marca y el modelo del vehículo.';
        return;
      }
      if (!supabaseClient) {
        status.textContent = 'Inicia sesión con una cuenta Premium para consultar los precios oficiales.';
        return;
      }
      boeSearchButton.disabled = true;
      selectedBoeVehicleId = null;
      resultsBox.replaceChildren();
      status.textContent = 'Verificando tu sesión Premium y buscando versiones en las tablas oficiales…';
      try {
        const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
        const token = sessionData?.session?.access_token;
        if (sessionError || !token) throw new Error('Inicia sesión con una cuenta Premium para continuar.');
        const response = await fetch(SUPABASE_URL + '/functions/v1/premium-itp-vehicle-lookup', {
          method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store',
          headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_PUBLISHABLE_KEY, 'Authorization': 'Bearer ' + token },
          body: JSON.stringify({
            brand, model,
            engineCc: num('itp-cilindrada'),
            engineKw: num('itp-potencia-kw'),
            cvf: num('itp-potencia')
          })
        });
        const server = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(server.message || server.error || 'No se pudo consultar el catálogo del BOE.');
        const rows = Array.isArray(server.results) ? server.results : [];
        if (!rows.length) {
          status.textContent = 'No hay coincidencias con esos datos. Comprueba marca/modelo y, si has rellenado cilindrada, kW o CVF, revisa esos datos de la ficha técnica.';
          return;
        }
        status.textContent = 'Se han encontrado ' + Number(server.total || rows.length).toLocaleString('es-ES') +
          ' coincidencias. Selecciona la versión exacta; no se asigna automáticamente la primera.';
        const fuelLabels = { G: 'Gasolina', D: 'Diésel', M: 'Etanol / bio', S: 'GLP', Elc: 'Eléctrico', H: 'Hidrógeno', PHEV: 'Híbrido enchufable', GyE: 'Híbrido gasolina-eléctrico', DyE: 'Híbrido diésel-eléctrico', SyE: 'Híbrido GLP-eléctrico' };
        rows.forEach(row => {
          const choice = document.createElement('button');
          choice.type = 'button';
          choice.className = 'itp-boe-result';
          const period = row.commercialStart
            ? String(row.commercialStart) + '–' + (row.commercialEnd || 'sin fin indicado')
            : 'Periodo no indicado';
          const tech = [
            period,
            row.engineCc ? Number(row.engineCc).toLocaleString('es-ES') + ' cc' : '',
            row.cylinders ? row.cylinders + ' cilindros' : '',
            fuelLabels[row.engineType] || row.engineType || '',
            row.powerKw ? Number(row.powerKw).toLocaleString('es-ES') + ' kW' : '',
            row.powerCv ? row.powerCv + ' CV' : '',
            row.cvf ? 'CVF ' + Number(row.cvf).toLocaleString('es-ES') : ''
          ].filter(Boolean).join(' · ');
          const title = document.createElement('strong');
          title.textContent = row.modelType;
          const detail = document.createElement('span');
          detail.textContent = tech;
          const value = document.createElement('em');
          value.textContent = money(Number(row.value2026)) + ' · valor medio BOE 2026';
          choice.append(title, detail, value);
          choice.addEventListener('click', () => {
            selectedBoeVehicleId = Number(row.id);
            $('itp-tabla-inicial').value = String(row.value2026);
            $('itp-tabla-consultada').checked = true;
            if (row.engineCc && !$('itp-cilindrada').value) $('itp-cilindrada').value = row.engineCc;
            if (row.powerKw && !$('itp-potencia-kw').value) $('itp-potencia-kw').value = row.powerKw;
            if (row.cvf && !$('itp-potencia').value) $('itp-potencia').value = row.cvf;
            const fuelMap = { G: 'gasolina', D: 'diesel', M: 'otro', Elc: 'electrico', H: 'otro', PHEV: 'phev', GyE: 'hibrido', DyE: 'hibrido', SyE: 'glp', S: 'glp' };
            if (fuelMap[row.engineType]) $('itp-motor').value = fuelMap[row.engineType];
            [...resultsBox.querySelectorAll('.itp-boe-result')].forEach(item => item.removeAttribute('aria-pressed'));
            choice.setAttribute('aria-pressed', 'true');
            status.textContent = 'Versión seleccionada: ' + row.modelType + '. Valor inicial BOE: ' + money(Number(row.value2026)) +
              '. El cálculo Premium aplicará la depreciación por fecha de primera matriculación. Si has introducido un valor final en el campo anterior, ese valor final tendrá prioridad.';
          });
          resultsBox.append(choice);
        });
        if (server.limited) {
          const note = document.createElement('p');
          note.className = 'itp-note';
          note.textContent = 'Se muestran las primeras 50 coincidencias. Completa los datos técnicos de la ficha para reducir los resultados.';
          resultsBox.append(note);
        }
      } catch (error) {
        status.textContent = error instanceof Error ? error.message : 'Error al consultar las tablas del BOE.';
      } finally {
        boeSearchButton.disabled = false;
      }
    });
    const euro = id => $(id).value.trim()===''?0:num(id);
    $('itp-calcular').addEventListener('click', async () => {
      const button = $('itp-calcular'), result = $('itp-resultado');
      const invalid = [...document.querySelectorAll('.itp-shell input[type=number],#itp-fecha')].find(x => !x.checkValidity());
      if (invalid) { invalid.reportValidity(); return; }
      const purchase = $('itp-fecha').value, registration = $('itp-fecha-matricula').value;
      if (purchase && registration && registration > purchase) {
        $('itp-fecha-matricula').setCustomValidity('La primera matriculación no puede ser posterior a la fecha de compra/devengo.');
        $('itp-fecha-matricula').reportValidity(); return;
      }
      $('itp-fecha-matricula').setCustomValidity('');
      const price = euro('itp-precio'), declared = euro('itp-declarado');
      const tableDirect = euro('itp-tabla'), tableInitial = euro('itp-tabla-inicial'), adminValue = euro('itp-administracion');
      if (!price && !declared && !tableDirect && !tableInitial && !adminValue) {
        alert('Introduce al menos el precio del contrato, el valor declarado o el valor fiscal oficial.'); return;
      }
      if (!supabaseClient) {
        result.style.display = 'block';
        result.textContent = 'No se ha podido validar la sesión. Inicia sesión de nuevo; el cálculo Premium permanece bloqueado.'; return;
      }
      button.disabled = true; button.textContent = 'Verificando suscripción y calculando…';
      result.style.display = 'block';
      result.textContent = 'El servidor está verificando tu sesión Premium y calculando el resultado.';
      try {
        const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
        const token = sessionData?.session?.access_token;
        if (sessionError || !token) throw new Error('Inicia sesión con una cuenta Premium para continuar.');
        const response = await fetch(SUPABASE_URL + '/functions/v1/premium-itp-calculate', {
          method: 'POST', mode: 'cors', credentials: 'omit', cache: 'no-store',
          headers: { 'Content-Type': 'application/json', 'apikey': SUPABASE_PUBLISHABLE_KEY, 'Authorization': 'Bearer ' + token },
          body: JSON.stringify({
            purchaseDate: purchase, registrationDate: registration || null,
            seller: $('itp-vendedor').value, operation: $('itp-operacion').value,
            region: $('itp-residencia').value, vehicleClass: $('itp-clase-premium').value,
            acquirerType: $('itp-adquirente').value,
            foralTerritory: $('itp-territorio-foral').value || null,
            buyerRevender: $('itp-comprador-revendedor').checked,
            buyerForResale: $('itp-destino-reventa').checked,
            buyerCannotApplyREBU: $('itp-sin-rebu').checked,
            environmental: $('itp-etiqueta').value, engineType: $('itp-motor').value,
            engineCc: num('itp-cilindrada'), engineKw: num('itp-potencia-kw'),
            grossWeightKg: num('itp-mma'), cvf: num('itp-potencia'),
            isHistorical: $('itp-historico').checked,
            economicActivity: $('itp-actividad-economica').checked,
            endOfLife: $('itp-fin-vida-util').checked,
            price, declared, tableDirect, tableInitial, adminValue,
            vehicleTableId: selectedBoeVehicleId,
            tableConsulted: $('itp-tabla-consultada').checked,
            previousUse: $('itp-uso').value, specialUseOver6Months: $('itp-uso-exclusivo').checked, vehicleCondition: $('itp-estado').value,
            hasCharges: $('itp-cargas').checked, relatedParties: $('itp-vinculadas').checked
          })
        });
        const server = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(server.message || server.error || 'No se pudo completar el cálculo en el servidor.');
        if (server.status === 'exempt') {
          const jurisdiction = String(server.jurisdiction || $('itp-residencia').value);
          const acquirer = $('itp-adquirente').value === 'persona-juridica' ? 'persona jurídica' : 'persona física';
          result.innerHTML = '<h2>Supuesto exento / sin obligación de autoliquidar</h2><p class="itp-total">0,00 €</p><p><strong>Jurisdicción:</strong> ' + jurisdiction + ' · <strong>Adquirente:</strong> ' + acquirer + '</p><p>' + String(server.message || 'La regla autonómica aplicable declara el supuesto exento o sin obligación de presentar autoliquidación.') + '</p><p><strong>Fundamento:</strong> ' + String(server.legalBasis || 'Normativa autonómica verificada') + '</p><p><a href="' + String(server.sourceUrl || '#') + '" target="_blank" rel="noopener">Consultar norma oficial</a></p><p class="itp-note">Comprueba que se cumplen todos los requisitos, especialmente antigüedad, valor, clasificación y condición de vehículo histórico. La exención de presentar autoliquidación no debe confundirse con una mera cuota cero.</p>';
          result.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        if (server.status !== 'calculated') throw new Error(server.message || 'El supuesto requiere revisión y no admite cálculo automático.');
        const base = Number(server.base), tax = Number(server.tax), rate = Number(server.rate);
        const fixedFee = server.fixedFee === null || server.fixedFee === undefined ? null : Number(server.fixedFee);
        const minimumFee = server.minimumFee === null || server.minimumFee === undefined ? null : Number(server.minimumFee);
        const rateDisplay = fixedFee !== null ? 'Cuota fija: ' + money(fixedFee) : minimumFee !== null ? (rate * 100).toLocaleString('es-ES') + ' % · mínimo ' + money(minimumFee) : (rate * 100).toLocaleString('es-ES') + ' %';
        if (!Number.isFinite(base) || !Number.isFinite(tax) || !Number.isFinite(rate)) throw new Error('El servidor devolvió un resultado no válido.');
        const table = Number(server.tableValue) || 0;
        const age = Number.isInteger(server.ageYears) ? server.ageYears : null;
        const dep = typeof server.depreciationFactor === 'number' ? server.depreciationFactor : null;
        const op = $('itp-operacion').value;
        const chosen = Array.isArray(server.selected) ? server.selected.join(' / ') : 'Importes facilitados';
        const rateReason = String(server.rateReason || 'Tipo calculado en el servidor.');
        const warnings = Array.isArray(server.warnings) ? server.warnings.filter(x => typeof x === 'string') : [];
        const details = [];
        if (table > 0 && price > table) details.push('El precio del contrato supera el valor fiscal de tablas introducido; se toma el mayor importe de los candidatos.');
        if (table > 0 && declared > table) details.push('El valor declarado supera el valor fiscal de tablas; se compara con el contrato y con cualquier valoración administrativa.');
        if (table === 0 && adminValue === 0) details.push('No se ha introducido un valor fiscal oficial de tablas ni una valoración administrativa individual. La base queda pendiente de contrastar con la valoración fiscal oficial de la comunidad competente.');
        if (adminValue > 0) details.push('El valor fiscal individual comunicado por la Administración se ha comparado en el servidor con el contrato, las tablas y el importe declarado.');
        if (tableDirect > 0) details.push('Se utiliza el valor final de tablas introducido; el servidor no aplica una segunda depreciación.');
        else if (tableInitial > 0 && dep !== null) details.push('Valor inicial de tablas ' + money(tableInitial) + ' × coeficiente total de antigüedad y uso especial, si procede ' + (dep * 100).toLocaleString('es-ES') + ' % = ' + money(table) + '. Verifica que modelo, versión, periodo comercial y uso coinciden exactamente con la orden ministerial de precios medios vigente en la fecha de devengo.');
        else if (tableInitial > 0) details.push('No se ha aplicado depreciación al precio inicial de tablas porque falta la fecha de primera matriculación.');
        if ($('itp-estado').value !== 'normal') details.push('El estado especial se ha señalado para revisión; no se ha aplicado una reducción automática.');
        if ($('itp-uso').value !== 'particular') details.push('El uso anterior se ha señalado para revisión de la valoración fiscal.');
        if ($('itp-cargas').checked) details.push('Las deudas o financiación pendiente no se han descontado automáticamente de la base.');
        if ($('itp-vinculadas').checked) details.push('Se ha señalado la vinculación entre las partes para revisión.');
        if (!warnings.length && !details.length) details.push('El servidor ha aplicado la regla autonómica configurada para este supuesto. Contrasta los datos técnicos y la valoración con la administración tributaria competente.');
        const level = warnings.length ? 'Revisión necesaria antes de presentar' : 'Estimación orientativa calculada en servidor';
        const legalBasis = String(server.legalBasis || 'Normativa autonómica del ITP');
        const sourceUrl = String(server.sourceUrl || '');
        const ruleId = String(server.ruleId || 'regla-general');
        const jurisdiction = String(server.jurisdiction || $('itp-residencia').value);
        const acquirer = $('itp-adquirente').value === 'persona-juridica' ? 'persona jurídica' : 'persona física';
        result.innerHTML = '<h2>' + level + '</h2><p class="itp-total">' + money(tax) + '</p><p><strong>Jurisdicción:</strong> ' + jurisdiction + ' · <strong>Adquirente:</strong> ' + acquirer + '</p><p>Cuota estimada antes de posibles intereses, recargos o ajustes.</p><div class="itp-breakdown"><div><span>Base simulada</span><strong>' + money(base) + '</strong></div><div><span>Tipo / cuota aplicable</span><strong>' + rateDisplay + '</strong></div><div><span>Valor determinante</span><strong>' + chosen + '</strong></div></div><p><strong>Motivo de la regla:</strong> ' + rateReason + '</p><p><strong>Regla aplicada:</strong> ' + ruleId + ' · <strong>Fundamento:</strong> ' + legalBasis + '</p>' + (sourceUrl ? '<p><a href="' + sourceUrl + '" target="_blank" rel="noopener">Consultar normativa oficial de esta comunidad</a></p>' : '') + '<p><strong>Operación:</strong> ' + (op === 'compraventa' ? 'Compraventa onerosa' : 'Supuesto distinto de compraventa') + ' · <strong>Antigüedad:</strong> ' + (age === null ? 'No indicada' : age + ' años completos') + '</p>' + (details.length ? '<h3>Cómo se ha calculado</h3><ul>' + details.map(x => '<li>' + x + '</li>').join('') + '</ul>' : '') + (warnings.length ? '<div class="itp-alert"><strong>Advertencias y comprobaciones pendientes</strong><ul>' + warnings.map(x => '<li>' + x + '</li>').join('') + '</ul></div>' : '<div class="itp-alert itp-ok">No se han detectado alertas automáticas. Aun así, contrasta la valoración y los datos en la sede oficial.</div>') + '<h3>Antes de presentar</h3><ul><li>Verifica la ficha técnica: categoría tributaria, potencia fiscal, cilindrada, combustible y fecha de primera matriculación.</li><li>Compara el precio del contrato con el valor fiscal oficial de tablas de la comunidad competente o el valor individual comunicado por la Administración; si declaras una cifra aún superior, también debe tenerse en cuenta.</li><li>Revisa quién es el sujeto pasivo, la residencia habitual y el plazo.</li><li>Conserva contrato, justificante de pago, permiso de circulación, ficha técnica y valoración.</li></ul><div class="itp-links">' + (op === 'compraventa' && $('itp-residencia').value === 'andalucia' ? '<a href="https://www.juntadeandalucia.es/organismos/atrian/areas/valoracion-bienes/medios-transporte.html" target="_blank" rel="noopener">Valoración oficial ATRIAN</a><a href="https://www.juntadeandalucia.es/organismos/atrian/areas/informacion-tributaria/impuestos/transmisiones-actos/transmision-medios-transporte.html" target="_blank" rel="noopener">Modelo 621 y plazos de Andalucía</a>' : (sourceUrl ? '<a href="' + sourceUrl + '" target="_blank" rel="noopener">Normativa oficial de la comunidad seleccionada</a>' : '')) + '</div>';
        result.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } catch (error) {
        result.textContent = error instanceof Error ? error.message : 'No se pudo calcular. Vuelve a iniciar sesión e inténtalo de nuevo.';
      } finally {
        button.disabled = false; button.textContent = 'Calcular y ver análisis fiscal';
      }
    });
    document.querySelectorAll('.itp-shell input,.itp-shell select').forEach(x=>{x.addEventListener('input',()=>{$('itp-resultado').style.display='none';});x.addEventListener('change',()=>{$('itp-resultado').style.display='none';});});
    $('itp-fecha-matricula').addEventListener('input',()=> $('itp-fecha-matricula').setCustomValidity(''));
    $('itp-fecha').addEventListener('input',()=> $('itp-fecha-matricula').setCustomValidity(''));
    $('itp-limpiar').addEventListener('click',()=>{document.querySelectorAll('.itp-shell input').forEach(x=>{if(x.type==='checkbox')x.checked=false;else x.value='';});document.querySelectorAll('.itp-shell select').forEach(x=>x.selectedIndex=0);$('itp-fecha').value='2026-12-10';$('itp-fecha-matricula').setCustomValidity('');$('itp-resultado').style.display='none';refreshVehicleMakes();});
  })();
