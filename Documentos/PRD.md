# Product Requirements Document (PRD) — Plataforma de Análisis de Suelos Cafeteros (Caldas)

---

## 1. Visión del Producto y Propuesta de Valor
Aplicación web 100% responsiva diseñada para democratizar y agilizar la interpretación de análisis fisicoquímicos de suelos en cultivos de café dentro del departamento de Caldas, Colombia. Combina la precisión agronómica oficial de **Cenicafé (SIASCAFÉ)** con una capa de inteligencia artificial explicativa (**Google Gemini 2.5 Flash**) para traducir métricas técnicas en planes de fertilización accionables, claros y seguros para perfiles tanto técnicos como no técnicos.

---

## 2. Perfiles de Usuario y Estrategia de Gamificación
Todos los perfiles comparten exactamente los mismos permisos operativos (CRUD completo sobre sus propios registros). La selección de rol cumple una función exclusiva de **gamificación, identidad y personalización de progreso** dentro de la plataforma:

| Rol | Enfoque de Gamificación | Necesidad Principal |
| :--- | :--- | :--- |
| **Agricultor** | Insignias por gestión de fincas, seguimiento histórico de lotes y aplicación oportuna de enmiendas. | Comprender sin tecnicismos qué aplicar, cuánto comprar y cómo evitar errores en campo. |
| **Ingeniero Agrónomo** | Métricas de eficiencia técnica, volumen de lotes diagnosticados y validación rápida de estequiometría. | Agilizar cálculos de Cenicafe, exportar reportes formales en PDF y emitir recomendaciones estandarizadas. |
| **Estudiante** | Niveles de aprendizaje agronómico, exploración de correlaciones químicas ($pH$/$Al$/$P$) y casos prácticos. | Entender la lógica detrás de los puntajes ($0$–$100$) y las interacciones nutricionales del suelo cafetero. |

---

## 3. Alcance Geográfico y Reglas de Negocio Inmutables

### 3.1 Restricción Territorial
- El sistema opera **exclusivamente** para el departamento de **Caldas**.
- El formulario de creación/edición de fincas bloqueará o precargará el departamento como `Caldas` y restringirá el selector de municipios únicamente a los 27 municipios oficiales de Caldas (ej. Manizales, Chinchiná, Palestina, Villamaría, Neira, Anserma, Riosucio, Salamina, Aguadas, etc.).

### 3.2 Principio de Verdad Numérica vs. Capa Explicativa (IA)
1. **Motor Determinístico (Fuente Única de Verdad):** Todo cálculo nutricional, interpretación de escala ($0$ a $100$), requerimiento por etapa/densidad/sombrío ($F_{DS}$), necesidad de enmienda (Caliza dolomítica) y conversión a fertilizantes comerciales (simples y compuestos) se ejecuta mediante código determinístico basado en las ecuaciones oficiales de Cenicafe.
2. **Restricción Estricta de la IA (Zero-Hallucination Policy):** Google Gemini 2.5 Flash recibe los resultados ya calculados en modo de solo lectura. **Tiene estrictamente prohibido** modificar, recalcular o sugerir dosis distintas a las emitidas por el motor determinístico.

---

## 4. Requerimientos Funcionales por Módulo

### Módulo 1: Autenticación y Perfil Gamificado
- **RF-01 Registro e Inicio de Sesión:** Acceso mediante credenciales seguras (correo y contraseña) con selección de rol inicial (Agricultor, Ingeniero Agrónomo o Estudiante).
- **RF-02 Panel de Gamificación:** Visualización del rol activo, contador de fincas/lotes analizados y nivel de experiencia en la plataforma.

### Módulo 2: Gestión de Fincas (Pilar 1)
- **RF-03 CRUD de Fincas:** Crear, listar, editar y eliminar fincas asociadas al usuario autenticado.
- **RF-04 Estructura de Datos de Finca:** `nombre` (texto requerido), `departamento` (fijo: Caldas), `municipio` (lista desplegable validada de Caldas).
- **RF-05 Navegación Contextual:** Al seleccionar una finca, se despliega su tablero de lotes y el historial de estudios realizados en ella.

### Módulo 3: Gestión de Lotes y Captura de Laboratorio (Pilar 2)
- **RF-06 Creación, Listado y Eliminación de Lotes:** Dentro de una finca específica, el usuario registra los datos agronómicos y los resultados de laboratorio del lote.
- **RF-07 Campos de Entrada Validados:**
  - *Identificación y Cultivo:* `fincaId`, `nombreLote`, `codigoSica`, `codigoMuestra`, `fechaMuestreo`, `etapa` (Crecimiento, Zoca, Producción), `edadMeses`, `densidad` (plantas/ha), `sombrio` (Libre exposición, Semisombrío, Sombrío), `textura`.
  - *Parámetros Químicos:* `ph`, `mo` (Materia Orgánica $\%$), `p` (Fósforo $\text{ppm}$), `k` (Potasio $\text{cmol/kg}$), `mg` (Magnesio $\text{cmol/kg}$), `ca` (Calcio $\text{cmol/kg}$), `al` (Aluminio $\text{cmol/kg}$), `s` (Azufre $\text{ppm}$).
