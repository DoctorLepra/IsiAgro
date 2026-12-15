# User Flow — Plataforma de Análisis de Suelos Cafeteros (Caldas)

---

## 1. Mapa General de Navegación (Arquitectura de Información)

El sistema estructura la experiencia en torno a **4 estados principales de navegación** y **1 bucle de resiliencia** ante fallos de IA, garantizando que el usuario nunca pierda datos capturados en campo.

```text
[0. Autenticación & Rol]
        │
        ▼
[1. Dashboard de Fincas (Caldas)] ◄────────────────────────┐
        │                                                  │
        ├──► (Menú Global) ──► [4. Vista Global de Reportes] ──┐
        │                                                  │   │
        ▼ (Seleccionar Finca)                              │   │
[2. Detalle de Finca & Lotes]                              │   │
        │                                                  │   │
        ├──► [2A. Formulario Nuevo Lote / Estudio]         │   │
        │           │                                      │   │
        │           ▼ (Guardar: Motor Cenicafe + Gemini)   │   │
        │    {¿API Gemini Responde?}                       │   │
        │      ├── SÍ ──► Guarda todo (OK)                 │   │
        │      └── NO ──► Guarda Cenicafe + Alerta IA      │   │
        │                 │                                │   │
        ▼                 ▼                                │   ▼
[3. Vista Ejecutiva del Estudio (Resultados + IA + PDF)] ◄─┴───┘
        │
        ├──► [Botón: Reintentar análisis con IA] (Si estado_ia == FALLIDO)
        ├──► [Botón: Descargar Reporte PDF]
        └──► [Enlaces Dinámicos de Compra de Fertilizantes]
```

---

## 2. Flujo Detallado Paso a Paso

### Estado 0: Acceso y Perfil Gamificado (`/login` | `/register`)
1. **Ingreso:** El usuario accede desde dispositivo móvil o escritorio.
2. **Decisión de Acceso:**
   * **Usuario Nuevo:** Completa `nombre`, `email`, `password` y selecciona su rol de gamificación (`Agricultor`, `Ingeniero Agrónomo` o `Estudiante`).
   * **Usuario Existente:** Ingresa credenciales y recibe su token de sesión (`JWT`).
3. **Transición:** Redirección automática al **Dashboard de Fincas** (`/fincas`).

---

### Estado 1: Vista General de Fincas (`/fincas`)
1. **Visualización:**
   * Cabecera con insignia de rol gamificado y contador de estudios realizados.
   * Listado en tarjetas responsivas de las fincas registradas por el usuario en **Caldas**.
   * Acceso directo en la barra de navegación hacia **Reportes Globales** (`/reportes`).
2. **Acciones Disponibles:**
   * **Crear Finca:** Abre modal/formulario con `nombre`, `departamento` (bloqueado en `Caldas`) y `municipio` (selector cerrado de los 27 municipios de Caldas).
   * **Editar / Eliminar Finca:** Actualiza metadatos o elimina la finca previa confirmación.
   * **Ingresar a Finca:** Al hacer clic en una tarjeta, transiciona al **Estado 2** (`/fincas/:fincaId`).

---

### Estado 2: Gestión de Lotes de la Finca (`/fincas/:fincaId`)
1. **Visualización:**
   * Encabezado contextual con nombre y municipio de la finca.
   * Historial de lotes evaluados con estado visual rápido (ej. *"Requiere Cal"*, *"Estudio Completo"*, *"IA Pendiente"*).
2. **Acciones Disponibles:**
   * **Eliminar Lote:** Borra un registro previo tras confirmación.
   * **Consultar Estudio Anterior:** Redirige al **Estado 3** (`/estudios/:loteId`).
   * **Crear Nuevo Lote / Estudio (`+ Nuevo Análisis`):** Despliega el formulario estructurado en dos bloques visuales limpios:
     * *Bloque A (Datos del Cultivo):* `nombreLote`, `codigoSica`, `codigoMuestra`, `fechaMuestreo`, `etapa`, `edadMeses`, `densidad`, `sombrio`, `textura`.
     * *Bloque B (Análisis de Laboratorio):* `ph`, `mo`, `p`, `k`, `mg`, `ca`, `al`, `s`.

---

### Estado 2A -> Estado 3: Ejecución Síncrona y Manejo de Errores
Al presionar **"Calcular y Guardar Estudio"**:

