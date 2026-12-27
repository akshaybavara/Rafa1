import { Component, EventEmitter, HostListener, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  LucideAngularModule,
  Menu,
  X,
  Sparkles,
  Bell,
  Info,
  PackageCheck,
  Leaf,
  Award,
  HelpCircle,
  Mail,
  CheckCircle2,
} from 'lucide-angular';
import { trigger, style, transition, animate } from '@angular/animations';
import { PwaService } from '../../services/pwa.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  templateUrl: './header.component.html',
  animations: [
    trigger('slideDown', [
      transition(':enter', [
        style({ opacity: 0, height: 0 }),
        animate('250ms ease-in-out', style({ opacity: 1, height: '*' }))
      ]),
      transition(':leave', [
        animate('250ms ease-in-out', style({ opacity: 0, height: 0 }))
      ])
    ])
  ]
})
export class HeaderComponent {
  @Output() openNotifyModal = new EventEmitter<void>();
  @Output() pwaNotice = new EventEmitter<string>();

  readonly pwaService = inject(PwaService);

  readonly MenuIcon = Menu;
  readonly XIcon = X;
  readonly SparklesIcon = Sparkles;
  readonly BellIcon = Bell;
  readonly CheckCircle2Icon = CheckCircle2;

  isScrolled = false;
  mobileMenuOpen = false;
  activeSection = 'home';

  navLinks = [
    {
      label: 'Home',
      href: '#home',
      id: 'home',
      icon: null,
      isHome: true,
      iconColor: 'text-emerald-400',
      badgeClass: 'bg-emerald-500/15 border-emerald-500/30',
    },
    {
      label: 'About RAFA',
      href: '#about',
      id: 'about',
      icon: Info,
      isHome: false,
      iconColor: 'text-sky-400',
      badgeClass: 'bg-sky-500/15 border-sky-500/30',
    },
    {
      label: 'Product',
      href: '#product',
      id: 'product',
      icon: PackageCheck,
      isHome: false,
      iconColor: 'text-amber-400',
      badgeClass: 'bg-amber-500/15 border-amber-500/30',
    },
    {
      label: 'Ingredients',
      href: '#ingredients',
      id: 'ingredients',
      icon: Leaf,
      isHome: false,
      iconColor: 'text-lime-400',
      badgeClass: 'bg-lime-500/15 border-lime-500/30',
    },
    {
      label: 'How It Works',
      href: '#how-it-works',
      id: 'how-it-works',
      icon: Sparkles,
      isHome: false,
      iconColor: 'text-violet-400',
      badgeClass: 'bg-violet-500/15 border-violet-500/30',
    },
    {
      label: 'Why RAFA',
      href: '#why-rafa',
      id: 'why-rafa',
      icon: Award,
      isHome: false,
      iconColor: 'text-rose-400',
      badgeClass: 'bg-rose-500/15 border-rose-500/30',
    },
    {
      label: 'FAQs',
      href: '#faqs',
      id: 'faqs',
      icon: HelpCircle,
      isHome: false,
      iconColor: 'text-cyan-400',
      badgeClass: 'bg-cyan-500/15 border-cyan-500/30',
    },
    {
      label: 'Contact',
      href: '#contact',
      id: 'contact',
      icon: Mail,
      isHome: false,
      iconColor: 'text-orange-400',
      badgeClass: 'bg-orange-500/15 border-orange-500/30',
    },
  ];

  async handleInstallApp() {
    this.mobileMenuOpen = false;
    const message = await this.pwaService.promptInstall();
    this.pwaNotice.emit(message);
  }

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isScrolled = window.scrollY > 30;

    const sections = ['home', 'about', 'product', 'ingredients', 'how-it-works', 'why-rafa', 'faqs', 'contact'];
    for (const section of sections) {
      const el = document.getElementById(section);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 140 && rect.bottom >= 140) {
          this.activeSection = section;
          break;
        }
      }
    }
  }

  handleNavClick(event: Event, href: string) {
    event.preventDefault();
    this.mobileMenuOpen = false;
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      const headerOffset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.scrollY - headerOffset;
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      });
    }
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }
}
