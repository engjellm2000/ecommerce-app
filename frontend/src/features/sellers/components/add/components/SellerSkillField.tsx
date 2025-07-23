import { ChangeEvent, FC, ReactElement } from 'react';
import { ISkillProps } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import TextInput from 'src/shared/inputs/TextInput';

const SellerSkillField: FC<ISkillProps> = ({ skillsFields, setSkillsFields }): ReactElement => {
  const addSkillFields = (): void => {
    if (setSkillsFields && skillsFields) {
      setSkillsFields([...skillsFields, '']);
    }
  };

  const removeSkillFields = (index: number): void => {
    if (setSkillsFields && skillsFields && skillsFields.length > 1) {
      const data: string[] = [...skillsFields];
      data.splice(index, 1);
      setSkillsFields([...data]);
    }
  };

  const handleSkillsFieldsChange = (event: ChangeEvent, index: number): void => {
    if (setSkillsFields && skillsFields) {
      const target: HTMLInputElement = event.target as HTMLInputElement;
      const data: string[] = [...skillsFields];
      data[index] = target.value;
      setSkillsFields([...data]);
    }
  };

  return (
    <div className="border-grey flex w-full flex-col border-b px-6 pb-3 pt-6">
      <div className="flex justify-between">
        <h2 className="pb-4 text-xl font-bold text-[#404145]">Aftësitë</h2>
        <Button
          onClick={addSkillFields}
          className="md:text-md h-7 rounded bg-[#1dbf73] px-6 text-center text-sm font-bold text-white hover:bg-[#19a463] focus:outline-none md:px-8"
          label="Shto më shumë"
        />
      </div>
      {skillsFields?.map((input: string, index: number) => (
        <div key={index} className="mb-4">
          <TextInput
            className="border-grey w-full rounded border p-3 text-sm font-normal text-gray-600 focus:outline-none"
            placeholder="Aftësia Psh: Front End Developer"
            type="text"
            name="skill"
            value={input}
            onChange={(event: ChangeEvent) => handleSkillsFieldsChange(event, index)}
          />
          <div className="my-2">
            {skillsFields.length > 1 && index > 0 && (
              <Button
                className="md:text-md h-7 rounded bg-[#62646a] px-6 text-center text-sm font-bold text-white hover:bg-[#4d4f55] focus:outline-none md:px-8"
                onClick={() => removeSkillFields(index)}
                label="Fshi"
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SellerSkillField;