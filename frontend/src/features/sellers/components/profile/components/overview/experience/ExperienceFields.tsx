import { cloneDeep, findIndex } from 'lodash';
import { ChangeEvent, FC, ReactElement, useContext, useState } from 'react';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { IExperience, IExperienceEditProps } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import TextAreaInput from 'src/shared/inputs/TextAreaInput';
import TextInput from 'src/shared/inputs/TextInput';
import { yearsList } from 'src/shared/utils/utils.service';

import Dropdown from '../../../../../../../shared/dropdown/Dropdown';

const ExperienceFields: FC<IExperienceEditProps> = ({
  type,
  selectedExperience,
  setShowExperienceAddForm,
  setShowExperienceEditForm
}): ReactElement => {
  const { sellerProfile, setSellerProfile } = useContext(SellerContext);
  const [experienceItem, setExperienceItem] = useState<IExperience>({
    title: selectedExperience?.title ?? '',
    company: selectedExperience?.company ?? '',
    startDate: selectedExperience?.startDate ?? 'Viti i fillimit',
    endDate: selectedExperience?.endDate ?? 'Viti i përfundimit',
    description: selectedExperience?.description ?? '',
    currentlyWorkingHere: selectedExperience?.currentlyWorkingHere ?? false
  });
  const [startDate, setStartDate] = useState<string>(selectedExperience?.startDate ?? 'Viti i fillimit');
  const [endDate, setEndDate] = useState<string>(selectedExperience?.endDate ?? 'Viti i përfundimit');

  const onHandleUpdate = () => {
    if (type === 'add') {
      const item = {
        title: experienceItem.title,
        company: experienceItem.company,
        startDate,
        endDate,
        description: experienceItem.description,
        currentlyWorkingHere: experienceItem.currentlyWorkingHere
      };
      const clonedExperience: IExperience[] = cloneDeep(sellerProfile?.experience) as IExperience[];
      clonedExperience.push(item);
      if (setSellerProfile && setShowExperienceAddForm) {
        setSellerProfile({ ...sellerProfile, experience: clonedExperience });
        setShowExperienceAddForm(false);
      }
    } else {
      const itemIndex: number = findIndex(sellerProfile?.experience, (value: IExperience) => value._id === selectedExperience?._id);
      const clonedExperience: IExperience[] = cloneDeep(sellerProfile?.experience) as IExperience[];
      const clonedItem: IExperience = {
        _id: selectedExperience?._id,
        title: experienceItem.title,
        company: experienceItem.company,
        startDate: `${startDate}`,
        endDate: experienceItem.currentlyWorkingHere ? 'Tani' : `${endDate}`,
        description: experienceItem.description,
        currentlyWorkingHere: experienceItem.currentlyWorkingHere
      };
      clonedExperience.splice(itemIndex, 1, clonedItem);
      const filtered: IExperience[] = clonedExperience.filter((item: IExperience) => item.title !== '' && item.company !== '');
      if (setSellerProfile && setShowExperienceEditForm) {
        setSellerProfile({ ...sellerProfile, experience: filtered });
        setShowExperienceEditForm(false);
      }
    }
  };

  const isFormValid = startDate !== 'Viti i fillimit' && 
                     endDate !== 'Viti i përfundimit' && 
                     experienceItem.title.trim() !== '' && 
                     experienceItem.company.trim() !== '' && 
                     experienceItem.description.trim() !== '';

  return (
    <div className="w-full">
      {/* Form Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {type === 'add' ? 'Shto Eksperiencë të Re' : 'Përditëso Eksperiencën'}
        </h3>
        <p className="text-sm text-gray-600">
          Plotësoni të gjitha fushat e kërkuara për të shtuar eksperiencën tuaj profesionale.
        </p>
      </div>

      {/* Form Fields */}
      <div className="space-y-8">
        {/* Job Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Pozita *
          </label>
          <TextInput
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 text-gray-900 placeholder-gray-500"
            placeholder="P.sh: CEO, Zhvillues Software, Menaxher Projektesh"
            type="text"
            name="title"
            value={experienceItem.title}
            onChange={(event: ChangeEvent) => setExperienceItem({ ...experienceItem, title: (event.target as HTMLInputElement).value })}
          />
        </div>

        {/* Company */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Emri i Kompanisë *
          </label>
          <TextInput
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 text-gray-900 placeholder-gray-500"
            placeholder="Emri i kompanisë ku keni punuar"
            type="text"
            name="company"
            value={experienceItem.company}
            onChange={(event: ChangeEvent) => setExperienceItem({ ...experienceItem, company: (event.target as HTMLInputElement).value })}
          />
        </div>

        {/* Date Range */}
        <div className="pb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Periudha e Punës *
          </label>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Viti i fillimit</label>
              <div className="relative">
                <Dropdown
                  text={startDate}
                  maxHeight="300"
                  mainClassNames="absolute bg-white border border-gray-300 rounded-lg shadow-lg z-50"
                  values={yearsList(100)}
                  setValue={setStartDate}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Viti i përfundimit</label>
              <div
                className="relative"
                style={{
                  cursor: `${experienceItem.currentlyWorkingHere ? 'not-allowed' : 'pointer'}`,
                  pointerEvents: `${experienceItem.currentlyWorkingHere ? 'none' : 'auto'}`
                }}
              >
                <Dropdown 
                  text={endDate} 
                  maxHeight="300" 
                  mainClassNames={`absolute bg-white border border-gray-300 rounded-lg shadow-lg z-50 ${experienceItem.currentlyWorkingHere ? 'opacity-50' : ''}`}
                  values={yearsList(100)} 
                  setValue={setEndDate} 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Currently Working Here Checkbox */}
        <div className="flex items-start space-x-3 py-2">
          <div className="flex items-center h-5">
            <TextInput
              id="currentlyWorkingHere"
              type="checkbox"
              name="currentlyWorkingHere"
              className="w-4 h-4 text-green-600 bg-gray-100 border-gray-300 rounded focus:ring-green-500 focus:ring-2"
              value={`${experienceItem.currentlyWorkingHere}`}
              checked={experienceItem.currentlyWorkingHere}
              onChange={(event: ChangeEvent) => {
                setEndDate((event.target as HTMLInputElement).checked ? 'Tani' : 'Viti i përfundimit');
                setExperienceItem({ ...experienceItem, currentlyWorkingHere: (event.target as HTMLInputElement).checked });
              }}
            />
          </div>
          <div className="text-sm">
            <label htmlFor="currentlyWorkingHere" className="font-medium text-gray-700 cursor-pointer">
              Po, jam duke punuar këtu aktualisht
            </label>
            <p className="text-gray-500 text-xs mt-1">
              Përzgjidhni këtë opsion nëse jeni aktualisht të punësuar në këtë pozitë
            </p>
          </div>
        </div>

        {/* Description */}
        <div className="pt-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Përshkrimi i Punës *
          </label>
          <TextAreaInput
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200 text-gray-900 placeholder-gray-500 resize-none"
            placeholder="Përshkruani përgjegjësitë kryesore, arritjet dhe përvojën tuaj në këtë pozitë..."
            name="description"
            value={experienceItem.description}
            rows={5}
            onChange={(event: ChangeEvent) =>
              setExperienceItem({ ...experienceItem, description: (event.target as HTMLInputElement).value })
            }
          />
          <p className="text-xs text-gray-500 mt-1">
            Minimum 50 karaktere (aktualisht: {experienceItem.description.length})
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-8 border-t border-gray-200 mt-8">
        <div className="flex space-x-3">
          <Button
            disabled={!isFormValid && type === 'add'}
            className={`px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
              (!isFormValid && type === 'add')
                ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                : 'bg-green-600 text-white hover:bg-green-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2'
            }`}
            onClick={onHandleUpdate}
            label={type === 'edit' ? 'Përditëso Eksperiencën' : 'Shto Eksperiencën'}
          />
          
          <Button
            onClick={() => {
              if (type === 'add' && setShowExperienceAddForm) {
                setShowExperienceAddForm(false);
              } else if (type === 'edit' && setShowExperienceEditForm) {
                setShowExperienceEditForm(false);
              }
            }}
            className="px-6 py-3 rounded-lg font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200"
            label="Anulo"
          />
        </div>

        {/* Form Validation Indicator */}
        {type === 'add' && (
          <div className="text-sm text-gray-500">
            {!isFormValid && (
              <span className="flex items-center text-amber-600">
                <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                Plotësoni të gjitha fushat e kërkuara
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ExperienceFields;