# La última señal
Abrir index.html. Pruebas con node routes.cjs. GitHub Pages publica la raíz de main.

## Configuración
Ejecutar 01.sql y 02.sql en orden una sola vez en un proyecto Supabase dedicado. Habilitar el acceso anónimo. En app.js usar solo la URL y la clave publicable. Los usuarios del juego no tienen lectura de las tablas. La sesión se crea en memoria al enviar y se reutiliza mientras esté vigente. La ruta se guarda localmente. La partida se asocia a la invitación. El ID de sesión no identifica a la persona.

## Invitación
Ejecutar en el editor privado y copiar el enlace una sola vez. No publicar los resultados.

    with k as materialized (select replace(gen_random_uuid()::text,'-','') as token),
    ins as (insert into public.invitaciones(huella) select sha256(convert_to(token,'UTF8')) from k returning id,vence)
    select id,vence,'https://marco-cisternas.github.io/brujula/?v=4#i='||token as enlace from ins,k;

Quien tenga el enlace puede enviar hasta 30 partidas por hora durante 90 días. Para revocarlo, poner activa en false en invitaciones. La modalidad prueba revierte la escritura. En expediciones, ruta usa índices desde cero en orden Bosque, Taller, Caleta, Observatorio y Archivo. Revisar y retirar registros y cuentas anónimas cuando dejen de ser necesarios. La eliminación del usuario elimina sus partidas.
