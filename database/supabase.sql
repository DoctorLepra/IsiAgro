-- Esquema PostgreSQL para Supabase (IsiAgro)
-- Copia y ejecuta este script en el SQL Editor de tu proyecto en Supabase

CREATE TABLE IF NOT EXISTS finca (
    id SERIAL PRIMARY KEY,
    nombre_finca VARCHAR(100) NOT NULL,
    departamento VARCHAR(80) NOT NULL,
    municipio VARCHAR(80) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS lote (
    id SERIAL PRIMARY KEY,
    finca_id INT NOT NULL REFERENCES finca(id) ON DELETE CASCADE,
    nombre_lote VARCHAR(100) NOT NULL,
    codigo_sica VARCHAR(50) NULL,
    codigo_muestra VARCHAR(50) NULL,
    fecha_muestreo DATE NOT NULL,
    etapa SMALLINT NOT NULL,
    edad_meses INT NOT NULL,
    densidad INT NOT NULL,
    sombrio INT NOT NULL,
    ph NUMERIC(4,2) NOT NULL,
    mo NUMERIC(5,2) NOT NULL,
    p NUMERIC(6,2) NOT NULL,
    k NUMERIC(5,2) NOT NULL,
    mg NUMERIC(5,2) NOT NULL,
    ca NUMERIC(5,2) NOT NULL,
    al NUMERIC(5,2) DEFAULT -1.00,
    s NUMERIC(6,2) DEFAULT -1.00,
    textura VARCHAR(40) NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS resultado (
    id SERIAL PRIMARY KEY,
    lote_id INT NOT NULL UNIQUE REFERENCES lote(id) ON DELETE CASCADE,
    score_ph NUMERIC(5,2), nivel_ph VARCHAR(25),
    score_mo NUMERIC(5,2), nivel_mo VARCHAR(25),
    score_p NUMERIC(5,2),  nivel_p VARCHAR(25),
    score_k NUMERIC(5,2),  nivel_k VARCHAR(25),
    score_mg NUMERIC(5,2), nivel_mg VARCHAR(25),
    score_ca NUMERIC(5,2), nivel_ca VARCHAR(25),
    score_al NUMERIC(5,2), nivel_al VARCHAR(25),
    score_s NUMERIC(5,2),  nivel_s VARCHAR(25),
    requiere_cal BOOLEAN NOT NULL DEFAULT FALSE,
    dosis_cal INT DEFAULT 0,
    unidad_cal VARCHAR(15) NULL,
    recomendacion_cal TEXT NULL,
    total_n_kg_ha INT NOT NULL DEFAULT 0,
    total_p2o5_kg_ha INT NOT NULL DEFAULT 0,
    total_k2o_kg_ha INT NOT NULL DEFAULT 0,
    total_mgo_kg_ha INT NOT NULL DEFAULT 0,
    total_s_kg_ha INT NOT NULL DEFAULT 0,
    grado_compuesto VARCHAR(20) NULL,
    dosis_compuesto INT DEFAULT 0,
    recomendacion_compuesto TEXT NULL,
    notas_agronomicas TEXT NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS resultado_aplicaciones (
    id SERIAL PRIMARY KEY,
    resultado_id INT NOT NULL REFERENCES resultado(id) ON DELETE CASCADE,
    orden_aplicacion SMALLINT NOT NULL,
    periodo_nombre VARCHAR(60) NOT NULL,
    unidad_medida VARCHAR(15) NOT NULL,
    req_n INT NOT NULL DEFAULT 0,
    req_p2o5 INT NOT NULL DEFAULT 0,
    req_k2o INT NOT NULL DEFAULT 0,
    req_mgo INT NOT NULL DEFAULT 0,
    req_s INT NOT NULL DEFAULT 0,
    fert_urea INT NOT NULL DEFAULT 0,
    fert_dap INT NOT NULL DEFAULT 0,
    fert_kcl INT NOT NULL DEFAULT 0,
    fert_kieserita INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS resultado_ia (
    id SERIAL PRIMARY KEY,
    resultado_id INT NOT NULL REFERENCES resultado(id) ON DELETE CASCADE,
    diagnostico_suelo TEXT NOT NULL,
    sugerencias_manejo TEXT NOT NULL,
    alertas_agronomicas TEXT NULL,
    modelo_ia VARCHAR(50) NULL,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
