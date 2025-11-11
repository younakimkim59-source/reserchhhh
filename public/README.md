# 설문조사 시스템

HTML, CSS, JavaScript와 Firebase를 사용한 간단한 설문조사 웹 애플리케이션입니다.

## 📋 기능

- ✅ 6가지 정보 수집 (이름, 성별, 생년월일, 이메일, 직업, 휴대폰번호)
- ✅ 실시간 입력 검증
- ✅ 중복 제출 방지 (이메일/휴대폰)
- ✅ Firebase Firestore 데이터 저장
- ✅ 제출 완료 모달
- ✅ 반응형 디자인 (모바일 지원)

## 🚀 시작하기

### 1. Firebase 프로젝트 생성

1. [Firebase Console](https://console.firebase.google.com/) 접속
2. "프로젝트 추가" 클릭
3. 프로젝트 이름 입력 (예: survey-system)
4. Google 애널리틱스는 선택사항 (건너뛰기 가능)

### 2. Firebase 설정

#### Firestore 데이터베이스 생성

1. Firebase 콘솔에서 "Firestore Database" 메뉴 선택
2. "데이터베이스 만들기" 클릭
3. "테스트 모드로 시작" 선택 (나중에 보안 규칙 수정 가능)
4. 위치 선택 (asia-northeast3 - 서울 권장)

#### 보안 규칙 설정 (선택사항)

Firestore 보안 규칙 탭에서 다음 규칙을 적용하세요:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /surveys/{document=**} {
      // 읽기는 허용하지 않고, 쓰기만 허용
      allow read: if false;
      allow create: if request.resource.data.keys().hasAll([
        'name', 'gender', 'birthdate', 'email', 'occupation', 'phone'
      ]);
    }
  }
}
```

### 3. 웹 앱 구성 정보 가져오기

1. Firebase 콘솔에서 프로젝트 설정 (⚙️ 아이콘) 클릭
2. "내 앱" 섹션에서 웹 아이콘 (</>) 클릭
3. 앱 닉네임 입력 (예: survey-web)
4. "Firebase SDK 추가" 단계에서 설정 정보 복사

### 4. Firebase 설정 업데이트

`js/firebase-config.js` 파일을 열고 Firebase 설정 정보를 업데이트하세요:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 5. 로컬 실행

간단한 HTTP 서버로 실행:

#### Python 사용 (Python 3)
```bash
cd public
python -m http.server 8000
```

#### Node.js 사용 (http-server)
```bash
npm install -g http-server
cd public
http-server -p 8000
```

#### VS Code Live Server 사용
1. VS Code에서 Live Server 확장 설치
2. `index.html` 파일에서 우클릭
3. "Open with Live Server" 선택

브라우저에서 `http://localhost:8000` 접속

## 🌐 Firebase 호스팅 배포

### Firebase CLI 설치

```bash
npm install -g firebase-tools
```

### Firebase 로그인

```bash
firebase login
```

### Firebase 프로젝트 초기화

public 폴더의 상위 디렉토리(reserch)에서 실행:

```bash
firebase init
```

선택 사항:
- Hosting 선택 (스페이스바로 선택)
- 기존 프로젝트 선택
- public directory: `public` 입력
- Single-page app: `No` 선택
- GitHub auto-deploy: `No` 선택

### 배포

```bash
firebase deploy
```

배포 완료 후 제공되는 URL로 접속하세요.

## 📧 이메일 발송 기능 추가 (선택사항)

### EmailJS 사용

1. [EmailJS](https://www.emailjs.com/) 가입
2. 이메일 서비스 연결 (Gmail, Outlook 등)
3. 이메일 템플릿 생성
4. `index.html`에 EmailJS SDK 추가:

```html
<script src="https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js"></script>
```

5. `js/main.js`의 `sendConfirmationEmail` 함수 수정:

```javascript
async function sendConfirmationEmail(email, name) {
    try {
        await emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', {
            to_email: email,
            to_name: name,
            message: '설문조사에 참여해 주셔서 감사합니다.'
        }, 'YOUR_PUBLIC_KEY');
        
        return true;
    } catch (error) {
        console.error('이메일 발송 오류:', error);
        return false;
    }
}
```

## 📊 데이터 확인

1. Firebase 콘솔의 Firestore Database 메뉴 접속
2. `surveys` 컬렉션에서 제출된 응답 확인
3. 데이터 내보내기: 각 문서를 선택하여 JSON으로 내보내기 가능

## 🗂️ 프로젝트 구조

```
public/
├── index.html              # 메인 HTML 페이지
├── css/
│   └── style.css          # 스타일시트
├── js/
│   ├── firebase-config.js # Firebase 설정
│   ├── validation.js      # 입력 검증 로직
│   └── main.js            # 메인 애플리케이션 로직
└── README.md              # 본 문서
```

## 🔒 보안 고려사항

1. **Firebase 보안 규칙**: 프로덕션 환경에서는 적절한 보안 규칙 설정
2. **API 키 보호**: Firebase API 키는 클라이언트에 노출되어도 안전하지만, 도메인 제한 설정 권장
3. **데이터 암호화**: 민감한 정보는 추가 암호화 고려
4. **CORS 설정**: 특정 도메인에서만 접근 가능하도록 설정

## 📱 브라우저 지원

- Chrome (최신 버전)
- Firefox (최신 버전)
- Safari (최신 버전)
- Edge (최신 버전)
- 모바일 브라우저 (iOS Safari, Chrome Mobile)

## ⚠️ 문제 해결

### Firebase 초기화 오류
- `firebase-config.js` 파일의 설정이 올바른지 확인
- 브라우저 콘솔에서 에러 메시지 확인

### CORS 에러
- 로컬에서는 HTTP 서버를 통해 실행해야 함 (파일 직접 열기 불가)
- Firebase 호스팅 사용 권장

### 중복 제출 체크 실패
- Firestore 인덱스가 생성되었는지 확인
- Firebase 콘솔의 인덱스 탭에서 자동 생성 대기

## 📝 라이선스

MIT License

## 🤝 기여

이슈 제보 및 개선 제안은 언제나 환영합니다!

