// DeliveryTimeDropdown.tsx
import {  FC, ReactElement, useState } from 'react';
import { FaChevronDown, FaChevronUp, FaTimes } from 'react-icons/fa';
import { useSearchParams } from 'react-router-dom';

import { saveToLocalStorage } from 'src/shared/utils/utils.service';
import { v4 as uuidv4 } from 'uuid';

const deliveryTime = [
  { label: 'Deri 1 ditë', value: '1' },
  { label: 'Deri 2 ditë', value: '2' },
  { label: 'Deri 3 ditë', value: '3' },
  { label: 'Deri 4 ditë', value: '4' },
  { label: 'Deri 5 ditë', value: '5' },
  { label: 'Deri 6 ditë', value: '6' },
  { label: 'Deri 7 ditë', value: '7' },
  { label: 'Çdo kohë', value: 'Anytime' }
];

const DeliveryTimeDropdown: FC = (): ReactElement => {
  const [searchParams, setSearchParams] = useSearchParams({});
  const [toggleDropdown, setToggleDropdown] = useState<boolean>(false);
  const [selectedTime, setSelectedTime] = useState<string>('Anytime');

  return (
    <div className="flex flex-col">
      <div className="relative">
        <button
          className={`flex items-center justify-between gap-3 rounded-full px-4 py-2 text-sm font-medium ${toggleDropdown ? 'bg-gray-100 text-gray-900' : 'bg-white text-gray-700 hover:bg-gray-50'} border border-gray-300 transition-colors duration-200`}
          onClick={() => setToggleDropdown((item: boolean) => !item)}
        >
          <span>Koha e arritjes</span>
          {!toggleDropdown ? (
            <FaChevronDown className="h-3 w-3" />
          ) : (
            <FaChevronUp className="h-3 w-3" />
          )}
        </button>
        {toggleDropdown && (
          <div className="absolute z-10 mt-2 w-64 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
            <div className="p-2">
              {deliveryTime.map((time) => (
                <div key={uuidv4()} className="flex items-center p-2 hover:bg-gray-50">
                  <input
                    id={`time-${time.value}`}
                    name="delivery-time"
                    type="radio"
                    checked={time.value === selectedTime}
                    value={time.value}
                    className="h-4 w-4 border-gray-300 text-green-600 focus:ring-green-500"
                    onChange={(e) => setSelectedTime(e.target.value)}
                  />
                  <label
                    htmlFor={`time-${time.value}`}
                    className="ml-2 block text-sm text-gray-700"
                  >
                    {time.label}
                  </label>
                </div>
              ))}
              <div className="mt-2 flex justify-between border-t border-gray-200 pt-3">
                <button
                  type="button"
                  className="text-xs text-gray-500 hover:text-gray-700"
                  onClick={() => {
                    setSelectedTime('Anytime');
                  }}
                >
                  Fshij gjithcka
                </button>
                <button
                  type="button"
                  className="rounded-md bg-green-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-600"
                  onClick={() => {
                    const updatedSearchParams: URLSearchParams = new URLSearchParams(searchParams.toString());
                    updatedSearchParams.set('delivery_time', selectedTime);
                    setSearchParams(updatedSearchParams);
                    setToggleDropdown(false);
                    saveToLocalStorage('filterApplied', JSON.stringify(true));
                  }}
                >
                  Apliko
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="mt-2">
        {selectedTime !== 'Anytime' && (
          <div className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-800">
            {`Deri ${selectedTime} ${selectedTime === '1' ? 'Ditë' : 'Dita'}`}
            <button
              type="button"
              className="ml-1.5 text-gray-500 hover:text-gray-700"
              onClick={() => {
                const updatedSearchParams: URLSearchParams = new URLSearchParams(searchParams.toString());
                updatedSearchParams.delete('delivery_time');
                setSearchParams(updatedSearchParams);
                setSelectedTime('Anytime');
              }}
            >
              <FaTimes className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryTimeDropdown;