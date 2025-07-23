import { cloneDeep, filter, findIndex } from 'lodash';
import { ChangeEvent, FC, ReactElement, useContext, useState } from 'react';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { ISkillEditProps } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import TextInput from 'src/shared/inputs/TextInput';

const SkillField: FC<ISkillEditProps> = ({ type, selectedSkill, setShowSkillAddForm, setShowSkillEditForm }): ReactElement => {
  const { sellerProfile, setSellerProfile } = useContext(SellerContext);
  const [skill, setSkill] = useState<string>(selectedSkill ?? '');

  const onHandleUpdate = (): void => {
    if (type === 'add') {
      const clonedSkills: string[] = cloneDeep(sellerProfile?.skills) as string[];
      clonedSkills.push(skill);
      if (setSellerProfile && setShowSkillAddForm) {
        setSellerProfile({ ...sellerProfile, skills: clonedSkills });
        setShowSkillAddForm(false);
      }
    } else {
      const itemIndex: number = findIndex(sellerProfile.skills, (value: string) => value === selectedSkill);
      const clonedSkills: string[] = cloneDeep(sellerProfile?.skills) as string[];
      clonedSkills.splice(itemIndex, 1, skill);
      const filtered: string[] = filter(clonedSkills, (item: string) => item !== '');
      if (setSellerProfile && setShowSkillEditForm) {
        setSellerProfile({ ...sellerProfile, skills: filtered });
        setShowSkillEditForm(false);
      }
    }
  };

  return (
    <div className="w-full">
      <div className="mb-5">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Skill
        </label>
        <TextInput
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-gray-700 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-100 transition-colors"
          placeholder="Aftësia, p.sh.: Front End Developer"
          type="text"
          name="skill"
          value={skill}
          onChange={(event: ChangeEvent) => setSkill((event.target as HTMLInputElement).value)}
        />
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4 mt-4 border-t border-gray-200">
        <Button
          disabled={!skill && type === 'add'}
          className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            !skill && type === 'add'
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer'
          }`}
          label={`${type === 'add' ? 'Shto' : 'Përditëso'}`}
          onClick={onHandleUpdate}
        />
        <Button
          className="px-6 py-2.5 rounded-lg text-sm font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
          label="Anulo"
          onClick={() => {
            if (type === 'add' && setShowSkillAddForm) {
              setShowSkillAddForm(false);
            } else if (type === 'edit' && setShowSkillEditForm) {
              setShowSkillEditForm(false);
            }
          }}
        />
      </div>
    </div>
  );
};

export default SkillField;