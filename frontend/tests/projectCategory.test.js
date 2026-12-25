import test from 'node:test';
import assert from 'node:assert/strict';
import { projectCategory } from '../src/utils/projectCategory.js';

test('saved category controls both the project filter and device frame', () => {
  const project = { category: 'web', stack: ['SwiftUI', 'Axios'], project_type: 'ios' };
  assert.equal(projectCategory(project), 'web');
  assert.equal(projectCategory({ category: 'ios', stack: ['React'] }), 'ios');
  assert.equal(projectCategory({ category: 'backend', stack: ['Swift'] }), 'backend');
});

test('legacy platform detection matches whole words', () => {
  assert.equal(projectCategory({ stack: ['Axios'] }), 'web');
  assert.equal(projectCategory({ stack: 'SwiftUI, Core Data' }), 'ios');
  assert.equal(projectCategory({ category: 'app' }), 'ios');
});
