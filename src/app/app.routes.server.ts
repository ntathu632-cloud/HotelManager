import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  { path: '',                         renderMode: RenderMode.Client },
  { path: 'login',                    renderMode: RenderMode.Client },
  { path: 'register',                 renderMode: RenderMode.Client },
  { path: 'phong',                    renderMode: RenderMode.Client },
  { path: 'tai-khoan/**',             renderMode: RenderMode.Client },
  { path: 'unauthorized',             renderMode: RenderMode.Client },
  { path: 'admin-dashboard/**',       renderMode: RenderMode.Client },
  { path: 'reception-dashboard/**',   renderMode: RenderMode.Client },
  { path: 'customer-portal/**',       renderMode: RenderMode.Client },
  { path: '**',                       renderMode: RenderMode.Client }
];
