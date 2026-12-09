export const confirmReset = (isDirty: boolean) =>
  !isDirty || window.confirm('Reset the form? All the details you entered will be cleared.');

export const focusFirstInvalid = (id?: string) => {
  if (id) window.setTimeout(() => document.getElementById(id)?.focus(), 0);
};
