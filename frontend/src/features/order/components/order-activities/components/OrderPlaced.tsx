import { FC, ReactElement, useContext } from 'react';
import { FaPencilAlt, FaRegClock, FaRegFile, FaPlay } from 'react-icons/fa';
import { OrderContext } from 'src/features/order/context/OrderContext';
import { TimeAgo } from 'src/shared/utils/timeago.utils';

const OrderPlaced: FC = (): ReactElement => {
  const { order, authUser } = useContext(OrderContext);
  
  // Determine user role
  const isBuyer = authUser?.username === order?.buyerUsername;
  const isSeller = authUser?.username === order?.sellerUsername;

  return (
    <>
      {/* Order Placed Section */}
      <div className="flex rounded-[4px] bg-white px-4 py-3">
        <div className="w-full">
          <div className="flex gap-4">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#c8f7c5]">
                <FaRegFile size={18} color="#28a745" />
              </div>
            </div>
            <div className="border-grey w-full border-b pb-6">
              <div className="mt-2 flex items-center justify-between font-medium text-gray-500">
                <div className="flex gap-2">
                  <span>
                    {isBuyer ? 'Ju' : order?.buyerUsername} 
                    {isBuyer ? ' vendosët porosinë' : ' vendosi porosinë'}
                  </span>
                  <p className="flex self-center text-sm font-normal italic">
                    {TimeAgo.dayWithTime(`${order?.events.placeOrder}`)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Requirements Section - Only show if requirements exist */}
      {order?.requirements && order.requirements.trim() !== '' && (
        <div className="flex rounded-[4px] bg-white px-4 py-3">
          <div className="w-full">
            <div className="flex gap-4">
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#fff3cd]">
                  <FaPencilAlt size={18} color="#856404" />
                </div>
              </div>
              <div className="border-grey w-full border-b pb-6">
                <div className="mt-2 flex items-center justify-between font-medium text-gray-500">
                  <div className="flex gap-2">
                    <span>
                      {isBuyer ? 'Ju' : order?.buyerUsername} 
                      {isBuyer ? ' dërguat kërkesat' : ' dërgoi kërkesat'}
                    </span>
                    <p className="flex self-center text-sm font-normal italic">
                      {TimeAgo.dayWithTime(`${order?.events.requirements}`)}
                    </p>
                  </div>
                </div>
                <div className="mt-3 text-sm text-gray-600">
                  <div className="bg-gray-50 p-3 rounded border">
                    <strong>Kërkesat:</strong>
                    <p className="mt-2">{order?.requirements}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Order Started Section */}
      <div className="flex rounded-[4px] bg-white px-4 py-3">
        <div className="w-full">
          <div className="flex gap-4">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#d4edda]">
                <FaPlay size={18} color="#155724" />
              </div>
            </div>
            <div className="border-grey w-full border-b pb-6">
              <div className="mt-2 flex items-center justify-between font-medium text-gray-500">
                <div className="flex gap-2">
                  <span>
                    {isBuyer 
                      ? 'Porosia juaj nisi' 
                      : isSeller 
                        ? 'Porosia nisi - ju jeni shitësi'
                        : 'Porosia nisi'
                    }
                  </span>
                  <p className="flex self-center text-sm font-normal italic">
                    {TimeAgo.dayWithTime(`${order?.events.orderStarted}`)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Delivery Date Update Section */}
      <div className="flex rounded-[4px] bg-white px-4 py-3">
        <div className="w-full">
          <div className="flex gap-4">
            <div>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e3f2fd]">
                <FaRegClock size={18} color="#1976d2" />
              </div>
            </div>
            <div className="border-grey w-full border-b pb-6">
              <div className="mt-2 flex items-center justify-between font-medium text-gray-500">
                <div className="flex gap-2">
                  <span>
                    {isBuyer 
                      ? 'Data juaj e dorëzimit u caktua për' 
                      : isSeller 
                        ? 'Data e dorëzimit që duhet të respektoni është'
                        : 'Data e dorëzimit u përditësua në'
                    }
                  </span>
                  <p className="flex self-center text-sm font-normal italic text-blue-600">
                    {TimeAgo.dayMonthYear(`${order?.offer.newDeliveryDate}`)}
                  </p>
                </div>
              </div>
              
              {/* Additional context for users */}
              <div className="mt-2 text-sm text-gray-600">
                {isBuyer ? (
                  <p>Prisni që shitësi të dorëzojë punën deri në këtë datë.</p>
                ) : isSeller ? (
                  <p className="text-orange-600 font-medium">
                    Ju duhet të dorëzoni punën deri në këtë datë për të shmangur vonesa.
                  </p>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderPlaced;