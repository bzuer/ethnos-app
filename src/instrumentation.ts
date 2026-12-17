import { AsyncResource } from 'node:async_hooks';

declare global {
  var ethnosApiScope: AsyncResource | undefined;
}

export function register() {
  globalThis.ethnosApiScope = new AsyncResource('ethnos-api');
}
