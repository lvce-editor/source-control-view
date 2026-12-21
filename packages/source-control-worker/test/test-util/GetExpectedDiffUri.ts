// Builds the source control diff uri that the worker opens, without spelling out percent encoded paths.
export const getExpectedDiffUri = (providerId: string, groupId: string, root: string, file: string, uriRight: string): string => {
  const query = new URLSearchParams({ file, group: groupId, provider: providerId, ref: 'HEAD', root })
  return `diff://scm://?${query}<->${uriRight}`
}
