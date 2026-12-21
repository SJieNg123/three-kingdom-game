// Battle state that more than one battle file changes: the current town and war,
// the hero's vital signs, riding, camera effects and so on. A real module cannot
// reassign a variable it imported, but it can change a property of an imported
// object, so these values live here. Each value is still set where its old
// declaration stood, so the order of initialization is unchanged.
//
// The unbundled strict test build sets __CHIXIA_STRICT_STATE__. Reading a value
// before it has been set then throws, as reading a `let` in its temporal dead
// zone did before the values moved here.
const strict = globalThis.__CHIXIA_STRICT_STATE__ === true;
export const game = strict
  ? new Proxy(
      {},
      {
        get(target, key) {
          if (typeof key === 'string' && !(key in target))
            throw ReferenceError('game.' + key + ' is read before it is set');
          return target[key];
        },
      },
    )
  : {};
