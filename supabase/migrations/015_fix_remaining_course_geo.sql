-- ============================================================
-- 015_fix_remaining_course_geo.sql
-- 전 코스를 네이버 지도와 비교해 찾은 나머지 위치 오류 보정
-- ============================================================
--
-- 1) 레이캐슬은 세종 전의면인데 이천 주소·경기남부로 들어 있었다.
-- 2) 카스카디아·하이원·코리아CC·크리스밸리는 1.6~6.6km 어긋나 있었다.
-- 3) 골프존카운티는 네 골프장이 「골프존카운티」 한 행이라 티타임 이름과 맞지 않아
--    「지도 위치 없음」이 됐다. 기존 행(이글몬트 주소)을 이글몬트로 바꾸고 세 곳을
--    더한다. cc_name 은 수집기가 저장하는 이름 그대로다. 송도는 인천이다.
-- golf_clubs 좌표는 날씨 화면이 쓰므로 단일 골프장은 함께 고친다.
-- 좌표: 네이버 지도(2026-12-23, 구글 지도와 대조).

-- ─── (1) 레이캐슬 ──────────────────────────────────────────
UPDATE golf_clubs
   SET lat = 36.618218, lon = 127.190518, address = '세종 전의면 의당전의로 252', updated_at = NOW()
 WHERE id = 'raycastle';

UPDATE golf_club_courses
   SET lat = 36.618218, lon = 127.190518, address = '세종 전의면 의당전의로 252', region = '충청', updated_at = NOW()
 WHERE club_id = 'raycastle' AND cc_name = '레이캐슬 골프&리조트';

-- ─── (2) 어긋난 좌표 ───────────────────────────────────────
UPDATE golf_clubs
   SET lat = 37.729197, lon = 127.741034, address = '강원 홍천군 북방면 팔봉산로 1759', updated_at = NOW()
 WHERE id = 'cascadia';

UPDATE golf_club_courses
   SET lat = 37.729197, lon = 127.741034, address = '강원 홍천군 북방면 팔봉산로 1759', updated_at = NOW()
 WHERE club_id = 'cascadia' AND cc_name = '카스카디아CC';

UPDATE golf_club_courses
   SET lat = 37.172175, lon = 128.843408, address = '강원 정선군 고한읍 고한7길 348', updated_at = NOW()
 WHERE club_id = 'onetheclub' AND cc_name = '[제휴]하이원CC';

UPDATE golf_club_courses
   SET lat = 37.067059, lon = 127.492404, updated_at = NOW()
 WHERE club_id = 'onetheclub' AND cc_name = '[제휴]크리스밸리';

UPDATE golf_club_courses
   SET lat = 37.219830, lon = 127.154382, address = '경기 용인시 처인구 이동읍 기흥단지로 579', updated_at = NOW()
 WHERE club_id = 'ga' AND cc_name = '코리아CC';

-- ─── (3) 골프존카운티 4곳 ──────────────────────────────────
UPDATE golf_club_courses
   SET course_name = '이글몬트', cc_name = '이글몬트', display_name = '이글몬트', lat = 37.091952, lon = 127.330199, updated_at = NOW()
 WHERE club_id = 'golfzoncounty' AND cc_name = '골프존카운티';

INSERT INTO golf_club_courses (club_id, course_name, cc_name, display_name, lat, lon, address, region, is_partner, sort_order, is_active)
VALUES
  ('golfzoncounty', '골프존카운티 안성H', '골프존카운티 안성H', '골프존카운티 안성H', 37.095344, 127.342386, '경기 안성시 보개면 보삼로 302', '경기남부', FALSE, 301, TRUE),
  ('golfzoncounty', '골프존카운티 안성W', '골프존카운티 안성W', '골프존카운티 안성W', 37.075360, 127.195056, '경기 안성시 양성면 교동길 19-70', '경기남부', FALSE, 302, TRUE),
  ('golfzoncounty', '골프존카운티 송도', '골프존카운티 송도', '골프존카운티 송도', 37.351792, 126.589454, '인천 연수구 인천신항대로 1120', '인천', FALSE, 303, TRUE)
ON CONFLICT (club_id, cc_name) DO NOTHING;
