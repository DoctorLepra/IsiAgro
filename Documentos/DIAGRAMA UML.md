# Diagramas UML (DSL PlantUML) — Plataforma IsiAgro

A continuación se presentan los tres diagramas arquitectónicos modulares validados contra el estándar DSL PlantUML: **Diagrama de Clases / Entidad-Relación**, **Diagrama de Secuencia (Cálculo Síncrono + Fallback IA)** y **Diagrama de Actividades (Flujo Operativo y Reintentos)**.

---

## 1. Diagrama de Clases y Estructura de Datos (Domain & Persistence)

Modela la separación estricta entre la verdad numérica determinística (`Resultado`, `ResultadoAplicacion`) y la capa explicativa desacoplada (`ResultadoIA`), junto con la restricción geográfica en Caldas.

```plantuml
@startuml
skinparam classAttributeIconSize 0
skinparam monochrome false
skinparam shadowing false
hide circle

enum RolUsuario {
  AGRICULTOR
  INGENIERO_AGRONOMO
  ESTUDIANTE
}

enum EtapaCultivo {
  CRECIMIENTO
  ZOCA
  PRODUCCION
}

enum TipoSombrio {
  LIBRE_EXPOSICION
  SEMISOMBRIO
  SOMBRIO
}

enum EstadoIA {
  COMPLETADO
  FALLIDO
}

class Usuario {
  +id: int
  +nombre: string
  +email: string
  -passwordHash: string
  +rol: RolUsuario
  +puntosGamificacion: int
  +createdAt: datetime
}

class Finca {
  +id: int
  +usuarioId: int
  +nombre: string
  +departamento: string = "Caldas"
  +municipio: string
  +validarMunicipioCaldas(): boolean
}

class Lote {
  +id: int
  +fincaId: int
  +nombreLote: string
  +codigoSica: string
  +codigoMuestra: string
  +fechaMuestreo: date
  +etapa: EtapaCultivo
  +edadMeses: int
  +densidad: int
  +sombrio: TipoSombrio
  +textura: string
  +ph: decimal
  +mo: decimal
  +p: decimal
  +k: decimal
  +mg: decimal
  +ca: decimal
  +al: decimal
  +s: decimal
}

class Resultado {
  +id: int
  +loteId: int
  +scorePh: decimal
  +nivelPh: string
  +scoreMo: decimal
  +nivelMo: string
  +scoreP: decimal
  +nivelP: string
  +scoreK: decimal
  +nivelK: string
  +scoreMg: decimal
  +nivelMg: string
  +scoreCa: decimal
  +nivelCa: string
  +scoreAl: decimal
  +nivelAl: string
  +scoreS: decimal
  +nivelS: string
  +requiereCal: boolean
  +dosisCal: decimal
  +unidadCal: string
  +recomendacionCal: text
  +totalNKgHa: decimal
  +totalP2o5KgHa: decimal
  +totalK2oKgHa: decimal
  +totalMgoKgHa: decimal
  +totalSKgHa: decimal
  +gradoCompuesto: string
  +dosisCompuesto: decimal
  +recomendacionCompuesto: text
  +notasAgronomicas: text
}

class ResultadoAplicacion {
  +id: int
  +resultadoId: int
  +ordenAplicacion: int
  +periodoNombre: string
  +unidadMedida: string
  +reqN: decimal
  +reqP2o5: decimal
  +reqK2o: decimal
  +reqMgo: decimal
  +reqS: decimal
  +fertUrea: decimal
  +fertDap: decimal
  +fertKcl: decimal
  +fertKieserita: decimal
}

class ResultadoIA {
  +id: int
  +loteId: int
  +estadoIa: EstadoIA
  +diagnosticoSuelo: text
  +sugerenciasManejo: text
  +alertasAgronomicas: text
  +linksCompra: json
  +errorMensaje: string
  +updatedAt: datetime
}

Usuario "1" *-- "0..*" Finca : posee >
Finca "1" *-- "0..*" Lote : contiene >
Lote "1" -- "1" Resultado : genera (determinístico) >
Resultado "1" *-- "1..*" ResultadoAplicacion : fracciona >
Lote "1" -- "0..1" ResultadoIA : interpreta (solo lectura) >
@enduml
```

---

## 2. Diagrama de Secuencia (Ejecución Síncrona y Degradación Elegante)

Representa el flujo transaccional al registrar un nuevo lote: garantía de persistencia del motor Cenicafe y manejo de fallos/reintentos sobre Google Gemini 2.5 Flash.

