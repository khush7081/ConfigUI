import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginPage } from './modules/login/login.page';
import { LoginModule } from './modules/login/login.module';
import { NotFoundPage } from './modules/not-found/not-found.page';
import { NotFoundModule } from './modules/not-found/not-found.module';
import { AuthGuard } from '@auth0/auth0-angular';
import { UnauthorizedGuard } from './shared/guards/unauthorized/unautorized.guard';
import { CanDeactivateGuard } from './shared/guards/deactivate/deactivate.guard';
import { isProductionEnvironment } from '@constants/general.constants';

const DDI_DBC_ROUTING = [
  {
    path: 'dbc',
    loadChildren: () => import('./modules/dbc/dbc.module').then(m => m.DbcModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'catalog',
    loadChildren: () => import('./modules/catalog/catalog.module').then(m => m.CatalogModule),
    canActivate: [AuthGuard]
  }
];

const routes: Routes = [
  {
    path: '',
    redirectTo: '/login',
    pathMatch: 'full'
  },
  {
    path: 'login',
    component: LoginPage,
    canActivate: [UnauthorizedGuard]
  },
  {
    path: 'parameters',
    loadChildren: () => import('./modules/parameters/parameters.module').then(m => m.ParametersModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'configurations',
    loadChildren: () => import('./modules/profiles/profiles.module').then(m => m.ProfilesModule),
    canActivate: [AuthGuard]
  },
  ...(isProductionEnvironment ? [] : DDI_DBC_ROUTING),
  {
    path: 'not-found',
    component: NotFoundPage
  },
  {
    path: '**',
    redirectTo: '/not-found'
  }
];

@NgModule({
  imports: [LoginModule, NotFoundModule, RouterModule.forRoot(routes)],
  providers: [CanDeactivateGuard],
  exports: [RouterModule]
})
export class AppRoutingModule {}
