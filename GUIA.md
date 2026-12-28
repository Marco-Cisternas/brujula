# Brújula · La última señal
Juego familiar de exploración. Cada partida permite probar combinaciones de recursos y comentar el diseño. Las elecciones dependen de las reglas y de la curiosidad del momento. No permiten inferir aptitudes ni recomendar carreras por sí solas.

Abrir index.html o servir el directorio con un servidor estático. Pruebas con node routes.cjs. GitHub Pages desde main, carpeta raíz.

## Envío opcional
Sin configuración funciona localmente. Se guarda la ruta en el navegador hasta terminar o borrar. El comentario queda en memoria. Cualquiera con acceso al perfil del navegador podría ver la ruta.

En un proyecto Supabase dedicado, desactivar altas abiertas, crear una cuenta de prueba y ejecutar 01.sql una vez. En el editor SQL, asignar rol solo al UUID de esa cuenta con la consulta siguiente tras sustituir el marcador.

    update auth.users set raw_app_meta_data = coalesce(raw_app_meta_data,'{}'::jsonb) || '{"brujula":"piloto"}'::jsonb where id = 'UUID_DE_PRUEBA';

En app.js completar url sin barra final y key con la clave PUBLICABLE. Nunca publicar claves secretas o credenciales. Probar que el usuario piloto puede insertar, que otros usuarios no pueden insertar y que ningún cliente puede leer filas. Consultar y eliminar partidas desde Table Editor. Ruta en orden de visita, índices desde cero según places en game.js. Borrar las entregas al terminar la revisión familiar.
