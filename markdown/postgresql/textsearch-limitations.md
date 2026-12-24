<!-- 원문: https://www.postgresql.org/docs/19/textsearch-limitations.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 12.11. 한계 {#TEXTSEARCH-LIMITATIONS}

PostgreSQL 텍스트 검색 기능의 현재 제한은 다음과 같습니다.

-   각 어휘소의 길이는 2킬로바이트 미만이어야 합니다

-   어휘소마다 위치는 256개 이하여야 합니다

-   `tsvector`의 위치 값은 0보다 크고 16,383 이하여야 합니다

-   `tsvector` 데이터(어휘소 + 위치)의 길이는 1메가바이트 미만이어야 합니다

-   `tsquery` 데이터(어휘소만)의 길이는 1메가바이트 미만이어야 합니다

-   `<N>`(FOLLOWED BY) `tsquery` 연산자의 매칭 거리는 16,384를 넘을 수 없습니다

비교하자면, PostgreSQL 8.1 문서에는 고유 단어 10,441개, 총 335,420개의 단어가 들어 있었고, 가장 자주 나온 단어 "postgresql"은 655개 문서에서 6,127번 언급되었습니다.

또 다른 예로, PostgreSQL 메일링 리스트 보관소에는 461,020개의 메시지에 고유 단어 910,989개와 어휘소 57,491,343개가 들어 있었습니다.
