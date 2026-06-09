import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';
export async function uploadImageAsync(uri, path) { try { const response = await fetch(uri); const blob = await response.blob(); const imageRef = ref(storage, path); await uploadBytes(imageRef, blob); return await getDownloadURL(imageRef); } catch (_e) { return uri; } }
