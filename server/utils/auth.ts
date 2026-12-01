export function getAdminPin(): string {
  return process.env.ADMIN_PIN || '2468'
}

export function assertAdminPin(pin: unknown): boolean {
  return typeof pin === 'string' && pin.length > 0 && pin === getAdminPin()
}