```plantuml
@startuml
autonumber
skinparam shadowing false

actor "Usuario\n(Caldas)" as User
participant "Frontend\n(Bootstrap + JS)" as UI
participant "API Controller\n(Express)" as API
participant "Motor Cenicafe\n(Determinístico)" as Engine
database "MySQL 8.0" as DB
participant "Orquestador IA" as AIOrch
cloud "Google Gemini\n2.5 Flash API" as Gemini

User -> UI : Completa datos del lote y laboratorio
UI -> API : POST /api/fincas/:fincaId/lotes (JWT)
activate API

API -> API : Validar JWT, Ownership y Rangos Químicos

group Transacción ACID (Verdad Numérica)
  API -> DB : BEGIN TRANSACTION
  API -> DB : INSERT INTO lotes (...)
  DB --> API : loteId
  
  API -> Engine : calcularPlanAgronomico(datosLote)
  activate Engine
  Engine -> Engine : Escalas 0-100, F_DS, Caliza, Estequiometría
  Engine --> API : { resultado, aplicaciones[] }
  deactivate Engine
  
  API -> DB : INSERT INTO resultados & resultado_aplicaciones
  API -> DB : COMMIT
end

group Capa Explicativa Síncrona (No Bloqueante)
  API -> AIOrch : generarAsesoria(lote, resultado, aplicaciones)
  activate AIOrch
  AIOrch -> Gemini : generateContent(Prompt Read-Only + Search Grounding)
  
  alt Respuesta Exitosa (< 15s)
    Gemini --> AIOrch : JSON { diagnostico, sugerencias, alertas, links }
    AIOrch -> DB : INSERT INTO resultado_ia (estado = COMPLETADO)
    AIOrch --> API : { iaStatus: "COMPLETADO", dataIA }
  else Timeout o Error de API
    Gemini --x AIOrch : Error / Timeout
    AIOrch -> DB : INSERT INTO resultado_ia (estado = FALLIDO, error)
    AIOrch --> API : { iaStatus: "FALLIDO", errorMsg }
  end
  deactivate AIOrch
end

API --> UI : HTTP 201 Created { lote, resultado, aplicaciones, ia }
deactivate API

alt iaStatus == "COMPLETADO"
  UI -> User : Muestra estudio completo + links de compra + PDF
else iaStatus == "FALLIDO"
  UI -> User : Muestra cálculo Cenicafe + Alerta + Botón "Reintentar IA"
end
@enduml
```

---

## 3. Diagrama de Actividades (Ciclo de Vida del Estudio y Reintento)

Describe la toma de decisiones del usuario desde el acceso hasta la descarga del PDF o recuperación ante fallos de red en campo.

```plantuml
@startuml
skinparam shadowing false
start

:Usuario inicia sesión (Rol Gamificado);
:Visualiza Fincas en Caldas;

if (¿Desea ver reportes globales?) then (Sí)
  :Abrir Vista Global de Reportes;
  :Seleccionar Estudio Existente;
else (No)
  :Seleccionar o Crear Finca (Municipio de Caldas);
  if (¿Nuevo Análisis de Suelo?) then (Sí)
    :Ingresar Parámetros de Lote y Laboratorio;
    :Ejecutar Motor Determinístico Cenicafe;
    :Guardar Resultados en MySQL;
    :Invocar Síncronamente a Gemini 2.5 Flash;
  else (No)
    :Seleccionar Lote Histórico;
  endif
endif

:Cargar Vista Ejecutiva del Estudio;
:Renderizar Puntajes (0-100), Enmienda y Dosis Cenicafe;

while (¿Estado de Análisis IA == FALLIDO?) is (Sí)
  :Mostrar Alerta de Error de Conexión IA;
  if (¿Usuario presiona "Reintentar análisis con IA"?) then (Sí)
    :Ejecutar POST /api/lotes/:id/reintentar-ia;
    :Actualizar tabla resultado_ia;
  else (No)
    break
  endif
endwhile (No (COMPLETADO))

if (¿Estado IA == COMPLETADO?) then (Sí)
  :Mostrar Diagnóstico Claro, Sugerencias y Alertas;
  :Renderizar Enlaces Dinámicos de Compra;
endif

if (¿Usuario solicita exportar?) then (Sí)
  :Generar y Descargar Reporte PDF;
endif

stop
@enduml
```