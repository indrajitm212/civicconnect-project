// FREE ALTERNATIVE: Convert images to base64 and store in Firestore
// This avoids Firebase Storage costs and stays 100% free

// Helper function to convert file to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (error) => reject(error);
  });
};

// Helper function to compress image before converting to base64
const compressImage = (file: File, maxWidth: number = 800): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate new dimensions
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);

        // Convert to base64 with compression
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
        resolve(compressedBase64);
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
};

// Upload profile image (as base64)
export const uploadProfileImage = async (userId: string, file: File) => {
  try {
    // Check file size (limit to 500KB)
    if (file.size > 500 * 1024) {
      return { success: false, error: 'Image too large. Please use an image under 500KB.' };
    }

    const base64 = await compressImage(file);
    return { success: true, url: base64 };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Upload post image (as base64)
export const uploadPostImage = async (userId: string, postId: string, file: File) => {
  try {
    // Check file size (limit to 500KB)
    if (file.size > 500 * 1024) {
      return { success: false, error: 'Image too large. Please use an image under 500KB.' };
    }

    const base64 = await compressImage(file);
    return { success: true, url: base64 };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};

// Generic upload image function (as base64)
export const uploadImage = async (file: File, path: string) => {
  try {
    // Check file size (limit to 500KB per image)
    if (file.size > 500 * 1024) {
      return { success: false, error: 'Image too large. Please use an image under 500KB.' };
    }

    // Compress and convert to base64
    const base64 = await compressImage(file);
    
    console.log('Image compressed and converted to base64');
    return { success: true, url: base64 };
  } catch (error: any) {
    console.error('Upload error:', error);
    return { success: false, error: error.message };
  }
};

// Delete image (no-op for base64, but kept for compatibility)
export const deleteImage = async (imageUrl: string) => {
  try {
    // Base64 images are stored in Firestore, no need to delete separately
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};
