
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
      await this.showError('Your work could not be published. Please try again.');
    }
  }


  async onWorkUpdated(
    update: { id: string; description: string }
  ): Promise<void> {
    try {
      await this.workService.updateWork(update.id, update.description);
    } catch {
      await this.showError('Your work could not be updated. Please try again.');
    }
  }

  async confirmDelete(workId: string): Promise<void> {

    const alert = await this.alertController.create({
      header: 'Delete work?',
      message: 'This will remove the work from Browse. Existing responses will be retained with the archived work.',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Delete',
          role: 'destructive',
          handler: () => {
            void this.workService.deleteWork(workId).catch(() =>
              this.showError('Your work could not be deleted. Please try again.'),
            );
          }
        }
      ]
    });

    await alert.present();
  }

  private async showError(message: string): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Something went wrong',
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }
}
