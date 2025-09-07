declare global {
  interface Navigator {
    virtualKeyboard?: {
      show(): void;
    }
  }
}

export {};
