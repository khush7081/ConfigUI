import { Directive, Input, TemplateRef, ViewContainerRef, OnInit } from '@angular/core';
import { PermissionsService } from '../../services/permission/permission.service';

@Directive({
  selector: '[appHasPermission]'
})
export class HasPermissionDirective implements OnInit {
  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private permissionsService: PermissionsService
  ) {}

  private permissions: string[] = [];
  private isHidden = true;

  ngOnInit() {
    this.updateViewOnSubscription();
  }

  private updateViewOnSubscription() {
    this.permissionsService?.onPermissionFetched?.subscribe(() => {
      this.updateView();
    });
  }

  @Input() set appHasPermission(permissions: string[]) {
    this.permissions = permissions;
  }

  private updateView() {
    if (this.checkPermission()) {
      if (this.isHidden) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.isHidden = false;
      }
    } else {
      this.isHidden = true;
      this.viewContainer.clear();
    }
  }

  private checkPermission() {
    return this.permissionsService.hasPermissions(this.permissions);
  }
}
