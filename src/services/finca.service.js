const getPool = require('../libs/postgres');
const Finca = require('../models/finca.model');

class FincaService {

    pool = null;

    // Función para obtener el pool de conexión con Supabase
    getConnection() {
        if (!this.pool) {
            this.pool = getPool();
        }
    }

    // Función para listar todas las fincas
    async getAll() {
        this.getConnection();

        const QUERY = 'SELECT * FROM finca ORDER BY nombre_finca ASC';
        const result = await this.pool.query(QUERY);

        if (result.rows.length === 0) {
            return [];
        }

        return result.rows.map((row) => {
            return new Finca(
                row.id,
                row.nombre_finca,
                row.departamento,
                row.municipio,
                row.created_at
            );
        });
    }

    // Función para listar una finca por ID
    async getById(id) {
        this.getConnection();

        const QUERY = 'SELECT * FROM finca WHERE id = $1';
        const result = await this.pool.query(QUERY, [id]);

        if (result.rows.length === 0) {
            return null;
        }

        const row = result.rows[0];
        return new Finca(
            row.id,
            row.nombre_finca,
            row.departamento,
            row.municipio,
            row.created_at
        );
    }

    // Función para crear finca
    async create(fincaData) {
        this.getConnection();

        const QUERY = 'INSERT INTO finca (nombre_finca, departamento, municipio) VALUES ($1, $2, $3) RETURNING id, created_at';
        const result = await this.pool.query(QUERY, [
            fincaData.nombre_finca,
            fincaData.departamento,
            fincaData.municipio
        ]);

        const row = result.rows[0];
        return new Finca(
            row.id,
            fincaData.nombre_finca,
            fincaData.departamento,
            fincaData.municipio,
            row.created_at
        );
    }

    // Función para eliminar finca
    async delete(id) {
        this.getConnection();

        const finca = await this.getById(id);

        if (!finca) {
            return null;
        }

        const QUERY = 'DELETE FROM finca WHERE id = $1';
        const result = await this.pool.query(QUERY, [id]);

        return result.rowCount > 0 ? finca : null;
    }
}

module.exports = FincaService;
