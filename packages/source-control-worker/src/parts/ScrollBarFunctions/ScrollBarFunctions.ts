export const getScrollBarSize = (size: number, contentSize: number, minimumSliderSize: number): number => {
  if (size <= 0 || size >= contentSize) {
    return 0
  }
  return Math.max(Math.round(size ** 2 / contentSize), minimumSliderSize)
}

export const getScrollBarOffset = (delta: number, finalDelta: number, size: number, scrollBarSize: number): number => {
  const scrollBarOffset = (delta / finalDelta) * (size - scrollBarSize)
  return scrollBarOffset
}

export const getScrollBarY = (delta: number, finalDelta: number, size: number, scrollBarSize: number): number => {
  return getScrollBarOffset(delta, finalDelta, size, scrollBarSize)
}

export const getScrollBarWidth = (width: number, longestLineWidth: number): number => {
  if (width > longestLineWidth) {
    return 0
  }
  return width ** 2 / longestLineWidth
}

export const getNewDeltaPercent = (
  height: number,
  scrollBarHeight: number,
  relativeY: number,
): Readonly<{ handleOffset: number; percent: number }> => {
  const halfScrollBarHeight = scrollBarHeight / 2
  if (relativeY <= halfScrollBarHeight) {
    // clicked at top
    return {
      handleOffset: relativeY,
      percent: 0,
    }
  }
  if (relativeY <= height - halfScrollBarHeight) {
    // clicked in middle
    return {
      handleOffset: halfScrollBarHeight,
      percent: (relativeY - halfScrollBarHeight) / (height - scrollBarHeight),
    }
  }
  // clicked at bottom
  return {
    handleOffset: scrollBarHeight - height + relativeY,
    percent: 1,
  }
}
