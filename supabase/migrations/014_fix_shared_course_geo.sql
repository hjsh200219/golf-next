-- ============================================================
-- 014_fix_shared_course_geo.sql
-- 소노펠리체·오크밸리·클럽72 의 코스별 좌표·주소 보정 (9개 cc)
-- ============================================================
--
-- 013 과 같은 결함의 나머지. 003·006 이 한 클럽의 cc 여러 개에 같은 좌표를 넣어
-- 델피노(고성)가 홍천에 찍히고, 나머지는 약 1~6km 어긋났다.
-- 좌표: 네이버 지도 골프장·코스 지점(2026-12-23, 구글 지도와 대조). 클럽72 바다
-- 클래식은 따로 등록된 지점이 없어 바다코스 대표 지점을 쓴다. 클럽72 주소는
-- 공식 사이트(onetheclub.com/club72/location) 표기.

UPDATE golf_club_courses
   SET lat = 38.208370, lon = 128.495388, address = '강원 고성군 토성면 미시령옛길 1153', updated_at = NOW()
 WHERE club_id = 'sonofelice' AND cc_name = '소노펠리체CC 델피노';

UPDATE golf_club_courses
   SET lat = 37.663152, lon = 127.684772, address = '강원 홍천군 서면 한치골길 541-123', updated_at = NOW()
 WHERE club_id = 'sonofelice' AND cc_name = '비발디 East';

UPDATE golf_club_courses
   SET lat = 37.394579, lon = 127.835094, address = '강원 원주시 지정면 월송석화로 431', updated_at = NOW()
 WHERE club_id = 'oakvalley' AND cc_name = '성문안CC';

UPDATE golf_club_courses
   SET lat = 37.405827, lon = 127.809251, address = '강원 원주시 지정면 오크밸리2길 132', updated_at = NOW()
 WHERE club_id = 'oakvalley' AND cc_name = '오크힐스CC';

UPDATE golf_club_courses
   SET lat = 37.414247, lon = 127.822885, address = '강원 원주시 지정면 오크밸리2길 250', updated_at = NOW()
 WHERE club_id = 'oakvalley' AND cc_name = '월송리CC';

UPDATE golf_club_courses
   SET lat = 37.489620, lon = 126.463320, address = '인천 영종구 공항동로 392', updated_at = NOW()
 WHERE club_id = 'onetheclub' AND cc_name = '클럽72CC 바다 오션';

UPDATE golf_club_courses
   SET lat = 37.468511, lon = 126.483906, address = '인천 영종구 공항동로 392', updated_at = NOW()
 WHERE club_id = 'onetheclub' AND cc_name = '클럽72CC 바다 레이크';

UPDATE golf_club_courses
   SET lat = 37.483048, lon = 126.469314, address = '인천 영종구 공항동로 392', updated_at = NOW()
 WHERE club_id = 'onetheclub' AND cc_name = '클럽72CC 바다 클래식';

UPDATE golf_club_courses
   SET lat = 37.447024, lon = 126.483113, address = '인천 영종구 공항동로135번길 267', updated_at = NOW()
 WHERE club_id = 'onetheclub' AND cc_name = '클럽72CC 하늘+연습장';
