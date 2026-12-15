# Citas → Onnex

La web envía la cita con `crearOrden(datos)` en `src/lib/onnex.ts`.

- **No hay API de Onnex definida.** No se ha inventado ningún endpoint.
- **Modo demo** (`PUBLIC_ONNEX_DEMO=true` en `.env`): simula el envío, muestra "Modo demo"
  y escribe en la consola del navegador el JSON que se enviaría. No llega nada al taller.
  Para probar el error de envío en demo: añade `?onnex=fallo` a la URL.
- **Sin modo demo**: `crearOrden` devuelve error controlado; la web conserva los datos y ofrece llamar.

## Integración real (pendiente)
La web es estática. Para enviar a Onnex hace falta un endpoint propio en servidor (función
serverless o similar) que guarde las claves privadas de Onnex. Las claves nunca van al navegador.
`crearOrden` debe llamar a ese endpoint con el JSON de abajo.

## JSON
```json
{
  "origen": "web",
  "zona": "frenos",
  "sintomas": ["Chirrían al frenar"],
  "descripcion": "Desde hace una semana",
  "conducible": "si",
  "preferencia": { "fecha": "2026-12-18", "franja": "manana" },
  "cliente": { "nombre": "Ana", "movil": "612345678" },
  "vehiculo": { "matricula": "1234BCD", "marca": "Seat", "modelo": "Ibiza" },
  "privacidadAceptada": true,
  "creada": "2026-12-15T10:00:00.000Z"
}
```
- `zona`: `motor`, `frenos`, `suspension`, `escape`, `clima`, `neumaticos`, `mantenimiento`, `diagnosis`, `pre-itv`, `precompra` u `otro`.
- `conducible`: `si`, `no` o `no-se`.
- `franja`: `manana` o `tarde` (el sábado solo `manana`). Es una **preferencia**; el taller la confirma por teléfono.
- `marca`, `modelo` y `descripcion` son opcionales.
