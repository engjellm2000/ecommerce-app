import { FC, ReactElement, useContext, useState } from 'react';
import { Edit3, Plus } from 'lucide-react';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { ILanguage } from 'src/features/sellers/interfaces/seller.interface';
import { v4 as uuidv4 } from 'uuid';
import LanguageFields from './LanguageFields';

const Language: FC = (): ReactElement => {
  const [showLanguageAddForm, setShowLanguageAddForm] = useState<boolean>(false);
  const [showLanguageEditForm, setShowLanguageEditForm] = useState<boolean>(false);
  const [selectedLanguage, setSelectedLanguage] = useState<ILanguage>();
  const { sellerProfile, showEditIcons } = useContext(SellerContext);

  return (
    <div className="space-y-4">
      {/* Add Language Button */}
      {showEditIcons && !showLanguageAddForm && (
        <button
          onClick={() => {
            setShowLanguageAddForm(true);
            setShowLanguageEditForm(false);
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-emerald-300 rounded-lg text-sm font-medium text-emerald-600 hover:border-emerald-400 hover:text-emerald-700 hover:bg-emerald-50 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          Shto gjuhe
        </button>
      )}

      {/* Add Form */}
      {showLanguageAddForm && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
          <LanguageFields type="add" setShowLanguageAddForm={setShowLanguageAddForm} />
        </div>
      )}

      {/* Languages List */}
      {!showLanguageAddForm && (
        <div className="space-y-3">
          {sellerProfile?.languages && sellerProfile.languages.length > 0 ? (
            sellerProfile.languages.map((lang: ILanguage) => (
              <div key={uuidv4()} className="group">
                {!showLanguageEditForm || selectedLanguage?._id !== lang._id ? (
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all duration-200">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-gray-900">{lang.language}</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-sm text-gray-600 bg-emerald-100 px-2 py-1 rounded-full">
                          {lang.level}
                        </span>
                      </div>
                    </div>
                    {showEditIcons && (
                      <button
                        onClick={() => {
                          setSelectedLanguage(lang);
                          setShowLanguageEditForm(true);
                          setShowLanguageAddForm(false);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-100 rounded-lg transition-all duration-200"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                    <LanguageFields type="edit" selectedLanguage={lang} setShowLanguageEditForm={setShowLanguageEditForm} />
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">🌐</span>
              </div>
              <p className="text-sm">Nuk ka info</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Language;