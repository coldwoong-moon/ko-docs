<!-- 원문: https://www.postgresql.org/docs/19/sql-dropview.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP VIEW {#SQL-DROPVIEW}

DROP VIEW: 뷰를 제거합니다

## 개요

```text
DROP VIEW [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP VIEW`는 기존 뷰를 삭제합니다. 이 명령을 실행하려면 뷰의 소유자여야 합니다.

## 매개변수

`IF EXISTS`
:   뷰가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   제거할 뷰의 이름(선택적으로 스키마로 한정)입니다.

`CASCADE`
:   뷰에 의존하는 객체(예: 다른 뷰)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 뷰의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

다음 명령은 `kinds`라는 뷰를 제거합니다.

```sql
DROP VIEW kinds;
```

## 호환성

이 명령은 SQL 표준을 따르지만, 표준은 명령당 뷰 하나만 삭제할 수 있게 한다는 점과 PostgreSQL 확장인 `IF EXISTS` 옵션은 예외입니다.

## 함께 보기

-   [ALTER VIEW](sql-alterview.md)
-   [CREATE VIEW](sql-createview.md)
