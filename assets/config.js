/* 꿈꾸는 교리문답 사이트 — 회원 기능 설정. 홈페이지와 같은 Supabase 프로젝트 · 같은 회원 계정입니다.
 * (홈페이지 config.js 를 2026-12-22 복사, 아래 네 줄만 다름)
 * Supabase 대시보드 → Project Settings → API 에서 두 값을 복사해 따옴표 안에 붙여 넣으세요.
 *   url      : Project URL            (예: https://abcdefghijkl.supabase.co)
 *   anonKey  : anon public 키 (또는 publishable 키). 공개되어도 되는 키입니다.
 * ⚠ service_role(secret) 키는 절대 여기에 넣지 마세요. 그 키는 모든 보안 규칙을 건너뜁니다.
 * 두 값이 비어 있으면 회원 기능은 「준비 중」으로 보이고, 사이트 읽기는 그대로 됩니다.
 */
window.FWL_CONFIG = {
  url: 'https://zbatkuoctpgnhfkulkbq.supabase.co',
  anonKey: 'sb_publishable_MD_OxwRsNogd76jhsp04Pw_20ZMsYUx',
  siteUrl: '',                                // 꿈꾸답 사이트: 비워 둠 → 방문 수 기록 끔. 메일 링크는 이 사이트의 account/ 로 돌아옵니다(auth.js RETURN_URL)
  signupDept: '학부모',                        // 가입 창에서 미리 골라 둘 「섬기는 부서 · 구분」
  adminLanding: false,                        // 관리자가 로그인해도 관리 화면으로 옮기지 않음
  talks: false,                               // 「강의 신청」 알림 없음 (홈페이지 전용)
  adminLabel: '관리',                          // 관리자 머리글 단추 이름 (이 사이트의 admin/ 쪽)
  homeUrl: 'https://www.faithwithlife.com/',  // 개인정보처리방침 · 문의는 홈페이지에 있음
  mailReady: false,                           // 메일 발송(SMTP)을 연결하면 true → 비밀번호 찾기 메일이 열림
  pdfBucket: 'teacher-pdfs',
  signedUrlSeconds: 300                       // 내려받기 링크 유효 시간(초)
};
