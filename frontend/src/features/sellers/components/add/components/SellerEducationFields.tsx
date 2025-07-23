import { ChangeEvent, FC, ReactElement } from 'react';
import { IEducation, IEducationProps } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import Dropdown from 'src/shared/dropdown/Dropdown';
import TextInput from 'src/shared/inputs/TextInput';
import { countriesList, degreeList, yearsList } from 'src/shared/utils/utils.service';

const SellerEducationFields: FC<IEducationProps> = ({ educationFields, setEducationFields }): ReactElement => {
  const handleEducationFieldsChange = (event: ChangeEvent, index: number): void => {
    if (setEducationFields && educationFields) {
      const target: HTMLInputElement = event.target as HTMLInputElement;
      const data: IEducation[] = [...educationFields];
      data[index][target.name] = target.value;
      setEducationFields([...data]);
    }
  };

  const addEducationFields = (): void => {
    const newfield: IEducation = {
      country: 'Zgjidh vendin',
      university: '',
      title: 'Zgjidh titullin',
      major: '',
      year: 'Zgjidh vitin'
    };
    if (setEducationFields && educationFields) {
      setEducationFields([...educationFields, newfield]);
    }
  };

  const removeEducationFields = (index: number): void => {
    if (setEducationFields && educationFields && educationFields.length > 1) {
      const data: IEducation[] = [...educationFields];
      data.splice(index, 1);
      setEducationFields([...data]);
    }
  };

  return (
    <div className="border-grey flex w-full flex-col border-b px-6 pb-3 pt-6">
      <div className="flex justify-between">
        <h2 className="pb-4 text-xl font-bold text-[#404145]">Arsimi</h2>
        <Button
          className="md:text-md h-7 rounded bg-[#1dbf73] px-6 text-center text-sm font-bold text-white hover:bg-[#19a463] focus:outline-none md:px-8"
          label="Shto më shumë"
          onClick={() => addEducationFields()}
        />
      </div>

      {educationFields?.map((input: IEducation, index: number) => (
        <div key={index} className="mb-6">
          <div className="mb-4">
            <TextInput
              className="border-grey w-full rounded border p-3 text-sm font-normal text-gray-600 focus:outline-none"
              placeholder="Emri i Universitetit/ Fakultetit"
              type="text"
              name="university"
              value={input.university}
              onChange={(event: ChangeEvent) => handleEducationFieldsChange(event, index)}
            />
          </div>
          <div className="mb-4 grid grid-cols-2 gap-x-4 gap-y-3">
            <div className="relative">
              <label className="mb-1 block text-sm font-medium text-gray-600">Vendi</label>
              <Dropdown
                text={input.country}
                maxHeight="300px"
                showSearchInput={true}
                mainClassNames="w-full"
                dropdownClassNames="w-full"
                values={['Zgjidh vendin', ...countriesList()]}
                onClick={(item: string) => {
                  const data: IEducation[] = [...educationFields];
                  data[index]['country'] = item;
                  if (setEducationFields) {
                    setEducationFields(data);
                  }
                }}
              />
            </div>
            <div className="relative">
              <label className="mb-1 block text-sm font-medium text-gray-600">Titulli</label>
              <Dropdown
                text={input.title}
                maxHeight="300px"
                mainClassNames="w-full"
                dropdownClassNames="w-full"
                values={['Zgjidh titullin', ...degreeList()]}
                onClick={(item: string) => {
                  const data: IEducation[] = [...educationFields];
                  data[index]['title'] = item;
                  if (setEducationFields) {
                    setEducationFields(data);
                  }
                }}
              />
            </div>
          </div>
          <div className="mb-4">
            <TextInput
              className="border-grey w-full rounded border p-3 text-sm font-normal text-gray-600 focus:outline-none"
              placeholder="Përqendrimi, p.sh: Inxhinieria e Kompjuterëve"
              type="text"
              name="major"
              value={input.major}
              onChange={(event: ChangeEvent) => handleEducationFieldsChange(event, index)}
            />
          </div>
          <div className="mb-4 grid grid-cols-2 gap-x-4 gap-y-3">
            <div className="relative">
              <label className="mb-1 block text-sm font-medium text-gray-600">Viti</label>
              <Dropdown
                text={input.year}
                maxHeight="300px"
                mainClassNames="w-full"
                dropdownClassNames="w-full"
                values={['Zgjidh vitin', ...yearsList(100)]}
                onClick={(item: string) => {
                  const data: IEducation[] = [...educationFields];
                  data[index]['year'] = item;
                  if (setEducationFields) {
                    setEducationFields(data);
                  }
                }}
              />
            </div>
            <div className="flex items-end">
              {educationFields.length > 1 && index > 0 && (
                <Button
                  className="md:text-md h-10 rounded bg-[#62646a] px-6 text-center text-sm font-bold text-white hover:bg-[#4d4f55] focus:outline-none md:px-8"
                  onClick={() => removeEducationFields(index)}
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

export default SellerEducationFields;