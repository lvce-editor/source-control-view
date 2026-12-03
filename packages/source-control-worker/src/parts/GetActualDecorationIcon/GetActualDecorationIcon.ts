export const getActualDecorationIcon = (iconDefinitions: readonly (string | undefined)[], icon: string | number | undefined): string | undefined => {
  if (typeof icon === 'number') {
    const value = iconDefinitions[icon]
    if (!value) {
      return 'not-available'
    }
    return value
  }
  return icon
}
