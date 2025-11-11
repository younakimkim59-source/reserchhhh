// 입력 검증 함수들

/**
 * 이메일 형식 검증
 */
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * 휴대폰 번호 검증 (숫자만, 11자리)
 */
function validatePhone(phone) {
    const phoneRegex = /^01[0-9]{9}$/;
    return phoneRegex.test(phone);
}

/**
 * 생년월일 포맷 변환 (YYYYMMDD → YYYY-MM-DD)
 */
function formatBirthdate(input) {
    // 숫자만 추출
    const numbers = input.replace(/[^0-9]/g, '');
    
    // 8자리 숫자인 경우 YYYY-MM-DD 형식으로 변환
    if (numbers.length === 8) {
        const year = numbers.substring(0, 4);
        const month = numbers.substring(4, 6);
        const day = numbers.substring(6, 8);
        return `${year}-${month}-${day}`;
    }
    
    // 이미 YYYY-MM-DD 형식인 경우 그대로 반환
    if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
        return input;
    }
    
    // 그 외의 경우 원본 반환
    return input;
}

/**
 * 생년월일 검증 (과거 날짜, 현실적인 범위)
 */
function validateBirthdate(birthdate) {
    if (!birthdate) return false;
    
    // 포맷 변환
    const formatted = formatBirthdate(birthdate);
    
    // YYYY-MM-DD 형식 체크
    const dateRegex = /^(\d{4})-(\d{2})-(\d{2})$/;
    const match = formatted.match(dateRegex);
    
    if (!match) return false;
    
    const year = parseInt(match[1]);
    const month = parseInt(match[2]);
    const day = parseInt(match[3]);
    
    // 년도 범위 체크 (1900-현재년도)
    const currentYear = new Date().getFullYear();
    if (year < 1900 || year > currentYear) return false;
    
    // 월 범위 체크 (1-12)
    if (month < 1 || month > 12) return false;
    
    // 일 범위 체크 (1-31)
    if (day < 1 || day > 31) return false;
    
    // 실제 날짜 유효성 검사
    const selectedDate = new Date(year, month - 1, day);
    const today = new Date();
    
    // 날짜가 유효하고 과거인지 확인
    return selectedDate.getFullYear() === year &&
           selectedDate.getMonth() === month - 1 &&
           selectedDate.getDate() === day &&
           selectedDate <= today;
}

/**
 * 이름 검증 (2자 이상)
 */
function validateName(name) {
    return name && name.trim().length >= 2;
}

/**
 * 직업 검증 (1자 이상)
 */
function validateOccupation(occupation) {
    return occupation && occupation.trim().length >= 1;
}

/**
 * 성별 검증
 */
function validateGender(gender) {
    return gender === '남성' || gender === '여성';
}

/**
 * 에러 메시지 표시
 */
function showError(fieldId, message) {
    const errorElement = document.getElementById(fieldId + 'Error');
    const inputElement = document.getElementById(fieldId) || document.querySelector(`input[name="${fieldId}"]`);
    
    if (errorElement) {
        errorElement.textContent = message;
    }
    
    if (inputElement) {
        inputElement.classList.add('error');
    }
}

/**
 * 에러 메시지 제거
 */
function clearError(fieldId) {
    const errorElement = document.getElementById(fieldId + 'Error');
    const inputElement = document.getElementById(fieldId) || document.querySelector(`input[name="${fieldId}"]`);
    
    if (errorElement) {
        errorElement.textContent = '';
    }
    
    if (inputElement) {
        inputElement.classList.remove('error');
    }
}

/**
 * 모든 에러 메시지 제거
 */
function clearAllErrors() {
    const errorElements = document.querySelectorAll('.error-message');
    errorElements.forEach(element => {
        element.textContent = '';
    });
    
    const errorInputs = document.querySelectorAll('.error');
    errorInputs.forEach(element => {
        element.classList.remove('error');
    });
}

/**
 * 폼 전체 검증
 */
function validateForm(formData) {
    let isValid = true;
    clearAllErrors();
    
    // 이름 검증
    if (!validateName(formData.name)) {
        showError('name', '이름을 2자 이상 입력해주세요.');
        isValid = false;
    }
    
    // 성별 검증
    if (!validateGender(formData.gender)) {
        showError('gender', '성별을 선택해주세요.');
        isValid = false;
    }
    
    // 생년월일 검증
    if (!validateBirthdate(formData.birthdate)) {
        showError('birthdate', '올바른 생년월일을 선택해주세요.');
        isValid = false;
    }
    
    // 이메일 검증
    if (!validateEmail(formData.email)) {
        showError('email', '올바른 이메일 형식을 입력해주세요. (예: example@email.com)');
        isValid = false;
    }
    
    // 직업 검증
    if (!validateOccupation(formData.occupation)) {
        showError('occupation', '직업을 입력해주세요.');
        isValid = false;
    }
    
    // 휴대폰 번호 검증
    if (!validatePhone(formData.phone)) {
        showError('phone', '휴대폰 번호는 숫자만 11자리로 입력해주세요. (예: 01012345678)');
        isValid = false;
    }
    
    return isValid;
}

// 실시간 입력 검증 (선택적)
document.addEventListener('DOMContentLoaded', function() {
    // 휴대폰 번호 - 숫자만 입력 허용
    const phoneInput = document.getElementById('phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            this.value = this.value.replace(/[^0-9]/g, '');
            if (this.value.length > 0) {
                clearError('phone');
            }
        });
    }
    
    // 생년월일 - 숫자만 입력
    const birthdateInput = document.getElementById('birthdate');
    if (birthdateInput) {
        birthdateInput.addEventListener('input', function(e) {
            // 숫자만 허용
            this.value = this.value.replace(/[^0-9]/g, '');
            
            // 입력 중 에러 제거
            if (this.value.length > 0) {
                clearError('birthdate');
            }
        });
    }
    
    // 이메일 - 포커스 아웃 시 검증
    const emailInput = document.getElementById('email');
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            if (this.value && !validateEmail(this.value)) {
                showError('email', '올바른 이메일 형식을 입력해주세요.');
            } else {
                clearError('email');
            }
        });
    }
    
    // 이름 - 입력 시 에러 제거
    const nameInput = document.getElementById('name');
    if (nameInput) {
        nameInput.addEventListener('input', function() {
            if (this.value.length >= 2) {
                clearError('name');
            }
        });
    }
});

