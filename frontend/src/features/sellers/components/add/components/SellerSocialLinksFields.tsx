import { ChangeEvent, FC, ReactElement } from 'react';
import { ISocialLinksProps } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import TextInput from 'src/shared/inputs/TextInput';

const SellerSocialLinksFields: FC<ISocialLinksProps> = ({ socialFields, setSocialFields }): ReactElement => {
  const adSocialLinkFields = (): void => {
    if (setSocialFields && socialFields) {
      setSocialFields([...socialFields, '']);
    }
  };

  const removeSocialLinkFields = (index: number): void => {
    if (socialFields && setSocialFields && socialFields.length > 1) {
      const data: string[] = [...socialFields];
      data.splice(index, 1);
      setSocialFields([...data]);
    }
  };

  const handleSocialLinksFieldsChange = (event: ChangeEvent, index: number): void => {
    if (setSocialFields && socialFields) {
      const target: HTMLInputElement = event.target as HTMLInputElement;
      const data: string[] = [...socialFields];
      data[index] = target.value;
      setSocialFields([...data]);
    }
  };

 return (
    <div className="border-b border-gray-200 px-8 py-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Lidhjet Sociale</h2>
        <Button
          className="rounded-md bg-[#1dbf73] px-6 py-2 text-center text-sm font-bold text-white hover:bg-[#19a463] focus:outline-none transition-colors duration-300"
          onClick={adSocialLinkFields}
          label="Shto më shumë"
        />
      </div>
      
      {socialFields?.map((input: string, index: number) => (
        <div key={index} className="mb-4">
          <div className="flex items-center gap-2">
            <TextInput
              className="flex-1 rounded-lg border border-gray-300 p-3 text-sm font-normal focus:outline-none focus:border-[#1dbf73]"
              placeholder="Linku i mediave sociale (p.sh: https://linkedin.com/in/username)"
              type="text"
              name="url"
              value={input}
              onChange={(event: ChangeEvent) => handleSocialLinksFieldsChange(event, index)}
            />
            
            {socialFields.length > 1 && index > 0 && (
              <Button
                className="rounded-md bg-red-500 px-4 py-3 text-center text-sm font-bold text-white hover:bg-red-600 focus:outline-none transition-colors duration-300"
                onClick={() => removeSocialLinkFields(index)}
                label="Fshi"
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

export default SellerSocialLinksFields;