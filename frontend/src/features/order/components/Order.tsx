import { FC, MutableRefObject, ReactElement, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import Button from 'src/shared/button/Button';
import { TimeAgo } from 'src/shared/utils/timeago.utils';
import { socket, socketService } from 'src/sockets/socket.service';
import { useAppSelector } from 'src/store/store';
import { IReduxState } from 'src/store/store.interface';

import { IOrderDocument } from '../interfaces/order.interface';
import { useGetOrderByOrderIdQuery } from '../services/order.service';
import DeliveryTimer from './DeliveryTimer';
import OrderActivities from './order-activities/OrderActivities';
import OrderDetailsTable from './OrderDetailsTable';

const Order: FC = (): ReactElement => {
  const authUser = useAppSelector((state: IReduxState) => state.authUser);
  const [showDeliveryPanel, setShowDeliveryPanel] = useState<boolean>(false);
  const [order, setOrder] = useState<IOrderDocument>({} as IOrderDocument);
  const { orderId } = useParams<string>();
  const elementRef: MutableRefObject<HTMLDivElement | null> = useRef(null);
  const { data, isSuccess } = useGetOrderByOrderIdQuery(`${orderId}`);

  // Check if order is cancelled
  const isCancelled = order.status?.toLowerCase().includes('anuluar') || 
                     order.status?.toLowerCase().includes('cancelled');

  useEffect(() => {
    socketService.setupSocketConnection();
    if (isSuccess) {
      setOrder({ ...data.order } as IOrderDocument);
    }
  }, [data?.order, isSuccess]);

  useEffect(() => {
    socket.on('order notification', (order: IOrderDocument) => {
      if (order.orderId === orderId) {
        setOrder({ ...order });
      }
    });
  }, [orderId]);

  return (
    <div className="container mx-auto">
      <div className="flex flex-wrap">
        <div className="order-last w-full p-4 lg:order-first lg:w-2/3">
          <OrderDetailsTable order={order} authUser={authUser} />
          {order && order.buyerUsername === authUser.username && !isCancelled && (
            <div className="mt-4 flex flex-col justify-between bg-white md:flex-row">
              <div className="flex w-full flex-col flex-wrap p-4 md:w-2/3">
                <span className="text-base font-bold text-black lg:text-lg">
                  {order.delivered ? 'Dërgesa juaj është këtu!' : 'Dërgesa juaj është duke u përgatitur'}
                </span>
                {order?.delivered ? (
                  <p className="mt-1 w-5/6 flex-wrap text-sm">
                    Shikoni dërgesën për t'u siguruar që keni gjithçka që ju nevojitet. Njoftoni {order.sellerUsername} për mendimet tuaja.
                  </p>
                ) : (
                  <>
                    <p className="mt-1 w-5/6 flex-wrap text-sm">Ne njoftuam {order.sellerUsername} për porosinë tuaj.</p>
                    <p className="mt-1 w-5/6 flex-wrap text-sm">
                      Ju duhet të merrni dërgesën tuaj deri më {TimeAgo.dayMonthYear(order.offer.newDeliveryDate)}
                    </p>
                  </>
                )}
              </div>
              <div className="mb-4 ml-5 w-full justify-center self-center text-left md:mr-3 md:w-1/3 md:text-right">
                {order && order.delivered && order.buyerUsername === authUser.username && (
                  <Button
                    className="rounded bg-sky-500 px-2 py-2 text-center text-sm font-bold text-white hover:bg-sky-400 focus:outline-none md:px-4 md:py-2 md:text-base"
                    label="Shiko Dërgesën"
                    onClick={() => {
                      if (elementRef.current) {
                        elementRef.current.scrollIntoView({ behavior: 'smooth' });
                      }
                      setShowDeliveryPanel(!showDeliveryPanel);
                    }}
                  />
                )}
              </div>
            </div>
          )}
          {order && Object.keys(order).length > 0 && (
            <OrderActivities ref={elementRef} order={order} authUser={authUser} viewDeliveryBtnClicked={showDeliveryPanel} />
          )}
        </div>

        <div className="w-full p-4 lg:w-1/3 ">
          {Object.keys(order).length > 0 ? (
            <>
              {/* Only show DeliveryTimer for non-cancelled orders */}
              {!isCancelled && (
                <>
                  {order.delivered && authUser.username === order.sellerUsername && <DeliveryTimer order={order} authUser={authUser} />}
                  {order.delivered && authUser.username === order.sellerUsername && <></>}
                  {!order.delivered && <DeliveryTimer order={order} authUser={authUser} />}
                </>
              )}

              <div className="bg-white">
                <div className="mb-2 flex flex-col border-b px-4 pb-4 pt-3 md:flex-row">
                  <img className="h-11 w-20 object-cover" src={order?.gigCoverImage} alt="Gig Cover Image" />
                  <div className="flex flex-col">
                    <h4 className="mt-2 text-sm font-bold text-[#161c2d] md:mt-0 md:pl-4">{order.offer.gigTitle}</h4>
                    <span
                      className={`status mt-1 w-24 rounded px-[3px] py-[3px] text-xs font-bold uppercase text-white md:ml-4 ${order.status.replace(
                        / /g,
                        ''
                      )}`}
                    >
                      {order.status}
                    </span>
                  </div>
                </div>
                <ul className="mb-0 list-none">
                  <li className="flex justify-between px-4 pb-2 pt-2">
                    <div className="flex gap-2 text-sm font-normal">Porositur nga</div>
                    <span className="text-sm font-bold text-green-500">{order?.sellerUsername}</span>
                  </li>
                  <li className="flex justify-between px-4 pb-2 pt-2">
                    <div className="flex gap-2 text-sm font-normal">Porosia</div>
                    <span className="text-sm font-bold">#{order?.orderId}</span>
                  </li>
                  {/* Show different information based on order status */}
                  {isCancelled ? (
                    <li className="flex justify-between px-4 pb-2 pt-2">
                      <div className="flex gap-2 text-sm font-normal">Anuluar më</div>
                      <span className="text-sm font-bold text-red-600">
                        {order.approvedAt ? TimeAgo.dayMonthYear(order.approvedAt) : 'N/A'}
                      </span>
                    </li>
                  ) : (
                    <li className="flex justify-between px-4 pb-2 pt-2">
                      <div className="flex gap-2 text-sm font-normal">Data e dorëzimit</div>
                      <span className="text-sm font-bold">{TimeAgo.dayMonthYear(order?.offer?.newDeliveryDate)}</span>
                    </li>
                  )}
                  <li className="flex justify-between px-4 pb-4 pt-2">
                    <div className="flex gap-2 text-sm font-normal">Çmimi total</div>
                    <span className="text-sm font-bold">${order?.price}</span>
                  </li>
                </ul>
              </div>
            </>
          ) : (
            <></>
          )}
        </div>
      </div>
    </div>
  );
};

export default Order;