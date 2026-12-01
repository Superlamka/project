import { CommonModule } from '@angular/common';
import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models/user-profile.model';

@Component({
  selector: 'app-auth',
  standalone: true,
  templateUrl: './auth.page.html',
  styleUrls: ['./auth.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonButton,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonContent,
    IonHeader,
    IonInput,
    IonItem,
    IonLabel,
    IonSelect,
    IonSelectOption,
    IonText,
    IonTitle,
    IonToolbar,
  ],
})
export class AuthPage {
  email = '';
  password = '';
  role: UserRole = 'customer';
  isRegistering = false;
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal('');

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
  ) {}

  toggleMode(): void {
    this.isRegistering = !this.isRegistering;
    this.errorMessage.set('');
  }

  async submit(): Promise<void> {
    this.errorMessage.set('');
    this.isSubmitting.set(true);

    try {
      if (this.isRegistering) {
        await this.authService.register(this.email, this.password, this.role);
      } else {
        await this.authService.logIn(this.email, this.password);
      }

      await this.router.navigateByUrl('/tabs/tab2', { replaceUrl: true });
    } catch (error) {
      this.errorMessage.set(this.getAuthErrorMessage(error));
    } finally {
      this.isSubmitting.set(false);
    }
  }

  private getAuthErrorMessage(error: unknown): string {
    const code = (error as { code?: string })?.code;
    switch (code) {
      case 'auth/email-already-in-use':
        return 'Účet s touto e-mailovou adresou již existuje.';
      case 'auth/invalid-email':
        return 'Zadejte platnou e-mailovou adresu.';
      case 'auth/weak-password':
        return 'Zvolte heslo s alespoň 6 znaky.';
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'E-mail nebo heslo není správné.';
      case 'auth/network-request-failed':
        return 'Nelze se připojit. Zkontrolujte připojení k internetu a zkuste to znovu.';
      default:
        return 'Přihlášení se nezdařilo. Zkuste to znovu.';
    }
  }
}