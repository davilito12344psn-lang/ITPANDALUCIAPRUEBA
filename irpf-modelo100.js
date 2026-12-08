// Formulario inicial Modelo 100. No calcula cuota tributaria hasta validar el motor por ejercicio.
(() => {
 const form=document.getElementById("modelo100-form");
 if(!form)return;
 const ids=["salario","especie","capital","alquileres","actividad","ganancias"];
 const money=n=>new Intl.NumberFormat("es-ES",{style:"currency",currency:"EUR"}).format(n);
 function update(){
  const total=ids.reduce((sum,id)=>sum+Math.max(0,Number(document.getElementById(id)?.value)||0),0);
  document.getElementById("resumen-ingresos").textContent=money(total);
  document.getElementById("resumen-texto").textContent="Suma informativa de los rendimientos positivos introducidos para el ejercicio "+document.getElementById("ejercicio").value+". No equivale a la base imponible ni tiene en cuenta compensaciones, exenciones o reglas fiscales.";
 }
 form.addEventListener("input",update);
 form.addEventListener("change",update);
 form.addEventListener("submit",e=>{e.preventDefault();update();});
 form.addEventListener("reset",()=>setTimeout(update,0));
 update();
})();