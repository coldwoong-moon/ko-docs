<!-- 원문: https://www.postgresql.org/docs/19/ecpg-oracle-compat.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34.16. Oracle 호환 모드 {#ECPG-ORACLE-COMPAT}

`ecpg`는 이른바 *Oracle 호환 모드*로 실행할 수 있습니다. 이 모드가 활성화되면 Oracle Pro\*C인 것처럼 동작하려고 시도합니다.

구체적으로 이 모드는 `ecpg`를 세 가지 방식으로 변경합니다.

-   문자열 타입을 받는 문자 배열을 지정된 길이까지 후행 공백으로 채웁니다

-   이 문자 배열을 0 바이트로 끝내고, 잘림이 발생하면 지시자 변수를 설정합니다

-   문자 배열이 빈 문자열 타입을 받으면 null 지시자를 `-1`로 설정합니다
