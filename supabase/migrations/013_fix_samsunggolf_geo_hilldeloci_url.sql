-- ============================================================
-- 013_fix_samsunggolf_geo_hilldeloci_url.sql
-- 1) 삼성골프 4개 cc 의 주소·좌표·region 보정
-- 2) 힐드로사이CC 홈페이지 주소 보정
-- ============================================================
--
-- 1) 006 이 golf_clubs(레이크사이드) 좌표를 cc 마다 복사해 네 곳이 모두 용인
--    레이크사이드에 찍혔다. 네이버 지도 골프장 좌표로 고친다(2026-12-23, 구글
--    지도와 1km 이내로 일치). 동래베네스트는 부산인데 region 이 '강원'이었다.
--    '영남'은 regions.ts 의 필터 목록에 없어 지역 필터에는 나오지 않는다.
-- 2) 사이트가 skyvalley.co.kr 에서 hilldeloci.co.kr 로 옮겨졌는데(스크래퍼는 이미
--    새 API 사용) url·origin 이 남아 「바로가기」가 스카이밸리로 열렸다.

UPDATE golf_club_courses
   SET lat = 37.797131, lon = 127.305447, address = '경기 가평군 상면 둔덕말길 232', updated_at = NOW()
 WHERE club_id = 'samsunggolf' AND cc_name = '가평베네스트GC';

UPDATE golf_club_courses
   SET lat = 37.021247, lon = 127.386613, address = '경기 안성시 금광면 삼흥로 660', updated_at = NOW()
 WHERE club_id = 'samsunggolf' AND cc_name = '안성베네스트GC';

UPDATE golf_club_courses
   SET lat = 35.264953, lon = 129.096780, address = '부산 금정구 하정로 66', region = '영남', updated_at = NOW()
 WHERE club_id = 'samsunggolf' AND cc_name = '동래베네스트GC';

UPDATE golf_club_courses
   SET lat = 37.293293, lon = 127.182893, address = '경기 용인시 처인구 포곡읍 에버랜드로562번길 69', updated_at = NOW()
 WHERE club_id = 'samsunggolf' AND cc_name = '글렌로스GC';

UPDATE golf_clubs
   SET url = 'https://www.hilldeloci.co.kr', origin = 'https://www.hilldeloci.co.kr', updated_at = NOW()
 WHERE id = 'hilldeloci';
