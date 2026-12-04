export const info = (...args: readonly unknown[]): void => {
  // eslint-disable-next-line no-console
  console.info(...args)
}

export const warn = (...args: readonly unknown[]): void => {
  console.warn(...args)
}

export const error = (...args: readonly unknown[]): void => {
  console.error(...args)
}
