import { cloneDeep, filter, findIndex } from 'lodash';
import { ChangeEvent, FC, ReactElement, useContext, useState } from 'react';
import { Check, X, Link } from 'lucide-react';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { ISocialEditLinksProps } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import TextInput from 'src/shared/inputs/TextInput';

const SocialLinksEditField: FC<ISocialEditLinksProps> = ({
  type,
  selectedLink,
  setShowSocialLinksAddForm,
  setShowSocialLinksEditForm
}): ReactElement => {
  const [socialLink, setSocialLink] = useState<string>(selectedLink ? `${selectedLink}` : '');
  const { sellerProfile, setSellerProfile } = useContext(SellerContext);

  const onHandleUpdate = (): void => {
    if (type === 'add') {
      const clonedSocialLinks: string[] = cloneDeep(sellerProfile.socialLinks) as string[];
      clonedSocialLinks.push(socialLink);
      if (setSellerProfile && setShowSocialLinksAddForm) {
        setSellerProfile({ ...sellerProfile, socialLinks: clonedSocialLinks });
        setShowSocialLinksAddForm(false);
      }
    } else {
      const itemIndex: number = findIndex(sellerProfile?.socialLinks, (value: string) => value === selectedLink);
      const clonedSocialLinks: string[] = cloneDeep(sellerProfile?.socialLinks) as string[];
      clonedSocialLinks.splice(itemIndex, 1, socialLink);
      const filtered = filter(clonedSocialLinks, (item: string) => item !== '');
      if (setSellerProfile && setShowSocialLinksEditForm) {
        setSellerProfile({ ...sellerProfile, socialLinks: filtered });
        setShowSocialLinksEditForm(false);
      }
    }
  };

  const onCancelUpdate = (): void => {
    if (type === 'add' && setShowSocialLinksAddForm) {
      setShowSocialLinksAddForm(false);
    } else if (type === 'edit' && setShowSocialLinksEditForm) {
      setShowSocialLinksEditForm(false);
    }
  };

  const isDisabled = !socialLink && type === 'add';

  return (
    <div className="space-y-4">
      {/* Form Header */}
      <div className="flex items-center gap-2">
        <Link className="w-4 h-4 text-teal-600" />
        <h4 className="text-sm font-semibold text-gray-900">
          {type === 'add' ? 'Add Social Media Link' : 'Edit Social Media Link'}
        </h4>
      </div>

      {/* Form Field */}
      <div className="space-y-2">
        <label className="block text-xs font-medium text-gray-700 uppercase tracking-wide">
          Vegeza per Media Sociale
        </label>
        <TextInput
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm font-normal text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition-colors duration-200"
          placeholder="https://twitter.com/yourprofile"
          type="text"
          name="socialLink"
          value={socialLink}
          onChange={(event: ChangeEvent) => {
            setSocialLink((event.target as HTMLInputElement).value);
          }}
        />
        <p className="text-xs text-gray-500">
          Jep vegezen e plote me https://
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 pt-2">
        <Button
          disabled={isDisabled}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
            isDisabled 
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
              : 'bg-teal-600 text-white hover:bg-teal-700 focus:ring-2 focus:ring-teal-500 focus:ring-offset-2'
          }`}
          label={
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4" />
              {type === 'add' ? 'Add Link' : 'Update Link'}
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
          onClick={onCancelUpdate}
        />
      </div>
    </div>
  );
};

export default SocialLinksEditField;