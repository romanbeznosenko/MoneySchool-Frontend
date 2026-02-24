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
    createCollection: async ({ title, description, goal, deadline, classId }) => {
        const response = await apiClient.post('/api/collection/',
            { title, description, goal, deadline },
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
     * Update finance account
     * @param {string} financeAccountId - UUID of the finance account
     * @param {Object} accountData
     * @param {number} accountData.balance - Updated balance
     * @returns {Promise<CustomResponse>}
     */
    updateFinanceAccount: async (financeAccountId, { balance }) => {
        const response = await apiClient.put(`/api/finance-account/${financeAccountId}`, {
            balance,
        });
        return response.data;
    },

    /**
     * Top up finance account
     * @param {string} financeAccountId - UUID of the finance account
     * @param {number} amount - Amount to add to the balance
     * @returns {Promise<CustomResponse>}
     */
    topUpFinanceAccount: async (financeAccountId, amount) => {
        const response = await apiClient.post(`/api/finance-account/${financeAccountId}/top-up`, {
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
    },

    /**
     * Create external payment from treasurer account
     * @param {string} financeAccountId - UUID of the finance account
     * @param {Object} paymentData
     * @param {string} paymentData.recipient - Recipient name
     * @param {number} paymentData.amount - Payment amount
     * @param {string} paymentData.description - Payment description
     * @returns {Promise<CustomResponse>}
     */
    createExternalPayment: async (financeAccountId, { recipient, amount, description }) => {
        const response = await apiClient.post(`/api/finance-account/${financeAccountId}/external-payment`, {
            recipient,
            amount,
            description,
        });
        return response.data;
    },

    /**
     * Transfer funds from collection to treasurer account
     * @param {string} collectionId - UUID of the collection
     * @param {number} amount - Amount to transfer
     * @returns {Promise<CustomResponse>}
     */
    transferFromCollectionToTreasurer: async (collectionId, amount) => {
        const response = await apiClient.post(`/api/collection/${collectionId}/transfer-to-treasurer`, {
            amount,
        });
        return response.data;
    },

    /**
     * Create refund from collection to parent account
     * @param {string} collectionId - UUID of the collection
     * @param {Object} refundData
     * @param {string} refundData.studentId - UUID of the student
     * @param {number} refundData.amount - Refund amount
     * @param {string} refundData.reason - Refund reason
     * @returns {Promise<CustomResponse>}
     */
    createRefund: async (collectionId, { studentId, amount, reason }) => {
        const response = await apiClient.post(`/api/collection/${collectionId}/refund`, {
            studentId,
            amount,
            reason,
        });
        return response.data;
    },

    /**
     * Upload files to a collection
     * @param {string} collectionId - UUID of the collection
     * @param {File[]} files - Array of files to upload
     * @returns {Promise<CustomResponse>}
     */
    uploadCollectionFiles: async (collectionId, files) => {
        const formData = new FormData();
        files.forEach((file) => {
            formData.append('files', file);
        });
        const response = await apiClient.post(`/api/collection/${collectionId}/attachments`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    /**
     * Get files for a collection
     * @param {string} collectionId - UUID of the collection
     * @returns {Promise<CustomResponse>}
     */
    getCollectionFiles: async (collectionId) => {
        const response = await apiClient.get(`/api/collection/${collectionId}/attachments`);
        return response.data;
    },

    /**
     * Download a collection file
     * @param {string} collectionId - UUID of the collection
     * @param {string} fileId - UUID of the file
     * @returns {Promise<Blob>}
     */
    downloadCollectionFile: async (collectionId, fileId) => {
        const response = await apiClient.get(`/api/collection/${collectionId}/attachments/${fileId}/download`, {
            responseType: 'blob',
        });
        return response.data;
    },

    /**
     * Close collection with auto-refund to all parents
     * @param {string} collectionId - UUID of the collection
     * @returns {Promise<CustomResponse>}
     */
    closeCollection: async (collectionId) => {
        const response = await apiClient.post(`/api/collection/${collectionId}/close`);
        return response.data;
    },

    /**
     * Treasurer contributes own money to collection
     * @param {string} collectionId - UUID of the collection
     * @param {Object} data
     * @param {number} data.amount - Amount to contribute
     * @param {string} data.note - Optional note
     * @returns {Promise<CustomResponse>}
     */
    treasurerContribution: async (collectionId, { amount, note }) => {
        const response = await apiClient.post(`/api/collection/${collectionId}/treasurer-contribution`, {
            amount,
            note,
        });
        return response.data;
    },

    /**
     * Download PDF report for a collection
     * @param {string} collectionId - UUID of the collection
     * @returns {Promise<Blob>}
     */
    downloadCollectionReport: async (collectionId) => {
        const response = await apiClient.get(`/api/collection/${collectionId}/report`, {
            responseType: 'blob',
        });
        return response.data;
    },
};
