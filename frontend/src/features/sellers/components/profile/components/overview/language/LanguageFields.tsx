import { cloneDeep, filter, findIndex } from 'lodash';
import { ChangeEvent, FC, ReactElement, useContext, useState } from 'react';
import { Check, X } from 'lucide-react';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { ILanguage, ILanguageEditFieldsProps } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import Dropdown from 'src/shared/dropdown/Dropdown';
import TextInput from 'src/shared/inputs/TextInput';
import { languageLevel, showErrorToast } from 'src/shared/utils/utils.service';

const LanguageFields: FC<ILanguageEditFieldsProps> = ({
  type,
  selectedLanguage,
  setShowLanguageAddForm,
  setShowLanguageEditForm
}): ReactElement => {
  const { sellerProfile, setSellerProfile } = useContext(SellerContext);
  const [level, setLevel] = useState<string>(selectedLanguage ? `${selectedLanguage.level}` : '');
  const [language, setLanguage] = useState<string>(selectedLanguage ? `${selectedLanguage.language}` : '');

  const onHandleUpdate = (): void => {
    if (type === 'add') {
      const newItem: ILanguage = {
        level,
        language
      };
      const clonedLanguages: ILanguage[] = cloneDeep(sellerProfile?.languages) as ILanguage[];
      clonedLanguages.push(newItem);
      if (setSellerProfile && setShowLanguageAddForm) {
        setSellerProfile({ ...sellerProfile, languages: clonedLanguages });
        setShowLanguageAddForm(false);
      }
    } else {
      const itemIndex: number = findIndex(sellerProfile.languages, (value: ILanguage) => value._id === selectedLanguage?._id);
      const clonedItem: ILanguage = { level: !language ? '' : level, language, _id: selectedLanguage?._id };
      const clonedLanguages: ILanguage[] = cloneDeep(sellerProfile?.languages) as ILanguage[];
      clonedLanguages.splice(itemIndex, 1, clonedItem);
      const filtered = filter(clonedLanguages, (item: ILanguage) => item.language !== '');
      if (setSellerProfile && setShowLanguageEditForm && filtered.length > 0) {
        setSellerProfile({ ...sellerProfile, languages: clonedLanguages });
        setShowLanguageEditForm(false);
      } else {
        showErrorToast('Duhet të keni të paktën një gjuhë.');
      }
    }
  };

  const onCancel = (): void => {
    if (type === 'add' && setShowLanguageAddForm) {
      setShowLanguageAddForm(false);
    } else if (type === 'edit' && setShowLanguageEditForm) {
      setShowLanguageEditForm(false);
    }
  };

  const isDisabled = (level === 'Level' || !language) && type === 'add';

  return (
    <div className="space-y-4">
      {/* Form Header */}
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-gray-900">
          {type === 'add' ? 'Shto Gjuhë të Re' : 'Edito Gjuhën'}
        </h4>
      </div>

      {/* Form Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
            Gjuha
          </label>
          <TextInput
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm font-normal text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-200"
            placeholder="p.sh., Anglisht, Shqip, Spanjisht"
            type="text"
            name="language"
            value={language}
            onChange={(event: ChangeEvent) => {
              setLanguage((event.target as HTMLInputElement).value);
            }}
          />
        </div>
        <div className="space-y-2 relative">
          <label className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
            Niveli i Përvetësimit
          </label>
          <Dropdown 
            text={level || 'Zgjidhni Nivelin'} 
            maxHeight="300" 
            mainClassNames="absolute bg-white z-50 border border-gray-300 rounded-lg shadow-lg" 
            values={languageLevel()} 
            setValue={setLevel} 
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 pt-2">
        <Button
          disabled={isDisabled}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
            isDisabled 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
              : 'bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2'
          }`}
          label={
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4" />
              {type === 'add' ? 'Shto Gjuhën' : 'Përditëso Gjuhën'}
            </div>
          }
          onClick={onHandleUpdate}
        />
        
        <Button
          className="flex items-center gap-2 px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-semibold hover:bg-gray-200 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200"
          label={
            <div className="flex items-center gap-2">
              <X className="w-4 h-4" />
              Anulo
            </div>
          }
          onClick={onCancel}
        />
      </div>
    </div>
  );
};

export default LanguageFields;