class Finca{
    constructor(id,nombreFinca,departamento,municipio,created_at){
        this.id = id,
        this.nombreFinca = nombreFinca,
        this.departamento = departamento,
        this.municipio = municipio,
        this.created_at = created_at
    }
    //Metodo para convertir un modelo a un objeto plano
    getValues(){
        return{
            id: this.id,
            nombreFinca: this.nombreFinca,
            departamento: this.departamento,
            municipio: this.municipio,
            created_at : this.created_at
        }
    }
}

module.exports = Finca;