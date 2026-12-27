import { Component, EventEmitter, HostListener, Output, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { BRAND_INFO, FAQS } from '../../data/brand-data';

interface ChatMessage {
  sender: 'bot' | 'user';
  text: string;
  time: string;
}

@Component({
  selector: 'app-contact-widget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact-widget.component.html',
  animations: [
    trigger('menuStack', [
      transition(':enter', [
        query(
          '.widget-pill',
          [
            style({ opacity: 0, transform: 'translateY(14px) scale(0.92)' }),
            stagger(55, [
              animate(
                '220ms cubic-bezier(0.22, 1, 0.36, 1)',
                style({ opacity: 1, transform: 'translateY(0) scale(1)' })
              ),
            ]),
          ],
          { optional: true }
        ),
      ]),
      transition(':leave', [
        query(
          '.widget-pill',
          [
            stagger(-35, [
              animate(
                '150ms ease-in',
                style({ opacity: 0, transform: 'translateY(10px) scale(0.92)' })
              ),
            ]),
          ],
          { optional: true }
        ),
      ]),
    ]),
    trigger('chatPanelAnim', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(16px) scale(0.95)' }),
        animate(
          '240ms cubic-bezier(0.22, 1, 0.36, 1)',
          style({ opacity: 1, transform: 'translateY(0) scale(1)' })
        ),
      ]),
      transition(':leave', [
        animate(
          '170ms ease-in',
          style({ opacity: 0, transform: 'translateY(12px) scale(0.96)' })
        ),
      ]),
    ]),
  ],
})
export class ContactWidgetComponent {
  @Output() openNotifyModal = new EventEmitter<void>();
  @ViewChild('chatScroll') chatScroll?: ElementRef<HTMLDivElement>;

  // Matches OWNER_MOBILE_NUMBER in BrandDataService
  readonly phoneNumber = '919627842153';
  readonly brandInfo = BRAND_INFO;

  isMenuOpen = false;
  isChatOpen = false;
  draftMessage = '';

  quickTopics = [
    { label: 'Shades', query: 'What shades are available?' },
    { label: 'Ingredients', query: 'What ingredients are included?' },
    { label: 'How to Use', query: 'How do I use RAFA?' },
    { label: 'Launch Date', query: 'When is RAFA launching?' },
    { label: 'Patch Test', query: 'Why should I perform a patch test?' },
  ];

  messages: ChatMessage[] = [
    {
      sender: 'bot',
      text: 'Namaste! Welcome to RAFA by Farheen Ravindra. How can we help you today?',
      time: this.formatTime(new Date()),
    },
  ];

  get whatsappHref(): string {
    const text = 'Hi RAFA team, I would like to know more about RAFA Natural Mehendi Hair Colour.';
    return `https://wa.me/${this.phoneNumber}?text=${encodeURIComponent(text)}`;
  }

  get whatsappDraftHref(): string {
    const lastUserMsg = [...this.messages].reverse().find((m) => m.sender === 'user')?.text;
    const text = lastUserMsg
      ? `Hi RAFA team, I have a question: ${lastUserMsg}`
      : 'Hi RAFA team, I would like to know more about RAFA Natural Mehendi Hair Colour.';
    return `https://wa.me/${this.phoneNumber}?text=${encodeURIComponent(text)}`;
  }

  get telHref(): string {
    return `tel:+${this.phoneNumber}`;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isChatOpen) {
      this.isChatOpen = false;
    } else if (this.isMenuOpen) {
      this.isMenuOpen = false;
    }
  }

  toggleWidget(): void {
    if (this.isChatOpen) {
      this.isChatOpen = false;
      this.isMenuOpen = false;
      return;
    }
    this.isMenuOpen = !this.isMenuOpen;
  }

  openChat(): void {
    this.isMenuOpen = false;
    this.isChatOpen = true;
    this.scrollToBottom();
  }

  closeChat(): void {
    this.isChatOpen = false;
  }

  backToMenu(): void {
    this.isChatOpen = false;
    this.isMenuOpen = true;
  }

  sendQuickTopic(query: string): void {
    this.appendExchange(query);
  }

  sendMessage(): void {
    const trimmed = this.draftMessage.trim();
    if (!trimmed) {
      return;
    }
    this.draftMessage = '';
    this.appendExchange(trimmed);
  }

  private appendExchange(userText: string): void {
    const now = this.formatTime(new Date());
    this.messages.push({ sender: 'user', text: userText, time: now });
    this.scrollToBottom();

    const reply = this.getAutoReply(userText);
    setTimeout(() => {
      this.messages.push({
        sender: 'bot',
        text: reply,
        time: this.formatTime(new Date()),
      });
      this.scrollToBottom();
    }, 280);
  }

  private getAutoReply(input: string): string {
    const q = input.toLowerCase();

    if (q.includes('shade') || q.includes('color') || q.includes('colour') || q.includes('black') || q.includes('brown') || q.includes('mahogany')) {
      return FAQS.find((f) => f.id === 'faq-2')?.answer || 'Available in Natural Black, Natural Brown, and Rich Mahogany.';
    }
    if (q.includes('ingredient') || q.includes('herb') || q.includes('henna') || q.includes('amla')) {
      return FAQS.find((f) => f.id === 'faq-7')?.answer || 'Formulated with Henna, Aloe Vera, Amla, Shikakai, Reetha, Neem, Bhringraj, Tulsi, and Onion Seed.';
    }
    if (q.includes('use') || q.includes('apply') || q.includes('mix') || q.includes('how')) {
      return FAQS.find((f) => f.id === 'faq-3')?.answer || 'Mix with lukewarm water, apply evenly, leave for 30–45 minutes, and rinse thoroughly.';
    }
    if (q.includes('patch') || q.includes('safe') || q.includes('allergy')) {
      return FAQS.find((f) => f.id === 'faq-6')?.answer || 'Please perform a 48-hour patch test on your inner elbow prior to use.';
    }
    if (q.includes('launch') || q.includes('when') || q.includes('date')) {
      return FAQS.find((f) => f.id === 'faq-9')?.answer || 'RAFA is launching soon. Join our VIP list for early access!';
    }
    if (q.includes('buy') || q.includes('order') || q.includes('price') || q.includes('where')) {
      return FAQS.find((f) => f.id === 'faq-8')?.answer || 'RAFA will be available directly via our official portal. Tap "Notify Me" or continue on WhatsApp for priority updates.';
    }
    if (q.includes('men') || q.includes('women') || q.includes('beard') || q.includes('gender')) {
      return FAQS.find((f) => f.id === 'faq-5')?.answer || 'Yes, RAFA is suitable for both men and women.';
    }

    return 'Thanks for reaching out! Our team would love to assist you personally—tap "Continue on WhatsApp" below or call us directly.';
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const el = this.chatScroll?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }, 30);
  }

  private formatTime(date: Date): string {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}
