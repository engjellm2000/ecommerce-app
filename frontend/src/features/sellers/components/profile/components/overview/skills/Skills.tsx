import { FC, Fragment, ReactElement, useContext, useState } from 'react';
import { FaPencilAlt } from 'react-icons/fa';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { v4 as uuidv4 } from 'uuid';
import SkillField from './SkillField';

const Skills: FC = (): ReactElement => {
  const [showSkillAddForm, setShowSkillAddForm] = useState<boolean>(false);
  const [showSkillEditForm, setShowSkillEditForm] = useState<boolean>(false);
  const [showSkillEditIcon, setShowSkillEditIcon] = useState<boolean>(false);
  const [selectedSkill, setSelectedSkill] = useState<string>('');
  const { sellerProfile, showEditIcons } = useContext(SellerContext);

  return (
    <div>
      {/* Header with Add Button */}
      <div className="flex justify-between items-center mb-4">
        <span className="text-gray-600 text-sm">Aftesi dhe talente</span>
        {showEditIcons && !showSkillAddForm && (
          <button
            onClick={() => {
              setShowSkillAddForm(!showSkillAddForm);
              setShowSkillEditForm(false);
              setShowSkillEditIcon(false);
              setSelectedSkill('');
            }}
            className="text-emerald-600 hover:text-emerald-700 text-sm font-medium transition-colors"
          >
            + Shto te re
          </button>
        )}
      </div>

      {/* Add/Edit Forms */}
      {showSkillAddForm && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <SkillField type="add" setShowSkillAddForm={setShowSkillAddForm} />
        </div>
      )}
      
      {showSkillEditForm && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <SkillField type="edit" selectedSkill={selectedSkill} setShowSkillEditForm={setShowSkillEditForm} />
        </div>
      )}

      {/* Skills Display */}
      {!showSkillAddForm && (
        <div>
          {sellerProfile?.skills?.length ? (
            <div className="flex flex-wrap gap-2">
              {sellerProfile.skills.map((tag: string) => (
                <Fragment key={uuidv4()}>
                  {!showSkillEditForm && (
                    <div
                      className="group relative inline-flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-full text-sm font-medium text-gray-800 transition-colors cursor-pointer"
                      onMouseEnter={() => {
                        setShowSkillEditIcon(true);
                        setSelectedSkill(tag);
                      }}
                      onMouseLeave={() => {
                        setShowSkillEditIcon(false);
                        setSelectedSkill('');
                      }}
                    >
                      <span className="truncate max-w-[120px]">{tag}</span>
                      {showEditIcons && showSkillEditIcon && selectedSkill === tag && (
                        <button
                          onClick={() => {
                            setShowSkillAddForm(false);
                            setShowSkillEditForm(!showSkillEditForm);
                            setShowSkillEditIcon(false);
                            setSelectedSkill(tag);
                          }}
                          className="ml-2 p-1 rounded-full hover:bg-white/80 transition-colors"
                        >
                          <FaPencilAlt size="10" className="text-emerald-600" />
                        </button>
                      )}
                    </div>
                  )}
                </Fragment>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 text-sm">Nuk ka info</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Skills;