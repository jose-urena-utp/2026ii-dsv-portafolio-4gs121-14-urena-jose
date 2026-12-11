/* solicitud.js — Formulario de solicitud con validación.
   Práctica 4 · Paso 4.2. Casi todo se COPIA de tu Práctica 3. */
import * as plan from "./plan.js";
import { totalTexto, especie } from "./tabla.js";

// TODO 4.2a Copia aquí las referencias del formulario:
//   formSolicitud, resumen, los cuatro campos y el arreglo campos.
const formSolicitud = document.querySelector("#form-solicitud");
const resumen = document.querySelector("#resumen");
const { dueno, correo, mascota, fecha} = formSolicitud.elements;
const campos = [dueno, correo, mascota, fecha];

// TODO 4.2b Copia el cuerpo de estas tres funciones (sin cambios).
function mensajePara(campo) {
   const v = campo.validity;
   if (v.valueMissing) return "Este campo es obligatorio.";
   if (v.typeMismatch) return "El correo no tiene un formato válido.";
   if (v.tooShort) return `Debe tener al menos ${campo.minLength} caracteres.`;
   if (v.customError) return campo.validationMessage;
   return "";
}

function mostrarError(campo) {
   document.querySelector(`#error-${campo.id}`).textContent = mensajePara(campo);
   campo.classList.toggle("invalido", !campo.validity.valid);
}

function revisarFecha() {
   fecha.setCustomValidity("");
   if (fecha.value) {
      const dia = new Date(`${fecha.value}T12:00`).getDay();
      if (dia === 0) {
         fecha.setCustomValidity("La clínica no atiende los domingos. Elige otro día.");
      }
   }

}

// TODO 4.2c Mueve DENTRO de esta función los dos listeners del formulario
//   ("input" y "submit"). Cambios: plan.length → plan.listar().length,
//   [...plan] → plan.listar(), filtroEspecie.value → especie(),
//   totalPlan.textContent → totalTexto().
export function iniciarSolicitud() {
   // TODO 4.5 Manejador "input" en formSolicitud: revisa el campo que cambió.
   formSolicitud.addEventListener("input", (event) => {
      if (event.target === fecha)  revisarFecha();       // La fecha tiene su regla propia
      mostrarError(event.target);
   });

   // TODO 4.6 Manejador "submit" en formSolicitud: valida, arma la solicitud y muestra el resumen.
   formSolicitud.addEventListener("submit", (event) => {
      event.preventDefault();

      // 1. Validar campos
      revisarFecha();
      campos.forEach(mostrarError);
      if (!formSolicitud.checkValidity()) {
         campos.find((c) => !c.validity.valid).focus();
         resumen.textContent = "Revisa los datos marcados.";
         return;
      }

      // 2. El plan no puede estar vacio
      if (plan.listar().length === 0) {
         resumen.textContent = "Agrega al menos un servicio a tu plan antes de enviar la solicitud.";
         return;
      }

      // 3. Armar solicitud
      const datos = Object.fromEntries(new FormData(formSolicitud));
      const solicitud = {...datos, 
         especie: especie(),
         servicios: plan.listar(),
         total: totalTexto(),
      };
      console.log("Solicitud enviada:", solicitud);

      resumen.textContent = 
        `Gracias, ${solicitud.dueno}. Recibimos la solicitud para ${solicitud.mascota}` + 
        `(${plan.length} servicio(s), ${solicitud.total}) para el ${solicitud.especie}.` + 
        `Te escribiremos al correo ${solicitud.correo}.`;
   });
}

// TODO 4.2d Exporta el botón de enviar, para que main.js lo deshabilite durante la carga:
export const botonEnviar = formSolicitud.querySelector("button");
