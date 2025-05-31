import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, getDocs, orderBy, deleteDoc, doc } from 'firebase/firestore';

/* shape of a photostrip record as stored in firestore */
export interface PhotoStripData {
  id?: string;
  userId: string;
  imgbbUrl: string;
  filter: string;
  frameColor: string;
  textColor?: string;
  caption: string;
  createdAt: Date;
  dateStamp?: string;
  locationData?: string;
  layout?: string;
}

/* uploads the base64 image to imgbb and returns the hosted url */
export async function uploadToImgBB(base64Image: string): Promise<string> {
  const apiKey = "fc01502dd07cae335f48cee4f0665907";
  
  if (!apiKey) {
    throw new Error('ImgBB API key is missing');
  }

  const formData = new FormData();
  formData.append('image', base64Image.split(',')[1]);
  formData.append('key', apiKey);

  try {
    const response = await fetch('https://api.imgbb.com/1/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    
    if (data.success) {
      console.log("Successfully uploaded to ImgBB:", data.data.url);
      return data.data.url;
    } else {
      throw new Error(data.error?.message || 'Upload failed');
    }
  } catch (error) {
    console.error('Error uploading to ImgBB:', error);
    throw error;
  }
}

/* writes a new photostrip doc to firestore and returns its id */
export async function savePhotoStripToFirestore(photoData: PhotoStripData) {
  try {
    console.log("Saving to Firestore:", photoData);
    const photoRef = await addDoc(collection(db, 'photostrips'), {
      ...photoData,
      createdAt: new Date()
    });
    console.log("Successfully saved to Firestore with ID:", photoRef.id);
    return photoRef.id;
  } catch (error) {
    console.error('Error saving to Firestore:', error);
    throw error;
  }
}

/* deletes a photostrip doc by id */
export async function deletePhotoStrip(id: string) {
  try {
    await deleteDoc(doc(db, 'photostrips', id));
    console.log("Successfully deleted photostrip with ID:", id);
    return true;
  } catch (error) {
    console.error('Error deleting photostrip:', error);
    throw error;
  }
}

/* fetches all photostrips for a user, newest first */
export async function getUserPhotoStrips(userId: string): Promise<PhotoStripData[]> {
  try {
    console.log("Fetching photostrips for user:", userId);
    const photosQuery = query(
      collection(db, 'photostrips'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(photosQuery);
    console.log("Fetched photostrips count:", querySnapshot.docs.length);
    
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data.userId,
        imgbbUrl: data.imgbbUrl,
        filter: data.filter,
        frameColor: data.frameColor,
        textColor: data.textColor || "#000000",
        caption: data.caption,
        dateStamp: data.dateStamp,
        locationData: data.locationData,
        layout: data.layout,
        createdAt: data.createdAt.toDate()
      } as PhotoStripData;
    });
  } catch (error) {
    console.error('Error getting user photostrips:', error);
    throw error;
  }
}
