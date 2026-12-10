# Informe de quinta fase — recorridos de los botones y dependencias

**Fecha:** 10/12/2026  
**Página principal:** `empresa-desde-cero.html`  
**Dependencias examinadas solo en lectura:** `premium.html`, `presupuesto.html`.  
**No se han modificado archivos de esas páginas ni se ha desplegado nada.**

## 1. Hallazgos de navegación y conversión

### EMP-014 — El botón «Solicitar valoración» conduce a un formulario desactivado
- **Prioridad:** Media.
- **Origen:** simulador de `empresa-desde-cero.html`, enlace a `presupuesto.html`.
- **Evidencia:** el destino indica que el formulario está pendiente de activación, el atributo `data-privacy-ready` está en `false` y el botón de envío está deshabilitado. La propia página explica que no se enviará ni almacenará la consulta.
- **Impacto:** el usuario pulsa una llamada a la acción que promete solicitar valoración, pero no puede completar la solicitud. Puede generar frustración o pérdida de confianza.
- **Corrección propuesta dentro del alcance:** cambiar el texto de la llamada a la acción en la página de empresa para indicar claramente «Solicitud de valoración temporalmente no disponible» o sustituir el enlace por información de contacto verificada. No activar ni alterar el formulario compartido desde esta auditoría.
- **Estado:** Confirmado; depende de decisión de producto para el texto final.

### EMP-015 — El botón de Premium parece permitir continuar, pero la suscripción todavía no se puede contratar
- **Prioridad:** Baja.
- **Origen:** bloque de continuidad Premium en `empresa-desde-cero.html`, enlace a `premium.html#membership-shop`.
- **Evidencia:** el destino publica 40 €/mes como precio previsto, pero avisa expresamente de que la pasarela de pago todavía no está disponible y no se puede completar el pago desde la web. El checkout también informa de que no realiza cobros ni activa suscripciones.
- **Impacto:** la expresión «Continuar con Premium» puede interpretarse como una contratación disponible.
- **Corrección propuesta dentro del alcance:** ajustar el texto del enlace a «Consultar Premium (contratación próximamente)» o equivalente, manteniendo el destino informativo. No alterar la página Premium ni su flujo de pago.
- **Estado:** Confirmado; mejora de claridad.

## 2. Estado de las dependencias

| Destino | Resultado de lectura | Acción de auditoría |
|---|---|---|
| `presupuesto.html` | Formulario expresamente desactivado; no permite enviar consulta. | No modificar; advertir desde la página origen. |
| `premium.html` | Precio previsto 40 €/mes; pago no disponible. | No modificar; aclarar CTA en la página origen. |

## 3. Conclusión

Las dos llamadas a la acción llevan a destinos existentes, por lo que no son enlaces rotos. Sin embargo, su funcionalidad comercial está limitada por el estado de las páginas destino. La corrección debe limitarse a describir honestamente lo que el usuario puede hacer hoy, sin activar pagos ni formularios que están deliberadamente deshabilitados.

No se ha tocado ninguna página destino ni ningún archivo compartido.
