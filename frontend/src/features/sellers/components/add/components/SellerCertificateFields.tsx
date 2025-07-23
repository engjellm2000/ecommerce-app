import { ChangeEvent, FC, ReactElement } from 'react';
import { ICertificate, ICertificateProps } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import TextInput from 'src/shared/inputs/TextInput';
import { yearsList } from 'src/shared/utils/utils.service';
import Dropdown from 'src/shared/dropdown/Dropdown';

const SellerCertificateFields: FC<ICertificateProps> = ({ certificatesFields, setCertificatesFields }): ReactElement => {
  const addCertificateFields = (): void => {
    const newfield: ICertificate = {
      name: '',
      from: '',
      year: 'Viti'
    };
    if (certificatesFields && setCertificatesFields) {
      setCertificatesFields([...certificatesFields, newfield]);
    }
  };

  const removeCertificateFields = (index: number): void => {
    if (certificatesFields && setCertificatesFields && certificatesFields.length > 1) {
      const data: ICertificate[] = [...certificatesFields];
      data.splice(index, 1);
      setCertificatesFields([...data]);
    }
  };

  const handleCertificateFieldsChange = (event: ChangeEvent, index: number): void => {
    if (certificatesFields && setCertificatesFields) {
      const target: HTMLInputElement = event.target as HTMLInputElement;
      const data: ICertificate[] = [...certificatesFields];
      data[index][target.name] = target.value;
      setCertificatesFields([...data]);
    }
  };

  return (
    <div className="border-b border-gray-200 px-8 py-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Çmimet/Certifikatat</h2>
        <Button
          className="rounded-md bg-[#1dbf73] px-6 py-2 text-center text-sm font-bold text-white hover:bg-[#19a463] focus:outline-none transition-colors duration-300"
          onClick={addCertificateFields}
          label="Shto më shumë"
        />
      </div>
      
      {certificatesFields?.map((input: ICertificate, index: number) => (
        <div key={index} className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <TextInput
                className="w-full rounded-lg border border-gray-300 p-3 text-sm font-normal focus:outline-none focus:border-[#1dbf73]"
                placeholder="Certifikata ose Çmimi"
                type="text"
                name="name"
                value={input.name}
                onChange={(event: ChangeEvent) => handleCertificateFieldsChange(event, index)}
              />
            </div>
            
            <div>
              <TextInput
                className="w-full rounded-lg border border-gray-300 p-3 text-sm font-normal focus:outline-none focus:border-[#1dbf73]"
                placeholder="Certifikata Nga (p.sh: Google)"
                type="text"
                name="from"
                value={input.from}
                onChange={(event: ChangeEvent) => handleCertificateFieldsChange(event, index)}
              />
            </div>
          </div>
          
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">Viti</label>
              <Dropdown
                text={`${input.year}`}
                maxHeight="300px"
                mainClassNames="absolute bg-white z-50"
                values={yearsList(100)}
                onClick={(item: string) => {
                  const data: ICertificate[] = [...certificatesFields];
                  data[index]['year'] = `${item}`;
                  if (setCertificatesFields) {
                    setCertificatesFields([...data]);
                  }
                }}
              />
            </div>
            
            <div className="flex justify-end">
              {certificatesFields.length > 1 && index > 0 && (
                <Button
                  className="rounded-md bg-red-500 px-6 py-2 text-center text-sm font-bold text-white hover:bg-red-600 focus:outline-none transition-colors duration-300"
                  onClick={() => removeCertificateFields(index)}
                  label="Fshi"
                />
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SellerCertificateFields;