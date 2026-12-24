<!-- 원문: https://www.postgresql.org/docs/19/color-when.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# N.1. 색을 사용하는 경우 {#COLOR-WHEN}

색상이 적용된 출력을 사용하려면 환경 변수 `PG_COLOR`를 다음과 같이 설정합니다.

1.  값이 `always`이면 색상을 사용합니다.

2.  값이 `auto`이고 표준 오류 스트림이 터미널 장치와 연결되어 있으면 색상을 사용합니다.

3.  그렇지 않으면 색상을 사용하지 않습니다.
