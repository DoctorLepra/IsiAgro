const getPool = require('../libs/postgres');
const Lote = require('../models/lote.model');

class LoteService {

    pool = null;

    getConnection() {
        if (!this.pool) {
            this.pool = getPool();
        }
    }

    async getAll() {
        this.getConnection();

        const QUERY = 'SELECT * FROM lote ORDER BY id ASC';
        const result = await this.pool.query(QUERY);

        if (result.rows.length === 0) {
            return [];
        }

        return result.rows.map((row) => {
            return new Lote(
                row.id,
                row.finca_id,
                row.nombre_lote,
                row.codigo_sica,
                row.codigo_muestra,
                row.fecha_muestreo,
                row.etapa,
                row.edad_meses,
                row.densidad,
                row.sombrio,
                row.ph,
                row.mo,
                row.p,
                row.k,
                row.mg,
                row.ca,
                row.al,
                row.s,
                row.textura,
                row.created_at
            );
        });
    }

    async getById(id) {
        this.getConnection();

        const QUERY = 'SELECT * FROM lote WHERE id = $1';
        const result = await this.pool.query(QUERY, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        const row = result.rows[0];
        return new Lote(
            row.id,
            row.finca_id,
            row.nombre_lote,
            row.codigo_sica,
            row.codigo_muestra,
            row.fecha_muestreo,
            row.etapa,
            row.edad_meses,
            row.densidad,
            row.sombrio,
            row.ph,
            row.mo,
            row.p,
            row.k,
            row.mg,
            row.ca,
            row.al,
            row.s,
            row.textura,
            row.created_at
        );
    }

    async create(loteData) {
        this.getConnection();

        const QUERY = `
            INSERT INTO lote (
                finca_id, nombre_lote, codigo_sica, codigo_muestra, fecha_muestreo,
                etapa, edad_meses, densidad, sombrio,
                ph, mo, p, k, mg, ca, al, s, textura
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
            RETURNING id, created_at
        `;

        const result = await this.pool.query(QUERY, [
            loteData.finca_id,
            loteData.nombre_lote,
            loteData.codigo_sica,
            loteData.codigo_muestra,
            loteData.fecha_muestreo,
            loteData.etapa,
            loteData.edad_meses,
            loteData.densidad,
            loteData.sombrio,
            loteData.ph,
            loteData.mo,
            loteData.p,
            loteData.k,
            loteData.mg,
            loteData.ca,
            loteData.al,
            loteData.s,
            loteData.textura
        ]);

        const row = result.rows[0];
        return new Lote(
            row.id,
            loteData.finca_id,
            loteData.nombre_lote,
            loteData.codigo_sica,
            loteData.codigo_muestra,
            loteData.fecha_muestreo,
            loteData.etapa,
            loteData.edad_meses,
            loteData.densidad,
            loteData.sombrio,
            loteData.ph,
            loteData.mo,
            loteData.p,
            loteData.k,
            loteData.mg,
            loteData.ca,
            loteData.al,
            loteData.s,
            loteData.textura,
            row.created_at
        );
    }

    async delete(id) {
        this.getConnection();

        const lote = await this.getById(id);

        if (!lote) {
            return null;
        }

        const QUERY = 'DELETE FROM lote WHERE id = $1';
        const result = await this.pool.query(QUERY, [id]);

        return result.rowCount > 0 ? lote : null;
    }
}

module.exports = LoteService;
