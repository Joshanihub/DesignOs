declare module 'axiom' {
  export class Client {
    ingest(entry: unknown): Promise<void>
  }
}
