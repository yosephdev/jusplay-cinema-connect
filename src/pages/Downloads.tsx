import { FC } from 'react';
import { DownloadManager } from '@/components/DownloadManager';

const Downloads: FC = () => {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">My Downloads</h1>
      <DownloadManager />
    </div>
  );
};

export default Downloads; 