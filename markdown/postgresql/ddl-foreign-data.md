<!-- 원문: https://www.postgresql.org/docs/19/ddl-foreign-data.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 5.14. 외부 데이터 {#DDL-FOREIGN-DATA}

PostgreSQL은 SQL/MED 규격의 일부를 구현하여, 일반 SQL 쿼리로 PostgreSQL 외부에 있는 데이터에 접근할 수 있게 합니다. 이런 데이터를 *외부 데이터*(foreign data)라고 합니다. (이 용어를 데이터베이스 안의 제약 조건 유형인 외래 키와 혼동하지 마세요.)

외부 데이터는 *외부 데이터 래퍼*(foreign data wrapper)의 도움을 받아 접근합니다. 외부 데이터 래퍼는 외부 데이터 소스와 통신할 수 있는 라이브러리로, 데이터 소스에 접속하고 데이터를 얻는 세부 사항을 숨깁니다. 일부 외부 데이터 래퍼는 `contrib` 모듈로 제공됩니다. [부록 F](contrib.md)를 참고하세요. 다른 종류의 외부 데이터 래퍼는 서드파티 제품으로 찾을 수 있습니다. 기존의 외부 데이터 래퍼가 모두 필요에 맞지 않는다면 직접 작성할 수 있습니다. [58장](https://www.postgresql.org/docs/19/fdwhandler.html)을 참고하세요.

외부 데이터에 접근하려면 *외부 서버(foreign server)* 객체를 생성해야 합니다. 이 객체는 지원하는 외부 데이터 래퍼가 사용하는 옵션 집합에 따라 특정 외부 데이터 소스에 접속하는 방법을 정의합니다. 그런 다음 원격 데이터의 구조를 정의하는 *외부 테이블*(foreign table)을 하나 이상 생성해야 합니다. 외부 테이블은 쿼리에서 일반 테이블처럼 사용할 수 있지만, PostgreSQL 서버에 저장 공간이 없습니다. 외부 테이블을 사용할 때마다 PostgreSQL은 외부 데이터 래퍼에 외부 소스에서 데이터를 가져오도록 요청하거나, 갱신 명령의 경우 외부 소스로 데이터를 전송하도록 요청합니다.

원격 데이터에 접근하려면 외부 데이터 소스에 인증해야 할 수 있습니다. 이 정보는 현재 PostgreSQL 역할에 따라 사용자 이름과 비밀번호 같은 추가 데이터를 제공할 수 있는 *사용자 매핑*(user mapping)으로 제공할 수 있습니다.

추가 정보는 [CREATE FOREIGN DATA WRAPPER](sql-createforeigndatawrapper.md), [CREATE SERVER](sql-createserver.md), [CREATE USER MAPPING](sql-createusermapping.md), [CREATE FOREIGN TABLE](sql-createforeigntable.md), [IMPORT FOREIGN SCHEMA](sql-importforeignschema.md)를 참고하세요.
