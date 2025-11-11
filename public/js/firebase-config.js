// Firebase 설정
const firebaseConfig = {
    apiKey: "AIzaSyB-hN2hU8lagFbW-MM9Z8_9JGCZrM74_JI",
    authDomain: "reserch-815b9.firebaseapp.com",
    projectId: "reserch-815b9",
    storageBucket: "reserch-815b9.firebasestorage.app",
    messagingSenderId: "317186479873",
    appId: "1:317186479873:web:4d23435f5ebd0ab543ed00"
};

// Firebase 초기화
let db;
try {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
    console.log('Firebase 초기화 성공');
} catch (error) {
    console.error('Firebase 초기화 실패:', error);
    alert('Firebase 설정 오류가 발생했습니다. 콘솔을 확인해주세요.');
}

