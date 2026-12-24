<!-- 원문: https://www.postgresql.org/docs/19/functions.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9장. 함수와 연산자 {#FUNCTIONS}

PostgreSQL은 내장 데이터 타입을 위한 많은 함수와 연산자를 제공합니다. 이 장에서는 대부분의 함수와 연산자를 설명하며, 그 밖의 특수 목적 함수는 매뉴얼의 관련 절에 나옵니다. 사용자는 [V부](server-programming.md)에서 설명하는 것처럼 자신만의 함수와 연산자를 정의할 수도 있습니다. psql 명령 `\df`와 `\do`를 사용하여 각각 사용 가능한 모든 함수와 연산자를 나열할 수 있습니다.

이 장 전체에서 함수나 연산자의 인수와 결과 데이터 타입을 설명하는 데 사용하는 표기는 다음과 같습니다.

```text
repeat ( text, integer ) → text
```

이는 함수 `repeat`가 text 인수 하나와 integer 인수 하나를 받아 text 타입의 결과를 반환한다는 뜻입니다. 오른쪽 화살표는 다음과 같이 예제의 결과를 나타내는 데에도 사용합니다.

```text
repeat('Pg', 4) → PgPgPgPg
```

이식성이 중요하다면, 이 장에서 설명하는 대부분의 함수와 연산자는 가장 단순한 산술 및 비교 연산자와 명시적으로 표시된 일부 함수를 제외하고 SQL 표준에 지정되어 있지 않다는 점에 유의하세요. 이러한 확장 기능 가운데 일부는 다른 SQL 데이터베이스 관리 시스템에도 있으며, 많은 경우 이 기능은 여러 구현 사이에서 호환되고 일관됩니다.

**목차**

