# Portafolio · Bayron Pérez Lecaros

Sitio estático en **Angular 19** (sin base de datos) para mostrar:

- Vista previa interactiva de paneles (Looker Studio y el Panel de precios hecho con Claude), **con datos 100% ficticios**.
- Consultas SQL de ejemplo para Google BigQuery.
- Proyectos web (Angular, Django, MongoDB).
- Experiencia, habilidades y contacto.

## Correr en local

```bash
npm install
npm start          # http://localhost:4200
npm run build      # genera dist/portafolio/browser
```

## Dónde editar el contenido

| Qué | Archivo |
| --- | --- |
| Nombre, textos, experiencia, habilidades, proyectos web, consultas SQL | `src/app/data/profile.ts` |
| Paneles (KPIs, gráficos, tablas) | `src/app/data/dashboards.ts` |
| Simulador de precios | `src/app/shared/price-simulator.component.ts` |
| Colores (tema claro/oscuro) | `src/styles.scss` |

Para agregar un panel de **Power BI**, copia un objeto del arreglo `DASHBOARDS` en `dashboards.ts`
y pon `tool: 'Power BI'`. El filtro por herramienta aparece solo.

> Regla: nunca pegues cifras, nombres de clientes, RUT, correos ni nombres reales de productos
> o laboratorios. Usa `monthly()` y `rng()` de `src/app/data/fake.ts` para generar datos.

## Publicar en Vercel

1. Sube la carpeta a un repositorio de GitHub.
2. En Vercel: **Add New → Project →** elige el repositorio.
3. Vercel lee `vercel.json` (build `npm run build`, salida `dist/portafolio/browser`,
   y redirección de rutas a `index.html` para que `/panel/...` funcione al recargar).
4. Deploy.
