import { FC, memo } from 'react';
import { 
  User, 
  Share2, 
  Award, 
  FileText, 
  Briefcase, 
  GraduationCap, 
  Zap,
  Globe
} from 'lucide-react';
import { SellerContext } from 'src/features/sellers/context/SellerContext';
import { IProfileHeaderProps, ISellerDocument } from 'src/features/sellers/interfaces/seller.interface';
import AboutMe from './overview/aboutme/AboutMe';
import Certifications from './overview/certifications/Certifications';
import Description from './overview/description/Description';
import Education from './overview/education/Education';
import Experience from './overview/experience/Experience';
import Language from './overview/language/Language';
import Skills from './overview/skills/Skills';
import SocialLinks from './overview/sociallinks/SocialLinks';

const SellerOverview: FC<IProfileHeaderProps> = memo(({ sellerProfile, setSellerProfile, showEditIcons }) => {
  return (
    <SellerContext.Provider value={{ showEditIcons, setSellerProfile, sellerProfile: sellerProfile as ISellerDocument }}>
      <div className="bg-gray-50 min-h-screen py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Languages */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="flex items-center px-6 py-4 bg-emerald-50 border-b border-emerald-100">
                  <Globe className="w-5 h-5 text-emerald-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">Aftësitë Gjuhësore</h3>
                </div>
                <div className="p-6">
                  <Language />
                </div>
              </div>

              {/* About Me */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="flex items-center px-6 py-4 bg-green-50 border-b border-green-100">
                  <User className="w-5 h-5 text-green-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">Rreth meje</h3>
                </div>
                <div className="p-6">
                  <AboutMe />
                </div>
              </div>

              {/* Social Links */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="flex items-center px-6 py-4 bg-teal-50 border-b border-teal-100">
                  <Share2 className="w-5 h-5 text-teal-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">Lidhu</h3>
                </div>
                <div className="p-6">
                  <SocialLinks />
                </div>
              </div>

              {/* Certifications */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="flex items-center px-6 py-4 bg-blue-50 border-b border-blue-100">
                  <Award className="w-5 h-5 text-blue-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">Certifikata</h3>
                </div>
                <div className="p-6">
                  <Certifications />
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Description */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="flex items-center px-6 py-4 bg-emerald-50 border-b border-emerald-100">
                  <FileText className="w-5 h-5 text-emerald-600 mr-3" />
                  <h3 className="text-xl font-semibold text-gray-900">Pershkrimi</h3>
                </div>
                <div className="p-6">
                  <Description />
                </div>
              </div>

              {/* Experience */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="flex items-center px-6 py-4 bg-green-50 border-b border-green-100">
                  <Briefcase className="w-5 h-5 text-green-600 mr-3" />
                  <h3 className="text-xl font-semibold text-gray-900">Eksperienca</h3>
                </div>
                <div className="p-6">
                  <Experience />
                </div>
              </div>

              {/* Education */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="flex items-center px-6 py-4 bg-teal-50 border-b border-teal-100">
                  <GraduationCap className="w-5 h-5 text-teal-600 mr-3" />
                  <h3 className="text-xl font-semibold text-gray-900">Edukimi</h3>
                </div>
                <div className="p-6">
                  <Education />
                </div>
              </div>

              {/* Skills */}
              <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                <div className="flex items-center px-6 py-4 bg-blue-50 border-b border-blue-100">
                  <Zap className="w-5 h-5 text-blue-600 mr-3" />
                  <h3 className="text-xl font-semibold text-gray-900">Aftesite</h3>
                </div>
                <div className="p-6">
                  <Skills />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </SellerContext.Provider>
  );
});

SellerOverview.displayName = 'SellerOverview';

export default SellerOverview;