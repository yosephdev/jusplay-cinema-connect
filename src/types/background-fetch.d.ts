interface ServiceWorkerRegistration {
  backgroundFetch: {
    fetch(
      id: string,
      urls: string[],
      options?: {
        title?: string;
        icons?: Array<{ sizes: string; src: string; type: string }>;
        downloadTotal?: number;
      }
    ): Promise<BackgroundFetchRegistration>;
  };
}

interface BackgroundFetchRegistration {
  id: string;
  downloaded: number;
  downloadTotal: number;
  addEventListener(
    type: 'progress',
    listener: (event: Event) => void
  ): void;
} 