/**
 * Validates a Polish IBAN number
 * Polish IBAN format: PL + 2 check digits + 24 digits = 28 characters total
 * Example: PL61109010140000071219812874
 */
export const validatePolishIBAN = (iban) => {
    if (!iban) return false;

    // Remove spaces and convert to uppercase
    const cleanIban = iban.replace(/\s/g, '').toUpperCase();

    // Check if it starts with PL and has exactly 28 characters
    if (!cleanIban.startsWith('PL') || cleanIban.length !== 28) {
        return false;
    }

    // Check if all characters after PL are digits
    const digits = cleanIban.substring(2);
    if (!/^\d{26}$/.test(digits)) {
        return false;
    }

    // Perform mod-97 checksum validation
    return validateIBANChecksum(cleanIban);
};

/**
 * Validates IBAN checksum using mod-97 algorithm
 */
const validateIBANChecksum = (iban) => {
    // Move first 4 characters to the end
    const rearranged = iban.substring(4) + iban.substring(0, 4);

    // Replace letters with numbers (A=10, B=11, ..., Z=35)
    const numericString = rearranged
        .split('')
        .map(char => {
            const code = char.charCodeAt(0);
            if (code >= 65 && code <= 90) {
                return code - 55; // A=10, B=11, etc.
            }
            return char;
        })
        .join('');

    // Calculate mod 97
    return mod97(numericString) === 1;
};

/**
 * Calculate mod 97 for large numbers (IBAN validation)
 */
const mod97 = (string) => {
    let checksum = string.slice(0, 2);
    let fragment = '';

    for (let offset = 2; offset < string.length; offset += 7) {
        fragment = String(checksum) + string.substring(offset, offset + 7);
        checksum = parseInt(fragment, 10) % 97;
    }

    return checksum;
};

/**
 * Formats IBAN with spaces for display (groups of 4)
 * Example: PL61109010140000071219812874 -> PL61 1090 1014 0000 0712 1981 2874
 */
export const formatIBAN = (iban) => {
    if (!iban) return '';

    const cleanIban = iban.replace(/\s/g, '').toUpperCase();
    return cleanIban.match(/.{1,4}/g)?.join(' ') || cleanIban;
};

/**
 * Removes spaces from IBAN for storage/API calls
 */
export const cleanIBAN = (iban) => {
    if (!iban) return '';
    return iban.replace(/\s/g, '').toUpperCase();
};

/**
 * Gets IBAN validation error message
 */
export const getIBANValidationError = (iban) => {
    if (!iban || iban.trim().length === 0) {
        return 'IBAN is required';
    }

    const cleanIban = iban.replace(/\s/g, '').toUpperCase();

    if (!cleanIban.startsWith('PL')) {
        return 'IBAN must start with PL (Polish IBAN)';
    }

    if (cleanIban.length !== 28) {
        return 'Polish IBAN must be exactly 28 characters (PL + 26 digits)';
    }

    const digits = cleanIban.substring(2);
    if (!/^\d{26}$/.test(digits)) {
        return 'IBAN must contain only digits after PL';
    }

    if (!validateIBANChecksum(cleanIban)) {
        return 'Invalid IBAN checksum';
    }

    return null;
};
