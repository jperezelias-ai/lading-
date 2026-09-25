/**
 * CREA, VIRALIZA y MONETIZA -- Inscripciones
 * Ceci Cerrone & Jose Perez Elias
 *
 * QUE HACE:
 *   1. Recibe el formulario de la landing y guarda una fila en la planilla
 *   2. Le manda a la persona un mail de confirmacion al instante
 *   3. Te manda a vos un aviso interno con los datos del nuevo registro
 *
 * INSTALACION (una sola vez, ver README.md):
 *   1. Crea una planilla nueva en Google Sheets
 *   2. Extensiones -> Apps Script
 *   3. Borra el contenido de Codigo.gs y pega TODO esto. Guarda
 *   4. Ejecuta PREPARAR_HOJA (acepta los permisos)
 *   5. Ejecuta TEST_MAIL y revisa tu casilla
 *   6. Implementar -> Nueva implementacion -> Aplicacion web
 *        Ejecutar como: Yo
 *        Quien tiene acceso: Cualquier persona
 *   7. Copia la URL que termina en /exec y pegala en BACKEND_URL de la landing
 *
 * Si despues cambias este codigo: Implementar -> Administrar implementaciones
 * -> lapiz -> Version: Nueva version -> Implementar. La URL /exec no cambia.
 */

// ====================== CONFIG ======================
var CONFIG = {
  // Vacio = usa la planilla donde esta pegado este script (lo recomendado).
  SHEET_ID:      '',
  HOJA_NOMBRE:   'Inscripciones',

  PROGRAMA:      'CREA, VIRALIZA y MONETIZA',
  INICIO_TEXTO:  '23 de julio',
  PAGO_LINK:     'https://paypal.me/CeciCerrone',
  WHATSAPP_CONTACTO: 'https://wa.me/5493513265643',

  REMITENTE:     'Ceci Cerrone & Jose Perez Elias',
  RESPONDER_A:   'hola@metodogaman.com',   // a donde llegan las respuestas de la gente
  AVISO_INTERNO: 'hola@metodogaman.com'    // quien recibe el aviso de cada registro ('' = no avisar)
};

// Misma paleta que la landing (negro + dorado)
var C = {
  fondo:   '#0B0B0C',
  tarjeta: '#1C1C1F',
  borde:   '#3a3325',
  dorado:  '#C9A24A',
  dorado2: '#E4C878',
  texto:   '#F7F5F1',
  suave:   '#A9A6A0'
};

var COLUMNAS = ['Fecha', 'Nombre', 'Email', 'WhatsApp', 'Pais', 'Instagram',
                'Origen', 'Mail confirmacion', 'Estado pago'];
// ====================================================


function PREPARAR_HOJA() {
  var hoja = getHoja_();
  hoja.getRange(1, 1, 1, COLUMNAS.length).setValues([COLUMNAS])
      .setFontWeight('bold').setBackground(C.dorado).setFontColor('#1a1407');
  hoja.setFrozenRows(1);
  hoja.getRange('D:D').setNumberFormat('@');   // WhatsApp como texto
  hoja.autoResizeColumns(1, COLUMNAS.length);
  Logger.log('Hoja "' + CONFIG.HOJA_NOMBRE + '" lista.');
}


// ====================== REGISTRO ======================

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var p = (e && e.parameter) ? e.parameter : {};

    // Anti-spam: los humanos nunca completan el campo oculto "web"
    if (p.web) return salida_({ ok: true });

    var nombre    = limpiar_(p.nombre);
    var email     = limpiar_(p.email).toLowerCase();
    var celular   = limpiar_(p.celular);
    var pais      = limpiar_(p.pais);
    var instagram = limpiar_(p.instagram);
    var origen    = limpiar_(p.origen);

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return salida_({ ok: false, error: 'email_invalido' });
    }

    lock.waitLock(20000);
    var hoja = getHoja_();
    var fila = hoja.getLastRow() + 1;
    hoja.getRange(fila, 1, 1, COLUMNAS.length).setValues([[
      new Date(), nombre, email, '', pais, instagram, origen, '', 'Pendiente'
    ]]);
    // Como texto: si no, Sheets lee el "+" del telefono como formula
    hoja.getRange(fila, 4).setNumberFormat('@').setValue(celular);
    SpreadsheetApp.flush();
    lock.releaseLock();

    var estado = 'Enviado';
    try {
      enviarConfirmacion_(nombre, email);
    } catch (errMail) {
      estado = 'Error: ' + errMail;
    }
    hoja.getRange(fila, 8).setValue(estado);

    if (CONFIG.AVISO_INTERNO) {
      MailApp.sendEmail({
        to: CONFIG.AVISO_INTERNO,
        subject: 'Nueva inscripcion: ' + nombre,
        body: 'Nueva inscripcion a ' + CONFIG.PROGRAMA + '\n\n' +
              'Nombre: ' + nombre + '\nEmail: ' + email +
              '\nWhatsApp: ' + celular + '\nPais: ' + pais +
              '\nInstagram: ' + (instagram || '-') +
              '\n\nPlanilla: ' + hoja.getParent().getUrl()
      });
    }
    return salida_({ ok: true });
  } catch (err) {
    return salida_({ ok: false, error: err.toString() });
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
}


