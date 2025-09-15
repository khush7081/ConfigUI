import { CnhButtonModule } from '@cnh/design-system/kit/components/button';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ButtonStatusBarComponent } from './button-status-bar.component';
import { StatusBarButtonParams } from '@interfaces/status-bar.interface';
import { IconsRegistry } from '@cnh/design-system/icons';
import createSpy = jasmine.createSpy;

describe('ButtonStatusBarComponent', () => {
  let component: ButtonStatusBarComponent;
  let fixture: ComponentFixture<ButtonStatusBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ButtonStatusBarComponent],
      providers: [
        {
          provide: IconsRegistry,
          useValue: {
            registry: [],
            getIcon: createSpy()
          }
        }
      ],
      imports: [CnhButtonModule]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ButtonStatusBarComponent);
    component = fixture.componentInstance;
    component.button = {
      label: 'Add New Key',
      priority: 'transparent',
      iconLeft: 'plus',
      command: createSpy()
    };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set button on init', () => {
    component.agInit(<StatusBarButtonParams>{
      button: {
        label: 'Test Button'
      }
    });
    expect(component.button).toBeTruthy();
  });

  it('should onClick call command', () => {
    component.onClick(new Event('click'));
    expect(component.button.command).toHaveBeenCalled();
  });
});
