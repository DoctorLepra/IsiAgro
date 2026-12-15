class ResultadoAplicacion {
    constructor(id, resultadoId, ordenAplicacion, periodoNombre, unidadMedida, reqN, reqP2o5 ,reqK2o ,reqMgo ,reqS ,fertUrea ,fertDap ,fertKcl ,fertKieserita ) {
        this.id = id;
        this.resultadoId = resultadoId;
        this.ordenAplicacion = ordenAplicacion;
        this.periodoNombre = periodoNombre;
        this.unidadMedida = unidadMedida;
        this.reqN = reqN;
        this.reqP2o5 = reqP2o5;
        this.reqK2o = reqK2o;
        this.reqMgo = reqMgo;
        this.reqS = reqS;
        this.fertUrea = fertUrea;
        this.fertDap = fertDap;
        this.fertKcl = fertKcl;
        this.fertKieserita = fertKieserita;
    }
}

class Resultado {
    constructor(id, loteId, scorePh, nivelPh, scoreMo, nivelMo, scoreP, nivelP, scoreK, nivelK, scoreMg, nivelMg, scoreCa, nivelCa, scoreAl, nivelAl, scoreS, nivelS, requiereCal, dosisCal, unidadCal, recomendacionCal, totalNKgHa, totalP2o5KgHa, totalK2oKgHa, totalMgoKgHa, totalSKgHa, gradoCompuesto, dosisCompuesto, recomendacionCompuesto, notasAgronomicas, created_at, aplicaciones = []
    ) {
        this.id = id;
        this.loteId = loteId;
        this.scorePh = scorePh;
        this.nivelPh = nivelPh;
        this.scoreMo = scoreMo;
        this.nivelMo = nivelMo;
        this.scoreP = scoreP;
        this.nivelP = nivelP;
        this.scoreK = scoreK;
        this.nivelK = nivelK;
        this.scoreMg = scoreMg;
        this.nivelMg = nivelMg;
        this.scoreCa = scoreCa;
        this.nivelCa = nivelCa;
        this.scoreAl = scoreAl;
        this.nivelAl = nivelAl;
        this.scoreS = scoreS;
        this.nivelS = nivelS;
        this.requiereCal = requiereCal;
        this.dosisCal = dosisCal;
        this.unidadCal = unidadCal;
        this.recomendacionCal = recomendacionCal;
        this.totalNKgHa = totalNKgHa;
        this.totalP2o5KgHa = totalP2o5KgHa;
        this.totalK2oKgHa = totalK2oKgHa;
        this.totalMgoKgHa = totalMgoKgHa;
        this.totalSKgHa = totalSKgHa;
        this.gradoCompuesto = gradoCompuesto;
        this.dosisCompuesto = dosisCompuesto;
        this.recomendacionCompuesto = recomendacionCompuesto;
        this.notasAgronomicas = notasAgronomicas;
        this.created_at = created_at;
        this.aplicaciones = aplicaciones;
    }
}

module.exports = { Resultado, ResultadoAplicacion };