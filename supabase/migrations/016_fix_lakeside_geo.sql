-- 삼성골프 대표 위치(레이크사이드CC)가 약 1.8km 어긋나 있던 것을 보정한다.
-- golf_clubs 좌표는 날씨 화면이 쓴다. 좌표: 네이버 지도(2026-12-23).
UPDATE golf_clubs
   SET lat = 37.319488, lon = 127.178986, updated_at = NOW()
 WHERE id = 'samsunggolf';

UPDATE golf_club_courses
   SET lat = 37.319488, lon = 127.178986, updated_at = NOW()
 WHERE club_id = 'samsunggolf' AND cc_name = '삼성골프';
