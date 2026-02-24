import { financeApi } from '../services/api/financeApi';
import { ErrorResponseDto } from '../dto/ErrorResponse';

/**
 * DTO for finance account
 */
export class FinanceAccountDto {
    constructor({ id, IBAN, balance, isTreasurerAccount }) { // notice IBAN here
        this.id = id;
        this.iban = IBAN; // map to lowercase for consistency in your app
        this.balance = balance;
        this.isTreasurerAccount = isTreasurerAccount;
    }
}

export class CollectionDto {
    constructor({
        collectionId,
        title,
        description,
        goal,
        logo,
        status,
        aClass,
        financeAccount,
        totalCollected,
        remainingAmount,
        perStudentGoal,
        totalStudentsCount,
        studentsPaidInFullCount,
        goalReachedAt,
        deadline,
    }) {
        this.id = collectionId;
        this.title = title;
        this.description = description;
        this.goal = goal;
        this.logo = logo;
        this.status = status;
        this.class = aClass;
        this.financeAccount = financeAccount;
        this.totalCollected = totalCollected;
        this.remainingAmount = remainingAmount;
        this.perStudentGoal = perStudentGoal;
        this.totalStudentsCount = totalStudentsCount;
        this.studentsPaidInFullCount = studentsPaidInFullCount;
        this.goalReachedAt = goalReachedAt;
        this.deadline = deadline;
    }
}

export class TransactionDto {
    constructor({
        contributionId,
        collection,
        student,
        payer,
        amount,
        note,
        status,
        createdAt,
        processedAt,
    }) {
        this.id = contributionId;
        this.collection = collection;
        this.student = student;
        this.payer = payer;
        this.amount = amount;
        this.note = note;
        this.status = status;
        this.createdAt = createdAt;
        this.processedAt = processedAt;
    }
}


/**
 * Finance service for handling finance account API calls
 */
