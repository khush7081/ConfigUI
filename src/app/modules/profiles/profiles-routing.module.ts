import { RouterModule, Routes } from '@angular/router';
import { NgModule } from '@angular/core';
import { ProfilesPage } from './profiles.page';
import { SingleProfileModule } from './single-profile/single-profile.module';
import { CreateProfilePage } from './single-profile/create/create-profile-page.component';
import { EditProfilePage } from './single-profile/edit/edit-profile.page';
import { CanDeactivateGuard } from '../../shared/guards/deactivate/deactivate.guard';
import { PermissionsGuard } from '../../shared/guards/permissions/permissions.guard';
import { PERMISSIONS } from '@constants/permissions';

const routes: Routes = [
  {
    path: '',
    component: ProfilesPage
  },
  {
    path: 'create',
    component: CreateProfilePage,
    canDeactivate: [CanDeactivateGuard],
    canActivate: [PermissionsGuard],
    data: { permissions: PERMISSIONS.CONFIGURATIONS_CREATE }
  },
  {
    path: ':id/version/:version/:profile/:activerevision/:haspending',
    component: EditProfilePage
  },
  {
    path: 'edit/:id/version/:version/:profile/:activerevision/:haspending',
    component: EditProfilePage,
    canDeactivate: [CanDeactivateGuard],
    canActivate: [PermissionsGuard],
    data: { permissions: PERMISSIONS.REVISIONS_UPDATE }
  }
];

@NgModule({
  imports: [SingleProfileModule, RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ProfilesRoutingModule {}
