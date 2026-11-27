/* =========================================================
   Datos de la boda. Todo lo que cambie va aquí.

   La página lee este archivo al abrirse: nombres, fecha,
   horas, lugar, mapas y calendario salen de aquí.
   Lo único que NO lee son las etiquetas "og" de index.html
   (lo que muestra WhatsApp al compartir el enlace): si
   cambia la fecha o la hora, cámbialas también ahí.
   ========================================================= */
window.BODA = {
  novia: {
    nombre: 'Laura',
    apellidos: 'Contreras Sánchez'
  },
  novio: {
    nombre: 'Aarón Daniel',
    apellidos: 'Cortés Manzano'
  },
  // Iniciales del monograma.
  iniciales: ['L', 'A'],

  // Fecha y hora en horario de la Ciudad de México (UTC−6 todo el año).
  fecha: '2026-12-06',
  // OJO: los novios escribieron "viernes", pero el 6 de diciembre
  // de 2026 cae en domingo. Pendiente de confirmar con ellos.
  diaSemana: 'Viernes',
  ceremonia: '15:00',
  llegada: '14:30',
  // No sabemos a qué hora termina: el calendario reserva estas horas.
  duracionHoras: 4,
  zonaHoraria: 'America/Mexico_City',
  desfaseUTC: '-06:00',

  lugar: {
    nombre: 'Taquería La Brasílica',
    calle: 'Avenida Oceanía 166',
    colonia: 'Col. Romero Rubio',
    ciudad: 'Venustiano Carranza, 07969 CDMX'
  },
  // Coordenadas de Google Maps (27 de noviembre de 2026).
  mapa: {
    busqueda: 'Taquería La Brasílica, Av. Oceanía 166, Romero Rubio, Venustiano Carranza, 07969 Ciudad de México',
    lat: 19.44052,
    lng: -99.0957978
  }
};
