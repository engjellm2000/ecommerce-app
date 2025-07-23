import { getUserSelectedGigCategory } from '@gig/redis/gig.cache';
import { getGigById, getSellerGigs, getSellerPausedGigs } from '@gig/services/gig.service';
import { getMoreGigsLikeThis, getTopRatedGigsByCategory, gigsSearchByCategory } from '@gig/services/search.service';
import { ISearchResult, ISellerGig } from '@engjellm2000/lib';
import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';

const gigById = async (req: Request, res: Response): Promise<void> => {
  try {
    const gig: ISellerGig | null = await getGigById(req.params.gigId);
    
    if (!gig) {
      res.status(StatusCodes.NOT_FOUND).json({ 
        message: 'Gig not found'
      });
      return;
    }
    res.status(StatusCodes.OK).json({ message: 'Get gig by id', gig });
  } catch (error) {
    console.error('Error in gigById controller:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
      message: 'Error retrieving gig'
    });
  }
};

const sellerGigs = async (req: Request, res: Response): Promise<void> => {
  try {
    const gigs: ISellerGig[] = await getSellerGigs(req.params.sellerId);
    res.status(StatusCodes.OK).json({ message: 'Seller gigs', gigs });
  } catch (error) {
    console.error('Error in sellerGigs controller:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
      message: 'Error retrieving seller gigs',
      error: 'An error occurred while fetching seller gigs'
    });
  }
};

const sellerInactiveGigs = async (req: Request, res: Response): Promise<void> => {
  try {
    const gigs: ISellerGig[] = await getSellerPausedGigs(req.params.sellerId);
    res.status(StatusCodes.OK).json({ message: 'Seller gigs', gigs });
  } catch (error) {
    console.error('Error in sellerInactiveGigs controller:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
      message: 'Error retrieving seller inactive gigs',
      error: 'An error occurred while fetching seller inactive gigs'
    });
  }
};

const topRatedGigsByCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await getUserSelectedGigCategory(`selectedCategories:${req.params.username}`);
    const resultHits: ISellerGig[] = [];
    const gigs: ISearchResult = await getTopRatedGigsByCategory(`${category}`);
    for(const item of gigs.hits) {
      resultHits.push(item._source as ISellerGig);
    }
    res.status(StatusCodes.OK).json({ message: 'Search top gigs results', total: gigs.total, gigs: resultHits });
    } catch (error) {
      console.error('Error in topRatedGigsByCategory controller:', error);
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
        message: 'Error retrieving top rated gigs'
      });
  }
};


const gigsByCategory = async (req: Request, res: Response): Promise<void> => {
  try {
    const category = await getUserSelectedGigCategory(`selectedCategories:${req.params.username}`);
    const resultHits: ISellerGig[] = [];
    const gigs: ISearchResult = await gigsSearchByCategory(`${category}`);
    for(const item of gigs.hits) {
      resultHits.push(item._source as ISellerGig);
    }
    res.status(StatusCodes.OK).json({ message: 'Search gigs category results', total: gigs.total, gigs: resultHits });
    } catch (error) {
      console.error('Error in gigsByCategory controller:', error);
      res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
        message: 'Error retrieving gigs by category',
        error: 'An error occurred while fetching gigs by category'
      });
  }
};

const moreLikeThis = async (req: Request, res: Response): Promise<void> => {
  try {
    const resultHits: ISellerGig[] = [];
    const gigs: ISearchResult = await getMoreGigsLikeThis(req.params.gigId);
    for(const item of gigs.hits) {
      resultHits.push(item._source as ISellerGig);
  }
  res.status(StatusCodes.OK).json({ message: 'More gigs like this result', total: gigs.total, gigs: resultHits });
  } catch (error) {
    console.error('Error in moreLikeThis controller:', error);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
      message: 'Error retrieving similar gigs',
      error: 'An error occurred while fetching similar gigs'
    });
  }
};

export { gigById, sellerGigs, sellerInactiveGigs, topRatedGigsByCategory, gigsByCategory, moreLikeThis };