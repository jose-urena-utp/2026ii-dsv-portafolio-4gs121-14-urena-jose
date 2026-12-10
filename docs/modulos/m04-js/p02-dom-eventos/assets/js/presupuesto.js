/* =====================================================================
   presupuesto.js — Programa de la Práctica 2 (Módulo IV)
   Presupuesto interactivo con el DOM y eventos.
   Se carga después de servicios.js (ambos con defer): aquí ya existe
   el arreglo SERVICIOS y el árbol del DOM está completo.

   Cómo trabajar este archivo:
   - Completa los TODO en orden, con la guía abierta: cada TODO tiene
     en la guía su explicación, un ejemplo y una comprobación.
   - Las funciones ya están declaradas con su nombre y sus parámetros:
     solo escribe su cuerpo. No cambies los nombres.
   - No uses innerHTML.
   ===================================================================== */
"use strict";

// Función pura de la Práctica 1 (ya resuelta)
function formatearPrecio(valor) {
  if (valor === null) {
    return "no aplica";
  }
  return `B/. ${valor.toFixed(2)}`;
}

// =====================================================================
// PASO 1 · Referencias y tabla de servicios
// =====================================================================

// TODO 1.1 Guarda en constantes los elementos de la página.
//   Ejemplo (ya escrito): la primera referencia.
const tablaServicios = document.querySelector("#tabla-servicios");
//   Escribe las otras nueve, con estos nombres (la guía trae la tabla completa):
//   sinResultados, filtroCategoria, filtroEspecie, buscar,
//   listaPlan, planVacio, totalPlan, formSolicitud, resumen
const sinResultados = document.querySelector("#sin-resultados");
const filtroCategoria = document.querySelector("#filtro-categoria");
const filtroEspecie = document.querySelector("#filtro-especie");
const buscar = document.querySelector("#buscar");
const listaPlan = document.querySelector("#lista-plan");
const planVacio = document.querySelector("#plan-vacio");
const totalPlan = document.querySelector("#total-plan");
const formSolicitud = document.querySelector("#form-solicitud");
const resumen = document.querySelector("#resumen");


const plan = []; // códigos de los servicios elegidos, sin repetir. Ej.: ["VAC-01", "CON-01"]

// 1.2 Función auxiliar YA RESUELTA: crea una celda <td> con su texto.
//   crearCelda("VAC-01")                → <td>VAC-01</td>
//   crearCelda("no aplica", "no-aplica") → <td class="no-aplica">no aplica</td>
function crearCelda(texto, clase) {
  const td = document.createElement("td");
  td.textContent = texto;
  if (clase) td.classList.add(clase);
  return td;
}

// TODO 1.3 crearFila(servicio): devuelve UN <tr> para un servicio.
//   Usa crearCelda cinco veces y crea a mano la celda del botón.
//   Sigue el molde de la guía (Paso 1.3).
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
  if (plan.includes(servicio.codigo)) {
    fila.classList.add("en-plan");
    boton.textContent = "En el plan";
    boton.disabled = true;
  } 
  else {
    boton.textContent = "Agregar";
  }
  return fila;

}

// TODO 1.4 pintarTabla(): primera versión, sin filtros.
//   Convierte SERVICIOS en filas con map(crearFila) y colócalas con replaceChildren(...).
//   En el Paso 2.2 la completarás con los filtros.
function pintarTabla() {
  const filas = SERVICIOS.map(crearFila);
  tablaServicios.replaceChildren(...filas);
}

// =====================================================================
// PASO 2 · Filtros
// =====================================================================

// TODO 2.1 llenarCategorias(): una <option> por cada categoría distinta.
function llenarCategorias() {
  const categorias = [...new Set(SERVICIOS.map(s => s.categoria))];
  const opciones = categorias.map((categoria) => {
    const option = document.createElement("option");
    option.value = categoria;          // Lo que se lee con filtrarcategorias
    option.textContent = categoria;    // Lo que ve el usuario
    return option;
  });
  filtroCategoria.append(...opciones);
}

// TODO 2.2 Vuelve a pintarTabla() y agrégale los dos filtros (categoría y texto).
function pintarTabla() {
  const categoria = filtroCategoria.value;        // Todas
  const texto = buscar.value.trim().toLowerCase();       // Lo escrito, sin espacios y en minusculas

  const visibles = SERVICIOS.filter((s) => 
  (categoria === "todas" || s.categoria === categoria) &&
  s.nombre.toLowerCase().includes(texto));

  tablaServicios.replaceChildren(...visibles.map(crearFila));
  sinResultados.hidden = visibles.length > 0;        // Si no hay resultados.
}
// TODO 2.3 Escribe aquí los tres addEventListener de los filtros.
filtroCategoria.addEventListener("change", pintarTabla);
buscar.addEventListener("input", pintarTabla);
filtroEspecie.addEventListener("change", pintarPlan);