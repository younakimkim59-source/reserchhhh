// 메인 애플리케이션 로직

/**
 * 중복 제출 체크 (이메일 또는 휴대폰 번호)
 */
async function checkDuplicate(email, phone) {
    try {
        // 이메일로 중복 체크
        const emailQuery = await db.collection('surveys')
            .where('email', '==', email)
            .limit(1)
            .get();
        
        if (!emailQuery.empty) {
            return {
                isDuplicate: true,
                field: '이메일'
            };
        }
        
        // 휴대폰 번호로 중복 체크
        const phoneQuery = await db.collection('surveys')
            .where('phone', '==', phone)
            .limit(1)
            .get();
        
        if (!phoneQuery.empty) {
            return {
                isDuplicate: true,
                field: '휴대폰 번호'
            };
        }
        
        return {
            isDuplicate: false
        };
        
    } catch (error) {
        console.error('중복 체크 오류:', error);
        throw new Error('중복 확인 중 오류가 발생했습니다.');
    }
}

/**
 * Firestore에 설문 데이터 저장
 */
async function saveSurveyData(formData) {
    try {
        const docRef = await db.collection('surveys').add({
            name: formData.name,
            gender: formData.gender,
            birthdate: formData.birthdate,
            email: formData.email,
            occupation: formData.occupation,
            phone: formData.phone,
            timestamp: firebase.firestore.FieldValue.serverTimestamp(),
            createdAt: new Date().toISOString()
        });
        
        console.log('데이터 저장 성공:', docRef.id);
        return docRef.id;
        
    } catch (error) {
        console.error('데이터 저장 오류:', error);
        throw new Error('데이터 저장 중 오류가 발생했습니다.');
    }
}

/**
 * 이메일 발송 (EmailJS 또는 Firebase Functions 사용)
 * 참고: 실제 이메일 발송을 위해서는 EmailJS 설정이 필요합니다.
 */
async function sendConfirmationEmail(email, name) {
    try {
        // EmailJS를 사용하는 경우
        // EmailJS 설정: https://www.emailjs.com/
        // 아래 코드는 예시이며, 실제로는 EmailJS 라이브러리가 필요합니다.
        
        console.log(`확인 이메일을 ${email}(${name})님께 발송합니다.`);
        
        // 실제 이메일 발송 로직
        // emailjs.send('service_id', 'template_id', {
        //     to_email: email,
        //     to_name: name,
        //     message: '설문조사에 참여해 주셔서 감사합니다.'
        // });
        
        return true;
        
    } catch (error) {
        console.error('이메일 발송 오류:', error);
        // 이메일 발송 실패는 치명적이지 않으므로 에러를 던지지 않음
        return false;
    }
}

/**
 * 성공 모달 표시
 */
function showSuccessModal() {
    const modal = document.getElementById('successModal');
    modal.classList.add('show');
}

/**
 * 모달 닫기
 */
function closeModal() {
    const modal = document.getElementById('successModal');
    modal.classList.remove('show');
    
    // 폼 초기화
    document.getElementById('surveyForm').reset();
}

/**
 * 로딩 상태 토글
 */
function toggleLoading(isLoading) {
    const submitBtn = document.getElementById('submitBtn');
    const btnText = document.getElementById('btnText');
    const btnLoader = document.getElementById('btnLoader');
    
    if (isLoading) {
        submitBtn.disabled = true;
        btnText.textContent = '제출 중...';
        btnLoader.style.display = 'inline-block';
    } else {
        submitBtn.disabled = false;
        btnText.textContent = '제출하기';
        btnLoader.style.display = 'none';
    }
}

/**
 * 폼 제출 처리
 */
async function handleSubmit(event) {
    event.preventDefault();
    
    // 폼 데이터 수집
    const form = event.target;
    const formData = {
        name: form.name.value.trim(),
        gender: form.gender.value,
        birthdate: formatBirthdate(form.birthdate.value.trim()),  // 포맷 변환
        email: form.email.value.trim().toLowerCase(),
        occupation: form.occupation.value.trim(),
        phone: form.phone.value.trim()
    };
    
    // 입력 검증
    if (!validateForm(formData)) {
        return;
    }
    
    // 로딩 시작
    toggleLoading(true);
    
    try {
        // 1. 중복 체크 (실패해도 계속 진행)
        try {
            const duplicateCheck = await checkDuplicate(formData.email, formData.phone);
            
            if (duplicateCheck.isDuplicate) {
                alert(`이미 제출된 ${duplicateCheck.field}입니다.\n중복 제출은 불가능합니다.`);
                toggleLoading(false);
                return;
            }
        } catch (error) {
            console.log('중복 체크 건너뜀:', error.message);
            // 중복 체크 실패 시 경고만 하고 계속 진행
        }
        
        // 2. 데이터 저장
        await saveSurveyData(formData);
        
        // 3. 확인 이메일 발송
        await sendConfirmationEmail(formData.email, formData.name);
        
        // 4. 성공 모달 표시
        showSuccessModal();
        
        // 로딩 종료
        toggleLoading(false);
        
    } catch (error) {
        console.error('제출 오류:', error);
        alert('설문 제출 중 오류가 발생했습니다.\n잠시 후 다시 시도해주세요.');
        toggleLoading(false);
    }
}

/**
 * 초기화
 */
document.addEventListener('DOMContentLoaded', function() {
    // 폼 제출 이벤트 리스너
    const surveyForm = document.getElementById('surveyForm');
    if (surveyForm) {
        surveyForm.addEventListener('submit', handleSubmit);
    }
    
    // 모달 외부 클릭 시 닫기
    const modal = document.getElementById('successModal');
    if (modal) {
        modal.addEventListener('click', function(event) {
            if (event.target === modal) {
                closeModal();
            }
        });
    }
    
    // Firebase 연결 확인
    if (typeof db === 'undefined') {
        console.error('Firebase가 초기화되지 않았습니다.');
    }
    
    console.log('설문조사 시스템 초기화 완료');
});

