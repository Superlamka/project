
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlertController } from '@ionic/angular';
import { combineLatest, map } from 'rxjs';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonButton
} from '@ionic/angular';

import { WorkService } from '../services/work.service';
import { WorkCardComponent, ResponseSubmission } from '../components/work-card/work-card.component';
import {
  Work,
  WorkCategory,
  WorkResponse,
  WORK_CATEGORIES,
  WORK_CATEGORY_LABELS
} from '../models/work.model';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [
    CommonModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    WorkCardComponent,
    IonButton
  ]
})
export class Tab2Page {

  readonly browseData$ = combineLatest({
    works: this.workService.publishedWorks$,
    responses: this.workService.myResponses$,
    profile: this.authService.profile$,
  }).pipe(
    map(({ works, responses, profile }) => ({
      works: works.map((work) => ({
        ...work,
        myResponse: responses.find((response) => response.workId === work.id) ?? null,
      })),
      profile,
    })),
  );

  readonly categories = WORK_CATEGORIES;
  readonly categoryLabels = WORK_CATEGORY_LABELS;
  selectedCategory: WorkCategory | 'all' = 'all';


  constructor(
    private readonly workService: WorkService,
    private readonly authService: AuthService,
    private readonly alertController: AlertController,
  ) {}

  async onResponseSubmitted(
    workId: string,
    response: ResponseSubmission
  ): Promise<void> {
    try {
      await this.workService.addResponse(workId, response.message, response.contactInfo);
    } catch {
      const alert = await this.alertController.create({
        header: 'Odpověď nebyla odeslána',
        message: 'Odpověď se nepodařilo odeslat. Zkuste to znovu.',
        buttons: ['Rozumím'],
      });
      await alert.present();
    }
  }

  selectCategory(category: WorkCategory | 'all'): void {
    this.selectedCategory = category;
  }

  getVisibleWorks(works: Array<Work & { myResponse: WorkResponse | null }>): Array<Work & { myResponse: WorkResponse | null }> {
    if (this.selectedCategory === 'all') {
      return works;
    }

    return works.filter(work => work.category === this.selectedCategory);
  }
}
