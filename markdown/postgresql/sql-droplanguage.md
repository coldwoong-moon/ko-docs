<!-- 원문: https://www.postgresql.org/docs/19/sql-droplanguage.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP LANGUAGE {#SQL-DROPLANGUAGE}

DROP LANGUAGE: 절차적 언어를 제거합니다

## 개요

```text
DROP [ PROCEDURAL ] LANGUAGE [ IF EXISTS ] name [ CASCADE | RESTRICT ]
```

## 설명

`DROP LANGUAGE`는 이전에 등록한 절차적 언어의 정의를 제거합니다. `DROP LANGUAGE`를 사용하려면 슈퍼유저이거나 언어의 소유자여야 합니다.

!!! note "Note"

    PostgreSQL 9.1부터 대부분의 절차적 언어는 "확장"으로 만들어졌으므로, `DROP LANGUAGE`가 아니라 [`DROP EXTENSION`](sql-dropextension.md)으로 제거해야 합니다.

## 매개변수

`IF EXISTS`
:   언어가 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   기존 절차적 언어의 이름입니다.

`CASCADE`
:   언어에 의존하는 객체(예: 그 언어로 작성된 함수)를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   의존하는 객체가 있으면 언어의 삭제를 거부합니다. 이것이 기본값입니다.

## 예제

다음 명령은 절차적 언어 `plsample`을 제거합니다.

```sql
DROP LANGUAGE plsample;
```

## 호환성

SQL 표준에는 `DROP LANGUAGE` 문이 없습니다.

## 함께 보기

-   [ALTER LANGUAGE](sql-alterlanguage.md)
-   [CREATE LANGUAGE](sql-createlanguage.md)
