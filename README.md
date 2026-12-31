# Madlen

Juego para un viaje de una noche con cuatro amigos, saliendo de Madrid el sábado 16 de enero de 2027. Nadie elige nada: una glorieta decide la carretera y el resto (desayuno, destino, cama, comidas y planes) se desbloquea superando pruebas.

## Cómo funciona

- **Portada**: cuenta atrás. El viaje real solo se puede arrancar desde el 16 de enero, y el sorteo se hace en ese momento.
- **Juego**: 11 etapas, de la carretera a la vuelta. Un solo móvil, el del copiloto.
- **Organización** (clave `1601`): itinerarios de ejemplo explicados, modo prueba con partida aparte, nombres y conductores, gasto, y qué destinos y pruebas entran. La clave solo evita miradas; no es seguridad.

El azar sale de una semilla (`js/motor.js`), así que recargar no cambia el resultado. Las seis carreteras pesan igual; dentro de cada una, los destinos con fiesta de San Antón llevan papeletas extra y los de más de tres horas, alguna menos.

## Archivos

| Archivo | Qué hay |
| --- | --- |
| `js/datos.js` | Destinos, pistas, misterios, pruebas, cartas. Lo normal es tocar solo este. |
| `js/motor.js` | Probabilidades, mazos, suerte y simulador |
| `js/almacen.js` | Guardado en el móvil y, como artefacto de Claude, en la base de datos compartida |
| `js/app.js`, `js/dibujos.js`, `estilo.css` | Pantallas |
| `sw.js` | Guarda la app en el móvil para jugar sin conexión |
| `fuentes/` | Overpass, con licencia OFL |

## GitHub Pages

Settings → Pages → Deploy from a branch, con la rama del proyecto y la carpeta `/ (root)`. Queda en `https://magrocm.github.io/madlen/`. En el móvil del copiloto hay que añadirla a la pantalla de inicio y abrirla una vez con conexión.

Antes de cada commit que cambie la app: `npm run sella`. Sin eso, los móviles que ya la tienen no se enteran (y `npm test` falla).

## Desarrollo

Sin dependencias ni compilación.

```
npm test     # datos, probabilidades y 3000 viajes simulados
npm start    # http://localhost:8080
```

Tiempos de conducción aproximados y sin tráfico. Fiestas según la tradición y ediciones anteriores: hay que confirmar programa y horarios con cada Ayuntamiento.
