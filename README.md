# Backend Nest Ssr. Test

Repositorio para app de prueba técnica para el equipo de Conexa. Este readme lo escribí en español porque los requerimientos estaban en español.

Dejo puntos importantes:

- App pública en http://conexa.marcoscr.com.ar:3000
- Está todo hecho con Nest, trabaja mediante REST api, formato JSON.
- Se cumplen todos los requisitos especificados en la prueba.
- Si, usé IA para agilizar el desarrollo, en especial en el módulo de peliculas, el módulo de usuarios tiene más codigo escrito a mano (no me gustó como la IA creó los DTOs para los endpoints de login y register asi que refactoricé bastante).
- Desde el registro se puede enviar el rol `admin`, cualquier otro valor resultará en `usuario` (es decir, usuario común y corriente).

## Puntos adicionales

- Sumé docker al proyecto
- Swagger está integrado dentro del mismo repo, por lo que se actualiza automáticamente con los cambios de código. Se puede acceder desde el endpoint /docs (http://conexa.marcoscr.com.ar:3000/docs)

## Puntos a mejorar

Hay cosas por mejorar que no agregué por ser solo una demo técnica, pero queria dejarlos escritos acá igualmente:

- Agregar más seguridad, por ejemplo con Helmet Js.
- Agregar refresh token
- Agregar caché con Redis
- Agregar logs en caso de que fuese necesario
- Considerar un auto retry para las llamadas API externas
- Agregar HTTPS (no lo agregué porque reutilicé un servidor privado que ya tiene otra app corriendo en HTTPS)
- Readme en inglés?

##

Gracias por tomarse el tiempo de ver el repositorio :-)
