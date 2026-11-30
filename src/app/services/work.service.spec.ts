import { TestBed } from '@angular/core/testing';
import { WorkService } from './work.service';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from './auth.service';
import { of } from 'rxjs';

describe('WorkService', () => {
  let service: WorkService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: { profile$: of(null) } },
      ],
    });
    service = TestBed.inject(WorkService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
