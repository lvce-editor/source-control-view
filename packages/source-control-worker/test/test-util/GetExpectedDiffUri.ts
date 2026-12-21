// Builds the source control uri of a version (HEAD or INDEX) without spelling out percent encoded paths.
export const getExpectedSourceControlUri = (providerId: string, groupId: string, root: string, file: string, ref = 'HEAD'): string => {
  const query = new URLSearchParams({ file, group: groupId, provider: providerId, ref, root })
  return `scm://?${query}`
}

// Builds the source control diff uri that the worker opens, without spelling out percent encoded paths.
export const getExpectedDiffUri = (providerId: string, groupId: string, root: string, file: string, uriRight: string, refLeft = 'HEAD'): string => {
  return `diff://${getExpectedSourceControlUri(providerId, groupId, root, file, refLeft)}<->${uriRight}`
}