-   [9.1. 논리 연산자](functions-logical.md)
-   [9.2. 비교 함수와 연산자](functions-comparison.md)
-   [9.3. 수학 함수와 연산자](functions-math.md)
-   [9.4. 문자열 함수와 연산자](functions-string.md)
    -   [9.4.1. `format`](functions-string.md#FUNCTIONS-STRING-FORMAT)
-   [9.5. 이진 문자열 함수와 연산자](functions-binarystring.md)
-   [9.6. 비트 문자열 함수와 연산자](functions-bitstring.md)
-   [9.7. 패턴 매칭](functions-matching.md)
    -   [9.7.1. `LIKE`](functions-matching.md#FUNCTIONS-LIKE)
    -   [9.7.2. `SIMILAR TO` 정규 표현식](functions-matching.md#FUNCTIONS-SIMILARTO-REGEXP)
    -   [9.7.3. POSIX 정규 표현식](functions-matching.md#FUNCTIONS-POSIX-REGEXP)
-   [9.8. 데이터 타입 서식 지정 함수](functions-formatting.md)
-   [9.9. 날짜/시간 함수와 연산자](functions-datetime.md)
    -   [9.9.1. `EXTRACT`, `date_part`](functions-datetime.md#FUNCTIONS-DATETIME-EXTRACT)
    -   [9.9.2. `date_trunc`](functions-datetime.md#FUNCTIONS-DATETIME-TRUNC)
    -   [9.9.3. `date_bin`](functions-datetime.md#FUNCTIONS-DATETIME-BIN)
    -   [9.9.4. `AT TIME ZONE`과 `AT LOCAL`](functions-datetime.md#FUNCTIONS-DATETIME-ZONECONVERT)
    -   [9.9.5. 현재 날짜/시간](functions-datetime.md#FUNCTIONS-DATETIME-CURRENT)
    -   [9.9.6. 실행 지연](functions-datetime.md#FUNCTIONS-DATETIME-DELAY)
-   [9.10. 열거형 지원 함수](functions-enum.md)
-   [9.11. 기하 함수와 연산자](functions-geometry.md)
-   [9.12. 네트워크 주소 함수와 연산자](functions-net.md)
-   [9.13. 텍스트 검색 함수와 연산자](functions-textsearch.md)
-   [9.14. TID 함수](functions-tid.md)
-   [9.15. UUID 함수](functions-uuid.md)
-   [9.16. XML 함수](functions-xml.md)
    -   [9.16.1. XML 내용 생성](functions-xml.md#FUNCTIONS-PRODUCING-XML)
    -   [9.16.2. XML 술어](functions-xml.md#FUNCTIONS-XML-PREDICATES)
    -   [9.16.3. XML 처리](functions-xml.md#FUNCTIONS-XML-PROCESSING)
    -   [9.16.4. 테이블을 XML로 매핑](functions-xml.md#FUNCTIONS-XML-MAPPING)
-   [9.17. JSON 함수와 연산자](functions-json.md)
    -   [9.17.1. JSON 데이터 처리 및 생성](functions-json.md#FUNCTIONS-JSON-PROCESSING)
    -   [9.17.2. SQL/JSON 경로 언어](functions-json.md#FUNCTIONS-SQLJSON-PATH)
    -   [9.17.3. SQL/JSON 쿼리 함수](functions-json.md#SQLJSON-QUERY-FUNCTIONS)
    -   [9.17.4. JSON_TABLE](functions-json.md#FUNCTIONS-SQLJSON-TABLE)
-   [9.18. 시퀀스 조작 함수](functions-sequence.md)
-   [9.19. 조건 표현식](functions-conditional.md)
    -   [9.19.1. `CASE`](functions-conditional.md#FUNCTIONS-CASE)
    -   [9.19.2. `COALESCE`](functions-conditional.md#FUNCTIONS-COALESCE-NVL-IFNULL)
    -   [9.19.3. `NULLIF`](functions-conditional.md#FUNCTIONS-NULLIF)
    -   [9.19.4. `GREATEST`와 `LEAST`](functions-conditional.md#FUNCTIONS-GREATEST-LEAST)
-   [9.20. 배열 함수와 연산자](functions-array.md)
-   [9.21. 범위/다중 범위 함수와 연산자](functions-range.md)
-   [9.22. 집계 함수](functions-aggregate.md)
-   [9.23. 윈도 함수](functions-window.md)
-   [9.24. 병합 지원 함수](functions-merge-support.md)
-   [9.25. 서브쿼리 표현식](functions-subquery.md)
    -   [9.25.1. `EXISTS`](functions-subquery.md#FUNCTIONS-SUBQUERY-EXISTS)
    -   [9.25.2. `IN`](functions-subquery.md#FUNCTIONS-SUBQUERY-IN)
    -   [9.25.3. `NOT IN`](functions-subquery.md#FUNCTIONS-SUBQUERY-NOTIN)
    -   [9.25.4. `ANY`/`SOME`](functions-subquery.md#FUNCTIONS-SUBQUERY-ANY-SOME)
    -   [9.25.5. `ALL`](functions-subquery.md#FUNCTIONS-SUBQUERY-ALL)
    -   [9.25.6. 단일 행 비교](functions-subquery.md#FUNCTIONS-SUBQUERY-SINGLE-ROW-COMP)
-   [9.26. 행과 배열 비교](functions-comparisons.md)
    -   [9.26.1. `IN`](functions-comparisons.md#FUNCTIONS-COMPARISONS-IN-SCALAR)
    -   [9.26.2. `NOT IN`](functions-comparisons.md#FUNCTIONS-COMPARISONS-NOT-IN)
    -   [9.26.3. `ANY`/`SOME`(배열)](functions-comparisons.md#FUNCTIONS-COMPARISONS-ANY-SOME)
    -   [9.26.4. `ALL`(배열)](functions-comparisons.md#FUNCTIONS-COMPARISONS-ALL)
    -   [9.26.5. 행 생성자 비교](functions-comparisons.md#ROW-WISE-COMPARISON)
    -   [9.26.6. 복합 타입 비교](functions-comparisons.md#COMPOSITE-TYPE-COMPARISON)
-   [9.27. 집합 반환 함수](functions-srf.md)
-   [9.28. 시스템 정보 함수와 연산자](functions-info.md)
    -   [9.28.1. 세션 정보 함수](functions-info.md#FUNCTIONS-INFO-SESSION)
    -   [9.28.2. 접근 권한 조회 함수](functions-info.md#FUNCTIONS-INFO-ACCESS)
    -   [9.28.3. 스키마 가시성 조회 함수](functions-info.md#FUNCTIONS-INFO-SCHEMA)
    -   [9.28.4. 시스템 카탈로그 정보 함수](functions-info.md#FUNCTIONS-INFO-CATALOG)
    -   [9.28.5. 객체 정보 및 주소 지정 함수](functions-info.md#FUNCTIONS-INFO-OBJECT)
    -   [9.28.6. 주석 정보 함수](functions-info.md#FUNCTIONS-INFO-COMMENT)
    -   [9.28.7. 데이터 유효성 검사 함수](functions-info.md#FUNCTIONS-INFO-VALIDITY)
    -   [9.28.8. 트랜잭션 ID 및 스냅숏 정보 함수](functions-info.md#FUNCTIONS-INFO-SNAPSHOT)
    -   [9.28.9. 커밋된 트랜잭션 정보 함수](functions-info.md#FUNCTIONS-INFO-COMMIT-TIMESTAMP)
    -   [9.28.10. 제어 데이터 함수](functions-info.md#FUNCTIONS-INFO-CONTROLDATA)
    -   [9.28.11. 버전 정보 함수](functions-info.md#FUNCTIONS-INFO-VERSION)
    -   [9.28.12. WAL 요약 정보 함수](functions-info.md#FUNCTIONS-INFO-WAL-SUMMARY)
-   [9.29. 시스템 관리 함수](functions-admin.md)
    -   [9.29.1. 구성 설정 함수](functions-admin.md#FUNCTIONS-ADMIN-SET)
    -   [9.29.2. 서버 시그널 함수](functions-admin.md#FUNCTIONS-ADMIN-SIGNAL)
    -   [9.29.3. 백업 제어 함수](functions-admin.md#FUNCTIONS-ADMIN-BACKUP)
    -   [9.29.4. 복구 제어 함수](functions-admin.md#FUNCTIONS-RECOVERY-CONTROL)
    -   [9.29.5. 스냅숏 동기화 함수](functions-admin.md#FUNCTIONS-SNAPSHOT-SYNCHRONIZATION)
    -   [9.29.6. 복제 관리 함수](functions-admin.md#FUNCTIONS-REPLICATION)
    -   [9.29.7. 데이터베이스 객체 관리 함수](functions-admin.md#FUNCTIONS-ADMIN-DBOBJECT)
    -   [9.29.8. 인덱스 유지 관리 함수](functions-admin.md#FUNCTIONS-ADMIN-INDEX)
    -   [9.29.9. 일반 파일 접근 함수](functions-admin.md#FUNCTIONS-ADMIN-GENFILE)
    -   [9.29.10. 권고 잠금 함수](functions-admin.md#FUNCTIONS-ADVISORY-LOCKS)
-   [9.30. 트리거 함수](functions-trigger.md)
-   [9.31. 이벤트 트리거 함수](functions-event-triggers.md)
    -   [9.31.1. 명령 종료 시 변경 사항 캡처](functions-event-triggers.md#PG-EVENT-TRIGGER-DDL-COMMAND-END-FUNCTIONS)
    -   [9.31.2. DDL 명령으로 삭제된 객체 처리](functions-event-triggers.md#PG-EVENT-TRIGGER-SQL-DROP-FUNCTIONS)
    -   [9.31.3. 테이블 재작성 이벤트 처리](functions-event-triggers.md#PG-EVENT-TRIGGER-TABLE-REWRITE-FUNCTIONS)
-   [9.32. 통계 정보 함수](functions-statistics.md)
    -   [9.32.1. MCV 목록 검사](functions-statistics.md#FUNCTIONS-STATISTICS-MCV)
