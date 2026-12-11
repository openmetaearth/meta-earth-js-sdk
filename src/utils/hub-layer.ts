/** Reject legacy layer values before a transaction can be signed for the wrong chain. */
export function assertHubLayer(layer: unknown): void {
  if (layer !== undefined && layer !== 'hub') {
    throw new Error(`Unsupported network layer: ${String(layer)}`)
  }
}
