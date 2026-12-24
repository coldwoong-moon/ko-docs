<!-- 원문: https://www.postgresql.org/docs/19/sql-dropextension.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# DROP EXTENSION {#SQL-DROPEXTENSION}

DROP EXTENSION: 확장을 제거합니다

## 개요

```text
DROP EXTENSION [ IF EXISTS ] name [, ...] [ CASCADE | RESTRICT ]
```

## 설명

`DROP EXTENSION`은 데이터베이스에서 확장을 제거합니다. 확장을 삭제하면 확장의 멤버 객체와 명시적으로 의존하는 다른 루틴([ALTER ROUTINE](sql-alterroutine.md)의 `DEPENDS ON EXTENSION extension_name` 동작 참고)도 함께 삭제됩니다.

`DROP EXTENSION`을 사용하려면 확장을 소유해야 합니다.

## 매개변수

`IF EXISTS`
:   확장이 존재하지 않아도 오류를 발생시키지 않습니다. 이 경우 알림이 발생합니다.

`name`
:   설치된 확장의 이름입니다.

`CASCADE`
:   확장에 의존하는 객체를 자동으로 삭제하고, 다시 그 객체에 의존하는 모든 객체를 삭제합니다([5.16절](ddl-depend.md) 참고).

`RESTRICT`
:   이 옵션은 지정한 확장, 그 멤버, 명시적으로 의존하는 루틴 외에 다른 객체가 확장에 의존하면 확장이 삭제되지 않게 합니다. 이것이 기본값입니다.

## 예제

현재 데이터베이스에서 확장 `hstore`를 제거하려면 다음과 같이 합니다.

```sql
DROP EXTENSION hstore;
```

`hstore`의 객체 가운데 하나라도 데이터베이스에서 사용 중이면, 예를 들어 어떤 테이블에 `hstore` 타입의 열이 있으면 이 명령은 실패합니다. 그러한 의존 객체도 강제로 제거하려면 `CASCADE` 옵션을 추가하세요.

## 호환성

`DROP EXTENSION`은 PostgreSQL 확장입니다.

## 함께 보기

-   [CREATE EXTENSION](sql-createextension.md)
-   [ALTER EXTENSION](sql-alterextension.md)
