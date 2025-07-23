import { FC, ReactElement, useState, useEffect, useCallback, useReducer } from 'react';
import { Outlet, useParams } from 'react-router-dom';
import { ISellerGig } from 'src/features/gigs/interfaces/gig.interface';
import { useGetGigsBySellerIdQuery, useGetSellerPausedGigsQuery } from 'src/features/gigs/services/gigs.service';
import { IOrderDocument } from 'src/features/order/interfaces/order.interface';
import { useGetOrdersBySellerIdQuery } from 'src/features/order/services/order.service';
import DashboardHeader from 'src/shared/header/components/DashboardHeader';

import { ISellerDocument } from '../../interfaces/seller.interface';
import { useGetSellerByIdQuery } from '../../services/seller.service';
import { flushSync } from 'react-dom';

const Seller: FC = (): ReactElement => {
  const { sellerId } = useParams<string>();
  const { data, isSuccess } = useGetSellerByIdQuery(`${sellerId}`);
  const { data: sellerGigs, isSuccess: isSellerGigsSuccess } = useGetGigsBySellerIdQuery(`${sellerId}`);
  const { data: sellerPausedGigs, isSuccess: isSellerPausedGigsSuccess } = useGetSellerPausedGigsQuery(`${sellerId}`);
  const { data: sellerOrders, isSuccess: isSellerOrdersSuccess } = useGetOrdersBySellerIdQuery(`${sellerId}`);
  
  // Local state to manage gigs
  const [gigs, setGigs] = useState<ISellerGig[]>([]);
  const [pausedGigs, setPausedGigs] = useState<ISellerGig[]>([]);
  const [orders, setOrders] = useState<IOrderDocument[]>([]);
  const [seller, setSeller] = useState<ISellerDocument | undefined>(undefined);
  const [updateKey, forceUpdate] = useReducer(x => x + 1, 0); // Force re-render hook

  // Update local state when API data changes
  useEffect(() => {
    if (isSuccess) {
      setSeller(data?.seller as ISellerDocument);
    }
  }, [isSuccess, data]);

  useEffect(() => {
    if (isSellerGigsSuccess) {
      setGigs(sellerGigs?.gigs as ISellerGig[]);
    }
  }, [isSellerGigsSuccess, sellerGigs]);

  useEffect(() => {
    if (isSellerPausedGigsSuccess) {
      setPausedGigs(sellerPausedGigs?.gigs as ISellerGig[]);
    }
  }, [isSellerPausedGigsSuccess, sellerPausedGigs]);

  useEffect(() => {
    if (isSellerOrdersSuccess) {
      setOrders(sellerOrders?.orders as IOrderDocument[]);
    }
  }, [isSellerOrdersSuccess, sellerOrders]);

  // Function to update gig in context (move between active and paused)
  // Replace the updateGigInContext function in your Seller.tsx with this fixed version:

// Replace the updateGigInContext function in your Seller.tsx with this fixed version:
// Make sure to add this import at the top of your file: import { flushSync } from 'react';

const updateGigInContext = useCallback((updatedGig: ISellerGig) => {
  const gigId = String(updatedGig.id);
  
  console.log('updateGigInContext called:', { 
    gigId, 
    active: updatedGig.active,
    currentActiveCount: gigs.length,
    currentPausedCount: pausedGigs.length,
    timestamp: Date.now()
  });
  
  // Use flushSync to ensure synchronous state updates
  flushSync(() => {
    if (updatedGig.active) {
      // Moving from paused to active
      
      // Remove from paused gigs first
      setPausedGigs(prevPaused => {
        const filtered = prevPaused.filter(gig => String(gig.id) !== gigId);
        console.log('Removed from paused, prev:', prevPaused.length, 'new:', filtered.length);
        return filtered;
      });
      
      // Then add to active gigs
      setGigs(prevActive => {
        const withoutCurrent = prevActive.filter(gig => String(gig.id) !== gigId);
        const newActive = [...withoutCurrent, updatedGig];
        console.log('Added to active, prev:', prevActive.length, 'new:', newActive.length);
        return newActive;
      });
      
    } else {
      
      // Remove from active gigs first
      setGigs(prevActive => {
        const filtered = prevActive.filter(gig => String(gig.id) !== gigId);
        console.log('Removed from active, prev:', prevActive.length, 'new:', filtered.length);
        return filtered;
      });
      
      // Then add to paused gigs
      setPausedGigs(prevPaused => {
        const withoutCurrent = prevPaused.filter(gig => String(gig.id) !== gigId);
        const newPaused = [...withoutCurrent, updatedGig];
        console.log('Added to paused, prev:', prevPaused.length, 'new:', newPaused.length);
        return newPaused;
      });
    }
  });
  
  console.log('State updates completed with flushSync');
  
}, []); // Empty dependency array since we only use stable setter functions
  // Function to remove gig from context
  const removeGigFromContext = useCallback((gigId: string) => {
    console.log('Removing gig from context:', gigId);
    
    setGigs(prev => {
      const filtered = prev.filter(gig => String(gig.id) !== gigId);
      console.log('Removed from active gigs, remaining:', filtered.length);
      return filtered;
    });
    
    setPausedGigs(prev => {
      const filtered = prev.filter(gig => String(gig.id) !== gigId);
      console.log('Removed from paused gigs, remaining:', filtered.length);
      return filtered;
    });
    
    // Force re-render
    forceUpdate();
  }, []);

  // Debug logging for state changes
  useEffect(() => {
    console.log('Seller component state changed:', {
      activeGigsCount: gigs.length,
      pausedGigsCount: pausedGigs.length,
      updateKey,
      timestamp: Date.now()
    });
  }, [gigs.length, pausedGigs.length, updateKey]);

  return (
    <div className="relative w-screen">
      <DashboardHeader />
      <div className="m-auto px-6 w-screen xl:container md:px-12 lg:px-6 relative min-h-screen">
        <Outlet context={{ 
          seller, 
          gigs, 
          pausedGigs, 
          orders, 
          updateGigInContext,
          removeGigFromContext,
          updateKey // Pass this to help with debugging
        }} />
      </div>
    </div>
  );
};

export default Seller;