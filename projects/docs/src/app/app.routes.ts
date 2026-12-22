import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/introduction/introduction').then((m) => m.IntroductionComponent),
  },
  {
    path: 'blocks',
    loadChildren: () => import('./pages/blocks/blocks.routes'),
  },
  {
    path: 'block-preview/:id',
    loadComponent: () =>
      import('./pages/blocks/block-preview.page').then((m) => m.BlockPreviewPage),
  },
  {
    path: 'templates',
    loadChildren: () => import('../../../templates/templates.routes'),
  },
  {
    path: 'docs',
    loadChildren: () => import('./pages/docs/docs.routes'),
  },
  {
    path: 'charts',
    loadComponent: () => import('./pages/charts/chart.page').then((m) => m.ChartPageComponent),
    children: [
      {
        path: '',
        redirectTo: 'introduction',
        pathMatch: 'full',
      },
      {
        path: 'introduction',
        loadComponent: () =>
          import('./pages/charts/charts-introduction').then((m) => m.ChartsIntroduction),
      },
      {
        path: 'area',
        loadComponent: () =>
          import('./pages/charts/pages/area-chart.page').then((m) => m.AreaChartPageComponent),
      },
      {
        path: 'bar',
        loadComponent: () =>
          import('./pages/charts/pages/bar-chart.page').then((m) => m.BarChartPageComponent),
      },
      {
        path: 'composed',
        loadComponent: () =>
          import('./pages/charts/pages/composed-chart.page').then(
            (m) => m.ComposedChartPageComponent,
          ),
      },
      {
        path: 'line',
        loadComponent: () =>
          import('./pages/charts/pages/line-chart.page').then((m) => m.LineChartPageComponent),
      },
      {
        path: 'pie',
        loadComponent: () =>
          import('./pages/charts/pages/pie-chart.page').then((m) => m.PieChartPageComponent),
      },
      {
        path: 'donut',
        loadComponent: () =>
          import('./pages/charts/pages/donut-chart.page').then((m) => m.DonutChartPageComponent),
      },
      {
        path: 'sparkline',
        loadComponent: () =>
          import('./pages/charts/pages/sparkline-chart.page').then(
            (m) => m.SparklineChartPageComponent,
          ),
      },
      {
        path: 'heatmap',
        loadComponent: () =>
          import('./pages/charts/pages/heatmap-chart.page').then(
            (m) => m.HeatmapChartPageComponent,
          ),
      },
      {
        path: 'radial',
        loadComponent: () =>
          import('./pages/charts/pages/radial-chart.page').then((m) => m.RadialChartPageComponent),
      },
    ],
  },
  {
    path: '404',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
  {
    path: '**',
    loadComponent: () => import('./pages/not-found/not-found').then((m) => m.NotFound),
  },
];
