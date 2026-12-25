/** JSON for an inline script. `<` is escaped, so text that contains `</script>` stays data. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c")
}
