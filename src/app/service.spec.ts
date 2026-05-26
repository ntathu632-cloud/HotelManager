import { TestBed } from '@angular/core/testing';

import { Service } from './service';
import { beforeEach, describe, expect, it } from '@jest/globals';

describe('Service', () => {
  let service: Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
