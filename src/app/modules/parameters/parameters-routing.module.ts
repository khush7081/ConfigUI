import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { CanParamsPage } from './can/can-params.page';
import { SignalParamsPage } from './signal/signal-params.page';
import { ParametersPage } from './parameters.page';
import { ViewParameterComponent } from './details/view/view-parameter.component';
import { CanTemplatesComponent } from './can/templates/list/can-templates.component';
import { CanParametersComponent } from './can/parameters/list/can-parameters.component';
import { EditParameterComponent } from './details/edit/edit-parameter.component';
import { CreateTemplateComponent } from './details/create-template/create-template.component';
import { CreateParameterComponent } from './details/create/create-parameter.component';
import { EditTemplateComponent } from './details/edit-template/edit-template.component';
import { SignalTemplatesComponent } from './signal/templates/list/signal-templates.component';
import { SignalParametersComponent } from './signal/parameters/list/signal-parameters.component';
import { PermissionsGuard } from '../../shared/guards/permissions/permissions.guard';
import { PERMISSIONS } from '@constants/permissions';

const routes: Routes = [
  {
    path: '',
    component: ParametersPage,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'can'
      },
      {
        path: 'can',
        component: CanParamsPage,
        children: [
          {
            path: '',
            pathMatch: 'full',
            redirectTo: 'list'
          },
          {
            path: 'list',
            component: CanParametersComponent
          },
          {
            path: 'templates',
            component: CanTemplatesComponent
          }
        ]
      },
      {
        path: 'signal',
        component: SignalParamsPage,
        children: [
          {
            path: '',
            pathMatch: 'full',
            redirectTo: 'list'
          },
          {
            path: 'list',
            component: SignalParametersComponent
          },
          {
            path: 'templates',
            component: SignalTemplatesComponent
          }
        ]
      }
    ]
  },
  {
    path: 'details/:id',
    component: ViewParameterComponent
  },
  {
    path: ':type/list/create',
    component: CreateParameterComponent,
    canActivate: [PermissionsGuard],
    data: { permissions: PERMISSIONS.CAN_PARAMETERS_TEMPLATES_CREATE }
  },
  {
    path: ':type/list/edit/:id',
    component: EditParameterComponent,
    canActivate: [PermissionsGuard],
    data: { permissions: PERMISSIONS.CAN_PARAMETERS_TEMPLATES_UPDATE }
  },
  {
    path: ':type/templates/create',
    component: CreateTemplateComponent,
    canActivate: [PermissionsGuard],
    data: { permissions: PERMISSIONS.TEMPLATES_CREATE }
  },
  {
    path: ':type/templates/edit/:id',
    component: EditTemplateComponent,
    canActivate: [PermissionsGuard],
    data: { permissions: PERMISSIONS.TEMPLATES_UPDATE }
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ParametersRoutingModule {}
