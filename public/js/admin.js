// 관리자 페이지 JavaScript

const ADMIN_PASSWORD = 'reserch-815b9';
let surveyData = [];

/**
 * 로그인
 */
function login() {
    const password = document.getElementById('passwordInput').value;
    const errorElement = document.getElementById('loginError');
    
    if (password === ADMIN_PASSWORD) {
        document.getElementById('loginScreen').style.display = 'none';
        document.getElementById('adminPanel').style.display = 'block';
        errorElement.textContent = '';
        
        // 자동으로 데이터 로드
        loadData();
    } else {
        errorElement.textContent = '비밀번호가 올바르지 않습니다.';
        document.getElementById('passwordInput').value = '';
    }
}

/**
 * 로그아웃
 */
function logout() {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('adminPanel').style.display = 'none';
    document.getElementById('passwordInput').value = '';
    surveyData = [];
}

/**
 * Enter 키로 로그인
 */
document.addEventListener('DOMContentLoaded', function() {
    const passwordInput = document.getElementById('passwordInput');
    if (passwordInput) {
        passwordInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                login();
            }
        });
    }
});

/**
 * 데이터 로드
 */
async function loadData() {
    const loadingIndicator = document.getElementById('loadingIndicator');
    const tableBody = document.getElementById('dataTableBody');
    
    // 로딩 표시
    loadingIndicator.style.display = 'block';
    tableBody.innerHTML = '<tr><td colspan="8" class="no-data">데이터를 불러오는 중...</td></tr>';
    
    try {
        // Firestore에서 데이터 가져오기
        const snapshot = await db.collection('surveys')
            .orderBy('timestamp', 'desc')
            .get();
        
        surveyData = [];
        snapshot.forEach((doc) => {
            const data = doc.data();
            surveyData.push({
                id: doc.id,
                ...data
            });
        });
        
        // 테이블 렌더링
        renderTable();
        
        // 통계 업데이트
        updateStatistics();
        
        loadingIndicator.style.display = 'none';
        
    } catch (error) {
        console.error('데이터 로드 오류:', error);
        loadingIndicator.style.display = 'none';
        tableBody.innerHTML = '<tr><td colspan="8" class="no-data">데이터를 불러오는 중 오류가 발생했습니다.</td></tr>';
        alert('데이터 로드 실패: ' + error.message);
    }
}

/**
 * 테이블 렌더링
 */
function renderTable() {
    const tableBody = document.getElementById('dataTableBody');
    
    if (surveyData.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="8" class="no-data">아직 응답이 없습니다.</td></tr>';
        return;
    }
    
    let html = '';
    surveyData.forEach((data, index) => {
        const timestamp = data.timestamp ? 
            new Date(data.timestamp.seconds * 1000).toLocaleString('ko-KR') : 
            '-';
        
        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${data.name || '-'}</td>
                <td>${data.gender || '-'}</td>
                <td>${data.birthdate || '-'}</td>
                <td>${data.email || '-'}</td>
                <td>${data.occupation || '-'}</td>
                <td>${data.phone || '-'}</td>
                <td>${timestamp}</td>
            </tr>
        `;
    });
    
    tableBody.innerHTML = html;
}

/**
 * 통계 업데이트
 */
function updateStatistics() {
    const total = surveyData.length;
    const maleCount = surveyData.filter(d => d.gender === '남성').length;
    const femaleCount = surveyData.filter(d => d.gender === '여성').length;
    
    document.getElementById('totalCount').textContent = total;
    document.getElementById('maleCount').textContent = `${maleCount}명`;
    document.getElementById('femaleCount').textContent = `${femaleCount}명`;
    
    // 최근 응답 시간
    if (surveyData.length > 0 && surveyData[0].timestamp) {
        const latestDate = new Date(surveyData[0].timestamp.seconds * 1000);
        const now = new Date();
        const diffMinutes = Math.floor((now - latestDate) / 1000 / 60);
        
        let timeText;
        if (diffMinutes < 1) {
            timeText = '방금 전';
        } else if (diffMinutes < 60) {
            timeText = `${diffMinutes}분 전`;
        } else if (diffMinutes < 1440) {
            timeText = `${Math.floor(diffMinutes / 60)}시간 전`;
        } else {
            timeText = `${Math.floor(diffMinutes / 1440)}일 전`;
        }
        
        document.getElementById('latestResponse').textContent = timeText;
    } else {
        document.getElementById('latestResponse').textContent = '-';
    }
}

/**
 * Excel 다운로드
 */
function downloadExcel() {
    if (surveyData.length === 0) {
        alert('다운로드할 데이터가 없습니다.');
        return;
    }
    
    try {
        // 데이터 변환
        const excelData = surveyData.map((data, index) => ({
            '번호': index + 1,
            '이름': data.name || '',
            '성별': data.gender || '',
            '생년월일': data.birthdate || '',
            '이메일': data.email || '',
            '직업': data.occupation || '',
            '휴대폰번호': data.phone || '',
            '제출일시': data.timestamp ? 
                new Date(data.timestamp.seconds * 1000).toLocaleString('ko-KR') : ''
        }));
        
        // 워크북 생성
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(excelData);
        
        // 열 너비 설정
        ws['!cols'] = [
            { wch: 8 },  // 번호
            { wch: 12 }, // 이름
            { wch: 8 },  // 성별
            { wch: 12 }, // 생년월일
            { wch: 25 }, // 이메일
            { wch: 15 }, // 직업
            { wch: 15 }, // 휴대폰
            { wch: 20 }  // 제출일시
        ];
        
        XLSX.utils.book_append_sheet(wb, ws, '설문응답');
        
        // 파일명 생성
        const today = new Date().toISOString().split('T')[0];
        const filename = `설문응답_${today}.xlsx`;
        
        // 다운로드
        XLSX.writeFile(wb, filename);
        
        console.log('Excel 다운로드 성공:', filename);
        
    } catch (error) {
        console.error('Excel 다운로드 오류:', error);
        alert('Excel 다운로드 중 오류가 발생했습니다.');
    }
}

/**
 * CSV 다운로드
 */
function downloadCSV() {
    if (surveyData.length === 0) {
        alert('다운로드할 데이터가 없습니다.');
        return;
    }
    
    try {
        // CSV 헤더
        let csv = '\uFEFF'; // UTF-8 BOM for Excel
        csv += '번호,이름,성별,생년월일,이메일,직업,휴대폰번호,제출일시\n';
        
        // 데이터 추가
        surveyData.forEach((data, index) => {
            const timestamp = data.timestamp ? 
                new Date(data.timestamp.seconds * 1000).toLocaleString('ko-KR') : '';
            
            csv += `${index + 1},"${data.name || ''}","${data.gender || ''}","${data.birthdate || ''}","${data.email || ''}","${data.occupation || ''}","${data.phone || ''}","${timestamp}"\n`;
        });
        
        // Blob 생성
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        // 파일명 생성
        const today = new Date().toISOString().split('T')[0];
        const filename = `설문응답_${today}.csv`;
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        console.log('CSV 다운로드 성공:', filename);
        
    } catch (error) {
        console.error('CSV 다운로드 오류:', error);
        alert('CSV 다운로드 중 오류가 발생했습니다.');
    }
}

