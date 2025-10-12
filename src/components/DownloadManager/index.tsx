import { useState, useEffect } from 'react';
import { useUserPreferences } from '@/hooks/useUserPreferences';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { openDownloadsDB } from '@/utils/indexedDB';

interface DownloadItem {
  id: string;
  contentId: string;
  title: string;
  quality: string;
  size: number;
  progress: number;
  status: 'queued' | 'downloading' | 'paused' | 'completed' | 'error';
}

export const DownloadManager = () => {
  const [downloads, setDownloads] = useState<DownloadItem[]>([]);
  const { downloadQuality, downloadOnWifiOnly } = useUserPreferences();
  const [isWifi, setIsWifi] = useState(true);
  const [availableStorage, setAvailableStorage] = useState<number | null>(null);

  useEffect(() => {
    // Load existing downloads
    const loadDownloads = async () => {
      const { data } = await supabase
        .from('user_downloads')
        .select('*')
        .order('created_at', { ascending: false });

      if (data) {
        setDownloads(data.map(item => ({
          ...item,
          progress: 0,
          status: 'queued'
        })));
      }
    };

    loadDownloads();

    // Check network type
    const connection = (navigator as any).connection;
    if (connection) {
      const updateConnectionType = () => {
        setIsWifi(connection.type === 'wifi');
      };
      connection.addEventListener('change', updateConnectionType);
      updateConnectionType();
      return () => connection.removeEventListener('change', updateConnectionType);
    }

    // Check available storage
    if ('storage' in navigator && 'estimate' in navigator.storage) {
      navigator.storage.estimate().then(({ quota, usage }) => {
        if (quota && usage) {
          setAvailableStorage(quota - usage);
        }
      });
    }
  }, []);

  const startDownload = async (item: DownloadItem) => {
    if (downloadOnWifiOnly && !isWifi) {
      toast.error('Downloads are only allowed on WiFi');
      return;
    }

    if (availableStorage && item.size > availableStorage) {
      toast.error('Not enough storage space');
      return;
    }

    try {
      setDownloads(current =>
        current.map(d =>
          d.id === item.id
            ? { ...d, status: 'downloading' }
            : d
        )
      );

      // Get download URL
      const { data: content } = await supabase
        .from('content')
        .select('download_urls')
        .eq('id', item.contentId)
        .single();

      const downloadUrl = content.download_urls[downloadQuality];

      // Use Background Fetch API if available
      if ('BackgroundFetchManager' in window) {
        const registration = await navigator.serviceWorker.ready;
        const fetch = await registration.backgroundFetch.fetch(
          item.id,
          [downloadUrl],
          {
            title: `Downloading ${item.title}`,
            icons: [{
              sizes: '192x192',
              src: '/icon-192.png',
              type: 'image/png',
            }],
            downloadTotal: item.size,
          }
        );

        fetch.addEventListener('progress', () => {
          const progress = (fetch.downloaded / fetch.downloadTotal) * 100;
          updateDownloadProgress(item.id, progress);
        });
      } else {
        // Fallback to regular fetch
        const response = await fetch(downloadUrl);
        const reader = response.body?.getReader();
        const contentLength = Number(response.headers.get('Content-Length'));

        if (!reader) throw new Error('Unable to start download');

        let receivedLength = 0;
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          receivedLength += value.length;
          const progress = (receivedLength / contentLength) * 100;
          updateDownloadProgress(item.id, progress);
        }
      }

      // Save to IndexedDB
      const db = await openDownloadsDB();
      const transaction = db.transaction('downloads', 'readwrite');
      const store = transaction.objectStore('downloads');
      await store.put({
        id: item.id,
        blob: await (await fetch(downloadUrl)).blob(),
        timestamp: Date.now()
      });

      setDownloads(current =>
        current.map(d =>
          d.id === item.id
            ? { ...d, status: 'completed', progress: 100 }
            : d
        )
      );

      toast.success(`${item.title} downloaded successfully`);
    } catch (error) {
      console.error('Download error:', error);
      toast.error(`Failed to download ${item.title}`);
      
      setDownloads(current =>
        current.map(d =>
          d.id === item.id
            ? { ...d, status: 'error' }
            : d
        )
      );
    }
  };

  const updateDownloadProgress = (id: string, progress: number) => {
    setDownloads(current =>
      current.map(d =>
        d.id === id
          ? { ...d, progress }
          : d
      )
    );
  };

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Downloads</h2>
        <div className="text-sm text-muted-foreground">
          {isWifi ? '📶 WiFi' : '📱 Mobile Data'}
        </div>
      </div>

      {downloads.map(item => (
        <div key={item.id} className="border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium">{item.title}</h3>
            <span className="text-sm text-muted-foreground">
              {(item.size / (1024 * 1024)).toFixed(1)} MB
            </span>
          </div>

          <Progress value={item.progress} className="mb-2" />

          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              {item.status === 'completed' ? 'Ready to watch' : `${item.progress.toFixed(1)}%`}
            </span>

            {item.status === 'queued' && (
              <Button size="sm" onClick={() => startDownload(item)}>
                Download
              </Button>
            )}

            {item.status === 'downloading' && (
              <Button size="sm" variant="outline" onClick={() => {/* Pause logic */}}>
                Pause
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}; 