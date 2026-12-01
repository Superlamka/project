import { Component, EnvironmentInjector, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AlertController, IonRouterOutlet, IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { createOutline, listOutline, logOutOutline } from 'ionicons/icons';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  imports: [CommonModule, IonRouterOutlet, IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  public environmentInjector = inject(EnvironmentInjector);
  readonly profile$ = this.authService.profile$;

  constructor(
    private readonly authService: AuthService,
    private readonly router: Router,
    private readonly alertController: AlertController,
  ) {
    addIcons({
      'create-outline': createOutline,
      'list-outline': listOutline,
      'log-out-outline': logOutOutline,
    });
  }

  async logOut(): Promise<void> {
    try {
      await this.authService.logOut();
      await this.router.navigateByUrl('/auth', { replaceUrl: true });
    } catch {
      const alert = await this.alertController.create({
        header: 'Odhlášení se nezdařilo',
        message: 'Zkuste to znovu.',
        buttons: ['Rozumím'],
      });
      await alert.present();
    }
  }
}