function doGet() {
  return ContentService.createTextOutput('OK - Backend de inscripciones activo.');
}


// ====================== MAILS ======================

function enviarConfirmacion_(nombre, email) {
  var primerNombre = (nombre || '').split(' ')[0] || 'hola';
  var asunto = primerNombre + ', tu cupo en ' + CONFIG.PROGRAMA + ' est\u00e1 reservado';

  var html =
    '<p style="margin:0 0 16px;font-size:20px;color:' + C.dorado2 + ';font-weight:700">' +
      '\u00a1Hola ' + primerNombre + '!</p>' +
    '<p style="margin:0 0 14px">Ya recibimos tus datos y tu lugar en <b>' + CONFIG.PROGRAMA +
      '</b> qued\u00f3 reservado.</p>' +
    '<p style="margin:0 0 14px">Arrancamos el <b>' + CONFIG.INICIO_TEXTO + '</b>. Son 5 semanas ' +
      'para que dejes de publicar sin rumbo y conviertas tus redes en un sistema que vende.</p>' +
    '<p style="margin:0 0 22px">El \u00faltimo paso es completar el pago para asegurar el ' +
      '<b>precio de lanzamiento</b>. Los cupos a ese valor son limitados y cuando se completan ' +
      'el precio sube, sin excepciones.</p>' +
    boton_('Completar mi pago \u2192', CONFIG.PAGO_LINK) +
    '<p style="margin:22px 0 0;font-size:14px;color:' + C.suave + '">\u00bfTen\u00e9s dudas antes de pagar? ' +
      '<a href="' + CONFIG.WHATSAPP_CONTACTO + '" style="color:' + C.dorado2 + '">Escribinos por WhatsApp</a> ' +
      'y lo charlamos.</p>';

  MailApp.sendEmail({
    to: email,
    subject: asunto,
    name: CONFIG.REMITENTE,
    replyTo: CONFIG.RESPONDER_A,
    htmlBody: envoltorio_(html),
    body: aTexto_(html) + '\n\nPago: ' + CONFIG.PAGO_LINK
  });
}


function boton_(texto, url) {
  return '<table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 auto"><tr><td ' +
    'style="border-radius:999px;background:' + C.dorado + '">' +
    '<a href="' + url + '" style="display:inline-block;padding:15px 34px;font-weight:800;' +
    'font-size:16px;color:#1a1407;text-decoration:none;border-radius:999px">' + texto +
    '</a></td></tr></table>';
}


function envoltorio_(contenido) {
  return '' +
  '<div style="background:' + C.fondo + ';padding:32px 14px;font-family:Arial,Helvetica,sans-serif">' +
    '<div style="max-width:560px;margin:0 auto">' +
      '<p style="text-align:center;margin:0 0 18px;font-family:Georgia,serif;font-size:13px;' +
        'letter-spacing:3px;color:' + C.dorado2 + '">CREA, VIRALIZA y MONETIZA</p>' +
      '<div style="background:' + C.tarjeta + ';border:1px solid ' + C.borde + ';border-radius:18px;' +
        'padding:30px 26px;color:' + C.texto + ';font-size:15px;line-height:1.6">' +
        contenido +
        '<p style="margin:28px 0 0;padding-top:18px;border-top:1px solid ' + C.borde + ';' +
          'font-size:14px;color:' + C.suave + '">Nos vemos adentro,<br>' +
          '<b style="color:' + C.dorado2 + '">Ceci Cerrone &amp; Jos\u00e9 P\u00e9rez El\u00edas</b></p>' +
      '</div>' +
    '</div>' +
  '</div>';
}


// ====================== UTILIDADES ======================

function limpiar_(v) {
  return (v || '').toString().trim().slice(0, 200);
}

/** Version en texto plano, para los clientes que no muestran HTML. */
function aTexto_(html) {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function getHoja_() {
  var ss = CONFIG.SHEET_ID ? SpreadsheetApp.openById(CONFIG.SHEET_ID)
                           : SpreadsheetApp.getActiveSpreadsheet();
  var hoja = ss.getSheetByName(CONFIG.HOJA_NOMBRE);
  if (!hoja) hoja = ss.insertSheet(CONFIG.HOJA_NOMBRE);
  return hoja;
}

function salida_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}


/** Te manda el mail de confirmacion a vos para revisarlo antes de publicar. */
function TEST_MAIL() {
  enviarConfirmacion_('Jose Prueba', CONFIG.AVISO_INTERNO || Session.getActiveUser().getEmail());
  Logger.log('Mail de prueba enviado.');
}
