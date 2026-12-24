<!-- 원문: https://www.postgresql.org/docs/19/sql-syntax.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 4장. SQL 구문 {#SQL-SYNTAX}

이 장에서는 SQL의 구문을 설명합니다. SQL 명령을 적용하여 데이터를 정의하고 수정하는 방법을 자세히 다루는 이후 장을 이해하기 위한 토대가 됩니다.

이 장에는 SQL 데이터베이스마다 일관되지 않게 구현되었거나 PostgreSQL에만 해당하는 여러 규칙과 개념이 들어 있으므로, 이미 SQL에 익숙한 사용자도 주의 깊게 읽기를 권합니다.

**목차**

-   [4.1. 어휘 구조](sql-syntax-lexical.md)
    -   [4.1.1. 식별자와 키워드](sql-syntax-lexical.md#SQL-SYNTAX-IDENTIFIERS)
    -   [4.1.2. 상수](sql-syntax-lexical.md#SQL-SYNTAX-CONSTANTS)
    -   [4.1.3. 연산자](sql-syntax-lexical.md#SQL-SYNTAX-OPERATORS)
    -   [4.1.4. 특수 문자](sql-syntax-lexical.md#SQL-SYNTAX-SPECIAL-CHARS)
    -   [4.1.5. 주석](sql-syntax-lexical.md#SQL-SYNTAX-COMMENTS)
    -   [4.1.6. 연산자 우선순위](sql-syntax-lexical.md#SQL-PRECEDENCE)
-   [4.2. 값 표현식](sql-expressions.md)
    -   [4.2.1. 열 참조](sql-expressions.md#SQL-EXPRESSIONS-COLUMN-REFS)
    -   [4.2.2. 위치 매개변수](sql-expressions.md#SQL-EXPRESSIONS-PARAMETERS-POSITIONAL)
    -   [4.2.3. 첨자](sql-expressions.md#SQL-EXPRESSIONS-SUBSCRIPTS)
    -   [4.2.4. 필드 선택](sql-expressions.md#FIELD-SELECTION)
    -   [4.2.5. 연산자 호출](sql-expressions.md#SQL-EXPRESSIONS-OPERATOR-CALLS)
    -   [4.2.6. 함수 호출](sql-expressions.md#SQL-EXPRESSIONS-FUNCTION-CALLS)
    -   [4.2.7. 집계 표현식](sql-expressions.md#SYNTAX-AGGREGATES)
    -   [4.2.8. 윈도 함수 호출](sql-expressions.md#SYNTAX-WINDOW-FUNCTIONS)
    -   [4.2.9. 타입 캐스트](sql-expressions.md#SQL-SYNTAX-TYPE-CASTS)
    -   [4.2.10. 콜레이션 표현식](sql-expressions.md#SQL-SYNTAX-COLLATE-EXPRS)
    -   [4.2.11. 스칼라 서브쿼리](sql-expressions.md#SQL-SYNTAX-SCALAR-SUBQUERIES)
    -   [4.2.12. 배열 생성자](sql-expressions.md#SQL-SYNTAX-ARRAY-CONSTRUCTORS)
    -   [4.2.13. 행 생성자](sql-expressions.md#SQL-SYNTAX-ROW-CONSTRUCTORS)
    -   [4.2.14. 표현식 평가 규칙](sql-expressions.md#SYNTAX-EXPRESS-EVAL)
-   [4.3. 함수 호출하기](sql-syntax-calling-funcs.md)
    -   [4.3.1. 위치 표기법 사용하기](sql-syntax-calling-funcs.md#SQL-SYNTAX-CALLING-FUNCS-POSITIONAL)
    -   [4.3.2. 이름 표기법 사용하기](sql-syntax-calling-funcs.md#SQL-SYNTAX-CALLING-FUNCS-NAMED)
    -   [4.3.3. 혼합 표기법 사용하기](sql-syntax-calling-funcs.md#SQL-SYNTAX-CALLING-FUNCS-MIXED)
