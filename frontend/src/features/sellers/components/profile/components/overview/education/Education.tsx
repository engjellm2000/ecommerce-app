import { FC, ReactElement, useContext, useState } from 'react';
import { FaPencilAlt } from 'react-icons/fa';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { IEducation } from 'src/features/sellers/interfaces/seller.interface';
import { v4 as uuidv4 } from 'uuid';
import EducationFields from './EducationFields';

const Education: FC = (): ReactElement => {
  const [showEducationAddForm, setShowEducationAddForm] = useState<boolean>(false);
  const [showEducationEditForm, setShowEducationEditForm] = useState<boolean>(false);
  const [selectedEducation, setSelectedEducation] = useState<IEducation>();
  const { showEditIcons, sellerProfile } = useContext(SellerContext);

  return (
    <div>
      {/* Header with Add Button */}
      <div className="flex justify-between items-center mb-4">
        <span className="text-gray-600 text-sm">Shkollimi</span>
        {showEditIcons && !showEducationAddForm && (
          <button
            className="text-emerald-600 hover:text-emerald-700 text-sm font-medium transition-colors"
            onClick={() => {
              setShowEducationAddForm(!showEducationAddForm);
              setShowEducationEditForm(false);
            }}
          >
            + Shto te re
          </button>
        )}
      </div>

      {/* Add Form */}
      {showEducationAddForm && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <EducationFields type="add" setShowEducationAddForm={setShowEducationAddForm} />
        </div>
      )}

      {/* Education List */}
      {!showEducationAddForm && (
        <div className="space-y-4">
          {sellerProfile?.education?.length ? (
            sellerProfile.education.map((education: IEducation) => (
              <div key={uuidv4()} className="group">
                {!showEducationEditForm && (
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900 text-base">
                        {education.major} {education.title}
                      </h4>
                      <p className="text-gray-600 text-sm mt-1">
                        {education.university}, {education.country}
                      </p>
                      <p className="text-gray-500 text-sm">
                        Graduated {education.year}
                      </p>
                    </div>
                    {showEditIcons && (
                      <button
                        className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-gray-100 rounded-full"
                        onClick={() => {
                          setSelectedEducation(education);
                          setShowEducationEditForm(!showEducationEditForm);
                          setShowEducationAddForm(false);
                        }}
                      >
                        <FaPencilAlt size="12" className="text-gray-400 hover:text-emerald-600" />
                      </button>
                    )}
                  </div>
                )}
                {showEducationEditForm && selectedEducation?._id === education._id && (
                  <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <EducationFields 
                      type="edit" 
                      selectedEducation={selectedEducation} 
                      setShowEducationEditForm={setShowEducationEditForm} 
                    />
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 text-sm">Nuk ka informacione</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Education;