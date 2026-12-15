import { test } from '@playwright/test';

export function step(stepName?: string) {
  return function decorator<This extends object, Args extends unknown[], Return>(
    target: (this: This, ...args: Args) => Promise<Return>,
    context: ClassMethodDecoratorContext<This, (this: This, ...args: Args) => Promise<Return>>,
  ) {
    return function replacementMethod(this: This, ...args: Args): Promise<Return> {
      const name = stepName || `${this.constructor.name}.${String(context.name)}`;
      return test.step(
        name,
        async () => {
          return await target.call(this, ...args);
        },
        { box: true },
      );
    };
  };
}
