# Technical Requirements Document (TRD) — Plataforma de Análisis de Suelos Cafeteros (Caldas)

---

## 1. Arquitectura del Sistema

El sistema adopta una arquitectura monolítica modular desacoplada por capas, optimizada para ejecución síncrona predecible, baja latencia y degradación elegante (*Graceful Degradation*) ante fallos externos.

### 1.1 Diagrama Lógico de Componentes
- **Capa de Presentación (Cliente Web):** MPA ligera construida con **HTML5 semántico**, **Bootstrap 5.3** (diseño *Mobile-First* 100% responsivo) y **JavaScript Vanilla (ES2023+)**. Consumo de API REST vía `fetch` con manejo de estados de carga y reintentos.
- **Capa de Aplicación (Backend API):** Servidor **Node.js (LTS)** con **Express.js**. Arquitectura en 4 subcapas:
  1. `Controllers / Routes`: Enrutamiento REST, autenticación JWT y validación estricta de esquemas de entrada.
  2. `Deterministic Engine (Cenicafe Core)`: Módulo puro (sin efectos secundarios ni dependencias externas) que ejecuta las ecuaciones lineales por tramos, matrices $F_{DS}$, cálculo de enmiendas y estequiometría de fertilizantes.
  3. `AI Orchestrator Service`: Servicio encargado de construir el *prompt* estructurado en modo solo lectura, invocar la API de **Google Gemini 2.5 Flash** (con herramienta de búsqueda dinámica / *Grounding* para enlaces de compra) y parsear la respuesta bajo un esquema JSON estricto.
  4. `Data Access Layer (Repositories)`: Consultas parametrizadas y manejo de transacciones ACID sobre MySQL.
- **Capa de Persistencia:** Base de datos relacional **MySQL 8.0+**.

---

## 2. Modelo de Datos Relacional (MySQL 8.0)

El esquema relacional garantiza integridad referencial mediante llaves foráneas (`ON DELETE CASCADE` controlado) y separa estrictamente la verdad numérica determinística de la capa generativa.

### 2.1 Definición de Tablas Core

#### Tabla 1: `usuarios`
Almacena credenciales y el perfil de gamificación.
- `id` (`INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`)
- `nombre` (`VARCHAR(120) NOT NULL`)
- `email` (`VARCHAR(150) NOT NULL UNIQUE`)
- `password_hash` (`VARCHAR(255) NOT NULL`)
- `rol` (`ENUM('AGRICULTOR', 'INGENIERO_AGRONOMO', 'ESTUDIANTE') NOT NULL`)
- `puntos_gamificacion` (`INT UNSIGNED DEFAULT 0`)
- `created_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`)

#### Tabla 2: `fincas`
Restringida geográficamente al departamento de Caldas.
- `id` (`INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`)
- `usuario_id` (`INT UNSIGNED NOT NULL`, FK $\rightarrow$ `usuarios.id`)
- `nombre` (`VARCHAR(150) NOT NULL`)
- `departamento` (`VARCHAR(50) NOT NULL DEFAULT 'Caldas'`, restricción `CHECK (departamento = 'Caldas')`)
- `municipio` (`VARCHAR(80) NOT NULL` — Validado contra catálogo oficial de los 27 municipios de Caldas)
- `created_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`)
- `updated_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`)

