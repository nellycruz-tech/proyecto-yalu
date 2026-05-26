  # Documentación de Yalu - Frontend

  ## Cambios aplicados y observaciones

  ### 18/05/2026 - Configuración inicial del proyecto
  ### Primera ETAPA [1]

  #### 🚀 Tecnologías Base

  - **pnpm** 11.1.3 - Gestor de paquetes rápido y eficiente
  - **React** 19.2.6 - Biblioteca UI
  - **Vite** 8.0.13 - Build tool y dev server
  - **React Router DOM** 7.15.1 - Enrutamiento

  #### 🔐 Seguridad Implementada

  - **Firebase** 12.13.0 - Autenticación (Google Provider)
  - **dompurify** 3.4.3 - Sanitización HTML (prevención XSS)
  - **Variables de entorno** (.env) - Credenciales fuera del código
  - **hCaptcha** 2.0.2 - Protección contra bots

  #### 🛡️ Validación y Calidad de Código

  - **Prop Types** 15.8.1 - Validación de props en componentes
  - **ESLint** 10.4.0 - Linting JavaScript/React
  - **Prettier** 3.8.3 - Formateo automático
  - **React Error Boundary** 6.1.1 - Captura errores de renderizado
  - **Husky** 9.1.7 + lint-staged 17.0.5 - Git hooks pre-commit

  #### 🔄 Estado y Comunicación

  - **Axios** 1.16.1 - Cliente HTTP (con interceptors)
  - **Context API** (React) - Estado global (Auth, Carrito)

  #### 📦 Scripts Disponibles

  | Script         | Descripción                        |
  | -------------- | ---------------------------------- |
  | `pnpm dev`     | Inicia servidor de desarrollo Vite |
  | `pnpm build`   | Genera build de producción         |
  | `pnpm lint`    | Ejecuta ESLint con reporte         |
  | `pnpm format`  | Autoformato con Prettier           |
  | `pnpm preview` | Vista previa del build             |
  | `pnpm prepare` | Husky (automático post-install)    |

  #### ✅ Estado Actual

  - [x] Proyecto base creado con Vite + React
  - [x] Dependencias principales instaladas
  - [x] Variables de entorno configuradas y protegidas
  - [x] ESLint + Prettier configurados
  - [x] Husky + lint-staged listos para pre-commit

  ---

  ### 19/05/2026 - Localización Satelital y Persistencia de Sesión de Invitados
  ### SEGUNDA ETAPA [2]

  #### 🛰️ Motor de Localización Asistida por GPS

  - **Geolocalización Híbrida (Hardware + Red):** Migración del tracking basado en IP (propenso a falsos positivos por enrutamiento de centrales de red de ISPs a Lima/Trujillo) hacia la API nativa de `navigator.geolocation` del navegador.
  - **Fórmula Matemática del Haversine (`geoMath.js`):** Implementación offline del algoritmo matemático para calcular la distancia en línea recta sobre la curvatura terrestre entre el dispositivo del cliente y los centros de masa regionales. Evita costes y latencias de APIs comerciales (como Google Maps API).
  - **Indexación Geofenced (`ubigeo_coordenadas.json`):** Creación de un diccionario compacto de coordenadas maestras de referencia de los departamentos de Perú para emparejamientos instantáneos en el frontend.
  - **Optimización de Desempeño y Tolerancia a Fallos:** Configuración del hook `useGeoLocation` optimizado para entornos de desarrollo y PC de escritorio mediante parámetros híbridos:
    - `enableHighAccuracy: false` para evitar bucles infinitos en dispositivos sin chip GPS físico (triangulación rápida por nodos de red).
    - `timeout: 4000` (4 segundos de umbral) para mitigar el congelamiento del hilo principal de la UI.
    - `maximumAge: 60000` para aprovechamiento de memoria caché geográfica durante 1 minuto.

  #### 👤 Gestión de Usuarios No Autenticados (Guest Session Management)

  - **Patrón de Sesión Efímera (`guestManager.js`):** Implementación de un ciclo de vida automático para usuarios anónimos que visitan la plataforma.
  - **Identificadores Únicos y Nombres Clave:** Generación dinámica de IDs de sesión y nombres clave autogenerados para mejorar la trazabilidad en analíticas previas al checkout.
  - **Estructura de Datos de Ubicación:** Almacenamiento modular del estado geográfico del invitado estructurado por IDs jerárquicos: `departamentoId`, `provinciaId` y `distritoId`.
  - **Persistencia en LocalStorage:** Salvaguarda inmediata de las preferencias de localización e idioma de la sesión del invitado para evitar la pérdida de datos al recargar la página (F5).

  #### 🎛️ UI/UX del Encabezado (`HeaderRegionSelector.jsx`)

  - **Rediseño Arquitectónico del Header:** Reubicación estratégica del selector regional hacia la zona derecha superior (junto al carrito de compras) emulando flujos de conversión de E-commerce globales (AliExpress, Amazon) y centralización del componente de búsqueda principal.
  - **Selectores en Cascada Locales:** Renderizado condicional e indexación asíncrona de 3 niveles en cascada (Departamento ➔ Provincia ➔ Distrito) consumiendo archivos locales estructurados de Ubigeo Perú (`1_ubigeo_departamentos.json`, `2_ubigeo_provincias.json`, `3_ubigeo_distritos.json`).
  - **Sistema de Consola de Depuración (Debug Logs):** Inyección de bloques jerárquicos de logs con `console.group("🛰️ [YALÚ GPS DEBUG]")` para el monitoreo preciso del enlace satelital, coordenadas físicas capturadas y mapeos en tiempo real desde las DevTools.

  #### 🌐 Soporte Multiidioma (Internacionalización - i18n)

  - **Localización de Interfaz:** Inicialización y desacoplamiento de traducciones base estructuradas en archivos estáticos JSON bajo el estándar de códigos de idioma ISO 639-1 (Español `es`, Inglés `en`, Quechua `qu`, Aimara `ay`). la traduccion solo aplica a elementos del front, no datos extraidos mediante la api de los productos y otros recursos insertados nativamente en español
  - **Persistencia del Estado de Lenguaje:** Sincronización del selector de idioma del Header directamente con el gestor de estado temporal y persistencia en el dispositivo del cliente.

  #### ✅ Estado Actual

  - [x] Descarte de geolocalización por IP y despliegue del motor matemático Haversine por GPS
  - [x] Corrección de dependencias cruzadas e importaciones relativas de archivos de Ubigeo en Vite
  - [x] Controladores de ciclo de vida, persistencia y nombres clave de usuarios invitados en LocalStorage
  - [x] Modificación estética del Header: Centralización del buscador y alineación del Selector de Región al Carrito
  - [x] Integración de logs estructurados para trazabilidad y depuración satelital en consola

  ### 21/05/2026 - Gestión de Perfil de Usuario y Configuración de Cuenta
  ### SEGUNDA ETAPA [2.1]

  #### 🔐 Flujo de Autenticación y Sincronización

  - **Handshake Firebase-Django:** Implementación de `FirebaseLoginView` para recibir el token ID desde el frontend, validar credenciales con Firebase y sincronizar automáticamente el usuario en la base de datos local mediante `get_or_create`.
  - **Persistencia de Sesión Segura:** Configuración de interceptores en `api.js` para adjuntar automáticamente el token Bearer en cada petición autenticada hacia el backend.
  - **Delegación de Seguridad:** Eliminación de autenticación local tradicional, centralizando la validación de identidad mediante Firebase Authentication.
  - **Migración HTTP → HTTPS:** Actualización del entorno frontend (`pnpm`) para consumir servicios exclusivamente mediante conexiones seguras `https`, eliminando dependencias de endpoints `http`.

  #### ⚙️ Configuración y Edición de Perfil (Profile & Account)

  - **Formulario Reactivo (`ProfileForm.jsx`):** Implementación de re-render controlado mediante `key`, permitiendo inicialización limpia de datos sin depender de `useEffect`.
  - **PATCH Seguro en Backend:** Refactorización de `PerfilView` usando filtrado manual de campos permitidos (`datos_permitidos`) para evitar modificaciones no autorizadas desde el cliente.
  - **Normalización de UID:** Estandarización del uso de `firebase_uid` como identificador principal en operaciones de actualización y consultas relacionadas al usuario.
  - **Ajuste de Estructura Persistente:** Adecuación del esquema de datos del usuario para soportar nuevos atributos de perfil y mantener compatibilidad con Django Admin.

  #### 📍 Gestión de Direcciones y Escalabilidad

  - **Modelo Relacional de Direcciones:** Integración estructural del módulo de direcciones mediante relación `ForeignKey` enlazada al modelo `Usuario`.
  - **Validación Preventiva:** Inclusión de `perform_create()` para verificar la existencia del `uid` antes de registrar nuevas direcciones, evitando errores internos del servidor.
  - **Integridad de Datos:** Asociación correcta entre usuario autenticado y registros de dirección persistidos en backend.
  - **Compatibilidad Administrativa:** Los nuevos registros quedan disponibles para supervisión y mantenimiento desde el panel administrativo de Django.

  #### 🌐 Infraestructura y Despliegue Seguro

  - **Proxy Reverso con Nginx:** Configuración de `Nginx` como capa intermedia para servir tráfico seguro `HTTPS` hacia los contenedores Docker del backend Django.
  - **Backend Dockerizado:** Consolidación del servicio Django bajo contenedores, mejorando aislamiento, portabilidad y control del entorno.
  - **Canal Seguro End-to-End:** Comunicación protegida entre React → Nginx → Django mediante certificados SSL activos.

  #### 🛠️ Guía de Escalabilidad y Extensión

  - **Nuevos Campos de Perfil:** Flujo definido para extender modelo, serializer, vista y formulario sin afectar la arquitectura existente.
  - **Mantenimiento de Rutas:** Se recomienda conservar consistencia entre `urls.py`, `nginx.conf` y `api.js` para evitar errores de resolución o autenticación.
  - **Reutilización Modular:** `ProfileForm` y `AddressManager` preparados para soportar futuras ampliaciones funcionales.

  #### 📂 Mapeo de Archivos Clave para Mantenimiento

  | Archivo                            | Responsabilidad                                      |
  | ---------------------------------- | ---------------------------------------------------- |
  | `hooks/useUserSession.js`          | Gestión de sesión y sincronización Firebase + Django |
  | `services/api.js`                  | Configuración base, interceptores y consumo HTTPS    |
  | `pages/Settings/ProfileForm.jsx`   | Edición y actualización de perfil                    |
  | `pages/Settings/AddressDialog.jsx` | Registro y validación de nuevas direcciones          |
  | `usuarios/views.py`                | Lógica backend y control de actualización segura     |
  | `usuarios/models.py`               | Estructura persistente de usuario y relaciones       |
  | `nginx/nginx.conf`                 | Proxy HTTPS y enrutamiento seguro hacia Docker       |

  #### ✅ Estado Actual

  - [x] Sincronización estable entre Firebase Authentication y Django REST
  - [x] Actualización de perfil mediante método PATCH validado
  - [x] Corrección de errores 405 relacionados con rutas y métodos HTTP
  - [x] Registro funcional de direcciones con validación previa de UID
  - [x] Migración completa de HTTP a HTTPS en frontend y backend
  - [x] Despliegue seguro mediante Nginx + Docker operativo
  - [x] Arquitectura preparada para futuras extensiones del perfil de usuario

  ### 21/05/2026 - Sistema Integral de Autenticación y Registro (Auth Layer)
  ### SEGUNDA ETAPA [2.2]

  #### 🔐 Arquitectura de Autenticación (Firebase + Django)

  - **Delegación de Identidad:** Se implementó un esquema híbrido donde Firebase actúa como proveedor de identidad y Django como gestor de datos locales.
  - **Flujo de Autenticación:** El usuario ingresa desde `AuthForm.jsx`, Firebase valida las credenciales y retorna un `idToken`, el cual es enviado a Django mediante `loginFirebase` en `api.js`.
  - **Sincronización de Usuario:** El backend verifica el token con `firebase_admin.auth`, recupera o crea el registro local y responde con el perfil correspondiente.
  - **Seguridad en Frontend:** Se configuraron interceptores en `axios` para adjuntar automáticamente el JWT en el encabezado `Authorization: Bearer <token>`.

  #### 🏗️ Componentes Clave

  - **`AuthForm.jsx`:** Formulario unificado para login y registro.
  - **Validación de dominios:** Se aplica un filtro estricto mediante `PROVIDERS_ACEPTADOS` para evitar correos no válidos.
  - **UI Adaptativa:** Se usa un diseño expandible que alterna entre acceso rápido con Google y acceso tradicional con correo y contraseña.
  - **Manejo de errores:** Las respuestas de Firebase se traducen dinámicamente mediante el sistema i18n.
  - **`firebase.js`:** Configuración centralizada del SDK de Firebase v12, incluyendo `GoogleAuthProvider` y `Analytics`.

  #### 🚀 Estrategia de Escalabilidad

  - **Nuevos métodos de acceso:** Para agregar otros proveedores, solo se requiere configurar el provider en `firebase.js` y agregar el botón correspondiente en `AuthForm.jsx`.
  - **Escalabilidad del usuario:** El uso de `get_or_create` permite sincronizar automáticamente usuarios entre Firebase y la base local.
  - **Extensión de datos:** Si se agregan nuevos campos al registro, basta con actualizar los valores por defecto en `FirebaseLoginView`.

  #### 📂 Mapeo de Archivos para Mantenimiento

  | Archivo                                    | Responsabilidad                                         |
  | ------------------------------------------ | ------------------------------------------------------- |
  | `components/Auth/AuthForm.jsx`             | Lógica de formularios y conexión con SDK de Firebase    |
  | `config/firebase.js`                       | Inicialización de Firebase Auth y proveedores           |
  | `pages/LoginPage.jsx` / `RegisterPage.jsx` | Controladores de ruta y redirección tras éxito          |
  | `services/api.js`                          | Sincronización del token Firebase con el backend Django |

  #### ✅ Estado Actual

  - [x] Login y registro funcional con email/contraseña y Google
  - [x] Validación de dominios y seguridad en formulario
  - [x] Sincronización transparente de usuario entre Firebase y Django
  - [x] Gestión de sesiones efímera para invitados vs. usuarios registrados

  ### 22/05/2026 - Sistema Integral de Búsqueda Dinámica (Live Search & Autocomplete)
  ### TERCERA ETAPA [2.3]

  #### 🔍 Motor de Búsqueda Asíncrona (Frontend)

  - **Implementación de Debounce Dinámico:** Refactorización del `Header.jsx` utilizando `useEffect` con `setTimeout (800ms)` para desacoplar la escritura del usuario de la petición a la API, optimizando el consumo de red.
  - **Arquitectura de "Mega Menu" de Búsqueda:** Creación de un layout en grid de `2 columnas (grid-cols-[200px_1fr])` en el dropdown del buscador, separando lógicamente las sugerencias (izquierda) de los resultados visuales (derecha).
  - **Consumo Inteligente:** Integración de `Promise.all` para disparar simultáneamente la búsqueda de productos y la consulta de palabras clave sugeridas, mejorando la latencia percibida.
  - **UI/UX:** Implementación de tarjetas compactas estilo "Flowbite" con diseño `1:1`, asegurando que toda el área de la tarjeta sea un enlace directo al detalle del producto.
  - **Estado de Carga:** Inyección de componente de carga (`"Pera mijo..."`) con animación de giro para mejorar el feedback visual durante el procesamiento de queries.

  ---

  #### 🧠 Inteligencia de Búsqueda y Persistencia (Backend - Django/Postgres)

  - **Modelo de Trazabilidad:** Creación de `TerminoBusqueda` en `catalogo/models.py` para almacenar, contabilizar y fechar las consultas realizadas por los usuarios.
  - **Indexación Avanzada (Trigramas):** Activación de la extensión `pg_trgm` en PostgreSQL y creación de un `GinIndex` con `gin_trgm_ops` en el modelo, permitiendo búsquedas de similitud (_fuzzy search_) de alta velocidad.
  - **Lógica de Validación Inteligente:** Modificación del `ProductoViewSet.list()` para filtrar "basura":
    - **Validación de relevancia:** Solo se registran términos de `≥ 3 caracteres`.
    - **Validación de existencia:** Solo se almacenan términos que retornan resultados reales de productos (`count > 0`).
    - **Exclusión de rutas:** Ignora rutas internas del sistema (`sugerencias_`).
  - **Endpoint de Autocompletado:** Creación de la acción `sugerir_busquedas` basada en `TrigramSimilarity`, permitiendo que el buscador sugiera términos similares a medida que el usuario escribe, incluso con errores ortográficos.

  ---

  #### 📂 Mapeo de Archivos Clave para Mantenimiento

  | Archivo                  | Responsabilidad                                                                  |
  | ------------------------ | -------------------------------------------------------------------------------- |
  | `src/layouts/Header.jsx` | Lógica de debounce, estado de sugerencias y renderizado de Mega Menu             |
  | `src/services/api.js`    | Exportación de funciones `buscarProductos` y consumo de endpoints de sugerencias |
  | `catalogo/models.py`     | Definición de `TerminoBusqueda` e índices GIN para Postgres                      |
  | `catalogo/views.py`      | Lógica de filtrado con `Q`, guardado de términos y `TrigramSimilarity`           |

  ---

  #### ✅ Estado Actual

  - [x] Buscador con tiempo de espera (_debounce_) implementado y funcional
  - [x] Interfaz de sugerencias con columnas divididas (tendencias vs resultados)
  - [x] Backend optimizado con Postgres Trigrams para tolerancia a _typos_
  - [x] Registro selectivo de búsquedas (solo términos con resultados válidos)
  - [x] UI adaptativa, clicable al 100% y con feedback de carga

  ### 22/05/2026 - BACKEND [CAMBIOS EN RENDERIZADO Y CARGA DE IMÁGENES]
  ### TERCERA ETAPA [2.4]

  #### 📸 Arquitectura de Optimización y Procesamiento Asíncrono

  - **Conversión de Formatos a WebP:** Implementación de un flujo de optimización que convierte automáticamente cualquier subida (`JPG`, `PNG`) al formato `WebP`, garantizando una reducción drástica en el peso de los archivos (reducción promedio de `2MB` a `< 100KB`) manteniendo la fidelidad visual.
  - **Soporte para Stickers Animados:** Lógica especial para detectar archivos `GIF`, convirtiéndolos mediante `Pillow` a `WebP Animado`. Esto emula el comportamiento de stickers de WhatsApp, manteniendo la animación con un peso optimizado y fluido.
  - **Procesamiento en Segundo Plano (Asincronismo):** Implementación de la librería `Huey` con `SqliteHuey` para delegar la pesada carga de procesamiento de imágenes a un proceso worker (`run_huey`). Esto libera al hilo principal de Django, permitiendo que el administrador reciba una respuesta `200 OK` instantánea mientras la imagen se optimiza en segundo plano.
  - **Sistema a Prueba de Fallos (Deadlock Resolution):** Optimización del método `save()` del modelo `ImagenProducto`. Se eliminó la recursividad de guardados y se introdujo la validación de archivos mediante la verificación de extensiones, evitando bloqueos (_deadlocks_) en la base de datos de `PostgreSQL` durante operaciones concurrentes en el Admin.

  ---

  #### 🛠️ Configuración y Stack de Procesamiento

  - **Pillow (`v12.2.0`):** Motor principal de manipulación gráfica, configurado con `method=6` y `quality=60-75` para un balance perfecto entre compresión y calidad.
  - **Huey (`v2.5.0`):** Implementación del bus de tareas asíncronas para gestionar el flujo de optimización.
  - **Modifacion "yml" de Docker:** Configuración del comando de ejecución del contenedor backend para inicializar el consumidor de Huey junto al servidor Django:
    `python manage.py run_huey & python manage.py runserver ...`
  - **Persistencia y Volúmenes:** Ajuste de los volúmenes en `docker-compose.yml` para asegurar la persistencia de la carpeta `media/` y los archivos de configuración de tareas.

  ---

  #### 📂 Mapeo de Archivos Clave para Mantenimiento

  | Archivo              | Responsabilidad                                                           |
  | -------------------- | ------------------------------------------------------------------------- |
  | `core/utils.py`      | Contiene la función `@task()` de Huey y el motor de optimización (Pillow) |
  | `catalogo/models.py` | Lógica de disparo de tareas asíncronas mediante `save()` del modelo       |
  | `config/settings.py` | Configuración del motor Huey y exclusión de dependencias obsoletas        |
  | `docker-compose.yml` | Configuración del comando de arranque (`run_huey`)                        |
  | `requirements.txt`   | Inclusión de `huey==2.5.0` para el sistema de tareas                      |

  ---

  #### ✅ Estado Actual

  - [x] Optimización automática: todo archivo subido se convierte a `WebP` automáticamente.
  - [x] Gestión de GIFs: animaciones preservadas pero optimizadas como `WebP Animado`.
  - [x] Cero bloqueos: el backend responde inmediatamente, el usuario no espera el procesamiento.
  - [x] Estabilidad de base de datos: eliminación de _deadlocks_ en `catalogo_imagenproducto`.
  - [x] Sincronización: worker (`Huey`) corriendo en segundo plano dentro del contenedor backend.

  ---

  **Nota:** Se recomienda mantener monitoreados los logs (`docker logs -f yalu-backend`) tras despliegues para verificar el correcto consumo de tareas por parte de `Huey`.

  22/05/2026 - Integración de Pasarela de Pagos (Culqi)CUARTA ETAPA [3.0]💳 Arquitectura de Pagos (Sandbox Integration)Registro: Activación exitosa en el Ecosistema Culqi (Modo Integración) tras validación de credenciales.Seguridad: Implementación de API Keys de prueba (pk*test*... / sk*test*...) utilizando variables de entorno protegidas para el entorno de desarrollo.Infraestructura: Acceso al CulqiPanel para monitoreo de tokens, cargos y gestión de configuración de Sandbox.🛠️ Implementación Técnica (Frontend)Checkout: Estructuración de la capa de servicios para interactuar con la librería JS de Culqi, permitiendo la tokenización de tarjetas de prueba.Persistencia: Configuración del flujo de pago optimizado para entornos locales (localhost:5173), evitando bloqueos de seguridad y manteniendo el flujo de desarrollo fluido.Escalabilidad: Arquitectura preparada para la implementación de webhooks asíncronos en el backend para la confirmación de pagos y actualización del estado del pedido en base de datos.📂 Mapeo de Archivos Clave para MantenimientoArchivoResponsabilidad.envAlmacenamiento de API Keys de pruebasrc/services/culqiService.jsLógica de inicialización del Checkout y tokenizacióncomponents/Checkout/PaymentForm.jsxIntegración del componente de interfaz de pagos

  ### 22/05/2026 - Integración de Pasarela de Pagos Culqi
  ### CUARTA ETAPA [3.0]

  #### 💳 Arquitectura de Pagos (Sandbox)

  - **Registro Culqi:** Activación en modo Integración con credenciales de prueba (`pk_test_` / `sk_test_`).
  - **Variables de entorno protegidas:** `VITE_CULQI_PUBLIC_KEY` en frontend, `CULQI_SECRET_KEY` en backend.
  - **Corrección de API Culqi v4:** Migración de `new window.CulqiCheckout()` (incorrecto) a `window.Culqi.settings()` + `window.Culqi.open()` (API oficial).
  - **Callback obligatorio:** Implementación de `window.culqi()` en `useCulqi.js` para capturar el token generado por Culqi tras completar el formulario.

  #### 🛠️ Implementación Frontend

  - **`useCulqi.js` refactorizado:** Hook con carga dinámica del script, `publicKey`, callback `window.culqi` y función `openCheckout(amount)`.
  - **`PaymentForm.jsx` reescrito:** Consume `useCulqi`, maneja estados `procesando`/`exito`/`error`, limpia carrito tras pago exitoso via evento `yalu:carrito-sync`.
  - **`api.js`:** Función `procesarPagoCulqi(token, total, items)` apunta a `/api/ventas/pagos/procesar/`.

  #### 🛠️ Implementación Backend

  - **`ProcesarPagoCulqiView`:** Nueva vista en `ventas/views.py` que recibe el token, llama a `https://api.culqi.com/v2/charges` y actualiza estado del `Pago` y `Pedido` en BD.
  - **`ventas/urls.py`:** Ruta `pagos/procesar/` registrada.
  - **`config/settings.py`:** Variable `CULQI_SECRET_KEY` cargada desde `.env`.
  - **`.env` backend:** `CULQI_SECRET_KEY=sk_test_...` agregado.

  #### 📂 Mapeo de Archivos

  | Archivo                                   | Responsabilidad                               |
  | ----------------------------------------- | --------------------------------------------- |
  | `src/hooks/useCulqi.js`                   | Ciclo de vida script Culqi + callback token   |
  | `src/components/Checkout/PaymentForm.jsx` | UI de pago + estados + limpieza carrito       |
  | `src/services/api.js`                     | `procesarPagoCulqi` hacia backend             |
  | `ventas/views.py`                         | `ProcesarPagoCulqiView` — cargo real en Culqi |
  | `ventas/urls.py`                          | Ruta `pagos/procesar/`                        |
  | `config/settings.py`                      | Variable `CULQI_SECRET_KEY`                   |
  | `.env` (backend)                          | Credencial secreta Culqi                      |

  #### ✅ Estado Actual

  - [x] Modal de Culqi abre correctamente con monto real del carrito
  - [x] Token generado por Culqi capturado via `window.culqi()`
  - [x] Cargo procesado en backend contra API Culqi Sandbox
  - [x] Estado de Pago y Pedido actualizado en BD tras pago exitoso
  - [x] Carrito limpiado automáticamente tras pago exitoso
  - [x] Tarjeta de prueba `4111 1111 1111 1111` validada y funcional

  ---

  ### 22/05/2026 - Carrito: Botón Agregar en Cards y Notificación Toast
  ### CUARTA ETAPA [3.1]

  #### 🛒 Botón "Agregar al Carrito" en ProductCard

  - **`ProductCard.jsx` refactorizado:** Botón "Agregar" directo en cada card sin navegar al detalle del producto.
  - **`stopPropagation`:** El click del botón no propaga al `<Link>` padre, evitando navegación involuntaria.
  - **Helper `agregarAlCarrito`:** Función local pura que gestiona `localStorage` — suma cantidad si el producto ya existe, lo agrega si no.
  - **Feedback visual en botón:** Estado `agregado` muestra "✓" con borde verde durante 1.5s tras agregar.
  - **Estilo outline:** Botón con `border border-red-600 text-red-600` sin relleno para no sobrecargar la card visualmente.

  #### 🔔 Sistema de Toast de Notificación

  - **`Toast` component interno:** Notificación flotante centrada en la parte inferior de la pantalla.
  - **Animación suave:** `opacity` + `translateY` con `transition-all duration-300`.
  - **Auto-dismiss:** Desaparece automáticamente a los 2.5 segundos.
  - **Mensaje dinámico:** Muestra el nombre del producto agregado en color `text-red-400`.

  #### 📊 CartCount en Header sincronizado

  - **`App.jsx`:** Estado `cartCount` calculado desde `localStorage` con `calcularCartCount()`.
  - **Sincronización reactiva:** Listener de `yalu:carrito-sync` actualiza `cartCount` en tiempo real.
  - **Propagación:** `cartCount` pasado como prop a `MainLayout` → `Header` para mostrar badge actualizado.

  #### 📂 Mapeo de Archivos

  | Archivo                          | Responsabilidad                                   |
  | -------------------------------- | ------------------------------------------------- |
  | `src/components/ProductCard.jsx` | Botón Agregar + Toast + helper localStorage       |
  | `src/App.jsx`                    | Estado `cartCount` + listener `yalu:carrito-sync` |

  #### ✅ Estado Actual

  - [x] Botón "Agregar" visible en todas las cards de productos
  - [x] Click en botón no navega al detalle del producto
  - [x] Toast de confirmación visible tras agregar al carrito
  - [x] Badge del carrito en Header actualizado en tiempo real
  - [x] Productos duplicados suman cantidad correctamente

  ---

  ### 22/05/2026 - Fix Backend: Filtros de Precio y TrigramSimilarity
  ### CUARTA ETAPA [3.2]

  #### 🔧 Correcciones en `catalogo/views.py`

  - **Fix crítico `TrigramSimilarity`:** Import `from django.contrib.postgres.search import TrigramSimilarity` faltante que causaba `NameError` en el endpoint `sugerir_busquedas`. Corregido.
  - **Filtros de precio por rango:** `precio_min` y `precio_max` agregados al `ProductoFilter` usando `lookup_expr='gte'` y `lookup_expr='lte'`. El frontend ya los enviaba pero el backend los ignoraba silenciosamente.

  #### 🔧 Mejora en `catalogo/serializers.py`

  - **Campo `slug` dinámico en `CategoriaSerializer`:** Generado desde `nombre` via `SerializerMethodField` usando `unicodedata` + `re`. Ejemplo: `"Útiles Escolares"` → `"utiles-escolares"`. Permite que `CategoryBar` y `ProductCard` usen un identificador limpio sin espacios ni tildes.

  #### 📂 Mapeo de Archivos

  | Archivo                   | Responsabilidad                                                    |
  | ------------------------- | ------------------------------------------------------------------ |
  | `catalogo/views.py`       | Fix import `TrigramSimilarity` + filtros `precio_min`/`precio_max` |
  | `catalogo/serializers.py` | Campo `slug` calculado en `CategoriaSerializer`                    |

  #### ✅ Estado Actual

  - [x] `sugerir_busquedas` funcional sin `NameError`
  - [x] Filtro de precio mínimo y máximo conectado correctamente al backend
  - [x] Slug de categoría generado dinámicamente sin migraciones
  - [x] Backend reconstruido y verificado sin errores en Docker

  ### 23/05/2026 - Migración de Carrito (Angular a Svelte Web Component)
  ### CUARTA ETAPA [3.3]

  #### 🚀 Optimización Arquitectónica: Svelte como Micro-frontend

  - **Desacople de Angular:** Eliminación total del framework Angular (`@angular/core`, `zone.js`, etc.) del stack frontend, reduciendo el peso de la dependencia del carrito de `~1.7GB` a `~80KB` (bundle final).
  - **Adopción de Custom Elements (Web Components):** Implementación de la directiva `<svelte:options customElement="yalu-carrito" />`. El carrito ahora es una etiqueta HTML nativa del navegador, permitiendo su integración transparente en React sin dependencias cruzadas.
  - **Encapsulamiento con Shadow DOM:** El diseño CSS y la lógica del componente viven aislados dentro de un _Shadow Root_, garantizando que los estilos globales de React no afecten al carrito y viceversa.
  - **Persistencia y Compatibilidad:** Se mantuvo íntegro el esquema de datos en `localStorage` (`yalu_carrito`) y el bus de eventos (`yalu:carrito-sync`, `yalu:agregar-carrito`, `yalu:ir-checkout`), permitiendo una transición "a prueba de fallos" donde el usuario no pierde el estado de su compra.

  #### 🛠️ Implementación Técnica

  - **Bundle Único (`iife`):** Configuración de Vite para compilar el componente en un archivo auto-ejecutable (`carrito.iife.js`), eliminando la necesidad de gestionar _runtime_, _polyfills_ y _main_ separados como en la implementación de Angular.
  - **Optimización de Reactividad:** Migración de los `Getters` de Angular a la reactividad atómica de Svelte (`$: total = ...`), logrando una actualización de la interfaz mucho más fluida y con menor consumo de CPU.
  - **Integración Nativa:** El carrito se inyecta en el `public/index.html` de React mediante un único `<script>` en `defer`, mejorando el tiempo de carga del _First Contentful Paint_ (FCP).

  #### 📂 Mapeo de Archivos Clave para Mantenimiento

  | Archivo                                               | Responsabilidad                                                             |
  | ----------------------------------------------------- | --------------------------------------------------------------------------- |
  | `svelte-carrito/src/lib/Carrito.svelte`               | Lógica, Estilos y Template del Web Component (Fuente única de verdad)       |
  | `svelte-carrito/vite.config.ts`                       | Configuración de compilación a `iife` para exportación                      |
  | `Y-FrontReactV_1-0/public/mf-carrito/carrito.iife.js` | Archivo compilado de producción (Web Component)                             |
  | `Y-FrontReactV_1-0/public/index.html`                 | Punto de montaje donde React carga el script y la etiqueta `<yalu-carrito>` |

  #### ✅ Estado Actual

  - [x] Migración exitosa de framework: Angular → Svelte (Custom Element).
  - [x] Reducción masiva de peso en el despliegue del proyecto (Frontend mucho más ligero).
  - [x] Compatibilidad total con eventos existentes: El carrito sigue reaccionando a los disparadores desde React.
  - [x] Estilos encapsulados: El diseño (CSS) viaja dentro del componente, eliminando conflictos de clases.
  - [x] Persistencia garantizada: El usuario mantiene su sesión de carrito tras la actualización del motor.

  ---

  **Nota:** El proyecto de Svelte queda como una "micro-app" independiente. Para futuros cambios visuales o de lógica, editar directamente `Carrito.svelte` y ejecutar `pnpm build` para actualizar el archivo en la carpeta `public/mf-carrito/` de React.

  ### 23/05/2026 - Fix: Visibilidad del Carrito Svelte (Web Component)
  ### CUARTA ETAPA - FIX [3.3.1]

  #### 🐛 Bug Identificado: Carrito invisible pese a eventos correctos

  - **Síntoma:** Al hacer click en el ícono del carrito del Header, el drawer no se mostraba
    visualmente aunque el evento `yalu:abrir-carrito` llegaba correctamente al componente
    Svelte (verificado via consola: `yc-drawer--open` se aplicaba en el Shadow DOM).
  - **Diagnóstico:** La clase `yc-drawer--open` se activaba correctamente, el evento era
    recibido, pero el carrito permanecía invisible. El `getBoundingClientRect()` del drawer
    retornaba dimensiones normales (ancho ~400px), confirmando que el elemento existía y
    estaba renderizado pero siendo ocultado por CSS externo.

  #### 🔍 Causa Raíz: Regla CSS Global en `index.css`

  - **Regla conflictiva encontrada en `src/index.css`:**

  ```css
  yalu-carrito {
    display: none;
  }
  ```

  - **Motivo del conflicto:** Esta regla CSS global aplicaba `display: none` directamente
    sobre el elemento host `<yalu-carrito>`, anulando la declaración interna del Shadow DOM
    (`:host { display: block; }`). Las reglas externas al Shadow DOM tienen mayor precedencia
    sobre `:host` en el selector de especificidad del navegador.
  - **Por qué pasó desapercibido:** El Shadow DOM encapsula estilos internos pero el elemento
    host sigue siendo afectable desde el documento padre. La regla probablemente fue añadida
    en algún momento para ocultar el carrito durante la migración desde Angular y nunca fue
    retirada.

  #### ✅ Corrección Aplicada

  - **Archivo:** `Y-FrontReactV_1-0/src/index.css`
  - **Acción:** Eliminación de la regla `yalu-carrito { display: none; }`.
  - El componente Svelte ya gestiona su propia visibilidad mediante `:host { display: block; }`
    internamente, por lo que no se requiere ninguna regla externa de reemplazo.

  #### 📂 Mapeo del Archivo Corregido

  | Archivo         | Acción                                           |
  | --------------- | ------------------------------------------------ |
  | `src/index.css` | Eliminación de `yalu-carrito { display: none; }` |

  #### ✅ Estado Actual

  - [x] Carrito visible al hacer click en el ícono del Header.
  - [x] Overlay y drawer animados correctamente (slide-in desde la derecha).
  - [x] Evento `yalu:abrir-carrito` recibido y procesado sin intervención externa.
  - [x] Sin conflictos de estilos entre el CSS global de React/Tailwind y el Shadow DOM de Svelte.

  ### 23/05/2026 - Implementación del Sistema de Encargos (Galería de Inspiración)
  ### CUARTA ETAPA - NEW [3.3.2]

  #### 🖼️ Arquitectura de la Galería de Encargos
  - **Enfoque "Inspiracional":** Se implementó una nueva sección de "Encargos" para centralizar la exhibición de trabajos manuales (maquetas, gigantografías, microporoso, etc.), diferenciándolos del catálogo de productos estándar.
  - **Grid de Alta Eficiencia:** Implementación de un grid responsivo (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`) que maximiza el uso del espacio lateral en pantallas grandes, evitando el desperdicio de áreas vacías mediante un contenedor fluido (`w-full px-4 md:px-8 xl:px-12`).
  - **Tarjeta Interactiva (`TrabajoCard`):** Diseño de tarjeta optimizada de `570x300px` con disposición `flex-row` en escritorio. La tarjeta es un componente interactivo 100% clickeable, que redirecciona al usuario directamente al chat de WhatsApp con un mensaje pre-configurado para solicitar cotización.
  - **Optimización de Reactividad:** Eliminación de redundancias en el layout. Se corrigió el conflicto de anidación donde se cargaba `MainLayout` dos veces, unificando el enrutamiento para que el Header y Footer sean gestionados exclusivamente por el padre en `App.jsx`.

  #### 🛠️ Configuración Técnica
  - **Consumo de API:** Integración del endpoint `/api/trabajos/` mediante una nueva función `getTrabajos` en `api.js`.
  - **UI/UX:** Implementación de diseño con estados de carga (skeleton) para mejorar la percepción de velocidad mientras se fetch-ean las imágenes del portafolio.
  - **Mantenimiento:** Eliminación de dependencias innecesarias (limpieza de `React` en componentes donde no era requerido), solucionando las alertas de ESLint.

  #### 📂 Mapeo de Archivos Clave para Mantenimiento

  | Archivo                          | Responsabilidad                                                      |
  | -------------------------------- | -------------------------------------------------------------------- |
  | `src/pages/Encargos.jsx`         | Contenedor de la galería, lógica de carga de datos y layout de grid. |
  | `src/components/TrabajoCard.jsx` | Diseño de la tarjeta, enlace dinámico a WhatsApp y estados hover.    |
  | `src/services/api.js`            | Exportación de `getTrabajos` para consumo del backend Django.        |
  | `src/App.jsx`                    | Registro de ruta `/encargos` y corrección de anidación de layouts.   |
  | `src/layouts/Header.jsx`         | Inclusión del enlace de navegación hacia "Encargos".                 |
  | `trabajos/views.py`              | (Backend) Vista `ReadOnlyModelViewSet` para servir los trabajos.     |

  #### ✅ Estado Actual

  - [x] Vista "Encargos" operativa y disponible en el menú de navegación.
  - [x] Grid responsivo (1, 2, 3 columnas) con uso eficiente del espacio lateral.
  - [x] Integración exitosa con backend Django (Endpoint `/api/trabajos/`).
  - [x] Flujo de cotización directo vía WhatsApp funcional.
  - [x] Eliminación de duplicidad de layouts (Header/Footer único).
  - [x] Cero advertencias de ESLint en componentes nuevos.

  ---

  **Observación:** La nueva vista de Encargos está desacoplada de la lógica de carrito de compras, funcionando como un portal de servicios, lo cual es ideal para los requerimientos de la señora sobre la gestión de cotizaciones manuales fuera de la plataforma de ventas automatizadas.

  ### 24/05/2026 - Fix: Ajuste de Tamaños y Consistencia en la Top Bar del Header
  ### CUARTA ETAPA - FIX [3.3.3]
  #### 🐛 Bug/Detalle Identificado: Desproporción visual y falta de jerarquía en la barra superior
  - **Síntoma:** Tras las actualizaciones de rutas, los textos y enlaces de la barra superior
    ("Enviar a", "Inicio", "Catálogo", "Encargos", "Hola, ...") presentaban tamaños heterogéneos,
    lo que restaba impacto visual y dificultaba la lectura cómoda de las secciones críticas
    y el saludo personalizado.
  - **Diagnóstico:** Se identificó un desfase en las utilidades de tipografía de Tailwind CSS.
    La barra requería una transición controlada hacia una escala tipográfica superior (`text-base`),
    pero manteniendo una reducción armónica (`text-sm`) en caso de que el diseño final se percibiera
    demasiado robusto, garantizando que tanto los iconos SVG como los textos escalaran en perfecto
    equilibrio de píxeles.

  #### 🔍 Causa Raíz: Crecimiento Orgánico de Rutas y Menús
  - **Evolución del componente:** Con la adición de la nueva vista de **Encargos** y la integración
    del panel de **Configuración** en el menú desplegable del perfil de usuario, las clases CSS
    nativas heredaban tamaños pequeños heredados de maquetas previas. El saludo dinámico `"Hola, ..."`
    no compartía la misma línea de base ni peso visual que el selector de envíos regional.

  #### ✅ Corrección Aplicada

  - **Archivo:** `Y-FrontReactV_1-0/src/layouts/Header.jsx`
  - **Acción:**
    - Centralización del tamaño base de la Top Bar mediante clases globales coordinadas.
    - Estandarización de los `<Icon />` de navegación a una escala simétrica de `size={15}` (con
      guía de ajuste rápido a `size={14}`/`size={13}` mediante `text-sm` en la línea 139 para mitigar
      efectos toscos).
    - Homogeneización del saludo del usuario para forzar una visualización en bloque perfectamente
      pareja con el navbar.
    - Inclusión del nuevo dropdown de perfil con acceso directo al archivo de ruta `/configuracion`
      para usuarios autenticados.

  #### 📂 Mapeo del Archivo Corregido

  | Archivo                  | Acción                                                                                                |
  | ------------------------ | ----------------------------------------------------------------------------------------------------- |
  | `src/layouts/Header.jsx` | Rediseño de clases tipográficas en Top Bar, sincronización de iconos y soporte para `/configuracion`. |

  #### ✅ Estado Actual

  - [x] Enlaces de navegación ("Inicio", "Catálogo", "Encargos") legibles, grandes y con iconografía simétrica.
  - [x] Área de saludo ("Hola, [Usuario]") unificada y con el mismo peso visual que el resto del Header.
  - [x] Menú de perfil expandido con soporte nativo para la nueva vista de Configuración.
  - [x] Código limpio de fácil mantenimiento en la línea 139 para modular el tamaño de toda la barra superior en un solo cambio.

  ### 24/05/2026 - Refactorización: Transformación a Portafolio Relacional y Automatización de Enlaces
  ### CUARTA ETAPA - FIX/NUEVO #BACKEND #TRABAJOS-BACK [3.3.4]

  #### 🐛 Bug/Detalle Identificado: Estructura Inflexible, Enlaces Manuales y Desconexión de Datos

  - **Síntoma:** El módulo de Trabajos Manuales operaba bajo un esquema plano e inflexible. Los números y enlaces de WhatsApp se tenían que "quemar" (hardcodear) manualmente o se omitían, provocando excepciones de base de datos (`IntegrityError: null value in column "whatsapp_link" violates not-null constraint`) al intentar registrar nuevos proyectos desde el panel de administración.
  - **Diagnóstico:** Existía una desincronización entre la estructura de la base de datos PostgreSQL (que exigía la columna obligatoria `whatsapp_link`) y el código del modelo en Django que carecía de dicha propiedad. Además, el formulario del Admin exponía campos obsoletos y requería una transición hacia un diseño relacional centralizado.

  #### 🔍 Causa Raíz: Crecimiento Orgánico y Falta de Lógica Automatizada en el Backend

  - **Evolución del componente:** La gestión individualizada de datos impedía reutilizar la información del inventario real. El frontend se veía obligado a calcular y construir de forma precaria los enlaces de comunicación, sin contar con un formato estandarizado que incluyera códigos internacionales de país ni la codificación segura de caracteres especiales (como espacios o letras "ñ") para los mensajes personalizados de los trabajos.

  #### ✅ Corrección Aplicada

  - **Mapeo de Modelos Relacionales (`trabajos/models.py`):** - Creación del modelo `CategoriaTrabajo` para agrupar dinámicamente los proyectos ("Pancartas", "Reciclaje").
    - Creación del modelo `ContactoWhatsApp` para centralizar la gestión de múltiples líneas de atención (Ventas, Soporte, Reclamos) desde un único punto.
    - Vinculación de `TrabajoManual` mediante una relación `ManyToManyField` con el catálogo real de `Producto` para importar automáticamente sus detalles en los proyectos realizados.
  - **Lógica de Automatización de Enlaces:** Implementación de un método `save()` personalizado en `TrabajoManual` que limpia el string del teléfono, antepone de forma segura el código internacional de país (`51` para Perú), concatena dinámicamente el título del proyecto y codifica la cadena mediante `urllib.parse.quote` para inyectar un link listo para producción en el campo `whatsapp_link`.
  - **Rediseño del Panel de Administración (`trabajos/admin.py`):** Integración con la interfaz de `unfold.admin`. Se habilitó `filter_horizontal` para agilizar la asignación de productos y se expuso el link autogenerado como un campo seguro de solo lectura (`readonly_fields`).
  - **Ajuste en la Capa de API (`trabajos/serializers.py`):** Refactorización de `TrabajoManualSerializer` incluyendo el serializador anidado `ProductoResumidoSerializer` para servir la información detallada de los ítems relacionados y el enlace listo para su renderizado directo en el Front-End.

  #### 📂 Mapeo de Archivos Modificados para Mantenimiento

  | Archivo                   | Acción / Responsabilidad                                                                                                                                  |
  | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | `trabajos/models.py`      | Definición relacional de las entidades, ampliación del campo `whatsapp_link` a 1000 caracteres y sobreescritura de la lógica del método `save()`.         |
  | `trabajos/admin.py`       | Configuración visual de formularios, ordenamiento de campos expuestos, activación de filtros avanzados y protección de lectura para el enlace generado.   |
  | `trabajos/serializers.py` | Reestructuración de la salida JSON de la API, inyección de `ProductoResumidoSerializer` y exposición del nodo de comunicación dinámico hacia el frontend. |

  #### ✅ Estado Actual

  - [x] Excepciones de base de datos (`IntegrityError`) solucionadas de raíz.
  - [x] Lógica de generación automática de enlaces a WhatsApp (con código de país y mensaje dinámico seguro) operativa en el servidor.
  - [x] Panel Administrativo optimizado (eliminación de campos obsoletos de precios, usuarios y estados).
  - [x] Selector horizontal (`filter_horizontal`) funcional para la vinculación rápida de productos del catálogo.
  - [x] Serializadores de Django Rest Framework sincronizados para despachar la metadata completa al frontend.
  - [x] Sincronización de base de datos validada exitosamente mediante el proceso de migraciones de Django.

  ---

  **Observación:** Con este ajuste del lado del servidor, el backend asume toda la carga del procesamiento de strings y formateo de URLs. El Front-End ya no requiere procesar datos complejos; únicamente consume el nodo `whatsapp_link` directamente en el componente `TrabajoCard` o `EncargoDetalle`, garantizando consistencia absoluta en el flujo de cotizaciones.

  ### 24/05/2026 - FIX: Integridad de Base de Datos y Sistema de Comentarios Relacional
  ### CUARTA ETAPA - FIX/NUEVO #BACKEND #INTEGRITY-FIX [3.3.5]

#### 🐛 Bug/Detalle Identificado: Violación de Integridad en FK y Desconexión de Usuarios
- **Síntoma:** Error `IntegrityError` (violación de FK) y `403 Forbidden` al intentar publicar comentarios. La base de datos intentaba enlazar los comentarios a `auth.User` (modelo por defecto) en lugar de al modelo personalizado `usuarios.Usuario`. Además, el token de Firebase expiraba tras 1 hora sin mecanismo de refresco, invalidando las peticiones asíncronas.
- **Diagnóstico:** Incoherencia entre el `settings.AUTH_USER_MODEL` y la tabla real. El modelo `Comentario` no heredaba la capacidad de autenticación necesaria para que DRF (`Django Rest Framework`) lo reconociera como un usuario válido, resultando en `request.user` anónimo.

#### 🔍 Causa Raíz: Inconsistencia en la Capa de Identidad
- **Evolución:** La transición hacia un sistema de autenticación basado puramente en Firebase requería que el modelo `Usuario` expusiera explícitamente `is_authenticated` y `is_anonymous` como propiedades, para que DRF pudiera validar el token Bearer del interceptor de Axios sin depender de las tablas legacy de Django.

#### ✅ Corrección Aplicada
- **Backend - Auth Layer:** 
    - Implementación de `FirebaseAuthentication` personalizado que valida tokens ID de Firebase, extrae el `uid` y retorna el objeto `Usuario` local correspondiente.
    - Conversión de `Usuario` a modelo "DRF-ready" mediante propiedades `is_authenticated = True`.
- **Backend - Comentarios:** 
    - Migración forzada de tablas (`migrate --fake-initial`) para corregir las llaves foráneas (`FK`) de `Comentario` y `Valoracion` hacia `usuarios.Usuario`.
    - Refactorización de `ComentarioSerializer` para incluir campos dinámicos (`usuario_nombre`, `usuario_ubicacion` y `puntuacion`) calculados en tiempo de ejecución.
    - Implementación de `ComentarioImagen` con soporte para subida de múltiples archivos (`MultiPartParser`) y optimización automática a WebP.
- **Frontend - Sistema de Comentarios:**
    - `ComentariosSection.jsx` reconstruido: Interfaz moderna con integración de `StarRating`, selector de archivos (`FormData`), visor de imágenes (lightbox) y manejo de estados de carga (`enviando`).
    - **Interceptor API:** Actualización en `api.js` para manejo inteligente de `FormData` (auto-detección de boundary) y refresco de tokens mediante `auth.currentUser.getIdToken()`.
    - **UX:** Sistema de visualización de comentarios con "Leer más", fechas formateadas localmente (`es-PE`) y diseño responsive siguiendo el sistema de diseño de Yalú.

#### 📂 Mapeo de Archivos Modificados

| Archivo | Acción / Responsabilidad |
| :--- | :--- |
| `usuarios/models.py` | Inyección de propiedades `is_authenticated` para compatibilidad con DRF. |
| `comentarios/models.py` | Definición de FKs relacionales a `usuarios.Usuario` y modelo `ComentarioImagen`. |
| `comentarios/serializers.py` | Serialización anidada con `MethodField` para nombres, ubicaciones y estrellas. |
| `comentarios/views.py` | Lógica de `perform_create` con manejo de `MultiPartParser` y `update_or_create` de valoraciones. |
| `services/api.js` | Interceptor robusto: refresco automático de Firebase Token y manejo de `FormData`. |
| `components/ComentariosSection.jsx` | UI completa: Rating, carga de fotos, Lightbox y lógica de estado asíncrono. |

#### ✅ Estado Actual
- [x] **Integridad:** Errores de FK eliminados; autenticación Firebase-Django totalmente sincronizada.
- [x] **Persistencia:** Sistema de comentarios y valoraciones relacional operativo.
- [x] **UX:** Galería de imágenes en comentarios con vista ampliada (Lightbox) funcional.
- [x] **Performance:** Carga de imágenes optimizada y manejo de estados de usuario sin recargas de página.
- [x] **Seguridad:** Interceptor `axios` refresca el token automáticamente al expirar, eliminando cierres de sesión inesperados.


  ### 24/05/2026 - Implementación: Detalle de Encargos y Navegación Dinámica
  ### CUARTA ETAPA - NUEVO [4.0]

  #### 🖼️ Arquitectura de Detalle: Portafolio de Servicios

  - **Nuevo Componente `EncargoDetalle.jsx`:** Implementación de una vista dedicada para cada trabajo manual, permitiendo una experiencia de navegación inmersiva.
  - **Galería Interactiva:** Sistema de carrusel con estado `activeIndex`, soporte para navegación por teclado (Flechas `←` `→`) y cierre rápido con `ESC`.
  - **Visor de Imágenes (Modal):** Implementación de una capa de visualización ampliada (zoom nativo) para el análisis de detalle de los trabajos artesanales, optimizando la UX sin necesidad de plugins externos pesados.
  - **Estados de Carga:** Inyección de _skeleton loaders_ y estados de "Cargando..." con indicadores circulares personalizados, garantizando una transición fluida mientras se consultan las fotos desde el backend.

  #### 🔗 Integración y Navegación

  - **Conexión de Rutas:** Integración del nuevo componente en `App.jsx` mediante la ruta dinámica `/encargos/:id`.
  - **Evolución de `TrabajoCard`:** Refactorización del componente para utilizar `Link` de `react-router-dom` como contenedor raíz. Se implementó `e.stopPropagation()` en el botón de WhatsApp para evitar conflictos de navegación al cotizar.
  - **Estándar de Código:** Resolución de errores de linting (`no-unused-vars` y `no-undef`) mediante la limpieza de imports innecesarios en la capa de páginas, cumpliendo con las reglas de arquitectura limpia.

  #### 📂 Mapeo de Archivos Clave para Mantenimiento

  | Archivo                          | Responsabilidad                                                    |
  | -------------------------------- | ------------------------------------------------------------------ |
  | `src/pages/EncargoDetalle.jsx`   | Lógica de estado, galería, carrusel y visor modal                  |
  | `src/components/TrabajoCard.jsx` | Navegación interna y delegación de eventos al botón de WhatsApp    |
  | `src/App.jsx`                    | Registro de ruta dinámica y gestión de dependencias de componentes |
  | `src/services/api.js`            | Exportación del endpoint `getTrabajo(id)`                          |

  #### ✅ Estado Actual

  - [x] Navegación completa: Portafolio → Detalle → WhatsApp.1
  - [x] Visualización de galería de fotos optimizada y funcional en desktop/mobile.
  - [x] Sistema de navegación por teclado y mouse totalmente operativo.
  - [x] Cero advertencias de linting; arquitectura de rutas validada.
  - [x] Experiencia de usuario (UX) unificada con el resto de la plataforma.

  ---

  **Nota:** Con esta implementación, el portal de servicios "Encargos" queda al mismo nivel de madurez funcional que el "Catálogo de Productos". El flujo está listo para producción.



