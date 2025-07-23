import { cloneDeep, findIndex } from 'lodash';
import { ChangeEvent, FC, ReactElement, useContext, useState } from 'react';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { IEducation, IEducationEditProps } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import TextInput from 'src/shared/inputs/TextInput';
import { countriesList, degreeList, yearsList } from 'src/shared/utils/utils.service';

import Dropdown from '../../../../../../../shared/dropdown/Dropdown';

const EducationFields: FC<IEducationEditProps> = ({
  type,
  selectedEducation,
  setShowEducationAddForm,
  setShowEducationEditForm
}): ReactElement => {
  const { sellerProfile, setSellerProfile } = useContext(SellerContext);
  const [country, setCountry] = useState<string>(selectedEducation?.country ?? 'Vendi');
  const [university, setUniversity] = useState<string>(selectedEducation?.university ?? '');
  const [title, setTitle] = useState<string>(selectedEducation?.title ?? 'Titulli');
  const [major, setMajor] = useState<string>(selectedEducation?.major ?? '');
  const [year, setYear] = useState<string>(selectedEducation?.year ?? 'Viti');

  const onHandleUpdate = (): void => {
    if (type === 'add') {
      const item: IEducation = {
        title,
        country,
        university,
        major,
        year: `${year}`
      };
      const clonedEducation: IEducation[] = cloneDeep(sellerProfile?.education) as IEducation[];
      clonedEducation.push(item);
      if (setSellerProfile && setShowEducationAddForm) {
        setSellerProfile({ ...sellerProfile, education: clonedEducation });
        setShowEducationAddForm(false);
      }
    } else {
      const itemIndex: number = findIndex(sellerProfile?.education, (value: IEducation) => value._id === selectedEducation?._id);
      const clonedEducation: IEducation[] = cloneDeep(sellerProfile?.education) as IEducation[];
      const clonedItem: IEducation = {
        _id: selectedEducation?._id,
        title,
        country,
        university,
        major,
        year
      };
      clonedEducation.splice(itemIndex, 1, clonedItem);
      const filtered: IEducation[] = clonedEducation.filter((item: IEducation) => item.university !== '' && item.major !== '');
      if (setSellerProfile && setShowEducationEditForm) {
        setSellerProfile({ ...sellerProfile, education: filtered });
        setShowEducationEditForm(false);
      }
    }
  };

  return (
    <div className="w-full">
      <div className="space-y-5">
        {/* University Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Universiteti / Kolegji
          </label>
          <TextInput
            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100 transition-colors"
            placeholder="Emri i Universitetit/Kolegji"
            type="text"
            name="university"
            value={university}
            onChange={(event: ChangeEvent) => setUniversity((event.target as HTMLInputElement).value)}
          />
        </div>

        {/* Country Dropdown */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Shteti
          </label>
          <div className="relative h-[55px] mb-4">
            <Dropdown
              text={country}
              maxHeight="300"
              showSearchInput={true}
              mainClassNames="absolute bg-white z-50 w-full"
              values={countriesList()}
              setValue={setCountry}
            />
          </div>
        </div>

        {/* Title, Major, and Year Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Degree Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Grada
            </label>
            <div className="relative">
              <Dropdown 
                text={title} 
                maxHeight="300" 
                mainClassNames="absolute bg-white z-30 w-full" 
                values={degreeList()} 
                setValue={setTitle} 
              />
            </div>
          </div>

          {/* Major Field */}
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fusha e studimeve
            </label>
            <TextInput
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100 transition-colors"
              placeholder="Dega e studimit, p.sh: Inxhinieri Kompjuterike"
              type="text"
              name="major"
              value={major}
              onChange={(event: ChangeEvent) => setMajor((event.target as HTMLInputElement).value)}
            />
          </div>

          {/* Graduation Year */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Viti
            </label>
            <div className="relative">
              <Dropdown 
                text={year} 
                maxHeight="300" 
                mainClassNames="absolute bg-white z-30 w-full" 
                values={yearsList(100)} 
                setValue={setYear} 
              />
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-6 mt-6 border-t border-gray-200">
        <Button
          disabled={(country === 'Vendi' || title === 'Titulli' || year === 'Viti' || !university || !major) && type === 'add'}
          className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            (country === 'Vendi' || title === 'Titulli' || year === 'Viti' || !university || !major) && type === 'add'
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
          }`}
          onClick={onHandleUpdate}
          label={`${type === 'edit' ? 'Përditëso' : 'Shto'}`}
        />
        <Button
          onClick={() => {
            if (type === 'add' && setShowEducationAddForm) {
              setShowEducationAddForm(false);
            } else if (type === 'edit' && setShowEducationEditForm) {
              setShowEducationEditForm(false);
            }
          }}
          className="px-6 py-2.5 rounded-lg text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
          label="Anulo"
        />
      </div>
    </div>
  );
};

export default EducationFields;