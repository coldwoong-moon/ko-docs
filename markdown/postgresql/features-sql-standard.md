<!-- 원문: https://www.postgresql.org/docs/19/features-sql-standard.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# D.1. 지원하는 기능 {#FEATURES-SQL-STANDARD}

| 식별자 | Core 여부 | 설명 | 설명 |
| --- | --- | --- | --- |
| B012 |  | 임베디드 C |  |
| B021 |  | 직접 SQL |  |
| B128 |  | 루틴 언어 SQL |  |
| E011 | Core | 숫자 데이터 타입 |  |
| E011-01 | Core | INTEGER 및 SMALLINT 데이터 타입 |  |
| E011-02 | Core | REAL, DOUBLE PRECISION, FLOAT 데이터 타입 |  |
| E011-03 | Core | DECIMAL 및 NUMERIC 데이터 타입 |  |
| E011-04 | Core | 산술 연산자 |  |
| E011-05 | Core | 숫자 비교 |  |
| E011-06 | Core | 숫자 데이터 타입 사이의 암시적 캐스팅 |  |
| E021 | Core | 문자 데이터 타입 |  |
| E021-01 | Core | CHARACTER 데이터 타입 |  |
| E021-02 | Core | CHARACTER VARYING 데이터 타입 |  |
| E021-03 | Core | 문자 리터럴 |  |
| E021-04 | Core | CHARACTER_LENGTH 함수 | 세기 전에 CHARACTER 값의 후행 공백을 제거함 |
| E021-05 | Core | OCTET_LENGTH 함수 |  |
| E021-06 | Core | SUBSTRING 함수 |  |
| E021-07 | Core | 문자 연결 |  |
| E021-08 | Core | UPPER 및 LOWER 함수 |  |
| E021-09 | Core | TRIM 함수 |  |
| E021-10 | Core | 문자열 타입 사이의 암시적 캐스팅 |  |
| E021-11 | Core | POSITION 함수 |  |
| E021-12 | Core | 문자 비교 |  |
| E031 | Core | 식별자 |  |
| E031-01 | Core | 구분된 식별자 |  |
| E031-02 | Core | 소문자 식별자 |  |
| E031-03 | Core | 후행 밑줄 |  |
| E051 | Core | 기본 쿼리 지정 |  |
| E051-01 | Core | SELECT DISTINCT |  |
| E051-02 | Core | GROUP BY 절 |  |
| E051-04 | Core | GROUP BY에 &lt;select list>에 없는 열을 포함할 수 있음 |  |
| E051-05 | Core | 선택 목록 항목의 이름을 바꿀 수 있음 |  |
| E051-06 | Core | HAVING 절 |  |
| E051-07 | Core | 선택 목록의 한정된 \* |  |
| E051-08 | Core | FROM 절의 상관 이름 |  |
| E051-09 | Core | FROM 절에서 열 이름 바꾸기 |  |
| E061 | Core | 기본 술어와 검색 조건 |  |
| E061-01 | Core | 비교 술어 |  |
| E061-02 | Core | BETWEEN 술어 |  |
| E061-03 | Core | 값 목록을 사용하는 IN 술어 |  |
| E061-04 | Core | LIKE 술어 |  |
| E061-05 | Core | LIKE 술어 ESCAPE 절 |  |
| E061-06 | Core | NULL 술어 |  |
| E061-07 | Core | 한정 비교 술어 |  |
| E061-08 | Core | EXISTS 술어 |  |
| E061-09 | Core | 비교 술어의 서브쿼리 |  |
| E061-11 | Core | IN 술어의 서브쿼리 |  |
| E061-12 | Core | 한정 비교 술어의 서브쿼리 |  |
| E061-13 | Core | 상관 서브쿼리 |  |
| E061-14 | Core | 검색 조건 |  |
| E071 | Core | 기본 쿼리 표현식 |  |
| E071-01 | Core | UNION DISTINCT 테이블 연산자 |  |
| E071-02 | Core | UNION ALL 테이블 연산자 |  |
| E071-03 | Core | EXCEPT DISTINCT 테이블 연산자 |  |
| E071-05 | Core | 테이블 연산자로 결합하는 열의 데이터 타입이 정확히 같을 필요 없음 |  |
| E071-06 | Core | 서브쿼리의 테이블 연산자 |  |
| E081 | Core | 기본 권한 |  |
| E081-01 | Core | SELECT 권한 |  |
| E081-02 | Core | DELETE 권한 |  |
| E081-03 | Core | 테이블 수준의 INSERT 권한 |  |
| E081-04 | Core | 테이블 수준의 UPDATE 권한 |  |
| E081-05 | Core | 열 수준의 UPDATE 권한 |  |
| E081-06 | Core | 테이블 수준의 REFERENCES 권한 |  |
| E081-07 | Core | 열 수준의 REFERENCES 권한 |  |
| E081-08 | Core | WITH GRANT OPTION |  |
| E081-09 | Core | USAGE 권한 |  |
| E081-10 | Core | EXECUTE 권한 |  |
| E091 | Core | 집합 함수 |  |
| E091-01 | Core | AVG |  |
| E091-02 | Core | COUNT |  |
| E091-03 | Core | MAX |  |
| E091-04 | Core | MIN |  |
| E091-05 | Core | SUM |  |
| E091-06 | Core | ALL 한정자 |  |
| E091-07 | Core | DISTINCT 한정자 |  |
| E101 | Core | 기본 데이터 조작 |  |
| E101-01 | Core | INSERT 문 |  |
| E101-03 | Core | 검색된 UPDATE 문 |  |
| E101-04 | Core | 검색된 DELETE 문 |  |
| E111 | Core | 단일 행 SELECT 문 |  |
| E121 | Core | 기본 커서 지원 |  |
| E121-01 | Core | DECLARE CURSOR |  |
| E121-02 | Core | ORDER BY 열이 선택 목록에 있을 필요 없음 |  |
| E121-03 | Core | ORDER BY 절의 값 표현식 |  |
| E121-04 | Core | OPEN 문 |  |
| E121-06 | Core | 위치 지정 UPDATE 문 |  |
| E121-07 | Core | 위치 지정 DELETE 문 |  |
| E121-08 | Core | CLOSE 문 |  |
| E121-10 | Core | FETCH 문의 암시적 NEXT |  |
| E121-17 | Core | WITH HOLD 커서 |  |
| E131 | Core | null 값 지원(값 대신 null) |  |
| E141 | Core | 기본 무결성 제약 조건 |  |
| E141-01 | Core | NOT NULL 제약 조건 |  |
| E141-02 | Core | NOT NULL 열의 UNIQUE 제약 조건 |  |
| E141-03 | Core | PRIMARY KEY 제약 조건 |  |
| E141-04 | Core | 참조 삭제 동작과 참조 업데이트 동작 모두의 기본값이 NO ACTION인 기본 FOREIGN KEY 제약 조건 |  |
| E141-06 | Core | CHECK 제약 조건 |  |
| E141-07 | Core | 열 기본값 |  |
| E141-08 | Core | PRIMARY KEY에 대해 추론되는 NOT NULL |  |
| E141-10 | Core | 외래 키의 이름을 어떤 순서로든 지정할 수 있음 |  |
| E151 | Core | 트랜잭션 지원 |  |
| E151-01 | Core | COMMIT 문 |  |
| E151-02 | Core | ROLLBACK 문 |  |
| E152 | Core | 기본 SET TRANSACTION 문 |  |
| E152-01 | Core | SET TRANSACTION 문: ISOLATION LEVEL SERIALIZABLE 절 |  |
| E152-02 | Core | SET TRANSACTION 문: READ ONLY 및 READ WRITE 절 |  |
| E153 | Core | 서브쿼리가 있는 업데이트 가능한 쿼리 |  |
| E161 | Core | 앞에 이중 빼기 기호를 사용하는 SQL 주석 |  |
| E171 | Core | SQLSTATE 지원 |  |
| E182 | Core | 호스트 언어 바인딩 |  |
| F021 | Core | 기본 정보 스키마 |  |
| F021-01 | Core | COLUMNS 뷰 |  |
| F021-02 | Core | TABLES 뷰 |  |
| F021-03 | Core | VIEWS 뷰 |  |
| F021-04 | Core | TABLE_CONSTRAINTS 뷰 |  |
| F021-05 | Core | REFERENTIAL_CONSTRAINTS 뷰 |  |
| F021-06 | Core | CHECK_CONSTRAINTS 뷰 |  |
| F031 | Core | 기본 스키마 조작 |  |
| F031-01 | Core | 영구 기본 테이블을 만드는 CREATE TABLE 문 |  |
| F031-02 | Core | CREATE VIEW 문 |  |
| F031-03 | Core | GRANT 문 |  |
| F031-04 | Core | ALTER TABLE 문: ADD COLUMN 절 |  |
| F031-13 | Core | DROP TABLE 문: RESTRICT 절 |  |
| F031-16 | Core | DROP VIEW 문: RESTRICT 절 |  |
| F031-19 | Core | REVOKE 문: RESTRICT 절 |  |
| F032 |  | CASCADE 삭제 동작 |  |
| F033 |  | ALTER TABLE 문: DROP COLUMN 절 |  |
| F034 |  | 확장 REVOKE 문 |  |
| F035 |  | CASCADE를 사용하는 REVOKE |  |
| F036 |  | 소유자가 아닌 사용자가 수행하는 REVOKE 문 |  |
| F037 |  | REVOKE 문: GRANT OPTION FOR 절 |  |
| F038 |  | WITH GRANT OPTION 권한의 REVOKE |  |
| F041 | Core | 기본 조인 테이블 |  |
| F041-01 | Core | 내부 조인(INNER 키워드가 반드시 있는 것은 아님) |  |
| F041-02 | Core | INNER 키워드 |  |
| F041-03 | Core | LEFT OUTER JOIN |  |
| F041-04 | Core | RIGHT OUTER JOIN |  |
| F041-05 | Core | 외부 조인을 중첩할 수 있음 |  |
| F041-07 | Core | 왼쪽 또는 오른쪽 외부 조인의 안쪽 테이블을 내부 조인에도 사용할 수 있음 |  |
| F041-08 | Core | (=뿐만 아니라) 모든 비교 연산자가 지원됨 |  |
| F051 | Core | 기본 날짜와 시간 |  |
| F051-01 | Core | DATE 데이터 타입(DATE 리터럴 지원 포함) |  |
| F051-02 | Core | 소수 초 정밀도가 최소 0인 TIME 데이터 타입(TIME 리터럴 지원 포함) |  |
| F051-03 | Core | 소수 초 정밀도가 최소 0과 6인 TIMESTAMP 데이터 타입(TIMESTAMP 리터럴 지원 포함) |  |
| F051-04 | Core | DATE, TIME, TIMESTAMP 데이터 타입에 대한 비교 술어 |  |
| F051-05 | Core | 날짜/시간 타입과 문자열 타입 사이의 명시적 CAST |  |
| F051-06 | Core | CURRENT_DATE |  |
| F051-07 | Core | LOCALTIME |  |
| F051-08 | Core | LOCALTIMESTAMP |  |
| F052 |  | 간격과 날짜/시간 산술 연산 |  |
| F053 |  | OVERLAPS 술어 |  |
| F081 | Core | 뷰의 UNION 및 EXCEPT |  |
| F111 |  | SERIALIZABLE이 아닌 격리 수준 |  |
| F112 |  | 격리 수준 READ UNCOMMITTED |  |
| F113 |  | 격리 수준 READ COMMITTED |  |
| F114 |  | 격리 수준 REPEATABLE READ |  |
| F131 | Core | 그룹화된 작업 |  |
| F131-01 | Core | 그룹화된 뷰가 있는 쿼리에서 WHERE, GROUP BY, HAVING 절 지원 |  |
| F131-02 | Core | 그룹화된 뷰가 있는 쿼리에서 여러 테이블 지원 |  |
| F131-03 | Core | 그룹화된 뷰가 있는 쿼리에서 집합 함수 지원 |  |
| F131-04 | Core | GROUP BY 및 HAVING 절과 그룹화된 뷰가 있는 서브쿼리 |  |
| F131-05 | Core | GROUP BY 및 HAVING 절과 그룹화된 뷰가 있는 단일 행 SELECT |  |
| F171 |  | 사용자당 여러 스키마 |  |
| F181 | Core | 다중 모듈 지원 |  |
| F191 |  | 참조 삭제 동작 |  |
| F200 |  | TRUNCATE TABLE 문 |  |
| F201 | Core | CAST 함수 |  |
| F202 |  | TRUNCATE TABLE: 아이덴티티 열 재시작 옵션 |  |
| F221 | Core | 명시적 기본값 |  |
| F222 |  | INSERT 문: DEFAULT VALUES 절 |  |
| F231 |  | 권한 테이블 |  |
| F251 |  | 도메인 지원 |  |
| F261 | Core | CASE 표현식 |  |
| F261-01 | Core | 단순 CASE |  |
| F261-02 | Core | 검색된 CASE |  |
| F261-03 | Core | NULLIF |  |
| F261-04 | Core | COALESCE |  |
| F262 |  | 확장 CASE 표현식 |  |
| F271 |  | 복합 문자 리터럴 |  |
| F281 |  | LIKE 개선 사항 |  |
| F292 |  | UNIQUE의 null 처리 |  |
| F302 |  | INTERSECT 테이블 연산자 |  |
| F303 |  | INTERSECT DISTINCT 테이블 연산자 |  |
| F304 |  | EXCEPT ALL 테이블 연산자 |  |
| F305 |  | INTERSECT ALL 테이블 연산자 |  |
| F311 | Core | 스키마 정의 문 |  |
| F311-01 | Core | CREATE SCHEMA |  |
| F311-02 | Core | 영구 기본 테이블에 대한 CREATE TABLE |  |
| F311-03 | Core | CREATE VIEW |  |
| F311-04 | Core | CREATE VIEW: WITH CHECK OPTION |  |
| F311-05 | Core | GRANT 문 |  |
| F312 |  | MERGE 문 |  |
| F313 |  | 향상된 MERGE 문 |  |
| F314 |  | DELETE 분기가 있는 MERGE 문 |  |
| F321 |  | 사용자 권한 부여 |  |
| F341 |  | 사용 테이블 |  |
| F361 |  | 서브프로그램 지원 |  |
| F381 |  | 확장 스키마 조작 |  |
| F382 |  | 열 데이터 타입 변경 |  |
| F383 |  | 열의 not null 설정 절 |  |
| F384 |  | 아이덴티티 프로퍼티 삭제 절 |  |
| F385 |  | 열 생성 표현식 삭제 절 |  |
| F386 |  | 아이덴티티 열 생성 설정 절 |  |
| F387 |  | ALTER TABLE 문: ALTER COLUMN 절 |  |
| F388 |  | ALTER TABLE 문: ADD/DROP CONSTRAINT 절 |  |
| F391 |  | 긴 식별자 |  |
| F392 |  | 식별자의 유니코드 이스케이프 |  |
| F393 |  | 리터럴의 유니코드 이스케이프 |  |
| F394 |  | 선택적 정규형 지정 |  |
| F401 |  | 확장 조인 테이블 |  |
| F402 |  | LOB, 배열, 멀티셋에 대한 이름 있는 열 조인 |  |
| F404 |  | 공통 열 이름에 대한 범위 변수 |  |
| F405 |  | NATURAL JOIN |  |
| F406 |  | FULL OUTER JOIN |  |
| F407 |  | CROSS JOIN |  |
| F411 |  | 시간대 지정 | 리터럴 해석에 관한 차이가 있음 |
| F421 |  | 국가 문자 |  |
| F431 |  | 읽기 전용 스크롤 가능 커서 |  |
| F432 |  | 명시적 NEXT를 사용하는 FETCH |  |
| F433 |  | FETCH FIRST |  |
| F434 |  | FETCH LAST |  |
| F435 |  | FETCH PRIOR |  |
| F436 |  | FETCH ABSOLUTE |  |
| F437 |  | FETCH RELATIVE |  |
| F438 |  | 스크롤 가능 커서 |  |
| F441 |  | 확장 집합 함수 지원 |  |
| F442 |  | 집합 함수의 혼합 열 참조 |  |
| F471 | Core | 스칼라 서브쿼리 값 |  |
| F481 | Core | 확장된 NULL 술어 |  |
| F491 |  | 제약 조건 관리 |  |
| F492 |  | 선택적 테이블 제약 조건 강제 적용 | not-null 제약 조건 제외 |
| F501 | Core | 기능 및 준수 뷰 |  |
| F501-01 | Core | SQL_FEATURES 뷰 |  |
| F501-02 | Core | SQL_SIZING 뷰 |  |
| F502 |  | 향상된 문서화 테이블 |  |
| F531 |  | 임시 테이블 |  |
| F555 |  | 향상된 초 정밀도 |  |
| F561 |  | 전체 값 표현식 |  |
| F571 |  | 진릿값 검사 |  |
| F591 |  | 파생 테이블 |  |
| F611 |  | 지시자 데이터 타입 |  |
| F641 |  | 행 및 테이블 생성자 |  |
| F651 |  | 카탈로그 이름 한정자 |  |
| F661 |  | 단순 테이블 |  |
| F672 |  | 소급 CHECK 제약 조건 |  |
| F690 |  | 콜레이션 지원 |  |
| F692 |  | 확장 콜레이션 지원 |  |
| F701 |  | 참조 업데이트 동작 |  |
| F711 |  | ALTER 도메인 |  |
| F731 |  | INSERT 열 권한 |  |
| F751 |  | 뷰 CHECK 개선 사항 |  |
| F761 |  | 세션 관리 |  |
| F762 |  | CURRENT_CATALOG |  |
| F763 |  | CURRENT_SCHEMA |  |
| F771 |  | 연결 관리 |  |
| F781 |  | 자기 참조 작업 |  |
| F791 |  | 둔감한(insensitive) 커서 |  |
| F801 |  | 전체 집합 함수 |  |
| F850 |  | 쿼리 표현식의 최상위 ORDER BY |  |
| F851 |  | 서브쿼리의 ORDER BY |  |
| F852 |  | 뷰의 최상위 ORDER BY |  |
| F855 |  | 쿼리 표현식의 중첩된 ORDER BY |  |
| F856 |  | 쿼리 표현식의 중첩된 FETCH FIRST |  |
| F857 |  | 쿼리 표현식의 최상위 FETCH FIRST |  |
| F858 |  | 서브쿼리의 FETCH FIRST |  |
| F859 |  | 뷰의 최상위 FETCH FIRST |  |
| F860 |  | 동적 FETCH FIRST 행 수 |  |
| F861 |  | 쿼리 표현식의 최상위 OFFSET |  |
| F862 |  | 서브쿼리의 OFFSET |  |
| F863 |  | 쿼리 표현식의 중첩된 OFFSET |  |
| F864 |  | 뷰의 최상위 OFFSET |  |
| F865 |  | OFFSET의 동적 오프셋 행 수 |  |
| F867 |  | FETCH FIRST 절: WITH TIES 옵션 |  |
| F868 |  | 그룹화된 테이블의 ORDER BY |  |
| F869 |  | SQL 구현 정보 채우기 |  |
| S071 |  | 함수 및 타입 이름 확인에서의 SQL 경로 |  |
| S090 |  | 최소 배열 지원 |  |
| S092 |  | 사용자 정의 타입의 배열 |  |
| S095 |  | 쿼리에 의한 배열 생성자 |  |
| S096 |  | 선택적 배열 경계 |  |
| S098 |  | ARRAY_AGG |  |
| S099 |  | 배열 표현식 |  |
| S111 |  | 쿼리 표현식의 ONLY |  |
| S201 |  | 배열에 대한 SQL 호출 루틴 |  |
| S203 |  | 배열 매개변수 |  |
| S204 |  | 함수의 결과 타입으로서의 배열 |  |
| S211 |  | 사용자 정의 캐스트 함수 |  |
| S301 |  | 향상된 UNNEST |  |
| S404 |  | TRIM_ARRAY |  |
| T031 |  | BOOLEAN 데이터 타입 |  |
| T054 |  | GREATEST 및 LEAST | null 처리가 다름 |
| T055 |  | 문자열 채우기 함수 |  |
| T056 |  | 다중 문자 TRIM 함수 |  |
| T061 |  | UCS 지원 |  |
| T071 |  | BIGINT 데이터 타입 |  |
| T081 |  | 문자열 타입의 선택적 최대 길이 |  |
| T121 |  | 쿼리 표현식의 WITH(RECURSIVE 제외) |  |
| T122 |  | 서브쿼리의 WITH(RECURSIVE 제외) |  |
| T131 |  | 재귀 쿼리 |  |
| T132 |  | 서브쿼리의 재귀 쿼리 |  |
| T133 |  | 향상된 순환 표시 값 |  |
| T141 |  | SIMILAR 술어 |  |
| T151 |  | DISTINCT 술어 |  |
| T152 |  | 부정을 사용하는 DISTINCT 술어 |  |
| T171 |  | 테이블 정의의 LIKE 절 |  |
| T172 |  | 테이블 정의의 AS 서브쿼리 절 |  |
| T173 |  | 테이블 정의의 확장 LIKE 절 |  |
| T174 |  | 아이덴티티 열 |  |
| T177 |  | 시퀀스 생성기 지원: 단순 재시작 옵션 |  |
| T178 |  | 아이덴티티 열: 단순 재시작 옵션 |  |
| T191 |  | 참조 동작 RESTRICT |  |
| T201 |  | 참조 제약 조건에 대한 비교 가능한 데이터 타입 |  |
| T212 |  | 향상된 트리거 기능 |  |
| T213 |  | INSTEAD OF 트리거 |  |
| T214 |  | BEFORE 트리거 |  |
| T215 |  | AFTER 트리거 |  |
| T216 |  | 트리거가 호출되기 전에 검색 조건이 참이어야 한다고 요구하는 기능 |  |
| T217 |  | TRIGGER 권한 |  |
| T241 |  | START TRANSACTION 문 |  |
| T261 |  | 연쇄 트랜잭션 |  |
| T271 |  | 세이브포인트 |  |
| T281 |  | 열 단위의 SELECT 권한 |  |
| T285 |  | 향상된 파생 열 이름 |  |
| T312 |  | OVERLAY 함수 |  |
| T321-01 | Core | 오버로딩이 없는 사용자 정의 함수 |  |
| T321-02 | Core | 오버로딩이 없는 사용자 정의 저장 프로시저 |  |
| T321-03 | Core | 함수 호출 |  |
| T321-04 | Core | CALL 문 |  |
| T321-05 | Core | RETURN 문 |  |
| T321-06 | Core | ROUTINES 뷰 |  |
| T321-07 | Core | PARAMETERS 뷰 |  |
| T323 |  | 외부 루틴에 대한 명시적 보안 |  |
| T325 |  | 한정된 SQL 매개변수 참조 |  |
| T331 |  | 기본 역할 |  |
| T332 |  | 확장 역할 |  |
| T341 |  | SQL 호출 함수와 SQL 호출 프로시저의 오버로딩 |  |
| T351 |  | 괄호로 묶은 주석 |  |
| T431 |  | 확장 그룹화 기능 |  |
| T432 |  | 중첩되고 연결된 GROUPING SETS |  |
| T433 |  | 다중 인수 GROUPING 함수 |  |
| T434 |  | GROUP BY DISTINCT |  |
| T441 |  | ABS 및 MOD 함수 |  |
| T461 |  | 대칭 BETWEEN 술어 |  |
| T491 |  | LATERAL 파생 테이블 |  |
| T501 |  | 향상된 EXISTS 술어 |  |
| T521 |  | CALL 문의 이름 있는 인수 |  |
| T523 |  | SQL 호출 프로시저의 INOUT 매개변수에 대한 기본값 |  |
| T524 |  | CALL 문이 아닌 루틴 호출의 이름 있는 인수 |  |
| T525 |  | SQL 호출 함수의 매개변수에 대한 기본값 |  |
| T551 |  | 기본 구문의 선택적 키워드 |  |
| T581 |  | 정규 표현식 부분 문자열 함수 |  |
| T591 |  | null일 수 있는 열의 UNIQUE 제약 조건 |  |
| T611 |  | 기초 OLAP 작업 |  |
| T612 |  | 고급 OLAP 작업 |  |
| T613 |  | 샘플링 |  |
| T614 |  | NTILE 함수 |  |
| T615 |  | LEAD 및 LAG 함수 |  |
| T616 |  | LEAD 및 LAG 함수의 null 처리 옵션 |  |
| T617 |  | FIRST_VALUE 및 LAST_VALUE 함수 |  |
| T620 |  | WINDOW 절: GROUPS 옵션 |  |
| T621 |  | 향상된 숫자 함수 |  |
| T622 |  | 삼각 함수 |  |
| T623 |  | 일반 로그 함수 |  |
| T624 |  | 상용 로그 함수 |  |
| T626 |  | ANY_VALUE |  |
| T627 |  | 윈도 프레임이 지정된 COUNT DISTINCT |  |
| T631 | Core | 목록 요소가 하나인 IN 술어 |  |
| T651 |  | SQL 루틴의 SQL 스키마 문 |  |
| T653 |  | 외부 루틴의 SQL 스키마 문 |  |
| T655 |  | 순환 종속 루틴 |  |
| T661 |  | 10진수가 아닌 정수 리터럴 |  |
| T662 |  | 숫자 리터럴의 밑줄 |  |
| T670 |  | 스키마 문과 데이터 문의 혼합 |  |
| T803 |  | 문자열 기반 JSON |  |
| T811 |  | 기본 SQL/JSON 생성자 함수 |  |
| T812 |  | SQL/JSON: JSON_OBJECTAGG |  |
| T813 |  | SQL/JSON: ORDER BY를 사용하는 JSON_ARRAYAGG |  |
| T814 |  | JSON_OBJECT 또는 JSON_OBJECTAGG의 콜론 |  |
| T821 |  | 기본 SQL/JSON 쿼리 연산자 |  |
| T822 |  | SQL/JSON: IS JSON WITH UNIQUE KEYS 술어 |  |
| T823 |  | SQL/JSON: PASSING 절 |  |
| T825 |  | SQL/JSON: ON EMPTY 및 ON ERROR 절 |  |
| T826 |  | ON ERROR 또는 ON EMPTY 절의 일반 값 표현식 |  |
| T827 |  | JSON_TABLE: 형제 NESTED COLUMNS 절 |  |
| T828 |  | JSON_QUERY |  |
| T829 |  | JSON_QUERY: 배열 래퍼 옵션 |  |
| T830 |  | SQL/JSON 생성자 함수에서 고유 키 강제 적용 |  |
| T831 |  | SQL/JSON 경로 언어: strict 모드 |  |
| T832 |  | SQL/JSON 경로 언어: 항목 메서드 |  |
| T833 |  | SQL/JSON 경로 언어: 여러 첨자 |  |
| T834 |  | SQL/JSON 경로 언어: 와일드카드 멤버 접근자 |  |
| T835 |  | SQL/JSON 경로 언어: 필터 표현식 |  |
| T836 |  | SQL/JSON 경로 언어: starts with 술어 |  |
| T837 |  | SQL/JSON 경로 언어: regex_like 술어 |  |
| T840 |  | SQL/JSON 경로 언어의 16진수 정수 리터럴 |  |
| T851 |  | SQL/JSON: 기본 구문의 선택적 키워드 |  |
| T865 |  | SQL/JSON 항목 메서드: bigint() |  |
| T866 |  | SQL/JSON 항목 메서드: boolean() |  |
| T867 |  | SQL/JSON 항목 메서드: date() |  |
| T868 |  | SQL/JSON 항목 메서드: decimal() |  |
| T869 |  | SQL/JSON 항목 메서드: 정밀도와 스케일을 사용하는 decimal() |  |
| T870 |  | SQL/JSON 항목 메서드: integer() |  |
| T871 |  | SQL/JSON 항목 메서드: number() |  |
| T872 |  | SQL/JSON 항목 메서드: string() |  |
| T873 |  | SQL/JSON 항목 메서드: time() |  |
| T874 |  | SQL/JSON 항목 메서드: time_tz() |  |
| T875 |  | SQL/JSON 항목 메서드: 시간 정밀도 |  |
| T876 |  | SQL/JSON 항목 메서드: timestamp() |  |
| T877 |  | SQL/JSON 항목 메서드: timestamp_tz() |  |
| T878 |  | SQL/JSON 항목 메서드: 타임스탬프 정밀도 |  |
| T879 |  | 같음 비교 작업의 JSON | jsonb 사용 |
| T880 |  | 그룹화 작업의 JSON | jsonb 사용 |
| X010 |  | XML 타입 |  |
| X011 |  | XML 타입의 배열 |  |
| X014 |  | XML 타입의 어트리뷰트 |  |
| X016 |  | 영구 XML 값 |  |
| X020 |  | XMLConcat |  |
| X031 |  | XMLElement |  |
| X032 |  | XMLForest |  |
| X034 |  | XMLAgg |  |
| X035 |  | XMLAgg: ORDER BY 옵션 |  |
| X036 |  | XMLComment |  |
| X037 |  | XMLPI |  |
| X038 |  | XMLText | RETURNING을 제외하고 지원됨 |
| X040 |  | 기본 테이블 매핑 |  |
| X041 |  | 기본 테이블 매핑: null은 생략 |  |
| X042 |  | 기본 테이블 매핑: null은 nil로 |  |
| X043 |  | 기본 테이블 매핑: 테이블을 포리스트로 |  |
| X044 |  | 기본 테이블 매핑: 테이블을 요소로 |  |
| X045 |  | 기본 테이블 매핑: 대상 네임스페이스 사용 |  |
| X046 |  | 기본 테이블 매핑: 데이터 매핑 |  |
| X047 |  | 기본 테이블 매핑: 메타데이터 매핑 |  |
| X048 |  | 기본 테이블 매핑: 바이너리 문자열의 base64 인코딩 |  |
| X049 |  | 기본 테이블 매핑: 바이너리 문자열의 16진수 인코딩 |  |
| X050 |  | 고급 테이블 매핑 |  |
| X051 |  | 고급 테이블 매핑: null은 생략 |  |
| X052 |  | 고급 테이블 매핑: null은 nil로 |  |
| X053 |  | 고급 테이블 매핑: 테이블을 포리스트로 |  |
| X054 |  | 고급 테이블 매핑: 테이블을 요소로 |  |
| X055 |  | 고급 테이블 매핑: 대상 네임스페이스 사용 |  |
| X056 |  | 고급 테이블 매핑: 데이터 매핑 |  |
| X057 |  | 고급 테이블 매핑: 메타데이터 매핑 |  |
| X058 |  | 고급 테이블 매핑: 바이너리 문자열의 base64 인코딩 |  |
| X059 |  | 고급 테이블 매핑: 바이너리 문자열의 16진수 인코딩 |  |
| X060 |  | XMLParse: 문자열 입력과 CONTENT 옵션 |  |
| X061 |  | XMLParse: 문자열 입력과 DOCUMENT 옵션 |  |
| X069 |  | XMLSerialize: INDENT |  |
| X070 |  | XMLSerialize: 문자열 직렬화와 CONTENT 옵션 |  |
| X071 |  | XMLSerialize: 문자열 직렬화와 DOCUMENT 옵션 |  |
| X072 |  | XMLSerialize: 문자열 직렬화 |  |
| X090 |  | XML document 술어 |  |
| X120 |  | SQL 루틴의 XML 매개변수 |  |
| X121 |  | 외부 루틴의 XML 매개변수 |  |
| X221 |  | XML 전달 메커니즘 BY VALUE |  |
| X301 |  | XMLTable: 파생 열 목록 옵션 |  |
| X302 |  | XMLTable: 순서 번호 열 옵션 |  |
| X303 |  | XMLTable: 열 기본값 옵션 |  |
| X304 |  | XMLTable: 컨텍스트 항목 전달 | XML DOCUMENT여야 함 |
| X400 |  | 이름과 식별자 매핑 |  |
| X410 |  | 열 데이터 타입 변경: XML 타입 |  |
