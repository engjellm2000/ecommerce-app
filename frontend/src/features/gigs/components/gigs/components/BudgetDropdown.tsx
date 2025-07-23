// BudgetDropdown.tsx
import { ChangeEvent, FC, KeyboardEvent, ReactElement, useState } from 'react';
import { FaChevronDown, FaChevronUp, FaTimes } from 'react-icons/fa';
import { useSearchParams } from 'react-router-dom';
import { ISelectedBudget } from 'src/features/gigs/interfaces/gig.interface';
import TextInput from 'src/shared/inputs/TextInput';
import { saveToLocalStorage } from 'src/shared/utils/utils.service';

const BudgetDropdown: FC = (): ReactElement => {
  const [searchParams, setSearchParams] = useSearchParams({});
  const [toggleDropdown, setToggleDropdown] = useState<boolean>(false);
  const [selectedBudget, setSelectedBudget] = useState<ISelectedBudget>({ minPrice: '', maxPrice: '' });

  return (
    <div className="flex flex-col">
      <div className="relative">
        <button
          className={`flex items-center justify-between gap-3 rounded-full px-4 py-2 text-sm font-medium ${toggleDropdown ? 'bg-gray-100 text-gray-900' : 'bg-white text-gray-700 hover:bg-gray-50'} border border-gray-300 transition-colors duration-200`}
          onClick={() => setToggleDropdown((item: boolean) => !item)}
        >
          <span>Buxheti</span>
          {!toggleDropdown ? (
            <FaChevronDown className="h-3 w-3" />
          ) : (
            <FaChevronUp className="h-3 w-3" />
          )}
        </button>
        {toggleDropdown && (
          <div className="absolute z-10 mt-2 w-72 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
            <div className="p-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="min" className="mb-1 block text-xs font-medium text-gray-700">
                    MIN.
                  </label>
                  <TextInput
                    type="number"
                    id="min"
                    min="0"
                    name="minPrice"
                    value={selectedBudget.minPrice ?? ''}
                    className="block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-green-500 focus:ring-green-500"
                    placeholder="Çdo"
                    onChange={(event: ChangeEvent) => {
                      setSelectedBudget({ ...selectedBudget, minPrice: `${(event.target as HTMLInputElement).value}` });
                    }}
                    onKeyDown={(event: KeyboardEvent) => {
                      if (event.key !== 'Backspace' && isNaN(parseInt(event.key))) {
                        event.preventDefault();
                      }
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="max" className="mb-1 block text-xs font-medium text-gray-700">
                    MAX.
                  </label>
                  <TextInput
                    type="number"
                    id="max"
                    name="maxPrice"
                    value={selectedBudget.maxPrice ?? ''}
                    className="block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-green-500 focus:ring-green-500"
                    placeholder="Çdo"
                    onChange={(event: ChangeEvent) => {
                      setSelectedBudget({ ...selectedBudget, maxPrice: `${(event.target as HTMLInputElement).value}` });
                    }}
                    onKeyDown={(event: KeyboardEvent) => {
                      if (event.key !== 'Backspace' && isNaN(parseInt(event.key))) {
                        event.preventDefault();
                      }
                    }}
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-between">
                <button
                  type="button"
                  className="text-xs text-gray-500 hover:text-gray-700"
                  onClick={() => {
                    setSelectedBudget({ minPrice: '', maxPrice: '' });
                  }}
                >
                  Fshij gjithcka
                </button>
                <button
                  type="button"
                  className="rounded-md bg-green-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-600"
                  onClick={() => {
                    const updatedSearchParams: URLSearchParams = new URLSearchParams(searchParams.toString());
                    updatedSearchParams.set('minPrice', selectedBudget.minPrice);
                    updatedSearchParams.set('maxPrice', selectedBudget.maxPrice);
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
        {selectedBudget?.minPrice && selectedBudget?.maxPrice && (
          <div className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-800">
            ${selectedBudget.minPrice} - ${selectedBudget.maxPrice}
            <button
              type="button"
              className="ml-1.5 text-gray-500 hover:text-gray-700"
              onClick={() => {
                const updatedSearchParams: URLSearchParams = new URLSearchParams(searchParams.toString());
                updatedSearchParams.delete('minPrice');
                updatedSearchParams.delete('maxPrice');
                setSearchParams(updatedSearchParams);
                setSelectedBudget({ minPrice: '', maxPrice: '' });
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

export default BudgetDropdown;