export function handleClickOutside(dropdownElement: HTMLDivElement | null, setIsOpen: (value: boolean) => void, event: MouseEvent) {
  const target = event.target as Node;
  if (dropdownElement && !dropdownElement.contains(target)) {
    setIsOpen(false);
  }
}