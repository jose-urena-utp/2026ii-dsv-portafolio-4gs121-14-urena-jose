/* tabla.js — Tabla de servicios, filtros y panel «Mi plan».
   Práctica 4 · Paso 4.1. Casi todo se COPIA de tu presupuesto.js de la
   Práctica 3; la guía dice qué copiar en cada TODO y qué cambiar. */
import { formatearPrecio } from "./formato.js";
import * as plan from "./plan.js";

// TODO 4.1a Copia aquí las ocho referencias de la tabla, los filtros y el plan:
//   tablaServicios, sinResultados, filtroCategoria, filtroEspecie, buscar,
//   listaPlan, planVacio y totalPlan.
const tablaServicios = document.querySelector("#tabla-servicios");
const sinResultados = document.querySelector("#sin-resultados");
const filtroCategoria = document.querySelector("#filtro-categoria");
const filtroEspecie = document.querySelector("#filtro-especie");
const buscar = document.querySelector("#buscar");
const listaPlan = document.querySelector("#lista-plan");
const planVacio = document.querySelector("#plan-vacio");
const totalPlan = document.querySelector("#total-plan");

let servicios = []; // privado del módulo; lo llena usarServicios()

// TODO 4.1b Copia el cuerpo de estas funciones desde tu Práctica 3.
//   Cambios: en crearFila, plan.includes(...) pasa a ser plan.contiene(...);
//   en pintarPlan, plan.map(...) pasa a ser plan.listar().map(...).
function crearCelda(texto, clase) {
   const td = document.createElement("td");
   td.textContent = texto;
   if (clase) td.classList.add(clase);
   return td;
}

function crearFila(servicio) {
   const fila = document.createElement("tr");
   fila.dataset.codigo = servicio.codigo;
  
  // Cinco celdas de texto. Los precios pasan por formatearPrecio().
  // Si el precio es null, la celda debe tener la clase "no-aplica".

   fila.append (
      crearCelda(servicio.codigo),
      crearCelda(servicio.nombre, "nombre"),
      crearCelda(servicio.categoria, "categoria"),
      crearCelda(formatearPrecio(servicio.precioPerro), servicio.precioPerro === null ? "no-aplica" : ""),
      crearCelda(formatearPrecio(servicio.precioGato), servicio.precioGato === null ? "no-aplica" : ""),
   );

   // Sexta celda
   const boton = document.createElement("button");
   boton.type = "button";
   boton.dataset.codigo = servicio.codigo;
   const celdaBoton = document.createElement("td");
   celdaBoton.append(boton);
   fila.append(celdaBoton);

   // Ya esta en el plan
   if (plan.contiene(servicio.codigo)) {
      fila.classList.add("en-plan");
      boton.textContent = "En el plan";
      boton.disabled = true;
   } 
   else {
      boton.textContent = "Agregar";
   }
   return fila;
}

export function pintarTabla() {
   const filas = servicios.map(crearFila);
   tablaServicios.replaceChildren(...filas);
}

function llenarCategorias() {
   filtroCategoria.replaceChildren(filtroCategoria.options[0]);
   const categorias = [...new Set(servicios.map(s => s.categoria))];
   const opciones = categorias.map((categoria) => {
      const option = document.createElement("option");
      option.value = categoria;          // Lo que se lee con filtrarcategorias
      option.textContent = categoria;    // Lo que ve el usuario
      return option;
   });
   filtroCategoria.append(...opciones);
}

function precioSegunEspecie(servicio) {
   return filtroEspecie.value === "perro" ? servicio.precioPerro : servicio.precioGato;
}

export function pintarPlan() {
   // 1. De códigos a servicos completos
   const elegidos = plan.listar().map((codigo) => servicios.find((s) => s.codigo === codigo));
  
   // 2. De servicios a <li>
   const items = elegidos.map((servicio) => {
      const li = document.createElement("li");
      li.dataset.codigo = servicio.codigo;
    
      const precio = precioSegunEspecie(servicio);
      const texto = document.createElement("span");
      texto.textContent = precio === null
      ? `${servicio.nombre} · no aplica a esta especie` 
      : `${servicio.nombre} · ${formatearPrecio(precio)}`;
      if (precio === null) texto.classList.add("no-suma");

      const quitar = document.createElement("button");
      quitar.type = "button";
      quitar.textContent = "Quitar";
      li.append(texto, quitar);
      return li;
   });

   listaPlan.replaceChildren(...items);

   // 3. Aviso de plan vacío
   planVacio.hidden = elegidos.length > 0;

   // 4. Total
   const total = elegidos.reduce((suma, s) => suma + (precioSegunEspecie(s) ?? 0), 0);
   totalPlan.textContent = formatearPrecio(total);
}

// TODO 4.1c Funciones nuevas, para que solicitud.js lea el total y la especie.
export function totalTexto() {
   return totalPlan.textContent;
}

export function especie() {
   return filtroEspecie.value;
}

// TODO 4.1d usarServicios(lista): guarda la lista y pinta todo.
export function usarServicios(lista) {
   servicios = lista;      // La variable privada del modulo
   llenarCategorias();
   pintarTabla();
   pintarPlan();
}

// TODO 4.1e iniciarTabla(): los listeners de los filtros, los dos manejadores
//   delegados y la suscripción al plan.
export function iniciarTabla() {
   filtroCategoria.addEventListener("change", pintarTabla);
   buscar.addEventListener("input", pintarTabla);
   filtroEspecie.addEventListener("change", pintarPlan);

   tablaServicios.addEventListener("click", (event) => {
      const boton = event.target.closest("button[data-codigo]");
      if (boton) plan.agregar(boton.dataset.codigo);
   });

   listaPlan.addEventListener("click", (event) => {
      const boton = event.target.closest("button");
      if (boton) plan.quitar(boton.closest("li").dataset.codigo);
   });
   // Cada vez que el plan cambie, desde cualquier módulo, se repinta todo
   plan.alCambiar(() => { pintarTabla(); pintarPlan(); });
}
