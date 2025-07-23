import { FC, ReactElement, useContext, useState } from 'react';
import { FaPencilAlt } from 'react-icons/fa';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { IExperience } from 'src/features/sellers/interfaces/seller.interface';
import { v4 as uuidv4 } from 'uuid';
import ExperienceFields from './ExperienceFields';

const Experience: FC = (): ReactElement => {
  const [showExperienceAddForm, setShowExperienceAddForm] = useState<boolean>(false);
  const [showExperienceEditForm, setShowExperienceEditForm] = useState<boolean>(false);
  const [selectedExperience, setSelectedExperience] = useState<IExperience>();
  const { showEditIcons, sellerProfile } = useContext(SellerContext);

  return (
    <div className="space-y-4">
      {/* Add New Experience Button */}
      {showEditIcons && !showExperienceAddForm && (
        <div className="flex justify-end">
          <button
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors duration-200"
            onClick={() => {
              setShowExperienceAddForm(!showExperienceAddForm);
            }}
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Shto të re
          </button>
        </div>
      )}

      {/* Add Form */}
      {showExperienceAddForm && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <ExperienceFields type="add" setShowExperienceAddForm={setShowExperienceAddForm} />
        </div>
      )}

      {/* Experience List */}
      {!showExperienceAddForm && (
        <div className="space-y-4">
          {sellerProfile?.experience?.length ? (
            sellerProfile.experience.map((experience: IExperience) => (
              <div
                key={uuidv4()}
                className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-sm transition-shadow duration-200"
              >
                {!showExperienceEditForm && (
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900 mb-1">
                            {experience.title}
                          </h4>
                          <p className="text-gray-600 font-medium mb-1">
                            {experience.company}
                          </p>
                          <p className="text-sm text-gray-500">
                            {experience.startDate} - {experience.endDate}
                          </p>
                        </div>
                        {showEditIcons && (
                          <button
                            className="ml-4 p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors duration-200"
                            onClick={() => {
                              setSelectedExperience(experience);
                              setShowExperienceEditForm(!showExperienceEditForm);
                              setShowExperienceAddForm(false);
                            }}
                          >
                            <FaPencilAlt size="14" />
                          </button>
                        )}
                      </div>
                      
                      {experience.description && (
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <p className="text-gray-700 text-sm leading-relaxed">
                            {experience.description}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {showExperienceEditForm && selectedExperience?._id === experience._id && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4 -m-2">
                    <ExperienceFields
                      type="edit"
                      selectedExperience={selectedExperience}
                      setShowExperienceEditForm={setShowExperienceEditForm}
                    />
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0H8m8 0v2a2 2 0 002 2M8 6v2a2 2 0 002 2h4a2 2 0 002-2V8M8 6H6a2 2 0 00-2 2v6a2 2 0 002 2h2m0 0h8m-8 0v2a2 2 0 002 2h4a2 2 0 002-2v-2m-8 0V8" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nuk ka eksperiencë</h3>
              <p className="text-gray-500 text-sm">
                Nuk ka informacion rreth eksperiencës profesionale.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Experience;