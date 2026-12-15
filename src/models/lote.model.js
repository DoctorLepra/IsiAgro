class Lote{
    constructor(id, fincaId, nombreLote, codigoSica, codigoMuestra, fechaMuestreo, etapa, edadMeses, densidad, sombrio, ph, mo, p, k, mg, ca, al, s, textura, created_at ){
        this.id = id;
        this.fincaId = fincaId;
        this.nombreLote = nombreLote;
        this.codigoSica = codigoSica;
        this.codigoMuestra = codigoMuestra;
        this.fechaMuestreo = fechaMuestreo;
        this.etapa = etapa;
        this.edadMeses = edadMeses;
        this.densidad = densidad;
        this.sombrio = sombrio;
        this.ph = ph;
        this.mo = mo;
        this.p = p;
        this.k = k;
        this.mg = mg;
        this.ca = ca;
        this.al = al;
        this.s = s;
        this.textura = textura;
        this.created_at = created_at;
    }
    //Metodo para convertir un modelo a un objeto plano
    getValues() {
        return {
            id: this.id,
            fincaId: this.fincaId,
            nombreLote: this.nombreLote,
            codigoSica: this.codigoSica,
            codigoMuestra: this.codigoMuestra,
            fechaMuestreo: this.fechaMuestreo,
            etapa: this.etapa,
            edadMeses: this.edadMeses,
            densidad: this.densidad,
            sombrio: this.sombrio,
            ph: this.ph,
            mo: this.mo,
            p: this.p,
            k: this.k,
            mg: this.mg,
            ca: this.ca,
            al: this.al,
            s: this.s,
            textura: this.textura,
            created_at: this.created_at
        }
    }
    
}

module.exports = Lote;