#### Tabla 3: `lotes`
Captura los parámetros agronómicos y los resultados fisicoquímicos de laboratorio.
- `id` (`INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`)
- `finca_id` (`INT UNSIGNED NOT NULL`, FK $\rightarrow$ `fincas.id`)
- `nombre_lote` (`VARCHAR(120) NOT NULL`)
- `codigo_sica` (`VARCHAR(50) NULL`)
- `codigo_muestra` (`VARCHAR(50) NOT NULL`)
- `fecha_muestreo` (`DATE NOT NULL`)
- `etapa` (`ENUM('CRECIMIENTO', 'ZOCA', 'PRODUCCION') NOT NULL`)
- `edad_meses` (`SMALLINT UNSIGNED NOT NULL`)
- `densidad` (`INT UNSIGNED NOT NULL` — plantas/ha)
- `sombrio` (`ENUM('LIBRE_EXPOSICION', 'SEMISOMBRIO', 'SOMBRIO') NOT NULL`)
- `textura` (`VARCHAR(50) NOT NULL`)
- `ph` (`DECIMAL(4,2) NOT NULL`)
- `mo` (`DECIMAL(5,2) NOT NULL` — $\%$)
- `p` (`DECIMAL(6,2) NOT NULL` — $\text{ppm}$)
- `k` (`DECIMAL(5,2) NOT NULL` — $\text{cmol/kg}$)
- `mg` (`DECIMAL(5,2) NOT NULL` — $\text{cmol/kg}$)
- `ca` (`DECIMAL(5,2) NOT NULL` — $\text{cmol/kg}$)
- `al` (`DECIMAL(5,2) NOT NULL` — $\text{cmol/kg}$)
- `s` (`DECIMAL(6,2) NOT NULL` — $\text{ppm}$)
- `created_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`)

#### Tabla 4: `resultados` (Fuente Única de Verdad Numérica)
Almacena los puntajes Cenicafe ($0$–$100$), enmiendas y totales nutricionales.
- `id` (`INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`)
- `lote_id` (`INT UNSIGNED NOT NULL UNIQUE`, FK $\rightarrow$ `lotes.id`)
- `score_ph`, `score_mo`, `score_p`, `score_k`, `score_mg`, `score_ca`, `score_al`, `score_s` (`DECIMAL(5,2) NOT NULL`)
- `nivel_ph`, `nivel_mo`, `nivel_p`, `nivel_k`, `nivel_mg`, `nivel_ca`, `nivel_al`, `nivel_s` (`ENUM('MUY_BAJO', 'BAJO', 'MEDIO', 'ALTO', 'MUY_ALTO') NOT NULL`)
- `requiere_cal` (`BOOLEAN NOT NULL DEFAULT FALSE`)
- `dosis_cal` (`DECIMAL(8,2) NOT NULL DEFAULT 0.00`)
- `unidad_cal` (`VARCHAR(20) NOT NULL DEFAULT 'kg/ha'`)
- `recomendacion_cal` (`TEXT NULL`)
- `total_n_kg_ha`, `total_p2o5_kg_ha`, `total_k2o_kg_ha`, `total_mgo_kg_ha`, `total_s_kg_ha` (`DECIMAL(8,2) NOT NULL`)
- `grado_compuesto` (`VARCHAR(30) NULL` — ej. `23-4-20-3` o `25-4-24`)
- `dosis_compuesto` (`DECIMAL(8,2) NULL`)
- `recomendacion_compuesto` (`TEXT NULL`)
- `notas_agronomicas` (`TEXT NULL`)
- `created_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP`)

#### Tabla 5: `resultado_aplicaciones`
Desglose fraccionado de fertilización por épocas.
- `id` (`INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`)
- `resultado_id` (`INT UNSIGNED NOT NULL`, FK $\rightarrow$ `resultados.id`)
- `orden_aplicacion` (`TINYINT UNSIGNED NOT NULL`)
- `periodo_nombre` (`VARCHAR(100) NOT NULL`)
- `unidad_medida` (`VARCHAR(20) NOT NULL` — ej. `g/planta` o `kg/ha`)
- `req_n`, `req_p2o5`, `req_k2o`, `req_mgo`, `req_s` (`DECIMAL(8,2) NOT NULL`)
- `fert_urea`, `fert_dap`, `fert_kcl`, `fert_kieserita` (`DECIMAL(8,2) NOT NULL`)

