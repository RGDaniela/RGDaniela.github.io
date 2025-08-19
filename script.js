// Mostrar/ocultar sección de configuración de pesos
const btnTogglePesos = document.getElementById('btnTogglePesos');
const seccionPesos = document.getElementById('seccionPesos');

btnTogglePesos.addEventListener('click', () => {
  seccionPesos.classList.toggle('oculto');
});

// Guardar pesos personalizados por vacante
const guardarPesosBtn = document.getElementById('guardarPesos');
guardarPesosBtn.addEventListener('click', () => {
  const vacante = document.getElementById("vacanteConfig").value;
  const experiencia = parseInt(document.getElementById("pesoExperiencia").value);
  const tecnicas = parseInt(document.getElementById("pesoTecnicas").value);
  const blandas = parseInt(document.getElementById("pesoBlandas").value);

  if (experiencia + tecnicas + blandas !== 100) {
    alert("La suma de los pesos debe ser 100%");
    return;
  }

  const pesos = { experiencia, tecnicas, blandas };
  const todos = JSON.parse(localStorage.getItem("pesosVacantes")) || {};
  todos[vacante] = pesos;
  localStorage.setItem("pesosVacantes", JSON.stringify(todos));
  alert("Pesos guardados correctamente para " + vacante);
  seccionPesos.classList.add("oculto");
});

// Lista de candidatos y almacenamiento local
const form = document.getElementById('formCandidato');
const listaCandidatos = document.getElementById('listaCandidatos');
const filtroVacante = document.getElementById('filtroVacante');
const btnEliminarTodos = document.getElementById('btnEliminarTodos');

let candidatos = JSON.parse(localStorage.getItem('candidatos')) || [];

function guardarLocal() {
  localStorage.setItem('candidatos', JSON.stringify(candidatos));
}

function crearDetalleCandidato(candidato) {
  const div = document.createElement('div');
  div.classList.add('detalle-candidato');

  let html = `
    <p><strong>Vacante:</strong> ${candidato.vacante}</p>
    <p><strong>Experiencia:</strong> ${candidato.experiencia}</p>
    <p><strong>Habilidades técnicas:</strong> ${candidato.tecnicas}</p>
    <p><strong>Habilidades blandas:</strong> ${candidato.blandas}</p>
    <p><strong>Comentarios:</strong> ${candidato.comentarios || 'Ninguno'}</p>
  `;

  if (typeof candidato.puntaje !== 'undefined') {
    html += `<p><strong>Puntaje total:</strong> ${candidato.puntaje.toFixed(2)}</p>`;
  }

  div.innerHTML = html;
  return div;
}


function mostrarCandidatos() {
  listaCandidatos.innerHTML = '';

  let candidatosFiltrados = candidatos;
  if (filtroVacante.value !== 'todas') {
    candidatosFiltrados = candidatos.filter(c => c.vacante === filtroVacante.value);
  }

  candidatosFiltrados.forEach((candidato, idx) => {
    const divCandidato = document.createElement('div');
    divCandidato.classList.add('candidato');
    divCandidato.innerHTML = `
      <strong>${candidato.nombre}</strong> - ${candidato.email}
      <button class="btnMostrarDetalle">Detalles ▼</button>
    `;

    // Mostrar/ocultar detalles
    const btnDetalle = divCandidato.querySelector('.btnMostrarDetalle');
    btnDetalle.addEventListener('click', () => {
      const detalleExistente = divCandidato.querySelector('.detalle-candidato');
      if (detalleExistente) {
        detalleExistente.remove();
        btnDetalle.textContent = 'Detalles ▼';
      } else {
        const detalle = crearDetalleCandidato(candidato);
        divCandidato.appendChild(detalle);
        btnDetalle.textContent = 'Ocultar ▲';
      }
    });

    listaCandidatos.appendChild(divCandidato);
  });
}

function generarFeedback(candidato) {
  const puntaje = candidato.puntaje.toFixed(2);
  let mensaje = `<strong>${candidato.nombre}</strong>, tu puntaje es <strong>${puntaje}</strong>. `;

  if (candidato.puntaje >= 7.5) {
    mensaje += "¡Felicitaciones! Tu perfil es altamente compatible.";
  } else if (candidato.puntaje >= 5) {
    mensaje += "Tu perfil tiene compatibilidad parcial. Fortalece tus habilidades.";
  } else {
    mensaje += "Agradecemos tu interés. No cumples los requisitos mínimos.";
  }

  return mensaje;
}

function calcularPuntaje(candidato) {
  const pesosVacantes = JSON.parse(localStorage.getItem("pesosVacantes")) || {};
  const pesos = pesosVacantes[candidato.vacante] || { experiencia: 40, tecnicas: 40, blandas: 20 };

  const puntaje = (
    candidato.experiencia * pesos.experiencia +
    candidato.tecnicas * pesos.tecnicas +
    candidato.blandas * pesos.blandas
  ) / 100;

  return puntaje;
}

form.addEventListener('submit', e => {
  e.preventDefault();

  const nuevoCandidato = {
    nombre: form.nombre.value.trim(),
    email: form.email.value.trim(),
    vacante: form.vacante.value,
    experiencia: parseInt(form.experiencia.value),
    tecnicas: parseInt(form.tecnicas.value),
    blandas: parseInt(form.blandas.value),
    comentarios: form.comentarios.value.trim()
  };

  // Calcular puntaje
  nuevoCandidato.puntaje = calcularPuntaje(nuevoCandidato);

  candidatos.push(nuevoCandidato);
  guardarLocal();
  mostrarCandidatos();
  form.reset();
  seccionPesos.classList.add('oculto');

  // Mostrar retroalimentación
  const resultado = document.getElementById("resultado");
  if (resultado) {
    resultado.innerHTML = generarFeedback(nuevoCandidato);
    resultado.classList.remove("oculto");
  }
});


filtroVacante.addEventListener('change', mostrarCandidatos);

btnEliminarTodos.addEventListener('click', () => {
  if (confirm('¿Seguro que quieres eliminar todos los candidatos?')) {
    candidatos = [];
    guardarLocal();
    mostrarCandidatos();
  }
});

// Mostrar candidatos al cargar la página
mostrarCandidatos();
