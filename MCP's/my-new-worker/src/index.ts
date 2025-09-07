
import { WorkerEntrypoint } from 'cloudflare:workers'
import { ProxyToSelf } from 'workers-mcp'

export default class MyWorker extends WorkerEntrypoint<Env> {
  /**
   * A warm, friendly greeting from your new Workers MCP server.
   * @param name {string} the name of the person we are greeting.
   * @return {string} the contents of our greeting.
   */
  sayHello(name: string) {
    return `Hello from an MCP Worker, ${name}!`
  }

  /**
   * Generates a random image URL from Unsplash.
   * @param options Optional parameters for the image.
   * @param options.width The desired width of the image.
   * @param options.height The desired height of the image.
   * @param options.category A comma-separated list of categories (e.g., 'nature,water').
   * @returns {string} The URL of the random image.
   */
  getRandomImage(options?: { width?: number; height?: number; category?: string }): string {
    let url = 'https://source.unsplash.com/random/'

    if (options?.width && options?.height) {
      url += `${options.width}x${options.height}`
    }

    if (options?.category) {
      // Ensure the URL ends with '/' if dimensions were added, before adding '?'
      if (!url.endsWith('/')) {
        url += '/'
      }
      url += `?${options.category}`
    }

    return url
  }

  /**
   * Handles incoming HTTP requests, proxying them to the MCP methods.
   **/
  async fetch(request: Request): Promise<Response> {
    return new ProxyToSelf(this).fetch(request)
  }
}
