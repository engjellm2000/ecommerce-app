import { FC, MouseEventHandler, ReactNode, useState } from 'react';
import Button from 'src/shared/button/Button';
import { IModalProps } from 'src/shared/modals/interfaces/modal.interface';

interface IReportModalProps extends IModalProps {
  onSubmit: (reason: string) => void;
  title: string;
  children?: ReactNode;
}

const ReportModal: FC<IReportModalProps> = ({ onClose, onSubmit, title, children }) => {
  const [reportReason, setReportReason] = useState<string>('');

  const handleSubmit = () => {
    if (reportReason.trim()) {
      onSubmit(reportReason);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="relative w-full max-w-md bg-white rounded-lg shadow-xl mx-4">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <button
            onClick={onClose as MouseEventHandler<HTMLButtonElement>}
            className="text-gray-400 hover:text-gray-500 focus:outline-none"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4">
          <p className="text-sm text-gray-600 mb-4">
            Please provide details about why you're reporting this user. Your report will be reviewed by our team.
          </p>
          {children}
          <div className="mt-4">
            <textarea
              className="w-full border border-gray-300 rounded-md p-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter your reason for reporting..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              rows={4}
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end p-4 bg-gray-50 rounded-b-lg gap-3">
          <Button
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500"
            label="Cancel"
            onClick={onClose as MouseEventHandler<HTMLButtonElement>}
          />
          <Button
            className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:bg-red-300 disabled:cursor-not-allowed"
            label="Submit Report"
            onClick={handleSubmit}
            disabled={!reportReason.trim()}
          />
        </div>
      </div>
    </div>
  );
};

export default ReportModal;