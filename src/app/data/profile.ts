export const PROFILE = {
  name: 'Bayron Pérez Lecaros',
  role: 'Ingeniero en Informática · Analista de Datos & E-commerce',
  location: 'Melipilla, Región Metropolitana, Chile',
  pitch:
    'Ingeniero en Informática con experiencia en análisis de datos, reportería y e-commerce. Diseño dashboards y automatizo reportes con SQL, Google BigQuery, Looker Studio y Power BI para apoyar la toma de decisiones.',
  about: [
    'Actualmente trabajo en Farmacia Cofar analizando información de ventas, clientes, pedidos web y precios. Modelo y consulto datos en Google BigQuery, optimizo consultas SQL, integro bases de datos conectadas al CRM y consolido reportes ejecutivos para las áreas de E-commerce, Comercial, Marketing y Gerencia.',
    'En paralelo desarrollo proyectos con Python, Django, Angular y MongoDB, enfocados en automatización, gestión de información y desarrollo web.',
    'Uso la inteligencia artificial como apoyo en mi trabajo: me ayuda a aterrizar ideas, acelerar el desarrollo y automatizar análisis de datos, mientras el diseño, las reglas de negocio y la validación de los resultados quedan a mi cargo.',
    'Me caracterizo por el pensamiento analítico, la facilidad para aprender nuevas tecnologías y el foco en la mejora continua.',
  ],
  email: 'bay.plecaros@gmail.com',
  linkedin: 'https://www.linkedin.com/in/bayron-perez-lecaros/',
  github: 'https://github.com/beastyboty',
};

export const EXPERIENCE = [
  {
    role: 'Analista de Datos y E-commerce',
    company: 'Farmacia Cofar',
    period: 'Ago 2023 – actualidad',
    points: [
      'Dashboards en Looker Studio y Power BI para seguir KPIs comerciales y de e-commerce.',
      'Modelamiento y consultas en Google BigQuery; optimización de SQL para bajar tiempos de proceso.',
      'Integración de bases de datos conectadas al CRM y consolidación de reportes ejecutivos.',
      'Automatización de reportes de venta y del análisis de precios de la competencia.',
      'Integración de datos con una plataforma de marketing automatizado: tablas y vistas en BigQuery con órdenes, clientes, productos y carros abandonados.',
      'Revisión de la calidad de los datos de rentabilidad: detección de inconsistencias y reporte al área responsable para su corrección.',
      'Pruebas de QA en apoyo al área de TI: elaboración del plan de pruebas, ejecución de casos y entrega de evidencias.',
      'Trabajo con E-commerce, Marketing, Comercial y Gerencia; mejoras del sitio web y procesos digitales.',
    ],
  },
  {
    role: 'Asistente de Soporte TI',
    company: 'Droguería Soclifar',
    period: 'May 2022 – Ago 2023',
    points: [
      'Atención de incidencias de hardware y software, presencial y remota.',
      'Inventario tecnológico, implementación de sistemas y coordinación con proveedores.',
    ],
  },
  {
    role: 'Asesor Click & Collect',
    company: 'Falabella',
    period: 'Nov 2020 – Ene 2022',
    points: ['Coordinación de pedidos en tienda, control de entregas e inventario y atención al cliente.'],
  },
];

export const EDUCATION = [
  { title: 'Ingeniería en Informática', org: 'Duoc UC', period: '2018 – 2022' },
  { title: 'Diplomado en Ciberseguridad', org: 'Duoc UC', period: '2023 – 2024' },
  { title: 'Azure AI Fundamentals (AI-900)', org: 'Microsoft', period: 'Certificación' },
  { title: 'Foundations: Data, Data, Everywhere', org: 'Google · Coursera', period: '2024' },
];

export const SKILLS = [
  { group: 'Datos y BI', items: ['SQL', 'Google BigQuery', 'Looker Studio', 'Power BI · DAX', 'Excel avanzado'] },
  { group: 'Desarrollo web', items: ['Angular', 'TypeScript', 'Django / DRF', 'Python', 'HTML · SCSS'] },
  { group: 'Bases de datos', items: ['BigQuery', 'SQL Server (SSMS)', 'MySQL', 'MongoDB'] },
  { group: 'Automatización', items: ['Python', 'PowerShell', 'Scraping', 'Correos HTML', 'IA aplicada al análisis'] },
  { group: 'Calidad', items: ['Plan de pruebas QA', 'Evidencias de pruebas', 'Calidad de datos'] },
  { group: 'Herramientas', items: ['Git', 'Linux', 'Vercel', 'Soporte TI'] },
];

