# 🔒 Firebase 보안 규칙 가이드

설문조사 시스템을 위한 Firebase Firestore 보안 규칙 설명서입니다.

## 📋 목차
1. [보안 규칙이란?](#보안-규칙이란)
2. [우리 시스템의 보안 규칙](#우리-시스템의-보안-규칙)
3. [규칙 배포 방법](#규칙-배포-방법)
4. [테스트 방법](#테스트-방법)
5. [문제 해결](#문제-해결)

---

## 🤔 보안 규칙이란?

Firebase Firestore 보안 규칙은 **누가, 언제, 어떤 데이터에 접근할 수 있는지**를 정의하는 규칙입니다.

### 왜 중요한가요?

보안 규칙이 없으면:
- ❌ 누구나 데이터베이스의 모든 데이터를 볼 수 있음
- ❌ 누구나 데이터를 삭제하거나 수정할 수 있음
- ❌ 개인정보가 노출될 위험
- ❌ 악의적인 사용자가 데이터베이스를 망가뜨릴 수 있음

보안 규칙을 설정하면:
- ✅ 제출만 가능, 읽기/수정/삭제 불가
- ✅ 개인정보 보호
- ✅ 잘못된 데이터 형식 차단
- ✅ 악의적인 공격 방어

---

## 🛡️ 우리 시스템의 보안 규칙

### 1. 읽기 권한 (Read)

```javascript
allow read: if false;
```

**의미**: 아무도 데이터를 읽을 수 없습니다.

**이유**: 
- 설문 응답은 개인정보이므로 일반 사용자가 볼 수 없어야 합니다
- 관리자만 Firebase 콘솔에서 확인할 수 있습니다
- 다른 사람의 이메일, 전화번호 등이 노출되지 않습니다

### 2. 생성 권한 (Create)

```javascript
allow create: if [조건들...]
```

**의미**: 누구나 설문을 제출할 수 있지만, 엄격한 조건이 있습니다.

**체크하는 조건들**:

#### ✅ 필수 필드 체크
```javascript
request.resource.data.keys().hasAll([
  'name', 'gender', 'birthdate', 'email', 'occupation', 'phone', 'timestamp'
])
```
모든 필드가 반드시 있어야 합니다.

#### ✅ 이름 검증
```javascript
request.resource.data.name.size() >= 2 && 
request.resource.data.name.size() <= 50
```
- 최소 2자, 최대 50자
- 빈 이름이나 너무 긴 이름 차단

#### ✅ 성별 검증
```javascript
request.resource.data.gender == '남성' || 
request.resource.data.gender == '여성'
```
- '남성' 또는 '여성'만 허용
- 다른 값은 차단

#### ✅ 생년월일 검증
```javascript
request.resource.data.birthdate.size() == 10
```
- YYYY-MM-DD 형식 (10자)만 허용

#### ✅ 이메일 검증
```javascript
request.resource.data.email.matches('.*@.*\\..*')
```
- 이메일 형식(@와 . 포함) 확인
- 최대 100자

#### ✅ 직업 검증
```javascript
request.resource.data.occupation.size() >= 1 && 
request.resource.data.occupation.size() <= 50
```
- 최소 1자, 최대 50자

#### ✅ 휴대폰 번호 검증
```javascript
request.resource.data.phone.matches('^01[0-9]{9}$')
```
- 정확히 11자리 숫자
- 01로 시작
- 예: 01012345678

#### ✅ 타임스탬프 검증
```javascript
request.resource.data.timestamp == request.time
```
- 서버 시간으로만 저장
- 클라이언트가 임의로 시간 조작 불가

### 3. 수정 권한 (Update)

```javascript
allow update: if false;
```

**의미**: 아무도 제출된 설문을 수정할 수 없습니다.

**이유**: 
- 설문 데이터의 무결성 보장
- 제출 후 변경 불가

### 4. 삭제 권한 (Delete)

```javascript
allow delete: if false;
```

**의미**: 아무도 제출된 설문을 삭제할 수 없습니다.

**이유**: 
- 데이터 손실 방지
- 관리자만 Firebase 콘솔에서 삭제 가능

### 5. 중복 체크 예외

```javascript
allow list: if 
  (request.query.limit <= 1)
  && (resource.data.email == request.query.where.email
      || resource.data.phone == request.query.where.phone);
```

**의미**: 이메일/전화번호 중복 체크만 허용

**제한**:
- 최대 1개 문서만 조회 가능
- 이메일 또는 전화번호로만 쿼리 가능
- 전체 목록 조회는 불가

---

## 🚀 규칙 배포 방법

### 방법 1: Firebase CLI로 배포 (권장)

1. **Firebase 초기화** (아직 안 했다면)
   ```powershell
   cd C:\Users\USER\Desktop\reserch
   firebase init firestore
   ```
   
   질문에 답변:
   - "What file should be used for Firestore Rules?" → **Enter** (기본값: firestore.rules)
   - "What file should be used for Firestore indexes?" → **Enter** (기본값: firestore.indexes.json)
   - "File already exists. Overwrite?" → **No**

2. **규칙 배포**
   ```powershell
   firebase deploy --only firestore:rules
   ```

3. **인덱스 배포**
   ```powershell
   firebase deploy --only firestore:indexes
   ```

4. **모두 함께 배포**
   ```powershell
   firebase deploy
   ```

### 방법 2: Firebase 콘솔에서 직접 입력

1. [Firebase Console](https://console.firebase.google.com/) 접속
2. 프로젝트 선택 (reserch-815b9)
3. **Firestore Database** 메뉴 클릭
4. **규칙** 탭 클릭
5. `firestore.rules` 파일 내용 복사해서 붙여넣기
6. **게시** 버튼 클릭

---

## 🧪 테스트 방법

### 1. Firebase 콘솔에서 테스트

1. Firestore Database → **규칙** 탭
2. **규칙 플레이그라운드** 클릭
3. 시뮬레이션 설정:
   - **위치**: `/surveys/test123`
   - **읽기/쓰기**: 선택
   - **인증 상태**: 인증되지 않음

#### 읽기 테스트 (실패해야 정상)
```
Location: /surveys/test123
Type: get
Authenticated: No
결과: ❌ Denied (정상)
```

#### 쓰기 테스트 (성공해야 정상)
```
Location: /surveys/test123
Type: create
Authenticated: No
Data:
{
  "name": "홍길동",
  "gender": "남성",
  "birthdate": "1990-01-01",
  "email": "test@example.com",
  "occupation": "개발자",
  "phone": "01012345678",
  "timestamp": request.time
}
결과: ✅ Allowed (정상)
```

### 2. 실제 웹사이트에서 테스트

1. 로컬 서버 실행:
   ```powershell
   cd public
   python -m http.server 8000
   ```

2. 브라우저에서 `http://localhost:8000` 접속

3. 설문 제출 테스트:
   - ✅ 정상 데이터 제출 → 성공해야 함
   - ❌ 이메일 형식 틀린 데이터 → 실패해야 함
   - ❌ 전화번호 10자리 → 실패해야 함
   - ❌ 성별 '기타' → 실패해야 함

4. 브라우저 콘솔 확인 (F12):
   ```
   Firebase 초기화 성공
   데이터 저장 성공: [문서ID]
   ```

---

## ⚠️ 문제 해결

### 1. "Permission Denied" 오류

**증상**: 정상적인 데이터를 제출해도 거부됨

**원인**: 
- 보안 규칙이 너무 엄격함
- 타임스탬프 형식이 맞지 않음

**해결**:
```javascript
// main.js에서 timestamp 확인
timestamp: firebase.firestore.FieldValue.serverTimestamp()
```

### 2. 중복 체크가 작동하지 않음

**증상**: 같은 이메일로 여러 번 제출 가능

**원인**: 
- 인덱스가 생성되지 않음
- 쿼리 방식이 잘못됨

**해결**:
```powershell
firebase deploy --only firestore:indexes
```

인덱스 생성까지 수 분 소요될 수 있습니다.

### 3. "Missing or insufficient permissions"

**증상**: Firebase 콘솔에서 규칙 수정 불가

**원인**: 
- 프로젝트 소유자 권한 없음

**해결**:
- Firebase 프로젝트 생성자에게 권한 요청
- 또는 자신의 Google 계정으로 새 프로젝트 생성

### 4. 로컬에서는 작동하는데 배포 후 안 됨

**증상**: 로컬 테스트는 성공, 배포 후 실패

**원인**: 
- 보안 규칙이 배포되지 않음
- 도메인 제한 설정

**해결**:
```powershell
firebase deploy --only firestore:rules
```

---

## 📊 관리자가 데이터 확인하는 방법

### Firebase 콘솔에서 확인

1. [Firebase Console](https://console.firebase.google.com/) 접속
2. 프로젝트 선택 (reserch-815b9)
3. **Firestore Database** 클릭
4. **데이터** 탭 클릭
5. `surveys` 컬렉션 선택
6. 제출된 모든 설문 응답 확인 가능

### 데이터 내보내기

#### CSV 형식으로 내보내기 (무료)

1. Firestore 데이터 화면에서 각 문서 클릭
2. 수동으로 복사해서 Excel에 붙여넣기

#### JSON 형식으로 내보내기

1. Cloud Firestore 데이터 내보내기 사용 (유료)
2. 또는 Node.js 스크립트 작성

#### 추천: 관리자 페이지 제작

향후 관리자 전용 페이지를 만들어서:
- 응답 목록 조회
- CSV 다운로드
- 통계 확인
- 응답 삭제

---

## 🔐 추가 보안 권장사항

### 1. 앱 체크 활성화 (고급)

악의적인 봇 차단:
```powershell
firebase app-check
```

### 2. 일일 제출 제한

같은 IP에서 너무 많은 제출 방지 (Cloud Functions 필요)

### 3. reCAPTCHA 추가

봇 방지를 위한 reCAPTCHA 통합

### 4. 이메일 인증

제출 시 이메일 인증 코드 요구

### 5. 데이터 암호화

민감한 정보는 클라이언트에서 암호화 후 저장

---

## 📝 요약

| 작업 | 허용 여부 | 누가 |
|------|-----------|------|
| 설문 제출 | ✅ 허용 | 누구나 (조건 충족 시) |
| 설문 읽기 | ❌ 거부 | 아무도 (관리자는 콘솔에서만) |
| 설문 수정 | ❌ 거부 | 아무도 (관리자는 콘솔에서만) |
| 설문 삭제 | ❌ 거부 | 아무도 (관리자는 콘솔에서만) |
| 중복 체크 | ✅ 제한적 허용 | 시스템 (1개만 조회) |

---

## 🆘 도움이 필요하면

1. Firebase 공식 문서: https://firebase.google.com/docs/firestore/security/get-started
2. 보안 규칙 테스트: https://firebase.google.com/docs/rules/unit-tests
3. Firebase 커뮤니티: https://firebase.google.com/community

---

**작성일**: 2025-10-22  
**버전**: 1.0  
**프로젝트**: 설문조사 시스템