export const financeService = {
    /**
     * Fetch the current user's finance account
     * @returns {Promise<FinanceAccountDto>}
     */
    getFinanceAccount: async () => {
        try {
            const apiResponse = await financeApi.getFinanceAccount();
            if (!apiResponse.data) {
                throw new Error('No finance account data returned from API');
            }

            const financeAccountDto = new FinanceAccountDto(apiResponse.data);

            console.log('Finance account retrieved successfully:', financeAccountDto);
            return financeAccountDto;
        } catch (error) {
            console.error('Finance account service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to retrieve finance account.',
                error.httpStatus
            );
        }
    },

    getCollections: async ({ limit = 10, page = 1, isTreasurer = false } = {}) => {
        try {
            const apiResponse = await financeApi.getCollections({ limit, page, isTreasurer });

            if (!apiResponse.data?.data) {
                throw new Error('No collections data returned from API');
            }

            // Map to DTOs
            return apiResponse.data.data.map(item => new CollectionDto(item));
        } catch (error) {
            console.error('Collections service error:', error);
            throw new Error(error.message || 'Failed to fetch collections');
        }
    },

    /**
     * Fetch user's contribution history
     * @param {Object} params
     * @param {string} params.collectionId - optional collection filter
     * @param {number} params.page
     * @param {number} params.limit
     * @returns {Promise<TransactionDto[]>}
     */
    getMyContributions: async ({ collectionId, page = 0, limit = 20 } = {}) => {
        try {
            const response = await financeApi.getMyContributions({ collectionId, page, limit });

            if (!response.data?.data) {
                throw new Error('No contributions data returned from API');
            }

            // Map each contribution to TransactionDto
            return response.data.data.map(item => new TransactionDto(item));
        } catch (error) {
            console.error('Transactions service error:', error);
            throw new Error(error.message || 'Failed to fetch contributions');
        }
    },

    /**
     * Create a new collection (treasurer only)
     * @param {Object} collectionData
     * @param {string} collectionData.title
     * @param {string} collectionData.description
     * @param {number} collectionData.goal
     * @param {number} collectionData.classId
     * @returns {Promise<Object>}
     */
    createCollection: async (collectionData) => {
        try {
            const response = await financeApi.createCollection(collectionData);
            return response.data || response;
        } catch (error) {
            console.error('Create collection service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to create collection',
                error.httpStatus
            );
        }
    },

    /**
     * Update an existing collection
     * @param {number} collectionId
     * @param {Object} collectionData
     * @returns {Promise<CollectionDto>}
     */
    updateCollection: async (collectionId, collectionData) => {
        try {
            const response = await financeApi.updateCollection(collectionId, collectionData);
            if (!response.data) {
                throw new Error('No collection data returned from API');
            }
            return new CollectionDto(response.data);
        } catch (error) {
            console.error('Update collection service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to update collection',
                error.httpStatus
            );
        }
    },

    /**
     * Delete a collection
     * @param {number} collectionId
     * @returns {Promise<void>}
     */
    deleteCollection: async (collectionId) => {
        try {
            await financeApi.deleteCollection(collectionId);
        } catch (error) {
            console.error('Delete collection service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to delete collection',
                error.httpStatus
            );
        }
    },

    /**
     * Get detailed payment summary for a collection
     * @param {number} collectionId
     * @returns {Promise<Object>}
     */
    getCollectionPaymentSummary: async (collectionId) => {
        try {
            const response = await financeApi.getCollectionPaymentSummary(collectionId);
            if (!response.data) {
                throw new Error('No payment summary data returned from API');
            }
            return response.data;
        } catch (error) {
            console.error('Payment summary service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to get payment summary',
                error.httpStatus
            );
        }
    },

    /**
     * Create finance account
     * @param {Object} accountData
     * @param {boolean} accountData.isTreasurerAccount - Whether this is a treasurer account
     * @param {number} accountData.balance - Initial balance
     * @returns {Promise<void>}
     */
    createFinanceAccount: async ({ isTreasurerAccount, balance }) => {
        try {
            await financeApi.createFinanceAccount({ isTreasurerAccount, balance });
        } catch (error) {
            console.error('Create finance account service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to create finance account',
                error.httpStatus
            );
        }
    },

    /**
     * Update finance account
     * @param {string} financeAccountId - UUID of the finance account
     * @param {Object} accountData
     * @param {number} accountData.balance - Updated balance
     * @returns {Promise<void>}
     */
    updateFinanceAccount: async (financeAccountId, { balance }) => {
        try {
            await financeApi.updateFinanceAccount(financeAccountId, { balance });
        } catch (error) {
            console.error('Update finance account service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to update finance account',
                error.httpStatus
            );
        }
    },

    /**
     * Top up finance account
     * @param {string} financeAccountId - UUID of the finance account
     * @param {number} amount - Amount to add to the balance
     * @returns {Promise<void>}
     */
    topUpFinanceAccount: async (financeAccountId, amount) => {
        try {
            await financeApi.topUpFinanceAccount(financeAccountId, amount);
        } catch (error) {
            console.error('Top up finance account service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to top up finance account',
                error.httpStatus
            );
        }
    },

    /**
     * Make a payment to a collection
     * @param {string} collectionId
     * @param {Object} paymentData
     * @param {string} paymentData.studentId
     * @param {number} paymentData.amount
     * @param {string} paymentData.note
     * @returns {Promise<void>}
     */
    makePayment: async (collectionId, paymentData) => {
        try {
            await financeApi.makePayment(collectionId, paymentData);
        } catch (error) {
            console.error('Make payment service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to make payment',
                error.httpStatus
            );
        }
    },

    /**
     * Get all contributions for a collection
     * @param {string} collectionId
     * @returns {Promise<TransactionDto[]>}
     */
    getCollectionContributions: async (collectionId) => {
        try {
            const response = await financeApi.getCollectionContributions(collectionId);
            if (!response.data?.data) {
                throw new Error('No contributions data returned from API');
            }
            return response.data.data.map(item => new TransactionDto(item));
        } catch (error) {
            console.error('Get collection contributions service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to get contributions',
                error.httpStatus
            );
        }
    },

    /**
     * Get contributions for a specific student in a collection
     * @param {string} collectionId
     * @param {string} studentId
     * @returns {Promise<TransactionDto[]>}
     */
    getStudentContributions: async (collectionId, studentId) => {
        try {
            const response = await financeApi.getStudentContributions(collectionId, studentId);
            if (!response.data?.data) {
                throw new Error('No student contributions data returned from API');
            }
            return response.data.data.map(item => new TransactionDto(item));
        } catch (error) {
            console.error('Get student contributions service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to get student contributions',
                error.httpStatus
            );
        }
    },

    /**
     * Create external payment from treasurer account
     * @param {string} financeAccountId - UUID of the finance account
     * @param {Object} paymentData
     * @param {string} paymentData.recipient - Recipient name
     * @param {number} paymentData.amount - Payment amount
     * @param {string} paymentData.description - Payment description
     * @returns {Promise<void>}
     */
    createExternalPayment: async (financeAccountId, paymentData) => {
        try {
            await financeApi.createExternalPayment(financeAccountId, paymentData);
        } catch (error) {
            console.error('Create external payment service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to create external payment',
                error.httpStatus
            );
        }
    },

    /**
     * Transfer funds from collection to treasurer account
     * @param {string} collectionId - UUID of the collection
     * @param {number} amount - Amount to transfer
     * @returns {Promise<void>}
     */
    transferFromCollectionToTreasurer: async (collectionId, amount) => {
        try {
            await financeApi.transferFromCollectionToTreasurer(collectionId, amount);
        } catch (error) {
            console.error('Transfer from collection service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to transfer funds',
                error.httpStatus
            );
        }
    },

    /**
     * Create refund from collection to parent account
     * @param {string} collectionId - UUID of the collection
     * @param {Object} refundData
     * @param {string} refundData.studentId - UUID of the student
     * @param {number} refundData.amount - Refund amount
     * @param {string} refundData.reason - Refund reason
     * @returns {Promise<void>}
     */
    createRefund: async (collectionId, refundData) => {
        try {
            await financeApi.createRefund(collectionId, refundData);
        } catch (error) {
            console.error('Create refund service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to process refund',
                error.httpStatus
            );
        }
    },

    /**
     * Upload files to a collection
     * @param {string} collectionId - UUID of the collection
     * @param {File[]} files - Array of files to upload
     * @returns {Promise<void>}
     */
    uploadCollectionFiles: async (collectionId, files) => {
        try {
            await financeApi.uploadCollectionFiles(collectionId, files);
        } catch (error) {
            console.error('Upload collection files service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to upload files',
                error.httpStatus
            );
        }
    },

    /**
     * Get files for a collection
     * @param {string} collectionId - UUID of the collection
     * @returns {Promise<Array>}
     */
    getCollectionFiles: async (collectionId) => {
        try {
            const response = await financeApi.getCollectionFiles(collectionId);
            return response.data || [];
        } catch (error) {
            console.error('Get collection files service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to get collection files',
                error.httpStatus
            );
        }
    },

    /**
     * Download a collection file
     * @param {string} collectionId - UUID of the collection
     * @param {string} fileId - UUID of the file
     * @param {string} fileName - Name of the file for download
     * @returns {Promise<void>}
     */
    downloadCollectionFile: async (collectionId, fileId, fileName) => {
        try {
            const blob = await financeApi.downloadCollectionFile(collectionId, fileId);

            // Create download link
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Download collection file service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to download file',
                error.httpStatus
            );
        }
    },

    /**
     * Close collection with auto-refund to all parents
     * @param {string} collectionId - UUID of the collection
     * @returns {Promise<void>}
     */
    closeCollection: async (collectionId) => {
        try {
            await financeApi.closeCollection(collectionId);
        } catch (error) {
            console.error('Close collection service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to close collection',
                error.httpStatus
            );
        }
    },

    /**
     * Treasurer contributes own money to collection
     * @param {string} collectionId - UUID of the collection
     * @param {Object} data
     * @param {number} data.amount
     * @param {string} data.note
     * @returns {Promise<void>}
     */
    treasurerContribution: async (collectionId, { amount, note }) => {
        try {
            await financeApi.treasurerContribution(collectionId, { amount, note });
        } catch (error) {
            console.error('Treasurer contribution service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to make treasurer contribution',
                error.httpStatus
            );
        }
    },

    /**
     * Download PDF report for a collection
     * @param {string} collectionId
     * @returns {Promise<void>}
     */
    downloadCollectionReport: async (collectionId) => {
        try {
            const blob = await financeApi.downloadCollectionReport(collectionId);

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `collection-report-${collectionId}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Download collection report service error:', error);
            throw new ErrorResponseDto(
                error.message || 'Failed to download report',
                error.httpStatus
            );
        }
    },
};
