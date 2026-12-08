import { Component , OnInit, OnDestroy} from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})

export class Home implements OnInit , OnDestroy {
  customerName = '';

  title = 'Welcome to ShopEase';

  description = 'Discover amazing products';

  imageUrl = 'assets/banner.jpg';

  ngOnInit() {
    console.log('Home component initialized');
  }

  ngOnDestroy() {
    console.log('Home component destroyed');
  }

  showMessage() {
  alert('Welcome to ShopEase!');
}
}
