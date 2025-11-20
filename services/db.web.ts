// Implementação Mock do Banco de Dados para Web (Memória)
// O SQLite nativo não funciona no navegador, então usamos arrays em memória para simulação.

let freights: any[] = [];
let tolls: any[] = [];
let initialized = false;

// Dados iniciais (Seeder)
const seedData = () => {
  freights = [
    { id: 1, rota_destino: 'ALAGOINHAS / MATA E REGIAO', qtd_municipios: 5, qtd_max_lojas: 6, km_rota: 220, custo_km: 3.27, tipo_veiculo: 'BONGO', ocupacao: '2 Plt', capacidade: '1500 KG', reajuste: 20.00, valor_base: 700.00, qtd_pedagio: 2, valor_me_pedagios: 7.70, total_pedagios: 15.40, valor_total_frete: 735.40, valor_pedido_minimo: 25000.00, percentual_despesa: 2.94 },
    { id: 2, rota_destino: 'ALAGOINHAS / MATA E REGIAO', qtd_municipios: 5, qtd_max_lojas: 6, km_rota: 220, custo_km: 4.18, tipo_veiculo: 'DELIVERY', ocupacao: '6 Plt', capacidade: '3000 KG', reajuste: 20.00, valor_base: 900.00, qtd_pedagio: 2, valor_me_pedagios: 7.70, total_pedagios: 15.40, valor_total_frete: 935.40, valor_pedido_minimo: 30000.00, percentual_despesa: 3.12 },
    { id: 3, rota_destino: 'ARACAJU / LARGATO / ESTANCIA', qtd_municipios: 3, qtd_max_lojas: 8, km_rota: 750, custo_km: 3.49, tipo_veiculo: 'DELIVERY', ocupacao: '6 Plt', capacidade: '3000 KG', reajuste: 20.00, valor_base: 2600.00, qtd_pedagio: 4, valor_me_pedagios: 7.70, total_pedagios: 30.80, valor_total_frete: 2650.80, valor_pedido_minimo: 50000.00, percentual_despesa: 5.30 },
    { id: 4, rota_destino: 'CAMACARI', qtd_municipios: 1, qtd_max_lojas: 5, km_rota: 80, custo_km: 7.50, tipo_veiculo: 'DELIVERY', ocupacao: '6 Plt', capacidade: '3000 KG', reajuste: 10.00, valor_base: 590.00, qtd_pedagio: 2, valor_me_pedagios: 7.70, total_pedagios: 15.40, valor_total_frete: 615.40, valor_pedido_minimo: 22000.00, percentual_despesa: 2.80 },
    { id: 5, rota_destino: 'SALVADOR E REGIAO', qtd_municipios: 1, qtd_max_lojas: 7, km_rota: 70, custo_km: 10.14, tipo_veiculo: 'TOCO', ocupacao: '12 Plt', capacidade: '8000 KG', reajuste: 10.00, valor_base: 700.00, qtd_pedagio: 0, valor_me_pedagios: 0.00, total_pedagios: 0.00, valor_total_frete: 710.00, valor_pedido_minimo: 25000.00, percentual_despesa: 2.84 }
  ];

  tolls = [
    { id: 1, rota_destino: 'ALAGOINHAS / MATA E REGIAO', tipo_veiculo: 'BONGO', qtd_pedagio: 2, valor_me_pedagios: 7.70, qtd_pedagio2: 0, valor_me_pedagios2: 0, total_pedagios: 15.40 },
    { id: 2, rota_destino: 'CAMACARI', tipo_veiculo: 'DELIVERY', qtd_pedagio: 2, valor_me_pedagios: 7.70, qtd_pedagio2: 0, valor_me_pedagios2: 0, total_pedagios: 15.40 },
    { id: 3, rota_destino: 'ITACIMIRIM / LAURO', tipo_veiculo: 'BONGO', qtd_pedagio: 1, valor_me_pedagios: 9.30, qtd_pedagio2: 2, valor_me_pedagios2: 7.70, total_pedagios: 24.70 }
  ];
};

export const initDatabase = async () => {
  if (!initialized) {
    console.log('Inicializando DB Web (Mock)...');
    seedData();
    initialized = true;
  }
};

export const getFreights = async () => {
  return [...freights].sort((a, b) => a.rota_destino.localeCompare(b.rota_destino));
};

export const getVehicleTypesForCalculator = async () => {
  // Agrupar e calcular média manualmente
  const groups: {[key: string]: {sum: number, count: number}} = {};
  
  freights.forEach(f => {
    if (!groups[f.tipo_veiculo]) {
      groups[f.tipo_veiculo] = { sum: 0, count: 0 };
    }
    groups[f.tipo_veiculo].sum += f.custo_km;
    groups[f.tipo_veiculo].count += 1;
  });

  return Object.keys(groups).map(type => ({
    tipo_veiculo: type,
    km_value: groups[type].sum / groups[type].count
  })).sort((a, b) => a.tipo_veiculo.localeCompare(b.tipo_veiculo));
};

export const addFreight = async (data: any) => {
  const newId = freights.length > 0 ? Math.max(...freights.map(f => f.id)) + 1 : 1;
  freights.push({ id: newId, ...data });
  return { insertId: newId };
};

export const updateFreight = async (id: number, data: any) => {
  const index = freights.findIndex(f => f.id === id);
  if (index !== -1) {
    freights[index] = { ...freights[index], ...data };
  }
};

export const deleteFreight = async (id: number) => {
  freights = freights.filter(f => f.id !== id);
};

export const getTolls = async () => {
  return [...tolls].sort((a, b) => a.rota_destino.localeCompare(b.rota_destino));
};

export const addToll = async (data: any) => {
  const newId = tolls.length > 0 ? Math.max(...tolls.map(t => t.id)) + 1 : 1;
  tolls.push({ id: newId, ...data });
  return { insertId: newId };
};

export const updateToll = async (id: number, data: any) => {
  const index = tolls.findIndex(t => t.id === id);
  if (index !== -1) {
    tolls[index] = { ...tolls[index], ...data };
  }
};

export const deleteToll = async (id: number) => {
  tolls = tolls.filter(t => t.id !== id);
};
