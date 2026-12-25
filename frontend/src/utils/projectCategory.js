export function projectCategory(project) {
  const saved = project.category?.trim().toLowerCase() || project.project_type?.trim().toLowerCase();
  if (saved) return ({ app: 'ios', frontend: 'web', other: 'fullstack' })[saved] || saved;
  // Only infer a platform for legacy records without an explicit selection.
  return /\b(ios|swift|swiftui|uikit)\b/i.test(String(project.stack)) ? 'ios' : 'web';
}
