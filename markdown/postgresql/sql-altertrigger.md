<!-- 원문: https://www.postgresql.org/docs/19/sql-altertrigger.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# ALTER TRIGGER {#SQL-ALTERTRIGGER}

ALTER TRIGGER: 트리거의 정의를 변경합니다

## 개요

```text
ALTER TRIGGER name ON table_name RENAME TO new_name
ALTER TRIGGER name ON table_name [ NO ] DEPENDS ON EXTENSION extension_name
```

## 설명

`ALTER TRIGGER`는 기존 트리거의 속성을 변경합니다.

`RENAME` 절은 트리거 정의의 다른 부분은 변경하지 않고 주어진 트리거의 이름만 변경합니다. 트리거가 있는 테이블이 파티션된 테이블이면 파티션에 있는 해당 복제 트리거의 이름도 바뀝니다.

`DEPENDS ON EXTENSION` 절은 트리거를 확장에 의존하는 것으로 표시하여, 확장이 삭제되면 트리거도 자동으로 삭제되게 합니다.

트리거의 속성을 변경하려면 트리거가 작용하는 테이블을 소유해야 합니다.

## 매개변수

`name`
:   변경할 기존 트리거의 이름입니다.

`table_name`
:   이 트리거가 작용하는 테이블의 이름입니다.

`new_name`
:   트리거의 새 이름입니다.

`extension_name`
:   트리거가 의존할(또는 `NO`를 지정하면 더 이상 의존하지 않을) 확장의 이름입니다. 확장에 의존하는 것으로 표시된 트리거는 확장을 삭제할 때 자동으로 삭제됩니다.

## 참고

트리거를 일시적으로 활성화하거나 비활성화하는 기능은 `ALTER TRIGGER`가 아니라 [`ALTER TABLE`](sql-altertable.md)이 제공합니다. `ALTER TRIGGER`에는 테이블의 모든 트리거를 한 번에 활성화하거나 비활성화하는 선택지를 표현할 편리한 방법이 없기 때문입니다.

## 예제

기존 트리거의 이름을 바꾸려면 다음과 같이 합니다.

```sql
ALTER TRIGGER emp_stamp ON emp RENAME TO emp_track_chgs;
```

트리거를 확장에 의존하는 것으로 표시하려면 다음과 같이 합니다.

```sql
ALTER TRIGGER emp_stamp ON emp DEPENDS ON EXTENSION emplib;
```

## 호환성

`ALTER TRIGGER`는 SQL 표준에 대한 PostgreSQL 확장입니다.

## 함께 보기

-   [ALTER TABLE](sql-altertable.md)