#### Tabla 6: `resultado_ia` (Capa Explicativa Desacoplada)
Almacena la salida generada por Google Gemini 2.5 Flash y el estado de ejecución.
- `id` (`INT UNSIGNED AUTO_INCREMENT PRIMARY KEY`)
- `lote_id` (`INT UNSIGNED NOT NULL UNIQUE`, FK $\rightarrow$ `lotes.id`)
- `estado_ia` (`ENUM('COMPLETADO', 'FALLIDO') NOT NULL`)
- `diagnostico_suelo` (`TEXT NULL`)
- `sugerencias_manejo` (`TEXT NULL`)
- `alertas_agronomicas` (`TEXT NULL`)
- `links_compra` (`JSON NULL` — Arreglo de objetos `{ "insumo": string, "titulo": string, "url": string, "proveedor": string }`)
- `error_mensaje` (`VARCHAR(255) NULL`)
- `updated_at` (`TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP`)

---

## 3. Especificación del Motor Determinístico (Cenicafe Core)

El módulo `siascafeEngine.js` operará de manera 100% determinística siguiendo esta secuencia:
1. **Normalización y Escala ($0$–$100$):** Aplicación de funciones lineales por tramos para cada parámetro químico ($pH, MO, P, K, Mg, Ca, Al, S$) y asignación de etiqueta categórica (`MUY_BAJO` a `MUY_ALTO`).
2. **Cálculo de Factor Densidad $\times$ Sombrío ($F_{DS}$):** Consulta en matriz bidimensional según rango de `densidad` y nivel de `sombrio`.
3. **Requerimientos Nutricionales Base:** Evaluación de tablas fijas según `etapa` (`CRECIMIENTO`, `ZOCA`, `PRODUCCION`) y punto de inflexión en `edad_meses = 24`, multiplicado por $F_{DS}$.
4. **Cálculo de Enmienda:** Evaluación de la matriz cruzada `ph` vs. `ca` para determinar `requiere_cal` y `dosis_cal` de Caliza dolomítica.
5. **Conversión Estequiométrica:**
   - **Fuentes Simples:** Cálculo de $\text{DAP}$ ($18\text{-}46\text{-}0$) basado en $\text{P}_2\text{O}_5$; cálculo de $\text{Urea}$ ($46\text{-}0\text{-}0$) descontando previamente el aporte de $\text{N}$ proveniente del $\text{DAP}$; cálculo de $\text{KCl}$ ($0\text{-}0\text{-}60$) y $\text{Kieserita}$ ($25\% \text{ MgO}$).
   - **Fuentes Compuestas:** Selección óptima entre grados cafeteros (`23-4-20-3` o `25-4-24`) y ajuste de balance.

---

## 4. Integración con Google Gemini 2.5 Flash y Resiliencia

### 4.1 Flujo Síncrono y Tolerancia a Fallos
Al recibir `POST /api/fincas/:fincaId/lotes`:
1. **Fase Transaccional (Crítica):** Se inicia una transacción en MySQL (`BEGIN`). Se inserta el registro en `lotes`, se ejecuta `siascafeEngine.js` en memoria ($< 5\text{ ms}$) y se persisten `resultados` y `resultado_aplicaciones`. Se ejecuta `COMMIT`.
2. **Fase Generativa (No Bloqueante):** Se invoca a `geminiService.generarAsesoria(lote, resultado, aplicaciones)` con un *timeout* estricto de **15 segundos**.
   - **Éxito:** Se inserta en `resultado_ia` con `estado_ia = 'COMPLETADO'` y se retorna HTTP `201 Created` con el paquete completo.
   - **Fallo / Timeout:** Se captura la excepción, se registra en `resultado_ia` con `estado_ia = 'FALLIDO'` y `error_mensaje`, y se retorna HTTP `201 Created` (o `207 Multi-Status`) adjuntando los datos determinísticos intactos más el indicador `ia_status: 'FALLIDO'`.
3. **Endpoint de Reintento:** `POST /api/lotes/:loteId/reintentar-ia` lee los datos ya guardados en MySQL, vuelve a invocar a Gemini 2.5 Flash y actualiza la fila en `resultado_ia` mediante `UPSERT`.