- **RF-08 Ejecución Síncrona en Cascada:** Al guardar un lote, el sistema ejecuta inmediatamente:
  1. Cálculo determinístico Cenicafe $\rightarrow$ Persistencia en `resultado` y `resultado_aplicaciones`.
  2. Llamada síncrona a Gemini 2.5 Flash $\rightarrow$ Persistencia en `resultado_ia`.

### Módulo 4: Resultados Agronómicos, IA y Reportes PDF (Pilar 3)
- **RF-09 Visualización Ejecutiva del Estudio:**
  - **Bloque Técnico-Visual (Datos Determinísticos):** Semáforos e indicadores limpios de $0$ a $100$ (`scorePh` a `scoreS` y `nivelPh` a `nivelS`), recomendación de enmienda (`requiereCal`, `dosisCal`, `unidadCal`, `recomendacionCal`), requerimientos totales en $\text{kg/ha}$ ($\text{N}$, $\text{P}_2\text{O}_5$, $\text{K}_2\text{O}$, $\text{MgO}$, $\text{S}$), plan de fertilización compuesta (`gradoCompuesto`, `dosisCompuesto`) y desglose por épocas de aplicación (`ordenAplicacion`, `periodoNombre`, `fertUrea`, `fertDap`, `fertKcl`, `fertKieserita`).
  - **Bloque Asesoría Inteligente (Datos IA):** Presentación en lenguaje claro y estructurado de `diagnostico_suelo`, `sugerencias_manejo` y `alertas_agronomicas`.
- **RF-10 Enlaces Dinámicos de Compra:** Renderizado de enlaces accionables generados dinámicamente para facilitar la cotización o compra de los insumos recomendados (Caliza dolomítica, Urea, DAP, KCl, Kieserita o grado compuesto).
- **RF-11 Manejo de Fallos y Reintento de IA (Resiliencia):** Si la llamada síncrona a Gemini falla o excede el tiempo de espera, el lote y sus cálculos determinísticos **se guardan exitosamente**. La interfaz muestra una alerta no bloqueante indicando el fallo de la capa IA junto con un botón explícito **"Reintentar análisis con IA"** que dispara nuevamente el proceso sobre los datos ya persistidos.
- **RF-12 Exportación a PDF:** Generación y descarga de un reporte ejecutivo en PDF que consolida los datos de la finca, el lote, las tablas de fertilización Cenicafe y el diagnóstico narrativo de la IA.
- **RF-13 Vista Global de Reportes:** Módulo transversal accesible desde el menú principal que lista todos los estudios realizados por el usuario a través de todas sus fincas (sin filtro obligatorio por finca). Al seleccionar un ítem, redirige directamente a la vista detallada del estudio (RF-09).

---

## 5. Requerimientos No Funcionales (RNF)
- **RNF-01 Responsividad Total:** Diseño *Mobile-First* basado en Bootstrap 5 y HTML5 semántico, garantizando legibilidad en teléfonos móviles en zona rural y pantallas de escritorio.
- **RNF-02 Usabilidad Ejecutiva:** Jerarquía visual clara mediante tarjetas resumen, códigos de color intuitivos (bajo, óptimo, alto) y lenguaje libre de jerga innecesaria en las conclusiones.
- **RNF-03 Integridad Transaccional:** El almacenamiento del lote y el cálculo determinístico debe ejecutarse dentro de una transacción ACID en MySQL para evitar registros huérfanos.
- **RNF-04 Seguridad de Entrada:** Sanitización estricta de parámetros numéricos y de texto antes de procesar fórmulas o construir *prompts* hacia Gemini (prevención de *Prompt Injection* e *SQL Injection*).

---

## 6. Criterios de Aceptación del MVP
1. Un usuario puede registrarse seleccionando uno de los 3 roles y crear una finca únicamente dentro de los municipios de Caldas.
2. Al ingresar un análisis de suelo, los valores numéricos de `resultado` y `resultado_aplicaciones` coinciden al $100\%$ con las tablas y ecuaciones de Cenicafe.
3. Si se desconecta o falla la API de Google Gemini 2.5 Flash durante la creación del lote, el usuario visualiza inmediatamente sus dosis de fertilización y puede ejecutar el reintento de IA sin volver a digitar el análisis de laboratorio.
4. El reporte descargado en PDF refleja fielmente tanto los cálculos determinísticos como el análisis textual de IA (si está disponible) y la vista global de reportes permite navegar a cualquier estudio con un clic.