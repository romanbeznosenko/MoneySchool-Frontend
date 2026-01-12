import { useState, useEffect, useCallback, useMemo } from 'react';
import { financeService } from '../services/financeService';

export const useCollections = (user, isTreasurer = false) => {
    const [collections, setCollections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCollection, setSelectedCollection] = useState(null);
    const [page, setPage] = useState(1);
    const [limit] = useState(10);

    const fetchCollections = useCallback(async () => {
        if (!user) return;

        try {
            setLoading(true);
            const collectionsData = await financeService.getCollections({
                limit,
                page,
                isTreasurer
            });
            setCollections(collectionsData);
        } catch (err) {
            console.error('Failed to fetch collections:', err);
            setCollections([]);
        } finally {
            setLoading(false);
        }
    }, [user, page, limit, isTreasurer]);

    useEffect(() => {
        fetchCollections();
    }, [fetchCollections]);

    const activeCollectionsCount = useMemo(() => {
        return collections.filter(c => c.status === 'ACTIVE').length;
    }, [collections]);

    const goalReachedCount = useMemo(() => {
        return collections.filter(c => c.status === 'GOAL_REACHED').length;
    }, [collections]);

    const handleCollectionClick = useCallback((collection) => {
        console.log('Collection clicked:', collection);
        setSelectedCollection(collection);
    }, []);

    const handleCollectionAdded = useCallback(async (newCollection) => {
        await fetchCollections();
    }, [fetchCollections]);

    const handleCollectionEdit = useCallback(async (collectionId, updates) => {
        try {
            await financeService.updateCollection(collectionId, updates);
            await fetchCollections();

            const updatedCollection = collections.find(c => c.id === collectionId);
            if (updatedCollection) {
                setSelectedCollection(updatedCollection);
            }

            console.log('Collection updated successfully');
        } catch (err) {
            console.error('Failed to update collection:', err);
            throw err;
        }
    }, [fetchCollections, collections]);

    const handleCollectionDelete = useCallback(async (collectionId) => {
        try {
            await financeService.deleteCollection(collectionId);
            await fetchCollections();
            setSelectedCollection(null);

            console.log('Collection deleted successfully');
        } catch (err) {
            console.error('Failed to delete collection:', err);
            throw err;
        }
    }, [fetchCollections]);

    return {
        collections,
        loading,
        selectedCollection,
        setSelectedCollection,
        activeCollectionsCount,
        goalReachedCount,
        page,
        setPage,
        handleCollectionClick,
        handleCollectionAdded,
        handleCollectionEdit,
        handleCollectionDelete,
        refreshCollections: fetchCollections,
    };
};
