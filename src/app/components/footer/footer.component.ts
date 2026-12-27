import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, MapPin, ShieldCheck, ArrowUp, CheckCircle2 } from 'lucide-angular';
import { BRAND_INFO } from '../../data/brand-data';
import { PwaService } from '../../services/pwa.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './footer.component.html'
})
export class FooterComponent {
  @Output() openNotifyModal = new EventEmitter<void>();
  @Output() openPatchTestModal = new EventEmitter<void>();
  @Output() pwaNotice = new EventEmitter<string>();

  readonly pwaService = inject(PwaService);

  readonly MapPinIcon = MapPin;
  readonly ShieldCheckIcon = ShieldCheck;
  readonly ArrowUpIcon = ArrowUp;
  readonly CheckCircle2Icon = CheckCircle2;

  brandInfo = BRAND_INFO;

  navLinks = [
    { label: 'About RAFA', href: '#about' },
    { label: 'Flagship Product', href: '#product' },
    { label: 'Botanical Ingredients', href: '#ingredients' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Why RAFA', href: '#why-rafa' },
    { label: 'FAQs', href: '#faqs' },
    { label: 'Contact', href: '#contact' },
  ];

  async handleInstallApp() {
    const message = await this.pwaService.promptInstall();
    this.pwaNotice.emit(message);
  }

  scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  showAlert(message: string) {
    alert(message);
  }
}
