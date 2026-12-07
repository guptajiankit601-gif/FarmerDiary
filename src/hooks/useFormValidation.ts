import { useEffect, RefObject } from 'react';

/**
 * Syncs `aria-invalid` and `aria-describedby` error linking with CSS `:user-invalid`
 * and provides a lightweight fallback for browsers that lack `:user-invalid` or
 * before interaction completes. Follows modern-web-guidance `validate-input-after-interaction`.
 */
export function useFormAccessibilitySync(formRef: RefObject<HTMLFormElement | null>) {
  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const flagged = new WeakSet<Element>();
    const dirtyState = new WeakMap<Element, { interacted: boolean; blurred: boolean }>();
    const supportsUserInvalid =
      typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
        ? CSS.supports('selector(:user-invalid)')
        : true;

    const linkError = (el: HTMLElement, shown: boolean) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '')
        .split(/\s+/)
        .filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length > 0) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const syncControl = (el: HTMLElement, forceCheck = false) => {
      if (!el.matches('input, select, textarea')) return;
      const control = el as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

      let invalid = false;
      if (supportsUserInvalid && !forceCheck) {
        invalid = control.matches(':user-invalid');
      } else {
        const state = dirtyState.get(control);
        if (forceCheck || (state?.interacted && state?.blurred)) {
          invalid = !control.validity.valid;
          control.classList.toggle('user-invalid-fallback', invalid);
          control.classList.toggle('user-valid-fallback', !invalid);
        }
      }

      if (invalid) {
        control.setAttribute('aria-invalid', 'true');
        linkError(control, true);
        flagged.add(control);
      } else if (flagged.has(control) || control.getAttribute('aria-invalid') !== 'true') {
        control.setAttribute('aria-invalid', 'false');
        linkError(control, false);
        flagged.delete(control);
      }
    };

    form.querySelectorAll<HTMLElement>('input, select, textarea').forEach((el) => {
      if (!el.hasAttribute('aria-invalid')) {
        el.setAttribute('aria-invalid', 'false');
      }
    });

    const onBlur = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      const state = dirtyState.get(target) || { interacted: false, blurred: false };
      state.blurred = true;
      dirtyState.set(target, state);
      syncControl(target);
    };

    const onInput = (e: Event) => {
      const target = e.target as HTMLElement;
      const state = dirtyState.get(target) || { interacted: false, blurred: false };
      state.interacted = true;
      dirtyState.set(target, state);
      if (target.hasAttribute('aria-invalid')) {
        syncControl(target);
      }
    };

    const onChange = (e: Event) => {
      const target = e.target as HTMLElement;
      const state = dirtyState.get(target) || { interacted: false, blurred: false };
      state.interacted = true;
      state.blurred = true;
      dirtyState.set(target, state);
      syncControl(target);
    };

    const onInvalid = (e: Event) => {
      const target = e.target as HTMLElement;
      dirtyState.set(target, { interacted: true, blurred: true });
      syncControl(target, true);
    };

    form.addEventListener('blur', onBlur, true);
    form.addEventListener('input', onInput);
    form.addEventListener('change', onChange, true);
    form.addEventListener('invalid', onInvalid, true);

    return () => {
      form.removeEventListener('blur', onBlur, true);
      form.removeEventListener('input', onInput);
      form.removeEventListener('change', onChange, true);
      form.removeEventListener('invalid', onInvalid, true);
    };
  }, [formRef]);
}
