<!-- 원문: https://www.postgresql.org/docs/19/ecpg.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 34장. ECPG: C에 내장된 SQL {#ECPG}

이 장에서는 PostgreSQL용 임베디드 SQL 패키지를 설명합니다. 이 패키지는 Linus Tolke([linus@epact.se](mailto:linus@epact.se))와 Michael Meskes([meskes@postgresql.org](mailto:meskes@postgresql.org))가 작성했습니다. 원래는 C에서 동작하도록 작성되었습니다. C++에서도 동작하지만 아직 모든 C++ 구성 요소를 인식하지는 못합니다.

이 문서는 상당히 불완전합니다. 하지만 이 인터페이스는 표준화되어 있으므로, SQL에 관한 많은 자료에서 추가 정보를 찾을 수 있습니다.

**목차**

-   [34.1. 개념](ecpg-concept.md)
-   [34.2. 데이터베이스 접속 관리](ecpg-connect.md)
    -   [34.2.1. 데이터베이스 서버에 연결하기](ecpg-connect.md#ECPG-CONNECTING)
    -   [34.2.2. 연결 선택하기](ecpg-connect.md#ECPG-SET-CONNECTION)
    -   [34.2.3. 연결 닫기](ecpg-connect.md#ECPG-DISCONNECT)
-   [34.3. SQL 명령 실행하기](ecpg-commands.md)
    -   [34.3.1. SQL 문 실행하기](ecpg-commands.md#ECPG-EXECUTING)
    -   [34.3.2. 커서 사용](ecpg-commands.md#ECPG-CURSORS)
    -   [34.3.3. 트랜잭션 관리하기](ecpg-commands.md#ECPG-TRANSACTIONS)
    -   [34.3.4. 준비된 문](ecpg-commands.md#ECPG-PREPARED)
-   [34.4. 호스트 변수 사용하기](https://www.postgresql.org/docs/19/ecpg-variables.html)
    -   [34.4.1. 개요](https://www.postgresql.org/docs/19/ecpg-variables.html#ECPG-VARIABLES-OVERVIEW)
    -   [34.4.2. 선언 섹션](https://www.postgresql.org/docs/19/ecpg-variables.html#ECPG-DECLARE-SECTIONS)
    -   [34.4.3. 쿼리 결과 가져오기](https://www.postgresql.org/docs/19/ecpg-variables.html#ECPG-RETRIEVING)
    -   [34.4.4. 타입 매핑](https://www.postgresql.org/docs/19/ecpg-variables.html#ECPG-VARIABLES-TYPE-MAPPING)
    -   [34.4.5. 비기본 SQL 데이터 타입 다루기](https://www.postgresql.org/docs/19/ecpg-variables.html#ECPG-VARIABLES-NONPRIMITIVE-SQL)
    -   [34.4.6. 지시자](https://www.postgresql.org/docs/19/ecpg-variables.html#ECPG-INDICATORS)
-   [34.5. 동적 SQL](ecpg-dynamic.md)
    -   [34.5.1. 결과 집합이 없는 문 실행하기](ecpg-dynamic.md#ECPG-DYNAMIC-WITHOUT-RESULT)
    -   [34.5.2. 입력 매개변수가 있는 문 실행하기](ecpg-dynamic.md#ECPG-DYNAMIC-INPUT)
    -   [34.5.3. 결과 집합이 있는 문 실행하기](ecpg-dynamic.md#ECPG-DYNAMIC-WITH-RESULT)
-   [34.6. pgtypes 라이브러리](https://www.postgresql.org/docs/19/ecpg-pgtypes.html)
    -   [34.6.1. 문자열](https://www.postgresql.org/docs/19/ecpg-pgtypes.html#ECPG-PGTYPES-CSTRINGS)
    -   [34.6.2. numeric 타입](https://www.postgresql.org/docs/19/ecpg-pgtypes.html#ECPG-PGTYPES-NUMERIC)
    -   [34.6.3. date 타입](https://www.postgresql.org/docs/19/ecpg-pgtypes.html#ECPG-PGTYPES-DATE)
    -   [34.6.4. timestamp 타입](https://www.postgresql.org/docs/19/ecpg-pgtypes.html#ECPG-PGTYPES-TIMESTAMP)
    -   [34.6.5. interval 타입](https://www.postgresql.org/docs/19/ecpg-pgtypes.html#ECPG-PGTYPES-INTERVAL)
    -   [34.6.6. decimal 타입](https://www.postgresql.org/docs/19/ecpg-pgtypes.html#ECPG-PGTYPES-DECIMAL)
    -   [34.6.7. pgtypeslib의 errno 값](https://www.postgresql.org/docs/19/ecpg-pgtypes.html#ECPG-PGTYPES-ERRNO)
    -   [34.6.8. pgtypeslib의 특수 상수](https://www.postgresql.org/docs/19/ecpg-pgtypes.html#ECPG-PGTYPES-CONSTANTS)
-   [34.7. 디스크립터 영역 사용하기](ecpg-descriptors.md)
    -   [34.7.1. 이름 있는 SQL 디스크립터 영역](ecpg-descriptors.md#ECPG-NAMED-DESCRIPTORS)
    -   [34.7.2. SQLDA 디스크립터 영역](ecpg-descriptors.md#ECPG-SQLDA-DESCRIPTORS)
-   [34.8. 오류 처리](ecpg-errors.md)
    -   [34.8.1. 콜백 설정하기](ecpg-errors.md#ECPG-WHENEVER)
    -   [34.8.2. sqlca](ecpg-errors.md#ECPG-SQLCA)
    -   [34.8.3. `SQLSTATE`와 `SQLCODE` 비교](ecpg-errors.md#ECPG-SQLSTATE-SQLCODE)
-   [34.9. 전처리기 지시문](ecpg-preproc.md)
    -   [34.9.1. 파일 포함하기](ecpg-preproc.md#ECPG-INCLUDE)
    -   [34.9.2. define과 undef 지시문](ecpg-preproc.md#ECPG-DEFINE)
    -   [34.9.3. ifdef, ifndef, elif, else, endif 지시문](ecpg-preproc.md#ECPG-IFDEF)
-   [34.10. 내장 SQL 프로그램 처리하기](ecpg-process.md)
-   [34.11. 라이브러리 함수](ecpg-library.md)
-   [34.12. 대형 객체](ecpg-lo.md)
-   [34.13. C++ 애플리케이션](ecpg-cpp.md)
    -   [34.13.1. 호스트 변수의 스코프](ecpg-cpp.md#ECPG-CPP-SCOPE)
    -   [34.13.2. 외부 C 모듈을 사용한 C++ 애플리케이션 개발](ecpg-cpp.md#ECPG-CPP-AND-C)
-   [34.14. 내장 SQL 명령](ecpg-sql-commands.md)
    -   [ALLOCATE DESCRIPTOR](ecpg-sql-allocate-descriptor.md): SQL 디스크립터 영역을 할당합니다
    -   [CONNECT](ecpg-sql-connect.md): 데이터베이스 연결을 맺습니다
    -   [DEALLOCATE DESCRIPTOR](ecpg-sql-deallocate-descriptor.md): SQL 디스크립터 영역의 할당을 해제합니다
    -   [DECLARE](ecpg-sql-declare.md): 커서를 정의합니다
    -   [DECLARE STATEMENT](ecpg-sql-declare-statement.md): SQL 문 식별자를 선언합니다
    -   [DESCRIBE](ecpg-sql-describe.md): 준비된 문이나 결과 집합에 대한 정보를 얻습니다
    -   [DISCONNECT](ecpg-sql-disconnect.md): 데이터베이스 연결을 종료합니다
    -   [EXECUTE IMMEDIATE](ecpg-sql-execute-immediate.md): 문을 동적으로 준비하고 실행합니다
    -   [GET DESCRIPTOR](ecpg-sql-get-descriptor.md): SQL 디스크립터 영역에서 정보를 가져옵니다
    -   [OPEN](ecpg-sql-open.md): 동적 커서를 엽니다
    -   [PREPARE](ecpg-sql-prepare.md): 문의 실행을 준비합니다
    -   [SET AUTOCOMMIT](ecpg-sql-set-autocommit.md): 현재 세션의 자동 커밋 동작을 설정합니다
    -   [SET CONNECTION](ecpg-sql-set-connection.md): 데이터베이스 연결을 선택합니다
    -   [SET DESCRIPTOR](ecpg-sql-set-descriptor.md): SQL 디스크립터 영역에 정보를 설정합니다
    -   [TYPE](ecpg-sql-type.md): 새 데이터 타입을 정의합니다
    -   [VAR](ecpg-sql-var.md): 변수를 정의합니다
    -   [WHENEVER](ecpg-sql-whenever.md): SQL 문이 특정 클래스 조건을 발생시킬 때 수행할 동작을 지정합니다
-   [34.15. Informix 호환 모드](https://www.postgresql.org/docs/19/ecpg-informix-compat.html)
    -   [34.15.1. 추가 타입](https://www.postgresql.org/docs/19/ecpg-informix-compat.html#ECPG-INFORMIX-TYPES)
    -   [34.15.2. 추가되거나 빠진 임베디드 SQL 문](https://www.postgresql.org/docs/19/ecpg-informix-compat.html#ECPG-INFORMIX-STATEMENTS)
    -   [34.15.3. Informix 호환 SQLDA 디스크립터 영역](https://www.postgresql.org/docs/19/ecpg-informix-compat.html#ECPG-INFORMIX-SQLDA)
    -   [34.15.4. 추가 함수](https://www.postgresql.org/docs/19/ecpg-informix-compat.html#ECPG-INFORMIX-FUNCTIONS)
    -   [34.15.5. 추가 상수](https://www.postgresql.org/docs/19/ecpg-informix-compat.html#ECPG-INFORMIX-CONSTANTS)
-   [34.16. Oracle 호환 모드](ecpg-oracle-compat.md)
-   [34.17. 내부 구조](ecpg-develop.md)