export interface WebProject {
  name: string;
  /** trabajo = descrito de forma general, sin datos reales ni pendientes */
  scope: 'trabajo' | 'personal';
  kind: string;
  status: 'live' | 'paused' | 'internal';
  statusText: string;
  description: string;
  highlights: string[];
  stack: string[];
  url?: string;
  next?: string;
  /** Problemas reales que aparecieron y cómo se resolvieron */
  challenges?: string[];
}

export const WEB_PROJECTS: WebProject[] = [
  {
    name: 'Integración de datos para marketing automatizado',
    scope: 'trabajo',
    kind: 'Integración de datos · Marketing',
    status: 'internal',
    statusText: 'Uso interno',
    description:
      'Preparé la información del e-commerce para una plataforma externa de marketing que envía correos automáticos a los clientes (post compra, carros abandonados y campañas). Construí en BigQuery las tablas y vistas que la plataforma consume cada día.',
    highlights: [
      'Tablas y vistas de órdenes, clientes, productos, categorías, colecciones y carros abandonados, actualizadas automáticamente',
      'Clientes consolidados desde cuentas registradas e invitados, extrayendo datos de contacto y perfil desde JSON',
      'Catálogo con estado web, link e imagen del producto, stock por bodega y promoción vigente',
      'Colecciones de productos para segmentar campañas (por ejemplo, descuento progresivo)',
    ],
    challenges: [
      'Notas de crédito: con subconsultas excluí las órdenes anuladas, para que ningún cliente reciba un correo de agradecimiento por una compra anulada.',
      'Duplicados: crucé las ventas con los pedidos web para identificar cada pedido una sola vez y dejar un único cobro de despacho por orden.',
      'Consistencia: ajusté la lógica para que los totales coincidan con el reporte oficial de ventas.',
      'Calidad de datos: detecté inconsistencias en la fuente, las documenté y las reporté al área responsable para su corrección.',
    ],
    stack: ['BigQuery', 'SQL', 'MongoDB', 'JSON', 'Vistas automatizadas'],
  },
  {
    name: 'Reporte de venta automático por correo',
    scope: 'trabajo',
    kind: 'Automatización',
    status: 'internal',
    statusText: 'Uso interno',
    description:
      'Proceso que toma el archivo Excel de ventas, lo revisa y analiza, y envía automáticamente un correo con el seguimiento de la venta, usando una plantilla HTML con el formato definido por Gerencia.',
    highlights: [
      'Lectura y validación del archivo Excel de ventas',
      'Cálculo de indicadores de seguimiento (avance, comparación con periodos anteriores)',
      'Correo HTML con estructura y diseño definidos por Gerencia, enviado sin intervención manual',
    ],
    stack: ['Python', 'Excel', 'HTML / CSS para correo', 'Tareas programadas'],
  },
  {
    name: 'Consultor de precios de la competencia',
    scope: 'trabajo',
    kind: 'Automatización · Scraping',
    status: 'internal',
    statusText: 'Uso interno',
    description:
      'Herramienta web para consultar en segundos el precio de un producto en distintas tiendas online. Indexa los sitemaps públicos de cada sitio y lee el precio vigente directamente desde la página del producto.',
    highlights: [
      'Índice local de sitemaps que se renueva solo cada 24 horas',
      'Lectores por tipo de tienda (VTEX, Shopify, HTML) y navegador sin interfaz para los sitios que cargan el precio con JavaScript',
      'Disponible en la red interna para que otros equipos la usen',
    ],
    stack: ['Python', 'Scraping', 'HTML / JavaScript', 'Chrome headless'],
  },
  {
    name: 'ALZIA',
    scope: 'personal',
    kind: 'Desarrollo web',
    status: 'paused',
    statusText: 'En pausa',
    description:
      'Plataforma chilena de transparencia, reputación y oportunidades laborales: las personas opinan y siguen sus reclamos sobre organizaciones, y estas responden, publican ofertas y gestionan postulaciones.',
    highlights: [
      'API REST con Django REST Framework (monolito modular) y autenticación JWT por roles',
      'MongoDB con 10 colecciones e índices; CV en PDF guardados de forma privada en GridFS',
      'Dos aplicaciones Angular: sitio público y panel de administración (moderación, reportes, auditoría)',
      'Reglas de privacidad y debido proceso: opiniones anónimas, revisión humana y apelaciones',
    ],
    stack: ['Angular', 'Django REST', 'MongoDB', 'GridFS', 'JWT'],
    next: 'Próximo paso: completar las pruebas de permisos y privacidad y desplegar la API en la nube.',
  },
  {
    name: 'JM Pastelería',
    scope: 'personal',
    kind: 'Desarrollo web',
    status: 'live',
    statusText: 'En producción',
    description:
      'Catálogo web para una pastelería artesanal de Melipilla. Sitio estático, sin base de datos, pensado para que los clientes vean productos y precios y escriban directo por WhatsApp.',
    highlights: [
      'Categorías: tortas, masas, queques, tartas y kuchen',
      'Precio unitario y mayorista en cada producto destacado',
      'Contacto por WhatsApp e Instagram, ubicación y páginas legales',
    ],
    stack: ['Angular 19', 'SCSS', 'Vercel'],
    url: 'https://jm-pasteleria-w2av.vercel.app/',
  },
  {
    name: 'CosPrice',
    scope: 'personal',
    kind: 'Desarrollo web · Scraping',
    status: 'paused',
    statusText: 'En pausa',
    description:
      'Comparador de precios: un scraper en Python recolecta precios de distintas tiendas, una API REST en Django guarda productos, precios e historial de cambios, y un front en Angular permite consultarlos.',
    highlights: [
      'API REST para productos, precios e historial de cambios',
      'Front en Angular para buscar y comparar',
      'Scraping de precios con Python',
    ],
    stack: ['Angular', 'Django REST', 'Python', 'Scraping'],
    url: 'https://usuario-front-end-cosprice-kqsr6jmhn-beastybotys-projects.vercel.app/',
    next: 'Próximo paso: programar el scraping para que corra solo en la nube (tarea programada) y alimente la API.',
  },
];

