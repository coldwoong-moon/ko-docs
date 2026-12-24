<!-- 원문: https://www.postgresql.org/docs/19/typeconv.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 10장. 타입 변환 {#TYPECONV}

SQL 문에서는 의도하든 의도하지 않든 같은 표현식에 서로 다른 데이터 타입을 섞어 써야 할 수 있습니다. PostgreSQL은 여러 타입이 섞인 표현식을 평가하는 폭넓은 기능을 갖추고 있습니다.

많은 경우 사용자는 타입 변환 메커니즘의 세부 사항을 이해할 필요가 없습니다. 하지만 PostgreSQL이 수행하는 암시적 변환은 쿼리 결과에 영향을 줄 수 있습니다. 필요하면 *명시적* 타입 변환을 사용하여 결과를 조정할 수 있습니다.

이 장에서는 PostgreSQL의 타입 변환 메커니즘과 규칙을 소개합니다. 특정 데이터 타입과 허용되는 함수 및 연산자에 관한 자세한 정보는 [8장](datatype.md)과 [9장](functions.md)의 관련 절을 참고하세요.

**목차**

-   [10.1. 개요](typeconv-overview.md)
-   [10.2. 연산자](typeconv-oper.md)
-   [10.3. 함수](typeconv-func.md)
-   [10.4. 값 저장](typeconv-query.md)
-   [10.5. `UNION`, `CASE` 및 관련 구문](typeconv-union-case.md)
-   [10.6. `SELECT` 출력 열](typeconv-select.md)
