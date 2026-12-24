<!-- 원문: https://www.postgresql.org/docs/19/sql-dropforeigndatawrapper.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP FOREIGN DATA WRAPPER {#SQL-DROPFOREIGNDATAWRAPPER}

DROP FOREIGN DATA WRAPPER: 외부 데이터 래퍼를 제거합니다

## 개요

```text
DROP FOREIGN DATA WRAPPER [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP FOREIGN DATA WRAPPER`는 기존 외부 데이터 래퍼를 제거합니다. 이 명령을 실행하려면 현재 사용자가 외부 데이터 래퍼의 소유자여야 합니다.

## 매개변수

`IF EXISTS`
:   외부 데이터 래퍼가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 외부 데이터 래퍼의 이름입니다.

`CASCADE`
:   외부 데이터 래퍼에 의존하는 객체(예: 외부 테이블과 외부 서버)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 외부 데이터 래퍼의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

외부 데이터 래퍼 `dbi`를 삭제하려면 다음과 같이 합니다.

```sql
DROP FOREIGN DATA WRAPPER dbi;
```

## 호환성

`DROP FOREIGN DATA WRAPPER`는 ISO/IEC 9075-9(SQL/MED)를 따릅니다. `IF EXISTS` 절은 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE FOREIGN DATA WRAPPER](sql-createforeigndatawrapper.md)
-   [ALTER FOREIGN DATA WRAPPER](sql-alterforeigndatawrapper.md)
