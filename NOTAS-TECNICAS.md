# Notas técnicas

Para escribir rutinas nuevas, añadir ejercicios o cambiar la app. Si solo quieres usarla, basta con el [README](README.md).

Es una web estática: no usa librerías ni servidor. La rutina viaja escrita en el enlace, y la página la lee y la dibuja.

## Cómo se escribe una rutina

Lo normal es que la escriba una IA, con el texto que se copia en la página de inicio (`js/peticion.js`). A mano se hace igual.

Va detrás de la dirección de la web. Esta tiene dos bloques, uno de tres rondas con 60 segundos de descanso y otro de dos rondas con 45 segundos:

```
#Piernas-y-abdomen/Piernas-3x60:sentadilla=12,puente-gluteo=15/Abdomen-2x45:plancha=40s,abdominal=12-15=despacio
```

- Los ejercicios de un bloque se hacen seguidos. Al acabar la ronda se descansa y se vuelve al primero.
- Puede haber tantos bloques y ejercicios como haga falta. Las rondas van de 1 a 20 y el descanso, de 0 a 600 segundos.
- La cantidad puede ser repeticiones (`10`), un margen (`8-10`), todas las que se pueda (`max`), segundos (`40s`) o minutos (`1min`).
- Detrás puede ir una nota corta, con otro signo igual: `=10=6-kg`.
- No lleva espacios: se usan guiones.

Los ejercicios que hay se ven en la propia web, en `#ejercicios`. Su nombre para el enlace es el de su ficha, en `js/ejercicios/`.

## Añadir un ejercicio

1. Escribe su ficha en el archivo de su zona, dentro de `js/ejercicios/`. Lo más rápido es partir de uno parecido. Las posturas se dan en centímetros (x hacia delante, y hacia arriba, z hacia la derecha) y el resto del movimiento sale solo. Si es de aguantar y conviene enseñar cómo se llega, dale dos posturas y pon `aguanta: true`: con la cuenta en marcha el muñeco se queda quieto en la segunda.
2. Míralo en todas sus posturas en `http://localhost:8377/herramientas/hoja.html?ids=nombre-del-ejercicio&vistas=0,1`.
3. Pasa las pruebas: avisan si un pie atraviesa el suelo, si una mano no llega o si falta algún dato de la ficha.

La lista de la web y la que recibe la IA salen de estas fichas, así que no hay que tocarlas. Quien ya hubiera pegado el texto en su IA tiene que volver a copiarlo para que conozca el ejercicio nuevo.

## Trabajar en ella

Hace falta Node. Nada que instalar.

```bash
npm run servidor   # la abre en http://localhost:8377
npm run preparar   # después de cada cambio: actualiza lo que se guarda en el móvil
npm test
```

Lo que llega a la rama principal es lo que se publica.
