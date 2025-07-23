import { ChangeEvent, FC, ReactElement } from 'react';
import { ILanguage, ILanguageProps } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import TextInput from 'src/shared/inputs/TextInput';
import { languageLevel } from 'src/shared/utils/utils.service';
import Dropdown from 'src/shared/dropdown/Dropdown';

const SellerLanguageFields: FC<ILanguageProps> = ({ languageFields, setLanguageFields }): ReactElement => {
  const addLanguageFields = (): void => {
    const newfield: ILanguage = {
      language: '',
      level: 'Zgjidh nivelin'
    };
    if (languageFields && setLanguageFields) {
      setLanguageFields([...languageFields, newfield]);
    }
  };

  const removeLanguageFields = (index: number): void => {
    if (setLanguageFields && languageFields && languageFields.length > 1) {
      const data: ILanguage[] = [...languageFields];
      data.splice(index, 1);
      setLanguageFields([...data]);
    }
  };

  const handleLanguageFieldsChange = (event: ChangeEvent, index: number): void => {
    if (languageFields && setLanguageFields) {
      const target: HTMLInputElement = event.target as HTMLInputElement;
      const data: ILanguage[] = [...languageFields];
      data[index][target.name] = target.value;
      setLanguageFields([...data]);
    }
  };

  return (
    <div className="border-grey flex w-full flex-col border-b px-6 pb-3 pt-6">
      <div className="flex justify-between">
        <h2 className="pb-4 text-xl font-bold text-[#404145]">Gjuhet</h2>
        <Button
          className="md:text-md h-7 rounded bg-[#1dbf73] px-6 text-center text-sm font-bold text-white hover:bg-[#19a463] focus:outline-none md:px-8"
          onClick={addLanguageFields}
          label="Shto më shumë"
        />
      </div>
      {languageFields?.map((input: ILanguage, index: number) => (
        <div key={index} className="mb-6">
          <div className="mb-4 grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
            <div>
              <TextInput
                className="border-grey w-full rounded border p-3 text-sm font-normal text-gray-600 focus:outline-none"
                type="text"
                name="language"
                value={input.language}
                placeholder="Gjuha"
                onChange={(event: ChangeEvent) => handleLanguageFieldsChange(event, index)}
              />
            </div>
            <div className="relative">
              <label className="mb-1 block text-sm font-medium text-gray-600">Niveli</label>
              <Dropdown
                text={input.level}
                maxHeight="300px"
                mainClassNames="w-full"
                dropdownClassNames="w-full"
                values={['Zgjidh nivelin', ...languageLevel()]}
                onClick={(item: string) => {
                  const data: ILanguage[] = [...languageFields];
                  data[index]['level'] = item;
                  if (setLanguageFields) {
                    setLanguageFields([...data]);
                  }
                }}
              />
            </div>
          </div>
          <div className="mb-2">
            {languageFields.length > 1 && index > 0 && (
              <Button
                className="md:text-md h-7 rounded bg-[#62646a] px-6 text-center text-sm font-bold text-white hover:bg-[#4d4f55] focus:outline-none md:px-8"
                onClick={() => removeLanguageFields(index)}
                label="Fshi"
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SellerLanguageFields;