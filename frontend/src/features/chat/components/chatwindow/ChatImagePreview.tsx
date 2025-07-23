// ChatImagePreview.tsx
import { ChangeEvent, FC, ReactElement } from 'react';
import { FaCircleNotch, FaTimes, FaPaperPlane } from 'react-icons/fa';
import { FiImage, FiFile } from 'react-icons/fi';
import TextInput from 'src/shared/inputs/TextInput';
import { validateImage } from 'src/shared/utils/image-utils.service';
import { bytesToSize } from 'src/shared/utils/utils.service';
import { IFilePreviewProps } from '../../interfaces/chat.interface';

const ChatImagePreview: FC<IFilePreviewProps> = ({
  file,
  isLoading,
  message,
  handleChange,
  onSubmit,
  onRemoveImage
}): ReactElement => {
  return (
    <div className="absolute bottom-16 left-0 right-0 z-50 mx-4 rounded-lg border border-gray-200 bg-white shadow-lg">
      {!isLoading ? (
        <div className="flex flex-col">
          {/* Preview Section */}
          <div className="flex items-center justify-between border-b border-gray-200 p-3">
            <div className="flex items-center space-x-2">
              {validateImage(file, 'image') ? (
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-gray-100">
                  <FiImage className="text-lg text-gray-400" />
                </div>
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-md bg-gray-100">
                  <FiFile className="text-lg text-gray-400" />
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-gray-800 line-clamp-1">{file.name}</p>
                <p className="text-xs text-gray-500">{bytesToSize(file.size)}</p>
              </div>
            </div>
            <button
              onClick={onRemoveImage}
              className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            >
              <FaTimes className="text-sm" />
            </button>
          </div>

          {/* Input Section */}
          <form onSubmit={onSubmit} className="flex items-center p-3">
            <TextInput
              name="message"
              type="text"
              value={message}
              className="flex-1 rounded-full border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#108a00] focus:border-transparent"
              placeholder="Add a message..."
              onChange={(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => handleChange(event)}
            />
            <button
              type="submit"
              className="ml-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#108a00] text-white hover:bg-[#0d7a00] focus:outline-none"
            >
              <FaPaperPlane className="text-sm" />
            </button>
          </form>
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center p-3">
          <div className="flex items-center space-x-2">
            <FaCircleNotch className="h-4 w-4 animate-spin text-[#108a00]" />
            <span className="text-sm text-gray-600">Uploading {file.name}...</span>
          </div>
          <div className="mt-2 h-1 w-full rounded-full bg-gray-200">
            <div className="h-1 rounded-full bg-[#108a00] animate-pulse w-3/4"></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatImagePreview;