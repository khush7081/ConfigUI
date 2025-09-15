import { Component, OnInit } from '@angular/core';
import { PermissionsService } from './shared/services/permission/permission.service';

@Component({
  selector: 'cpm-root',
  templateUrl: './app.component.html'
})
export class AppComponent implements OnInit {
  constructor(private permissionsService: PermissionsService) {}

  ngOnInit(): void {
    this.permissionsService.getToken();
  }
}
