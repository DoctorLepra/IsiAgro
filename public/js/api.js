const API_BASE = '/api';

export const api = {

 // Consultas de api para fincas
 async getFincas(){
    const res = await fetch(`${API_BASE}/fincas`);
    if (res.status === 404) {
        return [];
    }
    
    const data = await res.json();
    if(!res.ok) throw new Error(data.error || data.message || 'Error al consultar fincas');
    
    return data;
 },

 async createFinca(fincaData){
    const res = await fetch(`${API_BASE}/fincas`,{
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(fincaData)
    });
    const data = await res.json();
    if(!res.ok) throw new Error(data.error || data.message || 'Error al crear la finca');

    return data.data
 },

 async deleteFinca(id){
    const res = await fetch(`${API_BASE}/fincas/${id}`,{
        method: 'DELETE'
    });
    const data = await res.json();
    if(!res.ok) throw new Error(data.error ||  data.message || 'Error al eliminar la finca');

    return data
 },

 //Consultas api para lotes
 async getLotes(){
    const res = await fetch(`${API_BASE}/lotes`);
    if(res.status === 404){
        return [];
    }

    const data = await res.json();
    if(!res.ok) throw new Error(data.error || data.message || 'Error al consulta los lotes');

    return data;
 },

 async createLote(loteData){
    const res = await fetch(`${API_BASE}/lotes`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(loteData)
    });
    const data = await res.json();
    if(!res.ok) throw new Error(data.error || data.message || 'Error al crear la finca');

    return data.data
 },

 async deleteLote(id){
    const res = await fetch(`${API_BASE}/lotes/${id}`,{
        method: 'DELETE'
    });
    const data = await res.json();
    if(!res.ok) throw new Error(data.error ||  data.message || 'Error al eliminar el lote');

    return data
 }
}