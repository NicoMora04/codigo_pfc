import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createReadRequestCoordinator,
  isCancelledRead,
} from '../src/utils/readRequestCoordinator.js';

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
};

test('deduplica lecturas simultáneas con la misma clave', async () => {
  const coordinator = createReadRequestCoordinator();
  const pending = deferred();
  let calls = 0;

  const first = coordinator.run('donar:sesion-1:{}', async () => {
    calls += 1;
    return pending.promise;
  });
  const second = coordinator.run('donar:sesion-1:{}', async () => {
    calls += 1;
    return 'duplicada';
  });

  assert.equal(first, second);
  assert.equal(calls, 0, 'la operación se inicia en el siguiente microtask');
  pending.resolve('resultado');

  assert.equal(await first, 'resultado');
  assert.equal(calls, 1);
  assert.equal(coordinator.isRunning(), false);
});

test('una consulta nueva cancela la anterior cuando cambia la clave', async () => {
  const coordinator = createReadRequestCoordinator();
  let signalAnterior;
  const anterior = deferred();

  const first = coordinator.run('filtro:A', ({ signal }) => {
    signalAnterior = signal;
    return anterior.promise;
  });
  await Promise.resolve();

  const second = coordinator.run('filtro:B', async ({ isCurrent }) => {
    assert.equal(isCurrent(), true);
    return 'B';
  });

  assert.equal(signalAnterior.aborted, true);
  assert.equal(await second, 'B');
  anterior.resolve('A');
  assert.equal(await first, 'A');
  assert.equal(coordinator.isRunning(), false);
});

test('cancelar invalida la lectura actual y aborta su señal', async () => {
  const coordinator = createReadRequestCoordinator();
  let signal;
  let current;
  const pending = deferred();

  const request = coordinator.run('lectura', context => {
    signal = context.signal;
    current = context.isCurrent;
    return pending.promise;
  });
  await Promise.resolve();

  coordinator.cancel();

  assert.equal(signal.aborted, true);
  assert.equal(current(), false);
  assert.equal(coordinator.isRunning(), false);
  pending.resolve(false);
  assert.equal(await request, false);
});

test('la finalización de una lectura anterior no elimina una lectura posterior', async () => {
  const coordinator = createReadRequestCoordinator();
  const old = deferred();
  const first = coordinator.run('A', () => old.promise);
  await Promise.resolve();

  const second = coordinator.run('B', async () => 'nuevo');
  assert.equal(await second, 'nuevo');

  old.resolve('viejo');
  assert.equal(await first, 'viejo');
  assert.equal(coordinator.isRunning(), false);
});

test('reconoce cancelaciones de Axios y AbortController', () => {
  assert.equal(isCancelledRead({ code: 'ERR_CANCELED' }), true);
  assert.equal(isCancelledRead({ name: 'CanceledError' }), true);
  assert.equal(isCancelledRead({ name: 'AbortError' }), true);
  assert.equal(isCancelledRead(new Error('fallo normal')), false);

  const controller = new AbortController();
  controller.abort();
  assert.equal(isCancelledRead(new Error('cancelada'), controller.signal), true);
});

test('una lectura fallida libera el coordinador y permite reintentar', async () => {
  const coordinator = createReadRequestCoordinator();
  await assert.rejects(
    coordinator.run('mis-inscripciones', async () => {
      throw new Error('fallo');
    }),
    /fallo/
  );

  assert.equal(coordinator.isRunning(), false);
  assert.equal(
    await coordinator.run('mis-inscripciones', async () => 'reintento'),
    'reintento'
  );
});
