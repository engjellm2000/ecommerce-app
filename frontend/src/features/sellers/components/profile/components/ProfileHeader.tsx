import 'react-lazy-load-image-component/src/effects/blur.css';

import { ChangeEvent, FC, ReactElement, useEffect, useRef, useState } from 'react';
import { FaPencilAlt, FaCamera, FaMapMarkerAlt, FaClock, FaCheck, FaTimes, FaSave } from 'react-icons/fa';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import { IGigInfo } from 'src/features/gigs/interfaces/gig.interface';
import { IProfileHeaderProps, ISellerProfileItem, IShowEditItem } from 'src/features/sellers/interfaces/seller.interface';
import Button from 'src/shared/button/Button';
import TextInput from 'src/shared/inputs/TextInput';
import StarRating from 'src/shared/rating/StarRating';
import { lowerCase, rating, shortenLargeNumbers } from 'src/shared/utils/utils.service';
import { v4 as uuidv4 } from 'uuid';

const ProfileHeader: FC<IProfileHeaderProps> = ({ sellerProfile, showHeaderInfo, showEditIcons, setSellerProfile }): ReactElement => {
  const [showItemEdit, setShowItemEdit] = useState<IShowEditItem>({
    fullname: false,
    oneliner: false
  });
  const [showProfilePictureEdit, setShowProfilePictureEdit] = useState<boolean>(false);
  const [sellerProfileItem, setSellerProfileItem] = useState<ISellerProfileItem>({
    fullname: `${sellerProfile?.fullName}`,
    oneliner: `${sellerProfile?.oneliner}`
  });
  const [selectedImage, setSelectedImage] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const gridInfo: IGigInfo[] = [
    {
      total: shortenLargeNumbers(sellerProfile?.totalGigs),
      title: 'Gig-e Aktive',
      bgColor: '#1dbf73'
    },
    {
      total: shortenLargeNumbers(sellerProfile?.completedJobs),
      title: 'Porosi të Përfunduara',
      bgColor: '#ff6b35'
    },
    {
      total: shortenLargeNumbers(sellerProfile?.ongoingJobs),
      title: 'Në Pritje',
      bgColor: '#4a73e8'
    },
    {
      total: shortenLargeNumbers(sellerProfile?.ratingsCount),
      title: 'Gjithsej Recensione',
      bgColor: '#ffbe5b'
    }
  ];

  useEffect(() => {
    if (sellerProfile) {
      setSellerProfileItem({ 
        ...sellerProfile, 
        fullname: `${sellerProfile.fullName}`, 
        oneliner: `${sellerProfile.oneliner}` 
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sellerProfile?.fullName, sellerProfile?.oneliner]);

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const updateProfilePicture = () => {
    if (sellerProfile && setSellerProfile && selectedImage) {
      setSellerProfile({ ...sellerProfile, profilePicture: selectedImage });
    }
    setShowProfilePictureEdit(false);
    setSelectedImage('');
  };

  const cancelProfilePictureEdit = () => {
    setShowProfilePictureEdit(false);
    setSelectedImage('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Check if user is online (mock data - replace with actual logic)
  const isOnline = () => {
    return true; // Replace with actual online status logic
  };

  return (
    <>
      {showHeaderInfo && (
        <div className="w-full bg-white">
          {/* Full-width Main Profile Section - Upwork/Fiverr Style */}
          <div className="w-full px-4 sm:px-6 lg:px-8 py-6">
            <div className="max-w-7xl mx-auto">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                {/* Profile Picture Section */}
                <div className="flex-shrink-0">
                  <div className="relative group">
                    <div className="relative h-24 w-24 lg:h-32 lg:w-32">
                      <LazyLoadImage
                        src={selectedImage || sellerProfile?.profilePicture}
                        alt="Foto Profili"
                        className="w-full h-full rounded-full object-cover border-4 border-gray-100"
                        placeholderSrc="https://placehold.co/128x128?text=U"
                        effect="blur"
                        wrapperClassName="w-full h-full rounded-full overflow-hidden"
                      />
                      
                      {/* Online Status */}
                      {isOnline() && (
                        <div className="absolute -bottom-1 -right-1 h-6 w-6 bg-green-500 border-3 border-white rounded-full flex items-center justify-center">
                          <div className="h-3 w-3 bg-green-400 rounded-full"></div>
                        </div>
                      )}
                      
                      {/* Camera Edit Button */}
                      {showEditIcons && (
                        <button
                          onClick={() => setShowProfilePictureEdit(true)}
                          className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 rounded-full flex items-center justify-center transition-all duration-200 opacity-0 group-hover:opacity-100"
                        >
                          <FaCamera className="text-white text-lg" />
                        </button>
                      )}
                    </div>
                    
                    {/* Profile Picture Edit Modal */}
                    {showProfilePictureEdit && (
                      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-lg p-6 max-w-md w-full">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-semibold">Përditëso Foton</h3>
                            <button onClick={cancelProfilePictureEdit} className="p-2 hover:bg-gray-100 rounded-full">
                              <FaTimes className="text-gray-400" />
                            </button>
                          </div>
                          
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:bg-green-50 file:text-green-700 hover:file:bg-green-100 mb-4"
                          />
                          
                          {selectedImage && (
                            <div className="mb-4 text-center">
                              <img src={selectedImage} alt="Preview" className="w-20 h-20 rounded-full object-cover mx-auto border-2 border-gray-200" />
                            </div>
                          )}
                          
                          <div className="flex gap-3">
                            <Button
                              className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-md text-sm font-medium"
                              label="Ruaj"
                              onClick={updateProfilePicture}
                              disabled={!selectedImage}
                            />
                            <Button
                              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-md text-sm font-medium"
                              label="Anulo"
                              onClick={cancelProfilePictureEdit}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Profile Info Section - Full Width */}
                <div className="flex-1 min-w-0">
                  {/* Name Section */}
                  <div className="mb-3">
                    {!showItemEdit.fullname ? (
                      <div className="flex items-center gap-3">
                        <h1 className="text-2xl lg:text-3xl font-bold text-gray-900">
                          {sellerProfile?.fullName}
                        </h1>
                        {showEditIcons && (
                          <button
                            onClick={() => setShowItemEdit({ ...showItemEdit, fullname: true, oneliner: false })}
                            className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-full transition-colors"
                          >
                            <FaPencilAlt className="text-sm" />
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex gap-3 items-center">
                        <TextInput
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-base focus:ring-2 focus:ring-green-500 focus:border-green-500"
                          placeholder="Emri i plotë"
                          type="text"
                          name="fullname"
                          value={sellerProfileItem.fullname}
                          onChange={(event: ChangeEvent) => {
                            setSellerProfileItem({ 
                              ...sellerProfileItem, 
                              fullname: (event.target as HTMLInputElement).value 
                            });
                          }}
                        />
                        <Button
                          className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                          label={<FaSave />}
                          onClick={() => {
                            if (sellerProfile && setSellerProfile) {
                              setSellerProfile({ ...sellerProfile, fullName: sellerProfileItem.fullname });
                              setShowItemEdit({ ...showItemEdit, fullname: false });
                            }
                          }}
                        />
                        <Button
                          className="px-3 py-2 bg-gray-200 text-gray-600 rounded-md hover:bg-gray-300"
                          label={<FaTimes />}
                          onClick={() => {
                            setShowItemEdit({ ...showItemEdit, fullname: false });
                            setSellerProfileItem({ 
                              ...sellerProfileItem, 
                              fullname: `${sellerProfile?.fullName}` 
                            });
                          }}
                        />
                      </div>
                    )}
                    <p className="text-base text-gray-500 mt-1">@{lowerCase(`${sellerProfile?.username}`)}</p>
                  </div>

                  {/* Oneliner Section */}
                  <div className="mb-4">
                    {!showItemEdit.oneliner ? (
                      <div className="flex items-start gap-3">
                        <p className="text-base text-gray-600 flex-1 leading-relaxed">{sellerProfile?.oneliner}</p>
                        {showEditIcons && (
                          <button
                            onClick={() => setShowItemEdit({ ...showItemEdit, oneliner: true, fullname: false })}
                            className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-full flex-shrink-0 transition-colors"
                          >
                            <FaPencilAlt className="text-sm" />
                          </button>
                        )}
                      </div>
                    ) : (
                      <div className="flex gap-3 items-start">
                        <TextInput
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-md text-base focus:ring-2 focus:ring-green-500 focus:border-green-500"
                          placeholder="Përshkrimi juaj"
                          type="text"
                          name="oneliner"
                          value={sellerProfileItem.oneliner}
                          maxLength={100}
                          onChange={(event: ChangeEvent) => {
                            setSellerProfileItem({ 
                              ...sellerProfileItem, 
                              oneliner: (event.target as HTMLInputElement).value 
                            });
                          }}
                        />
                        <Button
                          className="px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                          label={<FaSave />}
                          onClick={() => {
                            if (sellerProfile && setSellerProfile) {
                              setSellerProfile({ ...sellerProfile, oneliner: sellerProfileItem.oneliner });
                              setShowItemEdit({ ...showItemEdit, oneliner: false });
                            }
                          }}
                        />
                        <Button
                          className="px-3 py-2 bg-gray-200 text-gray-600 rounded-md hover:bg-gray-300"
                          label={<FaTimes />}
                          onClick={() => {
                            setShowItemEdit({ ...showItemEdit, oneliner: false });
                            setSellerProfileItem({ 
                              ...sellerProfileItem, 
                              oneliner: `${sellerProfile?.oneliner}` 
                            });
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Rating & Stats Row */}
                  <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600">
                    {/* Rating */}
                    {sellerProfile?.ratingSum && sellerProfile.ratingsCount ? (
                      <div className="flex items-center gap-2">
                        <StarRating value={rating(sellerProfile?.ratingSum / sellerProfile.ratingsCount)} size={16} />
                        <span className="font-semibold text-yellow-600">
                          {rating(sellerProfile?.ratingSum / sellerProfile.ratingsCount)}
                        </span>
                        <span className="text-gray-500">({shortenLargeNumbers(sellerProfile.ratingsCount)} recensione)</span>
                      </div>
                    ) : (
                      <span className="text-gray-400">Ende pa recensione</span>
                    )}
                    
                    {/* Location */}
                    <div className="flex items-center gap-2">
                      <FaMapMarkerAlt className="text-gray-400" />
                      <span>{sellerProfile?.country || 'N/A'}</span>
                    </div>
                    
                    {/* Response Time */}
                    <div className="flex items-center gap-2">
                      <FaClock className="text-gray-400" />
                      <span>Përgjigjet brenda {sellerProfile?.responseTime} orësh</span>
                    </div>
                    
                    {/* Online Status */}
                    {isOnline() && (
                      <div className="flex items-center gap-2 text-green-600">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="font-medium">Online tani</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Verification Section - Full Width */}
          <div className="w-full bg-gray-50 border-t border-gray-200">
            <div className="px-4 sm:px-6 lg:px-8 py-3">
              <div className="max-w-7xl mx-auto">
                <div className="flex items-center gap-3 text-sm">
                  <div className="flex items-center gap-2 text-green-600">
                    <FaCheck className="text-sm" />
                    <span className="font-medium">Email i verifikuar</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full-width Stats Grid */}
      <div className="w-full px-4 sm:px-6 lg:px-8 mt-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {gridInfo.map((info: IGigInfo) => (
              <div
                key={uuidv4()}
                className="bg-white border border-gray-200 rounded-lg p-4 text-center hover:shadow-md transition-shadow"
              >
                <div 
                  className="text-2xl lg:text-3xl font-bold mb-2"
                  style={{ color: info.bgColor }}
                >
                  {info.total}
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  {info.title}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfileHeader;