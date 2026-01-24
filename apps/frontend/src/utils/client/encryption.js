import CryptoJS from 'crypto-js';

const ENCRYPTION_KEY =
  process.env.REACT_APP_ENCRYPTION_KEY || 'your-fallback-encryption-key';

/**
 * Utility functions for encrypting and decrypting sensitive data
 */
class EncryptionService {
  /**
   * Encrypts sensitive data using AES encryption
   * @param {string|object} data - Data to encrypt
   * @returns {string} Encrypted data
   */
  static encrypt(data) {
    try {
      const dataString =
        typeof data === 'object' ? JSON.stringify(data) : String(data);
      return CryptoJS.AES.encrypt(dataString, ENCRYPTION_KEY).toString();
    } catch (error) {
      console.error('Encryption failed:', error);
      throw new Error('Failed to encrypt sensitive data');
    }
  }

  /**
   * Decrypts encrypted data
   * @param {string} encryptedData - Data to decrypt
   * @returns {string|object} Decrypted data
   */
  static decrypt(encryptedData) {
    try {
      const bytes = CryptoJS.AES.decrypt(encryptedData, ENCRYPTION_KEY);
      const decryptedString = bytes.toString(CryptoJS.enc.Utf8);

      // Try to parse as JSON, return as string if not valid JSON
      try {
        return JSON.parse(decryptedString);
      } catch {
        return decryptedString;
      }
    } catch (error) {
      console.error('Decryption failed:', error);
      throw new Error('Failed to decrypt sensitive data');
    }
  }

  /**
   * Encrypts a file (e.g., ID proof) before upload
   * @param {File} file - File to encrypt
   * @returns {Promise<Blob>} Encrypted file blob
   */
  static async encryptFile(file) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
      const encrypted = CryptoJS.AES.encrypt(wordArray, ENCRYPTION_KEY);
      return new Blob([encrypted.toString()], {
        type: 'application/encrypted',
      });
    } catch (error) {
      console.error('File encryption failed:', error);
      throw new Error('Failed to encrypt file');
    }
  }

  /**
   * Decrypts an encrypted file
   * @param {Blob} encryptedBlob - Encrypted file blob
   * @returns {Promise<Blob>} Decrypted file blob
   */
  static async decryptFile(encryptedBlob) {
    try {
      const text = await encryptedBlob.text();
      const decrypted = CryptoJS.AES.decrypt(text, ENCRYPTION_KEY);
      const wordArray = decrypted;
      const arrayBuffer = wordArray.toArrayBuffer();
      return new Blob([arrayBuffer], { type: 'application/octet-stream' });
    } catch (error) {
      console.error('File decryption failed:', error);
      throw new Error('Failed to decrypt file');
    }
  }
}

export default EncryptionService;
