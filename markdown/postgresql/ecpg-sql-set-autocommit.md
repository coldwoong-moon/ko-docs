<!-- 원문: https://www.postgresql.org/docs/19/ecpg-sql-set-autocommit.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SET AUTOCOMMIT {#ECPG-SQL-SET-AUTOCOMMIT}

SET AUTOCOMMIT: 현재 세션의 자동 커밋 동작을 설정합니다

## 개요

```text
SET AUTOCOMMIT { = | TO } { ON | OFF }
```

## 설명

`SET AUTOCOMMIT`은 현재 데이터베이스 세션의 자동 커밋 동작을 설정합니다. 기본적으로 임베디드 SQL 프로그램은 자동 커밋 모드가 *아니므로*, 원할 때 `COMMIT`을 명시적으로 실행해야 합니다. 이 명령은 세션을 각 개별 문이 암시적으로 커밋되는 자동 커밋 모드로 변경할 수 있습니다.

## 호환성

`SET AUTOCOMMIT`은 PostgreSQL ECPG의 확장입니다.