1. **Feedback Visual Inmediato:** Se activa un indicador de progreso (*spinner* bloqueante con mensaje: *"Calculando requerimientos Cenicafe y generando diagnóstico agronómico..."*).
2. **Procesamiento en Backend (Cascada Síncrona):**
   * **Paso 1 (Determinístico - Crítico):** Valida rangos, ejecuta fórmulas de Cenicafé y guarda `lote`, `resultado` y `resultado_aplicaciones` en MySQL.
   * **Paso 2 (Generativo - IA):** Envía los resultados calculados (solo lectura) a **Google Gemini 2.5 Flash**.
3. **Bifurcación de Salida:**
   * **Camino Feliz (HTTP 201 - Completo):** Both cálculo Cenicafe e interpretación IA finalizan con éxito. Redirige a `/estudios/:loteId` mostrando el 100% de la información.
   * **Camino de Contingencia / Fallback (HTTP 201/207 - IA Fallida):** Si la API de Gemini excede el tiempo límite (*timeout*) o devuelve error:
     * **No se pierden datos:** El estudio determinístico queda persistido.
     * **Notificación:** Redirige a `/estudios/:loteId` desplegando un *banner* de advertencia en la sección de IA: *"El cálculo agronómico Cenicafe se guardó correctamente, pero no fue posible conectar con el asistente de IA en este momento."*
     * **Acción de Recuperación:** Muestra el botón destacado **"Reintentar análisis con IA"**.

---

### Estado 3: Visualización Ejecutiva del Estudio (`/estudios/:loteId`)
Esta pantalla consolida toda la inteligencia agronómica en una lectura limpia y jerárquica:

1. **Sección 1 — Diagnóstico Químico Visual (Cenicafe 0–100):**
   * Tarjetas con barra de progreso y semáforo (`Muy Bajo` a `Muy Alto`) para `pH`, `MO`, `P`, `K`, `Mg`, `Ca`, `Al` y `S`.
2. **Sección 2 — Plan de Enmienda y Fertilización (Verdad Numérica):**
   * Alerta destacada si `requiereCal == true` indicando `dosisCal`, `unidadCal` y `recomendacionCal`.
   * Resumen de nutrientes requeridos ($\text{kg/ha}$ de $\text{N}$, $\text{P}_2\text{O}_5$, $\text{K}_2\text{O}$, $\text{MgO}$, $\text{S}$).
   * Alternativa de fertilizante compuesto (`gradoCompuesto` y `dosisCompuesto`).
   * Tabla fraccionada por épocas de aplicación (`ordenAplicacion`, `periodoNombre`, `fertUrea`, `fertDap`, `fertKcl`, `fertKieserita`).
3. **Sección 3 — Asesoría Inteligente y Enlaces de Compra (Gemini 2.5 Flash):**
   * *Si `estado_ia == COMPLETADO`:*
     * **Diagnóstico en Lenguaje Claro:** Explicación didáctica (`diagnostico_suelo`).
     * **Sugerencias Prácticas de Manejo:** Recomendaciones de aplicación (`sugerencias_manejo`).
     * **Alertas Agronómicas:** Advertencias críticas (`alertas_agronomicas`).
     * **Dónde Comprar Insumos:** Botones/enlaces externos generados dinámicamente para cotizar/comprar los fertilizantes calculados.
   * *Si `estado_ia == FALLIDO`:*
     * Panel de error controlado + botón **"Reintentar análisis con IA"** (ejecuta `POST /api/lotes/:loteId/reintentar-ia` y actualiza el bloque dinámicamente sin recargar toda la página).
4. **Acciones de Salida:**
   * **Descargar Reporte PDF:** Invoca `GET /api/reportes/:loteId/pdf` y descarga el documento ejecutivo consolidado.
   * **Volver:** Regresa a la finca o a la vista global de reportes según el origen de navegación.

---

### Estado 4: Vista Global de Reportes (`/reportes`)
1. **Propósito:** Permitir al usuario (especialmente Ingenieros Agrónomos o caficultores con múltiples predios) consultar todos sus estudios en un solo lugar sin filtrar previamente por finca.
2. **Visualización:**
   * Tabla/lista responsiva con buscador rápido por nombre de lote, finca, municipio de Caldas o fecha de muestreo.
   * Columnas clave: `Fecha`, `Finca`, `Municipio`, `Lote`, `Etapa`, `Estado IA`, y acciones rápidas (`Ver Estudio`, `PDF`).
3. **Navegación de Retorno:**
   * Al hacer clic en **"Ver Estudio"** sobre cualquier fila, el usuario navega directamente al **Estado 3** (`/estudios/:loteId`).