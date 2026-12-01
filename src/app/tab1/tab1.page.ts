
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkCategory } from '../models/work.model';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  AlertController
} from '@ionic/angular';

import { PublishWorkComponent } from '../components/publish-work/publish-work.component';

import { CustomerWorkCardComponent } from '../components/customer-work-card/customer-work-card.component';

import { WorkService } from '../services/work.service';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    PublishWorkComponent,
    CustomerWorkCardComponent
  ]
})
export class Tab1Page {

  works$ = this.workService.myPublishedWorksWithResponses$;

  constructor(
    private workService: WorkService,
    private alertController: AlertController
  ) {}

  async onWorkPublished(event: {
    description: string;
    category: WorkCategory;
  }): Promise<void> {
    try {
      await this.workService.addWork(event.description, event.category);
    } catch {
      await this.showError('Zakázku se nepodařilo zveřejnit. Zkuste to znovu.');
    }
  }


  async onWorkUpdated(
    update: { id: string; description: string }
  ): Promise<void> {
    try {
      await this.workService.updateWork(update.id, update.description);
    } catch {
      await this.showError('Zakázku se nepodařilo upravit. Zkuste to znovu.');
    }
  }

  async confirmDelete(workId: string): Promise<void> {

    const alert = await this.alertController.create({
      header: 'Smazat zakázku?',
      message: 'Zakázka zmizí z nabídky. Stávající odpovědi zůstanou u archivované zakázky.',
      buttons: [
        {
          text: 'Zrušit',
          role: 'cancel'
        },
        {
          text: 'Smazat',
          role: 'destructive',
          handler: () => {
            void this.workService.deleteWork(workId).catch(() =>
              this.showError('Zakázku se nepodařilo smazat. Zkuste to znovu.'),
            );
          }
        }
      ]
    });

    await alert.present();
  }

  private async showError(message: string): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Něco se pokazilo',
      message,
      buttons: ['Rozumím'],
    });
    await alert.present();
  }
}
