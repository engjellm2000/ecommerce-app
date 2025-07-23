import { ChangeEvent, FC, ReactElement } from 'react';
import { IExperience, IExperienceProps } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import Dropdown from 'src/shared/dropdown/Dropdown';
import TextAreaInput from 'src/shared/inputs/TextAreaInput';
import TextInput from 'src/shared/inputs/TextInput';
import { yearsList } from 'src/shared/utils/utils.service';

const SellerExperienceFields: FC<IExperienceProps> = ({ experienceFields, setExperienceFields }): ReactElement => {
  const handleExperienceFieldsChange = (event: ChangeEvent, index: number): void => {
    const target: HTMLInputElement = event.target as HTMLInputElement;
    if (experienceFields && setExperienceFields) {
      const data: IExperience[] = [...experienceFields];
      if (target.name === 'currentlyWorkingHere') {
        data[index]['currentlyWorkingHere'] = target.checked;
        data[index]['endDate'] = target.checked ? 'aktualisht' : 'Zgjidh vitin';
        updatePresentEndDate(data, index);
      } else {
        data[index][target.name] = target.value;
      }
      setExperienceFields([...data]);
    }
  };

  const addExperienceFields = (): void => {
    const newField: IExperience = {
      title: '',
      company: '',
      startDate: 'Zgjidh vitin',
      endDate: 'Zgjidh vitin',
      currentlyWorkingHere: false,
      description: ''
    };
    if (setExperienceFields && experienceFields) {
      setExperienceFields([...experienceFields, newField]);
    }
  };

  const removeExperienceFields = (index: number): void => {
    if (experienceFields && experienceFields.length > 1 && setExperienceFields) {
      const data: IExperience[] = [...experienceFields];
      data.splice(index, 1);
      setExperienceFields([...data]);
    }
  };

  const updatePresentEndDate = (data: IExperience[], index: number): void => {
    if (setExperienceFields) {
      if (!data[index]['currentlyWorkingHere']) {
        if (data[index]['endDate'] === 'aktualisht') {
          data[index]['endDate'] = 'Zgjidh vitin';
          setExperienceFields(data);
        }
      } else {
        data[index]['endDate'] = 'aktualisht';
        setExperienceFields([...data]);
      }
    }
  };

  return (
    <div className="border-grey flex w-full flex-col border-b px-6 pb-3 pt-6">
      <div className="flex justify-between">
        <h2 className="pb-4 text-xl font-bold text-[#404145]">Përvoja</h2>
        <Button
          className="md:text-md h-7 rounded bg-[#1dbf73] px-6 text-center text-sm font-bold text-white hover:bg-[#19a463] focus:outline-none md:px-8"
          label="Shto më shumë"
          onClick={() => addExperienceFields()}
        />
      </div>

      {experienceFields?.map((input: IExperience, index: number) => (
        <div key={index} className="mb-6">
          <TextInput
            className="border-grey mb-4 w-full rounded border p-3 text-sm font-normal text-gray-600 focus:outline-none"
            name="title"
            placeholder="Titulli (P.sh: CEO)"
            value={input.title}
            onChange={(event: ChangeEvent) => handleExperienceFieldsChange(event, index)}
          />
          <TextInput
            className="border-grey mb-4 w-full rounded border p-3 text-sm font-normal text-gray-600 focus:outline-none"
            placeholder="Emri i kompanisë"
            name="company"
            value={input.company}
            onChange={(event: ChangeEvent) => handleExperienceFieldsChange(event, index)}
          />
          <div className="mb-4 grid grid-cols-2 gap-x-4 gap-y-3">
            <div className="relative">
              <label className="mb-1 block text-sm font-medium text-gray-600">Viti i fillimit</label>
              <Dropdown
                text={input.startDate}
                maxHeight="300px"
                mainClassNames="w-full"
                dropdownClassNames="w-full"
                values={['Zgjidh vitin', ...yearsList(100)]}
                onClick={(item: string) => {
                  const data: IExperience[] = [...experienceFields];
                  data[index]['startDate'] = item;
                  if (setExperienceFields) {
                    setExperienceFields(data);
                  }
                }}
              />
            </div>
            <div
              className="relative"
              style={{
                cursor: `${input.currentlyWorkingHere ? 'not-allowed' : 'pointer'}`,
                pointerEvents: `${input.currentlyWorkingHere ? 'none' : 'auto'}`,
              }}
            >
              <label className="mb-1 block text-sm font-medium text-gray-600">Viti i përfundimit</label>
              <Dropdown
                text={input.currentlyWorkingHere ? 'aktualisht' : input.endDate}
                maxHeight="300px"
                mainClassNames="w-full"
                dropdownClassNames="w-full"
                values={input.currentlyWorkingHere ? ['aktualisht'] : ['Zgjidh vitin', ...yearsList(100)]}
                onClick={(item: string) => {
                  const data: IExperience[] = [...experienceFields];
                  data[index]['endDate'] = item;
                  if (setExperienceFields) {
                    setExperienceFields(data);
                  }
                }}
              />
            </div>
          </div>
          <div className="mb-4 mt-2 flex items-center">
            <input
              id="default-checkbox"
              type="checkbox"
              name="currentlyWorkingHere"
              value={`${input.currentlyWorkingHere}`}
              checked={input.currentlyWorkingHere}
              onChange={(event: ChangeEvent) => handleExperienceFieldsChange(event, index)}
              className="h-4 w-4 rounded border-gray-300 bg-gray-100 text-[#1dbf73] focus:ring-2 focus:ring-[#1dbf73]"
            />
            <label htmlFor="default-checkbox" className="ml-2 text-sm font-normal text-[#404145]">
              Unë po punoj aktualisht këtu
            </label>
          </div>
          <div className="flex items-center">
            <TextAreaInput
              className="border-grey focus:border-grey block w-full rounded border p-3 text-sm text-gray-600 focus:ring-[#1dbf73]"
              name="description"
              value={input.description}
              rows={5}
              onChange={(event: ChangeEvent) => handleExperienceFieldsChange(event, index)}
              placeholder="Shkruaj përshkrimin..."
            />
          </div>
          <div className="mt-2">
            {experienceFields.length > 1 && index > 0 && (
              <Button
                className="md:text-md h-7 rounded bg-[#62646a] px-6 text-center text-sm font-bold text-white hover:bg-[#4d4f55] focus:outline-none md:px-8"
                label="Fshi"
                onClick={() => removeExperienceFields(index)}
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SellerExperienceFields;