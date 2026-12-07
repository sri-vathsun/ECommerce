import { TestBed } from '@angular/core/testing';
import { Home } from './home';

describe('Home', () => {

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [Home]
    }).compileComponents();

  });

  it('should create the component', () => {

    const fixture = TestBed.createComponent(Home);

    const component = fixture.componentInstance;

    expect(component).toBeTruthy();

  });

  it('should display the welcome heading', () => {

    const fixture = TestBed.createComponent(Home);

    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Welcome');

  });

});