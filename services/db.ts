import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export const getDB = async () => {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('docemel_v3.db');
  return db;
};

export const initDatabase = async () => {
  try {
    const database = await getDB();
    
    // Criar tabelas
    await database.execAsync(`
      PRAGMA journal_mode = WAL;
      
      CREATE TABLE IF NOT EXISTS freights (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        rota_destino TEXT,
        qtd_municipios INTEGER,
        qtd_max_lojas INTEGER,
        km_rota REAL,
        custo_km REAL,
        tipo_veiculo TEXT,
        ocupacao TEXT,
        capacidade TEXT,
        reajuste REAL,
        valor_base REAL,
        qtd_pedagio INTEGER,
        valor_me_pedagios REAL,
        total_pedagios REAL,
        valor_total_frete REAL,
        valor_pedido_minimo REAL,
        percentual_despesa REAL
      );

      CREATE TABLE IF NOT EXISTS tolls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        rota_destino TEXT,
        tipo_veiculo TEXT,
        qtd_pedagio INTEGER,
        valor_me_pedagios REAL,
        qtd_pedagio2 INTEGER,
        valor_me_pedagios2 REAL,
        total_pedagios REAL
      );
      
      CREATE TABLE IF NOT EXISTS settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE,
        value TEXT
      );
    `);

    // Verificar se precisa popular (Seeder)
    const result = await database.getAllAsync('SELECT count(*) as count FROM freights');
    // @ts-ignore
    if (result[0].count === 0) {
      console.log('Populando banco de dados...');
      await seedDatabase(database);
    }

  } catch (error) {
    console.error("Erro ao iniciar banco de dados:", error);
    throw error;
  }
};

