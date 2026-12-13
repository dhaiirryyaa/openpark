/**
 * TargetCursor cleanup helper for native 120Hz interaction.
 */
(() => {
  function cleanup(): void {
    document.getElementById('rb-target-cursor')?.remove();
    document.getElementById('rb-target-cursor-styles')?.remove();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', cleanup);
  } else {
    cleanup();
  }
})();
