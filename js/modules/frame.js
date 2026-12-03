export function onFrame(update) {
  let isPlanned = false;

  return () => {
    if (isPlanned) return;
    isPlanned = true;
    window.requestAnimationFrame(() => {
      isPlanned = false;
      update();
    });
  };
}
