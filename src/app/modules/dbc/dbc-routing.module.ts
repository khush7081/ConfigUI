import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { DbcPage } from './dbc.page';

const routes: Routes = [
  {
    path: '',
    component: DbcPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DbcRoutingModule {}
