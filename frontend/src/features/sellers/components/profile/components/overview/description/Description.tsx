import { ChangeEvent, FC, ReactElement, useContext, useState } from 'react';
import { FileText, Edit3, Save, X, Type } from 'lucide-react';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import Button from 'src/shared/button/Button';
import TextAreaInput from 'src/shared/inputs/TextAreaInput';

const Description: FC = (): ReactElement => {
  const { sellerProfile, setSellerProfile, showEditIcons } = useContext(SellerContext);
  const [showDescriptionEditForm, setShowDescriptionEditForm] = useState<boolean>(false);
  const [description, setDescription] = useState<string>(sellerProfile?.description || '');

  const handleSave = () => {
    if (setSellerProfile) {
      setSellerProfile({ ...sellerProfile, description });
      setShowDescriptionEditForm(false);
    }
  };

  const handleCancel = () => {
    setDescription(sellerProfile?.description || '');
    setShowDescriptionEditForm(false);
  };

  const characterCount = description.length;
  const maxLength = 600;
  const isNearLimit = characterCount > maxLength * 0.9;

  return (
    <div className="space-y-6">
      {/* View Mode */}
      {!showDescriptionEditForm && (
        <div className="relative group">
          {/* Edit Button */}
          {showEditIcons && (
            <div className="absolute top-0 right-0">
              <button
                onClick={() => setShowDescriptionEditForm(true)}
                className="opacity-0 group-hover:opacity-100 flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium hover:bg-emerald-200 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 transition-all duration-200"
                title="Redakto përshkrimin"
              >
                <Edit3 className="w-4 h-4" />
                Redakto
              </button>
            </div>
          )}

          {/* Description Content */}
          <div className="pr-20">
            {sellerProfile?.description ? (
              <div className="prose prose-sm max-w-none">
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {sellerProfile.description}
                </p>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-8 h-8 text-gray-400" />
                </div>
                <p className="text-gray-500 text-sm mb-2">Nuk ka përshkrim të shtuar ende</p>
                {showEditIcons && (
                  <p className="text-gray-400 text-xs">Kliko "Redakto" për të shtuar një përshkrim</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Mode */}
      {showDescriptionEditForm && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-6">
            <Type className="w-5 h-5 text-emerald-600" />
            <h5 className="text-lg font-semibold text-gray-900">Redakto Përshkrimin</h5>
          </div>

          <div className="space-y-4">
            {/* Textarea */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Përshkrimi Juaj Profesional
              </label>
              <div className="relative">
                <TextAreaInput
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors duration-200 resize-none"
                  placeholder="Shkruani një përshkrim të detajuar për veten dhe shërbimet tuaja... 

• Cilat janë specializimet tuaja kryesore?
• Çfarë përvojë keni në fushën tuaj?
• Si mund t'i ndihmoni klientët tuaj?
• Çfarë ju dallon nga të tjerët?"
                  name="description"
                  value={description}
                  rows={8}
                  maxLength={maxLength}
                  onChange={(event: ChangeEvent) => setDescription((event.target as HTMLTextAreaElement).value)}
                />
                
                {/* Character Counter */}
                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                  <span className={`text-xs font-medium ${
                    isNearLimit ? 'text-amber-600' : 'text-gray-500'
                  }`}>
                    {characterCount}/{maxLength}
                  </span>
                </div>
              </div>
              
              {/* Helper Text */}
              <div className="flex items-start gap-2 text-xs text-gray-600">
                <FileText className="w-4 h-4 mt-0.5 flex-shrink-0 text-gray-400" />
                <p>
                  Një përshkrim i mirë ndihmon klientët të kuptojnë më mirë shërbimet tuaja dhe rrit shanset për të marrë porosi.
                </p>
              </div>
            </div>

            {/* Progress Bar for Character Count */}
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div 
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  characterCount > maxLength 
                    ? 'bg-red-500' 
                    : isNearLimit 
                      ? 'bg-amber-500' 
                      : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min((characterCount / maxLength) * 100, 100)}%` }}
              ></div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-3 pt-4 border-t border-emerald-200">
              <Button
                disabled={!description.trim() || characterCount > maxLength}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  !description.trim() || characterCount > maxLength
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-emerald-600 text-white hover:bg-emerald-700 focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 shadow-sm hover:shadow-md'
                }`}
                label={
                  <span className="flex items-center gap-2">
                    <Save className="w-4 h-4" />
                    Ruaj Përshkrimin
                  </span>
                }
                onClick={handleSave}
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

            {/* Validation Message */}
            {characterCount > maxLength && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-800">
                  <span className="font-medium">Përshkrimi është shumë i gjatë:</span> Ju lutemi shkurtojeni për {characterCount - maxLength} karaktere.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Description;