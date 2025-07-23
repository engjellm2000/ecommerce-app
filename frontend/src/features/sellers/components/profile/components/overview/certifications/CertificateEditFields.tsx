import { cloneDeep, filter, findIndex } from 'lodash';
import { ChangeEvent, FC, ReactElement, useContext, useState } from 'react';
import { Save, X, Calendar, Building, Award } from 'lucide-react';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { ICertificate, ICertificateEditProps } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import Dropdown from 'src/shared/dropdown/Dropdown';
import TextInput from 'src/shared/inputs/TextInput';
import { yearsList } from 'src/shared/utils/utils.service';

const CertificateEditFields: FC<ICertificateEditProps> = ({
  type,
  selectedCertificate,
  setShowCertificateAddForm,
  setShowCertificateEditForm
}): ReactElement => {
  const { sellerProfile, setSellerProfile } = useContext(SellerContext);
  const [certificateItem, setCertificateItem] = useState<ICertificate>({
    name: selectedCertificate && selectedCertificate.name ? selectedCertificate.name : '',
    from: selectedCertificate && selectedCertificate.from ? selectedCertificate.from : '',
    year: selectedCertificate && selectedCertificate.year ? selectedCertificate.year : 'Viti'
  });
  const [year, setYear] = useState<string>(selectedCertificate && selectedCertificate.year ? `${selectedCertificate.year}` : 'Viti');

  const onHandleUpdate = (): void => {
    setCertificateItem({ ...certificateItem, year });
    if (type === 'add') {
      const newItem: ICertificate = {
        name: certificateItem.name,
        from: certificateItem.from,
        year
      };
      const clonedCertificates: ICertificate[] = cloneDeep(sellerProfile.certificates) as ICertificate[];
      clonedCertificates.push(newItem);
      if (setSellerProfile && setShowCertificateAddForm) {
        setSellerProfile({ ...sellerProfile, certificates: clonedCertificates });
        setShowCertificateAddForm(false);
      }
    } else {
      const itemIndex: number = findIndex(sellerProfile?.certificates, (value: ICertificate) => value.name === selectedCertificate?.name);
      const clonedCertificates: ICertificate[] = cloneDeep(sellerProfile?.certificates) as ICertificate[];
      const clonedItem: ICertificate = { name: certificateItem.name, from: certificateItem.from, year, _id: selectedCertificate?._id };
      clonedCertificates.splice(itemIndex, 1, clonedItem);
      const filtered = filter(clonedCertificates, (item: ICertificate) => item.name !== '');
      if (setSellerProfile && setShowCertificateEditForm) {
        setSellerProfile({ ...sellerProfile, certificates: filtered });
        setShowCertificateEditForm(false);
      }
    }
  };

  const handleCancel = (): void => {
    if (type === 'add' && setShowCertificateAddForm) {
      setShowCertificateAddForm(false);
    } else if (type === 'edit' && setShowCertificateEditForm) {
      setShowCertificateEditForm(false);
    }
  };

  const isFormValid = year !== 'Viti' && certificateItem.name.trim() && certificateItem.from.trim();
  const isDisabled = type === 'add' && !isFormValid;

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        {/* Certificate Name Input */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Award className="w-4 h-4 text-blue-600" />
            Emri i Certifikatës ose Çmimit
          </label>
          <TextInput
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors duration-200"
            placeholder="p.sh. Google Analytics Individual Qualification, AWS Certified..."
            type="text"
            name="name"
            value={certificateItem.name}
            onChange={(event: ChangeEvent) => {
              setCertificateItem({ ...certificateItem, name: (event.target as HTMLInputElement).value });
            }}
          />
        </div>

        {/* Issuing Organization Input */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Building className="w-4 h-4 text-green-600" />
            Organizata që e Lëshoi
          </label>
          <TextInput
            className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors duration-200"
            placeholder="p.sh. Google, Microsoft, AWS, Coursera..."
            type="text"
            name="from"
            value={certificateItem.from}
            onChange={(event: ChangeEvent) => {
              setCertificateItem({ ...certificateItem, from: (event.target as HTMLInputElement).value });
            }}
          />
        </div>

        {/* Year Dropdown */}
        <div className="space-y-3 pb-4">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <Calendar className="w-4 h-4 text-purple-600" />
            Viti i Marrjes
          </label>
          <div className="relative z-10">
            <Dropdown 
              text={year} 
              maxHeight="200" 
              mainClassNames="absolute bg-white z-50 border border-gray-300 rounded-lg shadow-lg w-full" 
              values={yearsList(100)} 
              setValue={setYear} 
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 pt-8 mt-8 border-t border-gray-200 relative z-0">
        <Button
          disabled={isDisabled}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
            isDisabled
              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
              : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 shadow-sm hover:shadow-md'
          }`}
          label={
            <span className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              {type === 'add' ? 'Shto Certifikatën' : 'Ruaj Ndryshimet'}
            </span>
          }
          onClick={onHandleUpdate}
        />
        <Button
          className="flex items-center gap-2 px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-all duration-200"
          label={
            <span className="flex items-center gap-2">
              <X className="w-4 h-4" />
              Anulo
            </span>
          }
          onClick={handleCancel}
        />
      </div>

      {/* Form Validation Help */}
      {type === 'add' && !isFormValid && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-sm text-amber-800">
            <span className="font-medium">Mbush të gjitha fushat:</span> Emri i certifikatës, organizata dhe viti janë të detyrueshme.
          </p>
        </div>
      )}
    </div>
  );
};

export default CertificateEditFields;