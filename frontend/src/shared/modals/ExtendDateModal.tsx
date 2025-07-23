import { ChangeEvent, FC, ReactElement, useState } from 'react';
import { IExtendedDateModalProps, IExtendedDelivery } from 'src/features/order/interfaces/order.interface';
import { useRequestDeliveryDateExtensionMutation } from 'src/features/order/services/order.service';

import Button from '../button/Button';
import Dropdown from '../dropdown/Dropdown';
import TextAreaInput from '../inputs/TextAreaInput';
import { TimeAgo } from '../utils/timeago.utils';
import { showErrorToast } from '../utils/utils.service';
import ModalBg from './ModalBg';

const ExtendDateModal: FC<IExtendedDateModalProps> = ({ order, onClose }): ReactElement => {
  const [reason, setReason] = useState<string>('');
  const [selectedDay, setSelectedDay] = useState<string>('Select number of days');
  const [deliveryDate, setDeliveryDate] = useState<string>('');
  const [requestDeliveryDateExtension] = useRequestDeliveryDateExtensionMutation();

  const requestExtension = async (): Promise<void> => {
    try {
      const extended: IExtendedDelivery = {
        originalDate: order.offer.oldDeliveryDate,
        newDate: deliveryDate,
        days: parseInt(selectedDay),
        reason
      };
      await requestDeliveryDateExtension({ orderId: order.orderId, body: extended }).unwrap();
      onClose();
    } catch (error) {
      showErrorToast('Error sending request');
    }
  };

  return (
    <ModalBg>
      <div className="fixed inset-0 flex items-center justify-center z-50">
        <div className="relative bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <h4 className="text-lg font-semibold text-gray-900">Kërkesë: Zgjat afatin e dorëzimit</h4>
            <div className="mt-2 p-3 bg-yellow-50 text-yellow-800 rounded-md text-sm">
              Shtyrja e afatit të dorëzimit mund të ketë ndikim në përvojën e blerësit.
            </div>
          </div>
          <div className="p-6">
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-1">Data fillestare</h4>
              <span className="text-sm">{TimeAgo.dayMonthYear(order.offer.oldDeliveryDate)}</span>
            </div>
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Sa ditë do të shtosh?</h4>
              <Dropdown
                text={selectedDay}
                maxHeight="300"
                mainClassNames="absolute bg-white z-40 shadow-lg rounded-md mt-1 w-full"
                values={['1', '2', '3', '4', '5']}
                setValue={setSelectedDay}
                onClick={(item: string) => {
                  const days: number = parseInt(`${item}`);
                  const currentDate: Date = new Date(order.offer.oldDeliveryDate);
                  currentDate.setDate(currentDate.getDate() + days);
                  setDeliveryDate(`${currentDate}`);
                }}
              />
            </div>
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Ndihmo blerësin të kuptojë më mirë</h4>
              <TextAreaInput
                className="w-full border border-gray-300 rounded-md p-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                name="description"
                value={reason}
                rows={3}
                onChange={(event: ChangeEvent) => setReason((event.target as HTMLTextAreaElement).value)}
              />
            </div>
            <div className="flex justify-end gap-3">
              <Button
                className="rounded-md bg-gray-200 px-5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500"
                label="Cancel"
                onClick={onClose}
              />
              <Button
                disabled={!reason || !deliveryDate}
                className={`rounded-md px-5 py-2 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  !reason || !deliveryDate 
                    ? 'bg-gray-300 cursor-not-allowed' 
                    : 'bg-green-500 hover:bg-green-600'
                }`}
                label="Send Request"
                onClick={requestExtension}
              />
            </div>
          </div>
        </div>
      </div>
    </ModalBg>
  );
};

export default ExtendDateModal;