const seedDatabase = async (database: SQLite.SQLiteDatabase) => {
  // Dados de Fretes divididos em comandos menores para evitar travamento
  const freightInserts = [
    `INSERT INTO freights (rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, qtd_pedagio, valor_me_pedagios, total_pedagios, valor_total_frete, valor_pedido_minimo, percentual_despesa) VALUES 
    ('ALAGOINHAS / MATA E REGIAO', 5, 6, 220, 3.27, 'BONGO', '2 Plt', '1500 KG', 20.00, 700.00, 2, 7.70, 15.40, 735.40, 25000.00, 2.94),
    ('ALAGOINHAS / MATA E REGIAO', 5, 6, 220, 4.18, 'DELIVERY', '6 Plt', '3000 KG', 20.00, 900.00, 2, 7.70, 15.40, 935.40, 30000.00, 3.12),
    ('ALAGOINHAS / MATA E REGIAO', 5, 6, 220, 5.55, 'TOCO', '12 Plt', '8000 KG', 20.00, 1200.00, 2, 15.40, 30.80, 1250.80, 40000.00, 3.13),
    ('ALAGOINHAS / MATA E REGIAO', 5, 6, 220, 5.09, '3/4', '8 Plt', '4500 KG', 20.00, 1100.00, 2, 15.40, 30.80, 1150.80, 35000.00, 3.29),
    ('ARACAJU / LARGATO / ESTANCIA', 3, 8, 750, 3.49, 'DELIVERY', '6 Plt', '3000 KG', 20.00, 2600.00, 4, 7.70, 30.80, 2650.80, 50000.00, 5.30)`,
    
    `INSERT INTO freights (rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, qtd_pedagio, valor_me_pedagios, total_pedagios, valor_total_frete, valor_pedido_minimo, percentual_despesa) VALUES 
    ('ARACAJU / LARGATO / ESTANCIA', 3, 8, 750, 4.09, '3/4', '8 Plt', '4500 KG', 20.00, 3050.00, 4, 15.40, 61.60, 3131.60, 55000.00, 5.69),
    ('ARACAJU / LARGATO / ESTANCIA', 3, 8, 750, 4.96, 'TOCO', '12 Plt', '8000 KG', 20.00, 3700.00, 4, 15.40, 61.60, 3781.60, 65000.00, 5.82),
    ('BA-TRIELO CEASA', 1, 1, 12, 5.83, 'BONGO', '2 Plt', '1500 KG', 0.00, 70.00, 0, 0.00, 0.00, 70.00, 7000.00, 1.00),
    ('BA-TRIELO CEASA', 1, 1, 12, 8.33, 'DELIVERY', '6 Plt', '3000 KG', 0.00, 100.00, 0, 0.00, 0.00, 100.00, 10000.00, 1.00),
    ('BA-TRIELO CEASA', 1, 1, 12, 8.33, '3/4', '8 Plt', '4500 KG', 0.00, 100.00, 0, 0.00, 0.00, 100.00, 10000.00, 1.00)`,

    `INSERT INTO freights (rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, qtd_pedagio, valor_me_pedagios, total_pedagios, valor_total_frete, valor_pedido_minimo, percentual_despesa) VALUES 
    ('BA-TRIELO CEASA', 1, 1, 12, 12.50, 'TOCO', '12 Plt', '8000 KG', 0.00, 150.00, 0, 0.00, 0.00, 150.00, 15000.00, 1.00),
    ('CAMACARI', 1, 5, 80, 7.50, 'DELIVERY', '6 Plt', '3000 KG', 10.00, 590.00, 2, 7.70, 15.40, 615.40, 22000.00, 2.80),
    ('CAMACARI', 1, 5, 80, 7.88, '3/4', '8 Plt', '4500 KG', 10.00, 620.00, 2, 15.40, 30.80, 660.80, 22000.00, 3.00),
    ('CAMACARI', 1, 5, 80, 6.25, 'BONGO', '2 Plt', '1500 KG', 10.00, 490.00, 2, 7.70, 15.40, 515.40, 17000.00, 3.03),
    ('CAMACARI', 1, 5, 80, 9.13, 'TOCO', '12 Plt', '8000 KG', 10.00, 720.00, 2, 15.40, 30.80, 760.80, 25000.00, 3.04)`,

    `INSERT INTO freights (rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, qtd_pedagio, valor_me_pedagios, total_pedagios, valor_total_frete, valor_pedido_minimo, percentual_despesa) VALUES 
    ('CAMACARI / CATU', 4, 6, 170, 3.82, 'BONGO', '2 Plt', '1500 KG', 20.00, 630.00, 2, 7.70, 15.40, 665.40, 20000.00, 3.33),
    ('CAMACARI / CATU', 4, 6, 170, 4.82, 'DELIVERY', '6 Plt', '3000 KG', 20.00, 800.00, 2, 7.70, 15.40, 835.40, 25000.00, 3.34),
    ('CAMACARI / CATU', 4, 6, 170, 6.29, 'TOCO', '12 Plt', '8000 KG', 20.00, 1050.00, 2, 15.40, 30.80, 1100.80, 30000.00, 3.67),
    ('CAMACARI / CATU', 4, 6, 170, 5.71, '3/4', '8 Plt', '4500 KG', 20.00, 950.00, 2, 15.40, 30.80, 1000.80, 27000.00, 3.71),
    ('CAMACARI / DIAS DAVILA', 2, 4, 100, 5.30, 'BONGO', '2 Plt', '1500 KG', 10.00, 520.00, 2, 7.70, 15.40, 545.40, 18000.00, 3.03)`,

    `INSERT INTO freights (rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, qtd_pedagio, valor_me_pedagios, total_pedagios, valor_total_frete, valor_pedido_minimo, percentual_despesa) VALUES 
    ('CAMACARI / DIAS DAVILA', 2, 4, 100, 6.60, '3/4', '8 Plt', '4500 KG', 10.00, 650.00, 2, 15.40, 30.80, 690.80, 22000.00, 3.14),
    ('CAMACARI / DIAS DAVILA', 2, 4, 100, 7.70, 'TOCO', '12 Plt', '8000 KG', 10.00, 760.00, 2, 15.40, 30.80, 800.80, 25000.00, 3.20),
    ('CAMACARI / DIAS DAVILA', 2, 4, 100, 6.30, 'DELIVERY', '6 Plt', '3000 KG', 10.00, 620.00, 2, 7.70, 15.40, 645.40, 20000.00, 3.23),
    ('CAMACARI / MATA DE S. JOAO', 3, 6, 110, 5.27, 'BONGO', '2 Plt', '1500 KG', 20.00, 560.00, 2, 7.70, 15.40, 595.40, 18000.00, 3.31),
    ('CAMACARI / MATA DE S. JOAO', 3, 6, 110, 7.45, 'TOCO', '12 Plt', '8000 KG', 20.00, 800.00, 2, 15.40, 30.80, 850.80, 25000.00, 3.40)`,

    `INSERT INTO freights (rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, qtd_pedagio, valor_me_pedagios, total_pedagios, valor_total_frete, valor_pedido_minimo, percentual_despesa) VALUES 
    ('CAMACARI / MATA DE S. JOAO', 3, 6, 110, 6.55, '3/4', '8 Plt', '4500 KG', 20.00, 700.00, 2, 15.40, 30.80, 750.80, 22000.00, 3.41),
    ('CAMACARI / MATA DE S. JOAO', 3, 6, 110, 6.18, 'DELIVERY', '6 Plt', '3000 KG', 20.00, 660.00, 2, 7.70, 15.40, 695.40, 20000.00, 3.48),
    ('COITE / FEIRA DE SANTANA', 2, 3, 420, 4.10, '3/4', '8 Plt', '4500 KG', 20.00, 1700.00, 0, 0.00, 0.00, 1720.00, 45000.00, 3.82),
    ('COITE / FEIRA DE SANTANA', 2, 3, 420, 4.57, 'TOCO', '12 Plt', '8000 KG', 20.00, 1900.00, 0, 0.00, 0.00, 1920.00, 50000.00, 3.84),
    ('COITE / FEIRA DE SANTANA', 2, 3, 420, 3.74, 'DELIVERY', '6 Plt', '3000 KG', 20.00, 1550.00, 0, 0.00, 0.00, 1570.00, 40000.00, 3.93)`,

    `INSERT INTO freights (rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, qtd_pedagio, valor_me_pedagios, total_pedagios, valor_total_frete, valor_pedido_minimo, percentual_despesa) VALUES 
    ('FEIRA DE SANTANA', 1, 4, 220, 3.05, 'BONGO', '2 Plt', '1500 KG', 20.00, 650.00, 0, 0.00, 0.00, 670.00, 20000.00, 3.35),
    ('FEIRA DE SANTANA', 1, 4, 220, 4.05, 'DELIVERY', '6 Plt', '3000 KG', 20.00, 870.00, 0, 0.00, 0.00, 890.00, 25000.00, 3.56),
    ('FEIRA DE SANTANA', 1, 4, 220, 5.55, 'TOCO', '12 Plt', '8000 KG', 20.00, 1200.00, 0, 0.00, 0.00, 1220.00, 30000.00, 4.07),
    ('FEIRA DE SANTANA', 1, 4, 220, 4.64, '3/4', '8 Plt', '4500 KG', 20.00, 1000.00, 0, 0.00, 0.00, 1020.00, 25000.00, 4.08),
    ('SALVADOR E REGIAO', 1, 7, 70, 10.14, 'TOCO', '12 Plt', '8000 KG', 10.00, 700.00, 0, 0.00, 0.00, 710.00, 25000.00, 2.84)`,

    `INSERT INTO freights (rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, qtd_pedagio, valor_me_pedagios, total_pedagios, valor_total_frete, valor_pedido_minimo, percentual_despesa) VALUES 
    ('SALVADOR E REGIAO', 1, 7, 70, 8.71, '3/4', '8 Plt', '4500 KG', 10.00, 600.00, 0, 0.00, 0.00, 610.00, 20000.00, 3.05),
    ('SALVADOR E REGIAO', 1, 7, 70, 6.71, 'BONGO', '2 Plt', '1500 KG', 10.00, 460.00, 0, 0.00, 0.00, 470.00, 15000.00, 3.13),
    ('SALVADOR E REGIAO', 1, 7, 70, 8.29, 'DELIVERY', '6 Plt', '3000 KG', 10.00, 570.00, 0, 0.00, 0.00, 580.00, 18000.00, 3.22)`
  ];

  for (const query of freightInserts) {
    await database.execAsync(query);
  }

  const tollInserts = [
    `INSERT INTO tolls (rota_destino, tipo_veiculo, qtd_pedagio, valor_me_pedagios, qtd_pedagio2, valor_me_pedagios2, total_pedagios) VALUES
    ('ALAGOINHAS / MATA E REGIAO', 'BONGO', 2, 7.70, 0, 0.00, 15.40),
    ('ALAGOINHAS / MATA E REGIAO', 'DELIVERY', 2, 7.70, 0, 0.00, 15.40),
    ('ALAGOINHAS / MATA E REGIAO', 'TOCO', 2, 15.40, 0, 0.00, 30.80),
    ('ALAGOINHAS / MATA E REGIAO', '3/4', 2, 15.40, 0, 0.00, 30.80),
    ('ARACAJU / LARGATO / ESTANCIA', 'DELIVERY', 4, 7.70, 0, 0.00, 30.80)`,

    `INSERT INTO tolls (rota_destino, tipo_veiculo, qtd_pedagio, valor_me_pedagios, qtd_pedagio2, valor_me_pedagios2, total_pedagios) VALUES
    ('ARACAJU / LARGATO / ESTANCIA', '3/4', 4, 15.40, 0, 0.00, 61.60),
    ('ARACAJU / LARGATO / ESTANCIA', 'TOCO', 4, 15.40, 0, 0.00, 61.60),
    ('CAMACARI', 'DELIVERY', 2, 7.70, 0, 0.00, 15.40),
    ('CAMACARI', '3/4', 2, 15.40, 0, 0.00, 30.80),
    ('CAMACARI', 'BONGO', 2, 7.70, 0, 0.00, 15.40)`,

    `INSERT INTO tolls (rota_destino, tipo_veiculo, qtd_pedagio, valor_me_pedagios, qtd_pedagio2, valor_me_pedagios2, total_pedagios) VALUES
    ('CAMACARI', 'TOCO', 2, 15.40, 0, 0.00, 30.80),
    ('CAMACARI / CATU', 'BONGO', 2, 7.70, 0, 0.00, 15.40),
    ('CAMACARI / CATU', 'DELIVERY', 2, 7.70, 0, 0.00, 15.40),
    ('CAMACARI / CATU', 'TOCO', 2, 15.40, 0, 0.00, 30.80),
    ('CAMACARI / CATU', '3/4', 2, 15.40, 0, 0.00, 30.80)`,

    `INSERT INTO tolls (rota_destino, tipo_veiculo, qtd_pedagio, valor_me_pedagios, qtd_pedagio2, valor_me_pedagios2, total_pedagios) VALUES
    ('CAMACARI / DIAS DAVILA', 'BONGO', 2, 7.70, 0, 0.00, 15.40),
    ('CAMACARI / DIAS DAVILA', '3/4', 2, 15.40, 0, 0.00, 30.80),
    ('CAMACARI / DIAS DAVILA', 'TOCO', 2, 15.40, 0, 0.00, 30.80),
    ('CAMACARI / DIAS DAVILA', 'DELIVERY', 2, 7.70, 0, 0.00, 15.40),
    ('ITACIMIRIM / LAURO', 'BONGO', 1, 9.30, 2, 7.70, 24.70)`,

    `INSERT INTO tolls (rota_destino, tipo_veiculo, qtd_pedagio, valor_me_pedagios, qtd_pedagio2, valor_me_pedagios2, total_pedagios) VALUES
    ('ITACIMIRIM / LAURO', 'TOCO', 1, 18.70, 2, 15.40, 49.50),
    ('ITACIMIRIM / LAURO', '3/4', 1, 18.70, 2, 15.40, 49.50),
    ('ITACIMIRIM / LAURO', 'DELIVERY', 1, 9.30, 2, 7.70, 24.70),
    ('ITACIMIRIM / LAURO / CAMACARI', 'BONGO', 1, 9.30, 2, 7.70, 24.70),
    ('ITACIMIRIM / LAURO / CAMACARI', '3/4', 1, 18.70, 2, 15.40, 49.50)`,

    `INSERT INTO tolls (rota_destino, tipo_veiculo, qtd_pedagio, valor_me_pedagios, qtd_pedagio2, valor_me_pedagios2, total_pedagios) VALUES
    ('ITACIMIRIM / LAURO / CAMACARI', 'TOCO', 1, 18.70, 2, 15.40, 49.50),
    ('ITACIMIRIM / LAURO / CAMACARI', 'DELIVERY', 1, 9.30, 2, 7.70, 24.70)`
  ];

  for (const query of tollInserts) {
    await database.execAsync(query);
  }
};

