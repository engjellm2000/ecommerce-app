import { filter, sumBy } from 'lodash';
import { FC, ReactElement } from 'react';
import { useOutletContext } from 'react-router-dom';
import { IOrderDocument } from 'src/features/order/interfaces/order.interface';
import { shortenLargeNumbers } from 'src/shared/utils/utils.service';

import { SellerContextType } from '../../interfaces/seller.interface';
import ManageEarningsTable from './components/ManageEarningsTable';

const ManageEarnings: FC = (): ReactElement => {
  const { orders, seller } = useOutletContext<SellerContextType>();
  
  // More robust status filtering - handle variations and case sensitivity
  const completedOrders: IOrderDocument[] = filter(
    orders,
    (order: IOrderDocument) => {
      const status = order.status?.toLowerCase().replace(/\s+/g, '');
      return status === 'kompletuar';
    }
  );

  // Calculate metrics only from completed orders (orders that actually generated earnings)
  const completedOrdersSum: number = sumBy(completedOrders, 'price');
  
  // Calculate average from completed orders only
  const average: number = completedOrders.length > 0 ? completedOrdersSum / completedOrders.length : 0;
  const averageSellingPrice = average > 0 ? parseFloat(shortenLargeNumbers(average)) : 0;

  // Export functionality
  const exportToCSV = () => {
    if (completedOrders.length === 0) {
      alert('Nuk ka porosi të kompletuara për eksport!');
      return;
    }

    // Define CSV headers
    const headers = [
      'ID e Porosisë',
      'ID e Faturës',
      'Datë e Porosisë',
      'Klient',
      'Email i Klientit',
      'Shërbim',
      'Përshkrim',
      'Sasia',
      'Çmimi ($)',
      'Tarifa e Shërbimit ($)',
      'Status',
      'Kohëzgjatja (ditë)',
      'Datë e Aprovimit',
      'Vlerësimi i Blerësit',
      'Koment i Blerësit',
      'Vlerësimi i Shitësit',
      'E Dorëzuar',
      'E Anuluar'
    ];

    // Convert orders to CSV format
    const csvData = completedOrders.map(order => [
      order.orderId || 'N/A',
      order.invoiceId || 'N/A',
      order.dateOrdered ? new Date(order.dateOrdered).toLocaleDateString('sq-AL') : 'N/A',
      order.buyerUsername || 'N/A',
      order.buyerEmail || 'N/A',
      order.gigMainTitle || order.gigBasicTitle || 'N/A',
      order.gigBasicDescription || order.offer?.description || 'N/A',
      order.quantity?.toString() || '1',
      order.price?.toString() || '0',
      order.serviceFee?.toString() || '0',
      order.status || 'N/A',
      order.offer?.deliveryInDays?.toString() || 'N/A',
      order.approvedAt ? new Date(order.approvedAt).toLocaleDateString('sq-AL') : 'N/A',
      order.buyerReview?.rating ? `${order.buyerReview.rating}/5` : 'Pa vlerësim',
      order.buyerReview?.review || 'Pa koment',
      order.sellerReview?.rating ? `${order.sellerReview.rating}/5` : 'Pa vlerësim',
      order.delivered ? 'Po' : 'Jo',
      order.cancelled ? 'Po' : 'Jo'
    ]);

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => 
        row.map(field => 
          // Escape fields that contain commas, quotes, or newlines
          typeof field === 'string' && (field.includes(',') || field.includes('"') || field.includes('\n'))
            ? `"${field.replace(/"/g, '""')}"` 
            : field
        ).join(',')
      )
    ].join('\n');

    // Add BOM for proper Unicode support
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // Create download link
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    
    // Generate filename with current date
    const currentDate = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `porosi-te-kompletuara-${currentDate}.csv`);
    
    // Trigger download
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    URL.revokeObjectURL(url);
  };

  // Export to JSON (alternative format)
  const exportToJSON = () => {
    if (completedOrders.length === 0) {
      alert('Nuk ka porosi të kompletuara për eksport!');
      return;
    }

    const exportData = {
      eksportuarNe: new Date().toISOString(),
      sellerInfo: {
        username: seller?.username,
        totalEarnings: seller?.totalEarnings,
        completedJobs: seller?.completedJobs
      },
      statistika: {
        totalPorosiKompletuar: completedOrders.length,
        teArdhuratTotale: completedOrdersSum,
        cmimMesatarShitjesh: averageSellingPrice,
        tarifeSherbimi: sumBy(completedOrders, 'serviceFee'),
        totaliMeZbritje: completedOrdersSum + sumBy(completedOrders, 'serviceFee')
      },
      porositë: completedOrders.map(order => ({
        orderId: order.orderId,
        invoiceId: order.invoiceId,
        dateOrdered: order.dateOrdered,
        buyerInfo: {
          username: order.buyerUsername,
          email: order.buyerEmail,
          image: order.buyerImage
        },
        gigInfo: {
          mainTitle: order.gigMainTitle,
          basicTitle: order.gigBasicTitle,
          basicDescription: order.gigBasicDescription,
          coverImage: order.gigCoverImage
        },
        orderDetails: {
          quantity: order.quantity,
          price: order.price,
          serviceFee: order.serviceFee,
          status: order.status,
          deliveryDays: order.offer?.deliveryInDays,
          approved: order.approved,
          delivered: order.delivered,
          cancelled: order.cancelled,
          approvedAt: order.approvedAt
        },
        reviews: {
          buyerReview: order.buyerReview ? {
            rating: order.buyerReview.rating,
            review: order.buyerReview.review,
            date: order.buyerReview.date
          } : null,
          sellerReview: order.sellerReview ? {
            rating: order.sellerReview.rating,
            review: order.sellerReview.review,
            date: order.sellerReview.date
          } : null
        },
        events: order.events,
        deliveredWork: order.deliveredWork,
        requirements: order.requirements
      }))
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    
    const currentDate = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `porosi-te-kompletuara-${currentDate}.json`);
    
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    URL.revokeObjectURL(url);
  };

  // Debug logging
  console.log('All orders:', orders.length);
  console.log('Completed orders:', completedOrders.length);
  console.log('Order statuses:', orders.map(order => order.status));
  console.log('Completed orders sum:', completedOrdersSum);
  console.log('Average selling price:', averageSellingPrice);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-green-50/30">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Menaxho të Ardhurat
              </h1>
              <p className="text-gray-600 text-lg">
                Monitoroni performancën tuaj financiare dhe shikoni detajet e fitimeve
              </p>
            </div>
            <div className="hidden md:flex items-center space-x-2">
              <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-10">
        <div className="flex flex-col gap-8">
          {/* Enhanced Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Total Earnings Card */}
            <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-green-200">
              <div className="absolute inset-0 bg-gradient-to-br from-green-50/50 to-emerald-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative p-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-14 h-14 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                  <div className="text-green-500 text-sm font-medium bg-green-50 px-3 py-1 rounded-full">
                    +12.5%
                  </div>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-2">Të ardhurat totale</h3>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  ${seller?.totalEarnings || 0}
                </p>
                <p className="text-green-600 text-sm font-medium">
                  Këtë muaj
                </p>
              </div>
            </div>

            {/* Average Selling Price Card */}
            <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-green-200">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 to-teal-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative p-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-14 h-14 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <div className="text-emerald-500 text-sm font-medium bg-emerald-50 px-3 py-1 rounded-full">
                    Mesatare
                  </div>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-2">Çmimi mesatar i shitjeve</h3>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  ${averageSellingPrice}
                </p>
                <p className="text-emerald-600 text-sm font-medium">
                  Për porosi
                </p>
              </div>
            </div>

            {/* Completed Orders Card */}
            <div className="group relative overflow-hidden bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-green-200">
              <div className="absolute inset-0 bg-gradient-to-br from-teal-50/50 to-cyan-50/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="relative p-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-14 h-14 bg-gradient-to-r from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center shadow-lg">
                    <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="text-teal-500 text-sm font-medium bg-teal-50 px-3 py-1 rounded-full">
                    Aktive
                  </div>
                </div>
                <h3 className="text-gray-600 text-sm font-medium mb-2">Porositë e kompletuara</h3>
                <p className="text-3xl font-bold text-gray-900 mb-1">
                  {seller?.completedJobs || completedOrders.length}
                </p>
                <p className="text-teal-600 text-sm font-medium">
                  Totali
                </p>
              </div>
            </div>
          </div>

          {/* Enhanced Table Section */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-green-50/30 px-8 py-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-1">
                    Historiku i Porosive
                  </h2>
                  <p className="text-gray-600 text-sm">
                    Detajet e të gjitha porosive të kompletuara
                  </p>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg text-sm font-medium">
                    {completedOrders.length} porosi
                  </div>
                  
                  {/* Export Dropdown */}
                  <div className="relative group">
                    <button className="bg-gradient-to-r from-green-500 to-emerald-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:from-green-600 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl flex items-center space-x-2">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <span>Eksporto</span>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    
                    {/* Dropdown Menu */}
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                      <div className="py-2">
                        <button
                          onClick={exportToCSV}
                          className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition-colors duration-150"
                        >
                          <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Eksporto si CSV
                        </button>
                        <button
                          onClick={exportToJSON}
                          className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-green-50 hover:text-green-700 transition-colors duration-150"
                        >
                          <svg className="w-4 h-4 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                          </svg>
                          Eksporto si JSON
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="p-8">
              <ManageEarningsTable
                type="completed"
                orders={completedOrders}
                orderTypes={completedOrders.length}
              />
            </div>
          </div>

          {/* Additional Stats Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">Performanca Mujore</h3>
                <div className="w-10 h-10 bg-gradient-to-r from-green-400 to-emerald-500 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Rritja këtë muaj</span>
                  <span className="text-green-600 font-semibold">+12.5%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Porosi aktive</span>
                  <span className="text-gray-900 font-semibold">{orders.length - completedOrders.length}</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">Objektiva</h3>
                <div className="w-10 h-10 bg-gradient-to-r from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                  </svg>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Objektivi mujor</span>
                  <span className="text-gray-900 font-semibold">$5,000</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-gradient-to-r from-green-500 to-emerald-600 h-2 rounded-full" style={{width: '68%'}}></div>
                </div>
                <div className="text-sm text-gray-600">68% e objektivit të përmbushur</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageEarnings;