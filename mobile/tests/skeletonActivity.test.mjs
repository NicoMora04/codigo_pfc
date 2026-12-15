import test from 'node:test';
import assert from 'node:assert/strict';
import { shouldAnimateSkeleton } from '../src/utils/skeletonActivity.js';

test('el skeleton anima cuando está visible en una pestaña activa y se permite movimiento', () => {
  assert.equal(shouldAnimateSkeleton(true, true, false), true);
});

test('el skeleton no anima en una pestaña inactiva', () => {
  assert.equal(shouldAnimateSkeleton(false, true, false), false);
});

test('el skeleton no anima antes de que venza el retardo', () => {
  assert.equal(shouldAnimateSkeleton(true, false, false), false);
});

test('el skeleton respeta la preferencia de movimiento reducido', () => {
  assert.equal(shouldAnimateSkeleton(true, true, true), false);
});
