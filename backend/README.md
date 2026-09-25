# Conectar el formulario con Google Sheets + mail

Lleva unos 10 minutos y se hace una sola vez.

## 1. Crear la planilla y pegar el código

1. Entrá a [sheets.new](https://sheets.new) y ponele un nombre, por ejemplo *Inscripciones CVM*.
2. Menú **Extensiones → Apps Script**.
3. Borrá lo que aparece en `Código.gs` y pegá todo el contenido de [`Codigo.gs`](./Codigo.gs).
4. Revisá el bloque `CONFIG` de arriba: fecha de inicio, link de pago y los mails `RESPONDER_A` y `AVISO_INTERNO`. Guardá con el ícono de diskette.

## 2. Preparar la hoja y probar el mail

1. En el selector de funciones de arriba elegí **PREPARAR_HOJA** y tocá **Ejecutar**.
   Google te va a pedir permisos: *Revisar permisos → tu cuenta → Configuración avanzada → Ir a (no seguro) → Permitir*. Es normal porque el script es tuyo.
2. Elegí **TEST_MAIL** → **Ejecutar**. Te tiene que llegar el mail de confirmación a `AVISO_INTERNO`.

## 3. Publicarlo como aplicación web

1. **Implementar → Nueva implementación**.
2. En el engranaje elegí **Aplicación web**.
3. *Ejecutar como:* **Yo** · *Quién tiene acceso:* **Cualquier persona**.
4. **Implementar** y copiá la URL que termina en `/exec`.

## 4. Pegar la URL en la landing

En `crea-viraliza-monetiza-argentina_3.html`, buscá esta línea (casi al final):

```js
var BACKEND_URL = "PEGA_ACA_LA_URL_EXEC_DE_APPS_SCRIPT";
```

y reemplazá el texto entre comillas por tu URL `/exec`.

## Qué pasa cuando alguien se inscribe

1. Se guarda una fila en la hoja **Inscripciones**: fecha, nombre, email, WhatsApp, país, Instagram, página de origen, estado del mail y estado del pago.
2. La persona recibe al instante un mail de confirmación con el botón de pago.
3. Vos recibís un aviso con sus datos y el link a la planilla.
4. En la landing aparece el mensaje de "cupo reservado" con los botones de pago.

La columna **Estado pago** arranca en *Pendiente*. La podés ir actualizando a mano para hacer el seguimiento.

## Tené en cuenta

- **El formulario no funciona si abrís el HTML desde tu compu** (`file:///`). Probalo desde la URL publicada, en Netlify o donde lo subas.
- **Si cambiás el código del `.gs`**, entrá en *Implementar → Administrar implementaciones → lápiz → Versión: Nueva versión → Implementar*. La URL `/exec` sigue siendo la misma.
- **Límite de Gmail:** una cuenta gratuita manda unos 100 mails por día. Cada inscripción usa 2 (el de la persona y tu aviso), o sea unas 50 inscripciones diarias. Con Google Workspace el límite sube a 1.500. Si esperás mucho volumen, poné `AVISO_INTERNO: ''` y así cada inscripción usa un solo mail.
