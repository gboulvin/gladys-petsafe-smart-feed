# Petsafe Smart Feed

Controle sus comederos automáticos PetSafe Smart Feed desde Gladys.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Petsafe Smart Feed** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor.

## Configuración

La integración solo funciona a través de la nube PetSafe (sin acceso local). No guarda su contraseña: necesita el **id de cliente Cognito** de la aplicación PetSafe y un **token de actualización** de su cuenta, que se obtienen una vez iniciando sesión en el servicio de autenticación de PetSafe (código por correo) con una herramienta Cognito. Rellene ambos campos, opcionalmente las porciones por comida (1 porción = 1/8 de taza) y el intervalo de actualización, y guarde. **Probar la conexión PetSafe** lo comprueba todo.

> Los puntos de acceso de la nube no están documentados por PetSafe: se escribieron a partir del cliente comunitario de la integración de Home Assistant, sin probarlos con una cuenta real. Informe de cualquier diferencia.

## Uso

Cada comedero de su cuenta se convierte en un dispositivo con un botón **Feed** (sirve las porciones configuradas), un interruptor **Slow feed** y un sensor **Food level** (el comedero solo indica lleno, bajo o vacío: 100 %, 25 % o 0 %).

## Escenas y paneles

- Disparador **Comida casi agotada**: se emite una vez cuando un comedero pasa de lleno a bajo o vacío (filtros: comedero, nivel).
- Acción **Alimentar a la mascota**: sirve una comida (comedero, porciones); salidas `dispensed` y `portions`.
- Acción **Actualizar los comederos**: vuelve a leer la nube; salida `feeders`.
- Widget **Comederos**: nivel de cada comedero y botón para alimentar (4 comederos como máximo).

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra un issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-petsafe-smart-feed/issues).
