import { TestBed } from '@angular/core/testing';

import { Auth } from './auth';
import { beforeEach, describe, it } from 'node:test';
import { expect } from '@jest/globals';

describe('Auth', () => {
  let service: Auth;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Auth);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
