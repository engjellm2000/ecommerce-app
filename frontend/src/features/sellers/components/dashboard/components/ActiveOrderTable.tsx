import { FC, ReactElement } from 'react';
import { Link } from 'react-router-dom';
import { IActiveOrderProps, IOrderDocument } from 'src/features/order/interfaces/order.interface';
import { updateHeader } from 'src/shared/header/reducers/header.reducer';
import { TimeAgo } from 'src/shared/utils/timeago.utils';
import { useAppDispatch } from 'src/store/store';

const ActiveOrderTable: FC<IActiveOrderProps> = ({ activeOrders }): ReactElement => {
  const dispatch = useAppDispatch();

  return (
    <div className="flex justify-center">
      <table className="w-full border text-sm text-gray-500 sm:table">
        {activeOrders.length > 0 ? (
          <>
            <thead className="bg-gray-100 text-xs uppercase text-gray-700">
              <tr>
                <th className="p-3 text-left">Produkti</th>
                <th className="p-3 text-center">Çmimi</th>
                <th className="p-3 text-center">Afati</th>
                <th className="p-3 text-center">Statusi</th>
                <th className="p-3 text-center">Shiko</th>
              </tr>
            </thead>
            <tbody>
              {activeOrders.map((order: IOrderDocument) => (
                <tr
                  key={order.orderId || order.orderId}
                  className="border-b hover:bg-gray-50"
                >
                  <td className="flex items-center gap-3 px-3 py-2">
                    <img
                      src={order.gigCoverImage || '/placeholder-image.png'}
                      alt="Gig"
                      className="h-10 w-16 rounded object-cover"
                    />
                    <div className="flex items-center gap-2">
                      <img
                        src={order.buyerImage || '/default-avatar.png'}
                        alt="Buyer"
                        className="h-8 w-8 rounded-full object-cover"
                      />
                      <span className="font-medium text-gray-800">{order.buyerUsername || 'I panjohur'}</span>
                    </div>
                  </td>
                  <td className="p-3 text-center font-medium text-gray-700">${order.price || '0'}</td>
                  <td className="p-3 text-center">{TimeAgo.dayMonthYear(order.offer?.newDeliveryDate)}</td>
                  <td className="p-3 text-center">
                    <span className="rounded bg-green-500 px-2 py-1 text-xs font-semibold uppercase text-white">
                      Në Progres
                    </span>
                  </td>
                  <td className="p-3 text-center">
                    <Link
                      to={`/orders/${order.orderId}/activities`}
                      className="text-sky-500 hover:underline"
                      onClick={() => dispatch(updateHeader('home'))}
                    >
                      Shiko
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </>
        ) : (
          <tbody>
            <tr>
              <td colSpan={5} className="w-full px-4 py-6 text-center text-sm text-gray-500">
                Nuk ka porosi aktive për t’u shfaqur.
              </td>
            </tr>
          </tbody>
        )}
      </table>
    </div>
  );
};

export default ActiveOrderTable;
