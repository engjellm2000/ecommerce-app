import { FC, ReactElement, useContext, useState } from 'react';
import { Edit3, Plus, ExternalLink } from 'lucide-react';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { v4 as uuidv4 } from 'uuid';
import SocialLinksEditField from './SocialLinksEditField';

const SocialLinks: FC = (): ReactElement => {
  const [showSocialLinkAddForm, setShowSocialLinkAddForm] = useState<boolean>(false);
  const [showSocialLinkEditForm, setShowSocialLinkEditForm] = useState<boolean>(false);
  const [selectedSocialLink, setSelectedSocialLink] = useState<string>();
  const { sellerProfile, showEditIcons } = useContext(SellerContext);

  return (
    <div className="space-y-4">
      {/* Add Social Link Button */}
      {showEditIcons && !showSocialLinkAddForm && (
        <button
          onClick={() => {
            setShowSocialLinkAddForm(true);
            setShowSocialLinkEditForm(false);
          }}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-teal-300 rounded-lg text-sm font-medium text-teal-600 hover:border-teal-400 hover:text-teal-700 hover:bg-teal-50 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          Shto link social
        </button>
      )}

      {/* Add Form */}
      {showSocialLinkAddForm && (
        <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
          <SocialLinksEditField type="add" setShowSocialLinksAddForm={setShowSocialLinkAddForm} />
        </div>
      )}

      {/* Social Links List */}
      {!showSocialLinkAddForm && (
        <div className="space-y-3">
          {sellerProfile?.socialLinks?.length ? (
            sellerProfile.socialLinks.map((link: string) => (
              <div key={uuidv4()} className="group">
                {!showSocialLinkEditForm || selectedSocialLink !== link ? (
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-teal-300 hover:bg-teal-50 transition-all duration-200">
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      <div className="w-2 h-2 bg-teal-500 rounded-full flex-shrink-0"></div>
                      <a 
                        href={link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-sm text-teal-600 hover:text-teal-700 font-medium truncate hover:underline flex items-center gap-1"
                      >
                        {link}
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                      </a>
                    </div>
                    {showEditIcons && (
                      <button
                        onClick={() => {
                          setSelectedSocialLink(link);
                          setShowSocialLinkAddForm(false);
                          setShowSocialLinkEditForm(true);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-teal-600 hover:bg-teal-100 rounded-lg transition-all duration-200 flex-shrink-0"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="bg-teal-50 border border-teal-200 rounded-lg p-4">
                    <SocialLinksEditField
                      type="edit"
                      selectedLink={selectedSocialLink}
                      setShowSocialLinksEditForm={setShowSocialLinkEditForm}
                    />
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-gray-500">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <span className="text-2xl">🔗</span>
              </div>
              <p className="text-sm">Nuk ka info</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SocialLinks;