export interface SqlSample {
  id: string;
  title: string;
  why: string;
  concepts: string[];
  sql: string;
}

/** Consultas de ejemplo. Proyecto, datasets y tablas son nombres genéricos. */
export const SQL_SAMPLES: SqlSample[] = [
  {
    id: 'marketing',
    title: 'Órdenes limpias para marketing automatizado',
    why: 'Base de la integración con la plataforma de correos: excluye pedidos anulados con nota de crédito y pedidos que solo traen despacho, y deja un despacho por orden.',
    concepts: ['CTE', 'Subconsultas', 'ROW_NUMBER()', 'UNION ALL'],
    sql: `-- Órdenes para la plataforma de marketing: sin anulaciones, sin duplicados
WITH ordenes_anuladas AS (
  -- si un pedido tiene nota de crédito, se excluye completo
  SELECT DISTINCT id_pedido
  FROM \`mi-proyecto.ventas.rentabilidad\`
  WHERE tipo_documento LIKE 'NC%'
),
solo_despacho AS (
  -- pedidos donde lo único cobrado es el despacho
  SELECT id_pedido
  FROM \`mi-proyecto.ventas.rentabilidad\`
  GROUP BY id_pedido
  HAVING COUNTIF(NOT LOWER(producto) LIKE '%despacho%') = 0
),
base AS (
  SELECT DISTINCT r.id_pedido, r.sku, r.producto, r.unidades, r.total_neto,
         r.fecha_documento, r.rut_cliente, r.email_cliente
  FROM \`mi-proyecto.ventas.rentabilidad\` AS r
  JOIN \`mi-proyecto.web.pedidos\` AS p USING (id_pedido)   -- pedido real de la web
  WHERE r.tipo_documento NOT LIKE 'NC%'
    AND r.id_pedido NOT IN (SELECT id_pedido FROM ordenes_anuladas)
    AND r.id_pedido NOT IN (SELECT id_pedido FROM solo_despacho)
    AND r.rut_cliente NOT IN ('', '11111111-1')                -- RUT genéricos fuera
),
total_orden AS (
  SELECT id_pedido, SUM(total_neto) AS total_orden
  FROM base
  GROUP BY id_pedido
),
productos AS (
  SELECT id_pedido, sku, MAX(producto) AS producto,
         SUM(unidades) AS unidades, SUM(total_neto) AS monto_linea,
         MIN(fecha_documento) AS fecha, MAX(rut_cliente) AS rut_cliente,
         MAX(email_cliente) AS email_cliente
  FROM base
  WHERE NOT LOWER(producto) LIKE '%despacho%'
  GROUP BY id_pedido, sku
),
despacho AS (
  SELECT id_pedido, sku, producto, unidades, total_neto AS monto_linea,
         fecha_documento AS fecha, rut_cliente, email_cliente
  FROM base
  WHERE LOWER(producto) LIKE '%despacho%'
  QUALIFY ROW_NUMBER() OVER (PARTITION BY id_pedido ORDER BY fecha_documento) = 1
)
SELECT x.*, t.total_orden
FROM (
  SELECT * FROM productos
  UNION ALL
  SELECT * FROM despacho
) AS x
JOIN total_orden AS t USING (id_pedido);`,
  },
  {
    id: 'nuevos',
    title: 'Clientes nuevos vs recurrentes',
    why: 'Base del panel de clientes: marca cada compra según si es la primera del RUT o no.',
    concepts: ['CTE', 'MIN() OVER', 'DATE_TRUNC'],
    sql: `-- Marca cada compra como "nuevo" o "recurrente" según la primera compra del RUT
WITH compras AS (
  SELECT
    rut_cliente,
    docto_numero,
    DATE(docto_fecha) AS fecha,
    SUM(total_neto)   AS total_neto
  FROM \`mi-proyecto.ventas.rentabilidad\`
  WHERE canal_venta IN ('WEB', 'WEB VTA ASISTIDA')
    AND rut_cliente IS NOT NULL
  GROUP BY 1, 2, 3
),
con_primera AS (
  SELECT
    *,
    MIN(fecha) OVER (PARTITION BY rut_cliente) AS primera_compra
  FROM compras
)
SELECT
  DATE_TRUNC(fecha, MONTH) AS mes,
  IF(fecha = primera_compra, 'Cliente nuevo', 'Cliente recurrente') AS tipo_cliente,
  COUNT(DISTINCT rut_cliente) AS clientes,
  SUM(total_neto)             AS venta_neta
FROM con_primera
GROUP BY mes, tipo_cliente
ORDER BY mes, tipo_cliente;`,
  },
  {
    id: 'recompra',
    title: 'Próxima compra y estado de recompra',
    why: 'Estima cuándo debería volver cada cliente según su propio ritmo de compra y lo clasifica para el call center.',
    concepts: ['LAG()', 'WINDOW', 'QUALIFY', 'DATE_DIFF'],
    sql: `-- Estima la próxima compra de cada cliente y lo clasifica para el call center
DECLARE dias_por_defecto INT64 DEFAULT 30;

WITH compras AS (
  SELECT rut_cliente, sku, DATE(docto_fecha) AS fecha, SUM(unidades) AS unidades
  FROM \`mi-proyecto.ventas.rentabilidad\`
  WHERE nombre_promocion LIKE 'PDP%'
  GROUP BY 1, 2, 3
),
ritmo AS (
  SELECT
    *,
    -- días que duró cada unidad de la compra anterior
    SAFE_DIVIDE(DATE_DIFF(fecha, LAG(fecha) OVER w, DAY), LAG(unidades) OVER w) AS dias_por_unidad
  FROM compras
  WINDOW w AS (PARTITION BY rut_cliente, sku ORDER BY fecha)
),
ultima AS (
  SELECT
    rut_cliente, sku, fecha AS ultima_compra, unidades,
    COALESCE(AVG(dias_por_unidad) OVER (PARTITION BY rut_cliente, sku), dias_por_defecto) AS dias_por_unidad
  FROM ritmo
  WHERE TRUE
  QUALIFY ROW_NUMBER() OVER (PARTITION BY rut_cliente, sku ORDER BY fecha DESC) = 1
),
estimado AS (
  SELECT
    *,
    DATE_ADD(ultima_compra, INTERVAL CAST(dias_por_unidad * unidades AS INT64) DAY) AS proxima_compra
  FROM ultima
)
SELECT
  *,
  CASE
    WHEN DATE_DIFF(CURRENT_DATE(), proxima_compra, DAY) <= -5 THEN 'Al día'
    WHEN DATE_DIFF(CURRENT_DATE(), proxima_compra, DAY) <= 0  THEN 'Próximo'
    WHEN DATE_DIFF(CURRENT_DATE(), proxima_compra, DAY) <= 60 THEN 'Atrasado'
    ELSE 'Perdido'
  END AS estado_recompra
FROM estimado;`,
  },
  {
    id: 'competencia',
    title: 'Precio sugerido vs la competencia',
    why: 'Alimenta el simulador del Panel de precios: cadena más barata por SKU, precio sugerido y margen actual.',
    concepts: ['QUALIFY', 'ROW_NUMBER()', 'LEAST', 'SAFE_DIVIDE'],
    sql: `-- Cadena con el menor precio final por SKU y precio sugerido (− $5)
WITH precios AS (
  SELECT
    sku,
    cadena,
    LEAST(precio_normal, IFNULL(precio_oferta, precio_normal)) AS precio_final
  FROM \`mi-proyecto.pricing.scraping_competencia\`
  WHERE fecha_scraping = (
    SELECT MAX(fecha_scraping) FROM \`mi-proyecto.pricing.scraping_competencia\`
  )
),
mas_barata AS (
  SELECT sku, cadena, precio_final
  FROM precios
  WHERE TRUE
  QUALIFY ROW_NUMBER() OVER (PARTITION BY sku ORDER BY precio_final) = 1
)
SELECT
  p.sku,
  p.nombre_web,
  p.precio_final                 AS precio_propio,
  m.cadena                       AS cadena_mas_barata,
  m.precio_final                 AS precio_competencia,
  m.precio_final - 5             AS precio_sugerido,
  ROUND(SAFE_DIVIDE(p.precio_final / 1.19 - c.costo_neto, p.precio_final / 1.19) * 100, 1) AS margen_actual_pct
FROM \`mi-proyecto.web.precios_hoy\` AS p
JOIN mas_barata AS m USING (sku)
LEFT JOIN \`mi-proyecto.ventas.costos_diarios\` AS c
  ON c.sku = p.sku AND c.fecha = CURRENT_DATE('America/Santiago')
WHERE p.precio_final > m.precio_final   -- solo donde estamos más caros
ORDER BY p.precio_final - m.precio_final DESC;`,
  },
  {
    id: 'cltv',
    title: 'Customer Lifetime Value por antigüedad',
    why: 'Agrupa a los clientes por meses de vida (primera a última compra) y calcula su valor promedio.',
    concepts: ['Agregación', 'CASE', 'DATE_DIFF', 'SAFE_DIVIDE'],
    sql: `-- CLTV por tramo de tiempo de vida del cliente
WITH por_cliente AS (
  SELECT
    rut_cliente,
    COUNT(DISTINCT docto_numero) AS compras,
    SUM(total_neto)              AS total_neto,
    DATE_DIFF(MAX(DATE(docto_fecha)), MIN(DATE(docto_fecha)), MONTH) AS vida_meses
  FROM \`mi-proyecto.ventas.rentabilidad\`
  WHERE rut_cliente IS NOT NULL
  GROUP BY rut_cliente
)
SELECT
  CASE
    WHEN vida_meses = 0  THEN '0 meses'
    WHEN vida_meses = 1  THEN '1 mes'
    WHEN vida_meses <= 4 THEN '2 a 4 meses'
    WHEN vida_meses <= 15 THEN '5 a 15 meses'
    ELSE '16+ meses'
  END                                    AS rango_tiempo_vida,
  COUNT(*)                               AS clientes,
  ROUND(AVG(compras), 1)                 AS compras_promedio,
  ROUND(AVG(total_neto))                 AS cltv_por_cliente,
  ROUND(SAFE_DIVIDE(SUM(total_neto), SUM(NULLIF(vida_meses, 0)))) AS cltv_por_mes
FROM por_cliente
GROUP BY rango_tiempo_vida
ORDER BY MIN(vida_meses);`,
  },
  {
    id: 'merge',
    title: 'Historial diario de precios (MERGE)',
    why: 'Carga incremental: guarda una foto diaria de los precios web sin duplicar filas.',
    concepts: ['MERGE', 'Carga incremental', 'Zona horaria'],
    sql: `-- Guarda el historial diario de precios web sin duplicar filas
MERGE \`mi-proyecto.web.historial_precios\` AS h
USING (
  SELECT
    sku,
    CURRENT_DATE('America/Santiago') AS fecha,
    precio_normal,
    precio_oferta,
    nombre_promocion,
    estado_web
  FROM \`mi-proyecto.web.productos_backoffice\`
) AS s
ON h.sku = s.sku AND h.fecha = s.fecha
WHEN MATCHED AND (
     h.precio_normal != s.precio_normal
  OR IFNULL(h.precio_oferta, 0) != IFNULL(s.precio_oferta, 0)
) THEN
  UPDATE SET
    precio_normal    = s.precio_normal,
    precio_oferta    = s.precio_oferta,
    nombre_promocion = s.nombre_promocion,
    estado_web       = s.estado_web
WHEN NOT MATCHED THEN
  INSERT (sku, fecha, precio_normal, precio_oferta, nombre_promocion, estado_web)
  VALUES (s.sku, s.fecha, s.precio_normal, s.precio_oferta, s.nombre_promocion, s.estado_web);`,
  },
];
