export const demoRooms = [
  {
    id: 'demo-room-roma-1',
    title: 'Roma student studio',
    description: 'Private furnished studio close to campus with prepaid electricity and fast Wi-Fi.',
    price: 1800,
    district: 'Maseru',
    area: 'Roma',
    latitude: -29.448,
    longitude: 27.718,
    roomType: 'Studio',
    ownerId: 'demo-landlord',
    images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'],
    createdAt: Date.now()
  },
  {
    id: 'demo-room-west-1',
    title: 'Maseru West shared apartment',
    description: 'Sunny room in a quiet shared flat near shops, taxis, and study spots.',
    price: 1450,
    district: 'Maseru',
    area: 'Maseru West',
    latitude: -29.313,
    longitude: 27.478,
    roomType: 'Single room',
    ownerId: 'demo-landlord',
    images: ['https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80'],
    createdAt: Date.now() - 1000
  },
  {
    id: 'demo-room-thetsane-1',
    title: 'Thetsane ensuite room',
    description: 'Secure ensuite room with parking, water included, and easy access to town.',
    price: 2200,
    district: 'Maseru',
    area: 'Thetsane',
    latitude: -29.342,
    longitude: 27.49,
    roomType: 'Ensuite',
    ownerId: 'demo-landlord',
    images: ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80'],
    createdAt: Date.now() - 2000
  },
  {
    id: 'demo-room-berea-1',
    title: 'Berea campus cottage',
    description: 'Compact cottage for one student with a small kitchen and study desk.',
    price: 1600,
    district: 'Berea',
    area: 'Teyateyaneng',
    latitude: -29.152,
    longitude: 27.742,
    roomType: 'Cottage',
    ownerId: 'demo-landlord',
    images: ['https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=80'],
    createdAt: Date.now() - 3000
  }
];

export const demoRoommates = [
  {
    id: 'demo-roommate-lineo',
    userName: 'Lineo M.',
    budget: 1700,
    genderPreference: 'Female',
    studyHabits: 'Quiet evenings',
    smokingPreference: 'No smoking',
    preferredDistrict: 'Maseru',
    preferredArea: 'Roma',
    bio: 'Second-year student looking for a calm shared place close to campus.',
    photoURL: '',
    userId: 'demo-user-lineo',
    createdAt: Date.now()
  },
  {
    id: 'demo-roommate-tsepo',
    userName: 'Tsepo K.',
    budget: 1500,
    genderPreference: 'Any',
    studyHabits: 'Early mornings',
    smokingPreference: 'No smoking',
    preferredDistrict: 'Maseru',
    preferredArea: 'Maseru West',
    bio: 'Neat, social, and usually studying during the week.',
    photoURL: '',
    userId: 'demo-user-tsepo',
    createdAt: Date.now() - 1000
  },
  {
    id: 'demo-roommate-palesa',
    userName: 'Palesa R.',
    budget: 2100,
    genderPreference: 'Any',
    studyHabits: 'Group study',
    smokingPreference: 'Smoking okay',
    preferredDistrict: 'Maseru',
    preferredArea: 'Thetsane',
    bio: 'Looking for reliable roommates and a place with good transport access.',
    photoURL: '',
    userId: 'demo-user-palesa',
    createdAt: Date.now() - 2000
  }
];

export const demoPosts = [
  {
    id: 'demo-post-1',
    authorId: 'demo-user-lineo',
    authorName: 'Lineo M.',
    type: 'Looking for accommodation',
    district: 'Maseru',
    area: 'Roma',
    body: 'Looking for a furnished room near NUL with reliable Wi-Fi and quiet evenings.',
    likes: ['demo-user-tsepo'],
    comments: [
      { id: 'comment-1', authorName: 'Tsepo K.', body: 'Roma has a few good places near the main road.', createdAt: Date.now() - 50000 }
    ],
    createdAt: Date.now() - 45000
  },
  {
    id: 'demo-post-2',
    authorId: 'demo-user-palesa',
    authorName: 'Palesa R.',
    type: 'Housing advice',
    district: 'Maseru',
    area: 'Thetsane',
    body: 'Always ask whether water and electricity are included before paying a deposit.',
    likes: [],
    comments: [],
    createdAt: Date.now() - 90000
  }
];

export const demoNotifications = [
  {
    id: 'demo-notification-match',
    title: 'New roommate match',
    body: 'Lineo is a 95% match for your Maseru preferences.',
    type: 'match',
    read: false,
    createdAt: Date.now() - 30000
  },
  {
    id: 'demo-notification-room',
    title: 'New accommodation nearby',
    body: 'A Roma studio was added within your search radius.',
    type: 'nearby',
    read: false,
    createdAt: Date.now() - 60000
  }
];

export const demoReviews = [
  {
    id: 'demo-review-roma',
    targetId: 'demo-room-roma-1',
    authorId: 'demo-user-tsepo',
    authorName: 'Tsepo K.',
    rating: 5,
    body: 'Clean, secure, and close enough to campus for daily travel.',
    createdAt: Date.now() - 120000
  }
];

export const demoMessages = [
  {
    id: 'demo-message-1',
    threadId: 'demo-room-roma-1',
    senderId: 'demo-landlord',
    senderName: 'Verified landlord',
    recipientId: 'local-user',
    text: 'Hi, this studio is available for viewing this week.',
    imageUrl: '',
    readBy: ['demo-landlord'],
    createdAt: Date.now() - 100000
  }
];

export function makeLocalId(prefix) {
  return prefix + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
}