// --- Freights Operations ---
export const getFreights = async () => {
  const database = await getDB();
  return await database.getAllAsync('SELECT * FROM freights ORDER BY rota_destino');
};

// Helper for Calculator: Get unique vehicles and average cost
export const getVehicleTypesForCalculator = async () => {
  const database = await getDB();
  return await database.getAllAsync(`
    SELECT tipo_veiculo, AVG(custo_km) as km_value 
    FROM freights 
    GROUP BY tipo_veiculo 
    ORDER BY tipo_veiculo
  `);
};

export const addFreight = async (data: any) => {
  const database = await getDB();
  const {
    rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, 
    tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, 
    qtd_pedagio, valor_me_pedagios, total_pedagios, 
    valor_total_frete, valor_pedido_minimo, percentual_despesa
  } = data;

  return await database.runAsync(
    `INSERT INTO freights (
      rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, 
      tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, 
      qtd_pedagio, valor_me_pedagios, total_pedagios, 
      valor_total_frete, valor_pedido_minimo, percentual_despesa
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, 
    tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, 
    qtd_pedagio, valor_me_pedagios, total_pedagios, 
    valor_total_frete, valor_pedido_minimo, percentual_despesa
  );
};

export const updateFreight = async (id: number, data: any) => {
  const database = await getDB();
  const {
    rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, 
    tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, 
    qtd_pedagio, valor_me_pedagios, total_pedagios, 
    valor_total_frete, valor_pedido_minimo, percentual_despesa
  } = data;

  return await database.runAsync(
    `UPDATE freights SET 
      rota_destino=?, qtd_municipios=?, qtd_max_lojas=?, km_rota=?, custo_km=?, 
      tipo_veiculo=?, ocupacao=?, capacidade=?, reajuste=?, valor_base=?, 
      qtd_pedagio=?, valor_me_pedagios=?, total_pedagios=?, 
      valor_total_frete=?, valor_pedido_minimo=?, percentual_despesa=?
    WHERE id = ?`,
    rota_destino, qtd_municipios, qtd_max_lojas, km_rota, custo_km, 
    tipo_veiculo, ocupacao, capacidade, reajuste, valor_base, 
    qtd_pedagio, valor_me_pedagios, total_pedagios, 
    valor_total_frete, valor_pedido_minimo, percentual_despesa, id
  );
};

export const deleteFreight = async (id: number) => {
  const database = await getDB();
  return await database.runAsync('DELETE FROM freights WHERE id = ?', id);
};

// --- Tolls Operations ---
export const getTolls = async () => {
  const database = await getDB();
  return await database.getAllAsync('SELECT * FROM tolls ORDER BY rota_destino');
};

export const addToll = async (data: any) => {
  const database = await getDB();
  const {
    rota_destino, tipo_veiculo, qtd_pedagio, valor_me_pedagios, 
    qtd_pedagio2, valor_me_pedagios2, total_pedagios
  } = data;

  return await database.runAsync(
    `INSERT INTO tolls (
      rota_destino, tipo_veiculo, qtd_pedagio, valor_me_pedagios, 
      qtd_pedagio2, valor_me_pedagios2, total_pedagios
    ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    rota_destino, tipo_veiculo, qtd_pedagio, valor_me_pedagios, 
    qtd_pedagio2, valor_me_pedagios2, total_pedagios
  );
};

export const updateToll = async (id: number, data: any) => {
  const database = await getDB();
  const {
    rota_destino, tipo_veiculo, qtd_pedagio, valor_me_pedagios, 
    qtd_pedagio2, valor_me_pedagios2, total_pedagios
  } = data;

  return await database.runAsync(
    `UPDATE tolls SET 
      rota_destino=?, tipo_veiculo=?, qtd_pedagio=?, valor_me_pedagios=?, 
      qtd_pedagio2=?, valor_me_pedagios2=?, total_pedagios=?
    WHERE id = ?`,
    rota_destino, tipo_veiculo, qtd_pedagio, valor_me_pedagios, 
    qtd_pedagio2, valor_me_pedagios2, total_pedagios, id
  );
};

export const deleteToll = async (id: number) => {
  const database = await getDB();
  return await database.runAsync('DELETE FROM tolls WHERE id = ?', id);
};
