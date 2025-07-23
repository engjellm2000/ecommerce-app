import { FC, ReactElement, useContext, useState } from 'react';
import { Edit3, Plus, Award } from 'lucide-react';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { ICertificate } from 'src/features/sellers/interfaces/seller.interface';
import { v4 as uuidv4 } from 'uuid';
import CertificateEditFields from './CertificateEditFields';
import Button from 'src/shared/button/Button';

const Certifications: FC = (): ReactElement => {
  const [showCertificateAddForm, setShowCertificateAddForm] = useState<boolean>(false);
  const [showCertificateEditForm, setShowCertificateEditForm] = useState<boolean>(false);
  const [selectedCertificate, setSelectedCertificate] = useState<ICertificate>();
  const { sellerProfile, showEditIcons } = useContext(SellerContext);

  return (
    <div className="space-y-4">
      {/* Add Certificate Button */}
      {showEditIcons && (
        <div className="flex justify-end">
          <Button
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-all duration-200 shadow-sm"
            label={
              <span className="flex items-center gap-2">
                <Plus className="w-4 h-4" />
                Shto Certifikatë
              </span>
            }
            onClick={() => {
              setShowCertificateAddForm(!showCertificateAddForm);
              setShowCertificateEditForm(false);
            }}
          />
        </div>
      )}

      {/* Add Form */}
      {showCertificateAddForm && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-blue-600" />
            <h5 className="text-lg font-semibold text-gray-900">Shto Certifikatë të Re</h5>
          </div>
          <CertificateEditFields type="add" setShowCertificateAddForm={setShowCertificateAddForm} />
        </div>
      )}

      {/* Certificates List */}
      {!showCertificateAddForm && (
        <div className="space-y-3">
          {sellerProfile?.certificates?.length ? (
            sellerProfile.certificates.map((certificate: ICertificate) => (
              <div key={uuidv4()} className="group">
                {!showCertificateEditForm || selectedCertificate?.name !== certificate.name ? (
                  <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-start gap-3">
                          <div className="bg-blue-100 p-2 rounded-lg">
                            <Award className="w-5 h-5 text-blue-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h6 className="text-base font-semibold text-gray-900 mb-1 line-clamp-2">
                              {certificate.name}
                            </h6>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <span className="font-medium">{certificate.from}</span>
                              <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                              <span>{certificate.year}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      {showEditIcons && (
                        <button
                          onClick={() => {
                            setShowCertificateAddForm(false);
                            setShowCertificateEditForm(true);
                            setSelectedCertificate(certificate);
                          }}
                          className="opacity-0 group-hover:opacity-100 p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200"
                          title="Përditëso certifikatën"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <Award className="w-5 h-5 text-blue-600" />
                      <h5 className="text-lg font-semibold text-gray-900">Përditëso Certifikatën</h5>
                    </div>
                    <CertificateEditFields
                      type="edit"
                      selectedCertificate={selectedCertificate}
                      setShowCertificateEditForm={setShowCertificateEditForm}
                    />
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 text-sm">Nuk ka certifikime të shtuar ende</p>
              {showEditIcons && (
                <p className="text-gray-400 text-xs mt-1">Kliko butonin "Shto Certifikatë" për të filluar</p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Certifications;