### 4.2 Contrato de Prompt y Búsqueda Dinámica
- **System Instruction (Guardrail):** *"Eres un asistente agronómico experto en caficultura en Caldas, Colombia. Recibirás los resultados exactos calculados por el motor Cenicafe. Tienes ESTRICTAMENTE PROHIBIDO modificar, recalcular o sugerir dosis en kg/ha o g/planta diferentes a las proporcionadas en el JSON de entrada. Tu función es explicar el diagnóstico en lenguaje claro, emitir alertas operativas y proveer enlaces dinámicos verificados para adquirir los fertilizantes exactos recomendados."*
- **Grounding / Búsqueda Dinámica:** Habilitación de la herramienta de búsqueda web (*Google Search Grounding*) en la llamada a Gemini 2.5 Flash filtrada a distribuidores de insumos agrícolas en Colombia/Caldas para poblar el arreglo JSON `links_compra`.
- **Structured Outputs:** Uso de `responseSchema` en la API de Gemini para garantizar una salida JSON determinística con las llaves exactas: `diagnostico_suelo`, `sugerencias_manejo`, `alertas_agronomicas` y `links_compra`.

---

## 5. Contratos de API REST (Endpoints Principales)

| Método | Endpoint | Descripción | Seguridad |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Registro de usuario con selección de rol gamificado. | Público (Rate Limited) |
| `POST` | `/api/auth/login` | Autenticación y emisión de token JWT. | Público (Rate Limited) |
| `GET` | `/api/fincas` | Lista todas las fincas del usuario autenticado. | JWT Bearer |
| `POST` | `/api/fincas` | Crea una finca validando municipio de Caldas. | JWT Bearer |
| `PUT / DELETE` | `/api/fincas/:id` | Edita o elimina una finca propia. | JWT Bearer + Ownership |
| `GET` | `/api/fincas/:fincaId/lotes` | Lista lotes y estado de estudios de una finca. | JWT Bearer + Ownership |
| `POST` | `/api/fincas/:fincaId/lotes` | Crea lote, ejecuta motor Cenicafe + Gemini síncrono. | JWT Bearer + Ownership |
| `GET` | `/api/lotes/:loteId/estudio` | Obtiene detalle completo (`lote` + `resultado` + `aplicaciones` + `ia`). | JWT Bearer + Ownership |
| `POST` | `/api/lotes/:loteId/reintentar-ia` | Re-ejecuta únicamente la capa de IA para un lote existente. | JWT Bearer + Ownership |
| `GET` | `/api/reportes` | Lista global de todos los estudios del usuario (sin filtro de finca). | JWT Bearer |
| `GET` | `/api/reportes/:loteId/pdf` | Genera y descarga el reporte ejecutivo en formato PDF. | JWT Bearer + Ownership |

---

## 6. Seguridad por Diseño (Security-by-Design)

1. **Control de Acceso y Propiedad (IDOR Prevention):** Middleware obligatorio que verifica que `finca.usuario_id === req.user.id` en cada operación de lectura, escritura o descarga de PDF.
2. **Validación Estricta de Dominio:** Uso de librerías de validación (ej. `Joi` o `Zod`) para acotar rangos físicos reales (ej. $pH \in [2.5, 9.5]$, $MO \ge 0$, `municipio` perteneciente al arreglo estático de los 27 municipios de Caldas).
3. **Mitigación de Prompt Injection:** Los campos de texto libre (`nombre_lote`, `codigo_sica`, `textura`) se sanitizan eliminando caracteres de control y se encapsulan dentro de bloques de datos delimitados en el *prompt*, nunca concatenados como instrucciones del sistema.
4. **Protección de Secretos y Red:** La `GEMINI_API_KEY` reside exclusivamente en variables de entorno del servidor (`.env`), nunca expuesta al cliente web. Implementación de `Helmet`, `CORS` restrictivo y `express-rate-limit` sobre las rutas de autenticación e invocación de IA.
5. **Generación Segura de PDF:** Generación en servidor mediante **PDFKit** (sin renderizado de HTML arbitrario no sanitizado, eliminando vectores SSRF/XSS en motores Headless).