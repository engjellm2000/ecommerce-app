import { FC, ReactElement } from 'react';
import Button from '../button/Button';
import { IApprovalModalContent, IModalProps } from './interfaces/modal.interface';
import ModalBg from './ModalBg';

const ApprovalModal: FC<IModalProps> = ({
  approvalModalContent,
  hideCancel = false,
  onClick,
  onClose,
}): ReactElement => {
  const { header, body, btnText, btnColor } = approvalModalContent as IApprovalModalContent;

  return (
    <ModalBg>
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">{header}</h3>
          </div>
          <div className="p-6">
            <p className="text-gray-600 mb-6">{body}</p>
            <div className="flex justify-end gap-3">
              {!hideCancel && (
                <Button
                  className="rounded-md bg-gray-200 px-5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  label="Dil"
                  onClick={onClose}
                />
              )}
              <Button
                className={`rounded-md px-5 py-2 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  btnColor === 'bg-red-500' 
                    ? 'bg-red-500 hover:bg-red-600' 
                    : 'bg-green-500 hover:bg-green-600'
                }`}
                label={btnText}
                onClick={onClick}
              />
            </div>
          </div>
        </div>
      </div>
    </ModalBg>
  );
};

export default ApprovalModal;