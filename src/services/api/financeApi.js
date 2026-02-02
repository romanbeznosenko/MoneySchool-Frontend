import apiClient from './clientApi'

/**
 * Finance API endpoints
 */
export const financeApi = {
    /**
     * Get the current user's finance account
     * @returns {Promise<FinanceAccountResponse>}
     */
    getFinanceAccount: async () => {
        const response = await apiClient.get('/api/finance-account/');
        return response.data;
    },

    /**
     * Get user collections
     * @param {Object} params
     * @param {number} params.limit
     * @param {number} params.page
     * @param {boolean} params.isTreasurer
     * @returns {Promise<CollectionsResponse>}
     */
    getCollections: async ({ limit = 10, page = 1, isTreasurer = false } = {}) => {
        const response = await apiClient.get('/api/collection/list', {
            params: { limit, page, isTreasurer },
        });
        return response.data;
    },

    getMyContributions: async ({ collectionId, page = 0, limit = 20 } = {}) => {
        const response = await apiClient.get('/api/contribution/my-contributions', {
            params: { collectionId, page, limit },
        });
        return response.data;
    },

    /**
     * Create a new collection (treasurer only)
     * @param {Object} collectionData
     * @param {string} collectionData.title
     * @param {string} collectionData.description
     * @param {number} collectionData.goal
     * @param {string} classId - UUID of the class
     * @returns {Promise<CustomResponse>}
     */
    createCollection: async ({ title, description, goal, classId }) => {
        const response = await apiClient.post('/api/collection/',
            { title, description, goal },
            { params: { classId } }
        );
        return response.data;
    },

    /**
     * Update an existing collection
     * @param {number} collectionId
     * @param {Object} collectionData
     * @returns {Promise<CustomResponse>}
     */
    updateCollection: async (collectionId, collectionData) => {
        const response = await apiClient.put(`/api/collection/${collectionId}`, collectionData);
        return response.data;
    },

    /**
     * Delete a collection
     * @param {number} collectionId
     * @returns {Promise<CustomResponse>}
     */
    deleteCollection: async (collectionId) => {
        const response = await apiClient.delete(`/api/collection/${collectionId}`);
        return response.data;
    },

    /**
     * Get detailed payment summary for a collection
     * @param {number} collectionId
     * @returns {Promise<PaymentSummaryResponse>}
     */
    getCollectionPaymentSummary: async (collectionId) => {
        const response = await apiClient.get(`/api/collection/${collectionId}/payment-summary`);
        return response.data;
    },

    /**
     * Create finance account
     * @param {Object} accountData
     * @param {boolean} accountData.isTreasurerAccount - Whether this is a treasurer account
     * @param {number} accountData.balance - Initial balance
     * @returns {Promise<CustomResponse>}
     */
    createFinanceAccount: async ({ isTreasurerAccount, balance }) => {
        const response = await apiClient.post('/api/finance-account/', {
            isTreasurerAccount,
            balance,
        });
        return response.data;
    },

    /**
     * Top up finance account (adds amount to current balance)
     * @param {string} financeAccountId - UUID of the finance account
     * @param {Object} accountData
     * @param {number} accountData.amount - Amount to add
     * @returns {Promise<CustomResponse>}
     */
    updateFinanceAccount: async (financeAccountId, { amount }) => {
        const response = await apiClient.put(`/api/finance-account/${financeAccountId}`, {
            amount,
        });
        return response.data;
    },

    /**
     * Make a payment/contribution to a collection
     * @param {string} collectionId - UUID of the collection
     * @param {Object} paymentData
     * @param {string} paymentData.studentId - UUID of the student
     * @param {number} paymentData.amount - Payment amount
     * @param {string} paymentData.note - Optional note
     * @returns {Promise<CustomResponse>}
     */
    makePayment: async (collectionId, { studentId, amount, note }) => {
        const response = await apiClient.post(`/api/contribution/collection/${collectionId}`, {
            studentId,
            amount,
            note,
        });
        return response.data;
    },

    /**
     * Get all contributions for a collection
     * @param {string} collectionId - UUID of the collection
     * @returns {Promise<CustomResponse>}
     */
    getCollectionContributions: async (collectionId) => {
        const response = await apiClient.get(`/api/contribution/collection/${collectionId}`);
        return response.data;
    },

    /**
     * Get contributions for a specific student in a collection
     * @param {string} collectionId - UUID of the collection
     * @param {string} studentId - UUID of the student
     * @returns {Promise<CustomResponse>}
     */
    getStudentContributions: async (collectionId, studentId) => {
        const response = await apiClient.get(`/api/contribution/collection/${collectionId}/student/${studentId}`);
        return response.data;
    }
};
