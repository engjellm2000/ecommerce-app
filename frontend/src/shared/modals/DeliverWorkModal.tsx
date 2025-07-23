import { ChangeEvent, FC, ReactElement, useRef, useState } from 'react';
import { FaCircleNotch, FaPaperclip, FaRegFile, FaTimes } from 'react-icons/fa';
import { IDeliveredWork } from 'src/features/order/interfaces/order.interface';
import { useDeliverOrderMutation } from 'src/features/order/services/order.service';
import { showErrorToast, showSuccessToast } from 'src/shared/utils/utils.service';

import Button from '../button/Button';
import TextAreaInput from '../inputs/TextAreaInput';
import TextInput from '../inputs/TextInput';
import { checkFile, fileType, readAsBase64 } from '../utils/image-utils.service';
import { bytesToSize } from '../utils/utils.service';
import { IModalProps } from './interfaces/modal.interface';
import ModalBg from './ModalBg';

const DeliverWorkModal: FC<IModalProps> = ({ order, onClose }): ReactElement => {
  const [description, setDescription] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showImagePreview, setShowImagePreview] = useState<boolean>(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [deliverOrder, { isLoading }] = useDeliverOrderMutation();

  const handleFileChange = (event: ChangeEvent): void => {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    if (target.files) {
      const file: File = target.files[0];
      if (!checkFile(file)) {
        setSelectedFile(file);
        setShowImagePreview(true);
      }
    }
  };

  const deliverWork = async (): Promise<void> => {
    try {
      const selectedWorkFile = selectedFile as File;
      const dataImage: string | ArrayBuffer | null = await readAsBase64(selectedWorkFile);
      const completedWork: IDeliveredWork = {
        message: description,
        file: dataImage as string,
        fileType: fileType(selectedWorkFile as File),
        fileSize: selectedWorkFile.size,
        fileName: selectedWorkFile.name
      };
      await deliverOrder({ orderId: `${order?.orderId}`, body: completedWork });
      showSuccessToast('Dorëzimi i porosisë ishte i suksesshëm');
      if (onClose) {
        onClose();
      }
    } catch (error) {
      showErrorToast('Gabim gjatë dorëzimit të porosisë');
    }
  };

  return (
    <ModalBg>
      <div className="fixed inset-0 flex items-center justify-center z-50">
        {isLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[60]">
            <div className="bg-white rounded-lg p-6 min-w-[320px] text-center">
              <FaCircleNotch className="animate-spin mx-auto mb-4" size={40} color="#1dbf73" />
              <span className="text-gray-800">Duke ngarkuar...</span>
            </div>
          </div>
        )}
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <h4 className="text-lg font-semibold text-gray-900">Dorëzo punën tënde</h4>
            <p className="text-sm text-gray-500">Foto, Pdfs, Video ose Zip: Max. 1GB</p>
          </div>
          <div className="p-6">
            <TextAreaInput
              className="w-full border border-gray-300 rounded-md p-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent mb-4"
              name="description"
              placeholder="Add a response to buyer..."
              value={description}
              rows={4}
              onChange={(event: ChangeEvent) => setDescription((event.target as HTMLTextAreaElement).value)}
            />
            {showImagePreview ? (
              <div className="mb-4 p-3 border border-gray-200 rounded-md relative">
                <div className="flex items-center">
                  <FaRegFile className="text-gray-400 mr-3" size={24} />
                  <div>
                    <p className="text-sm font-medium text-gray-900 truncate">{selectedFile?.name}</p>
                    <p className="text-xs text-gray-500">{bytesToSize(parseInt(`${selectedFile?.size}`))}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setShowImagePreview(false);
                  }}
                  className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
                >
                  <FaTimes size={16} />
                </button>
              </div>
            ) : (
              <div className="mb-6">
                <button
                  onClick={() => fileRef?.current?.click()}
                  className="flex items-center gap-2 px-4 py-2 border border-dashed border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <FaPaperclip />
                  <span>Ngarko punën tënde</span>
                </button>
                <TextInput
                  name="chatFile"
                  ref={fileRef}
                  type="file"
                  style={{ display: 'none' }}
                  onClick={() => {
                    if (fileRef?.current) {
                      fileRef.current.value = '';
                    }
                  }}
                  onChange={handleFileChange}
                />
              </div>
            )}
            <div className="flex justify-end gap-3">
              <Button
                className="rounded-md bg-gray-200 px-5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                label="Anulo"
                onClick={onClose}
              />
              <Button
                disabled={!description || !selectedFile}
                className={`rounded-md px-5 py-2 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  !description || !selectedFile 
                    ? 'bg-gray-300 cursor-not-allowed' 
                    : 'bg-green-500 hover:bg-green-600'
                }`}
                label="Dorëzo"
                onClick={deliverWork}
              />
            </div>
          </div>
        </div>
      </div>
    </ModalBg>
  );
};

export default DeliverWorkModal;