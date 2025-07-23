// ChatFile.tsx
import { AxiosResponse } from 'axios';
import { FC, ReactElement } from 'react';
import { FaDownload, FaRegFileArchive, FaRegFileImage, FaRegFileVideo, FaRegFileAlt } from 'react-icons/fa';
import { checkUrlExtension } from 'src/shared/utils/image-utils.service';
import { bytesToSize, downloadFile, getFileBlob, showErrorToast } from 'src/shared/utils/utils.service';
import { IChatMessageProps } from '../../interfaces/chat.interface';

const ChatFile: FC<IChatMessageProps> = ({ message }): ReactElement => {
  const downloadChatFile = async (url: string, fileName: string): Promise<void> => {
    try {
      const response: AxiosResponse = await getFileBlob(url);
      const blobUrl: string = URL.createObjectURL(new Blob([response.data]));
      downloadFile(blobUrl, fileName);
    } catch (error) {
      showErrorToast('Error downloading file.');
    }
  };

  const getFileIcon = (fileType: string) => {
    const extension = checkUrlExtension(fileType ?? '');
    switch (extension) {
      case 'image':
        return <FaRegFileImage size={30} className="text-gray-400" />;
      case 'video':
        return <FaRegFileVideo size={30} className="text-gray-400" />;
      case 'zip':
        return <FaRegFileArchive size={30} className="text-gray-400" />;
      default:
        return <FaRegFileAlt size={30} className="text-gray-400" />;
    }
  };

  return (
    <div className="mt-2">
      {checkUrlExtension(message.fileType ?? '') === 'image' && message.file ? (
        <div className="mb-1 overflow-hidden rounded-md">
          <img 
            className="h-auto max-h-48 w-full cursor-pointer rounded-md object-cover transition-opacity hover:opacity-90" 
            src={message.file} 
            alt="Attached image" 
            onClick={() => downloadChatFile(message.file ?? '', message.fileName ?? '')}
          />
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-md border border-gray-200 bg-gray-50 p-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-md bg-white">
            {getFileIcon(message.fileType ?? '')}
          </div>
          <div className="flex-1 min-w-0">
            <div 
              className="flex cursor-pointer items-center gap-1 text-sm hover:text-[#108a00]"
              onClick={() => downloadChatFile(message.file ?? '', message.fileName ?? '')}
            >
              <FaDownload size={12} />
              <span className="truncate font-medium">{message.fileName ?? ''}</span>
            </div>
            <div className="text-xs text-gray-500">
              {bytesToSize(parseInt(message.fileSize ?? '0'))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatFile;