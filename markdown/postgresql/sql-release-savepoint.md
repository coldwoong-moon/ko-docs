<!-- 원문: https://www.postgresql.org/docs/19/sql-release-savepoint.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# RELEASE SAVEPOINT {#SQL-RELEASE-SAVEPOINT}

RELEASE SAVEPOINT: 이전에 정의한 세이브포인트를 해제합니다

## 개요

```text
RELEASE [ SAVEPOINT ] savepoint_name
```

## 설명

`RELEASE SAVEPOINT`는 이름을 지정한 세이브포인트와 그 세이브포인트 이후에 만들어진 모든 활성 세이브포인트를 해제하고 그 자원을 비웁니다. 세이브포인트를 만든 이후 이루어진 변경 사항 가운데 아직 롤백되지 않은 것은 모두, 이름을 지정한 세이브포인트를 만들었을 때 활성 상태였던 트랜잭션이나 세이브포인트에 병합됩니다. `RELEASE SAVEPOINT` 이후 이루어진 변경 사항도 이 활성 트랜잭션이나 세이브포인트의 일부가 됩니다.

## 매개변수

`savepoint_name`
:   해제할 세이브포인트의 이름입니다.

## 참고

이전에 정의하지 않은 세이브포인트 이름을 지정하면 오류입니다.

트랜잭션이 중단된 상태일 때는 세이브포인트를 해제할 수 없습니다. 그렇게 하려면 [ROLLBACK TO SAVEPOINT](sql-rollback-to.md)를 사용하세요.

여러 세이브포인트의 이름이 같으면, 해제되지 않은 것 가운데 가장 최근에 정의한 세이브포인트만 해제됩니다. 명령을 반복하면 점점 더 오래된 세이브포인트가 해제됩니다.

## 예제

세이브포인트를 설정하고 나중에 해제하려면 다음과 같이 합니다.

```sql
BEGIN;
    INSERT INTO table1 VALUES (3);
    SAVEPOINT my_savepoint;
    INSERT INTO table1 VALUES (4);
    RELEASE SAVEPOINT my_savepoint;
COMMIT;
```

위의 트랜잭션은 3과 4를 모두 삽입합니다.

중첩된 서브트랜잭션이 여러 개 있는 더 복잡한 예제는 다음과 같습니다.

```sql
BEGIN;
    INSERT INTO table1 VALUES (1);
    SAVEPOINT sp1;
    INSERT INTO table1 VALUES (2);
    SAVEPOINT sp2;
    INSERT INTO table1 VALUES (3);
    RELEASE SAVEPOINT sp2;
    INSERT INTO table1 VALUES (4))); -- generates an error
```

이 예제에서 애플리케이션은 3을 삽입한 세이브포인트 `sp2`의 해제를 요청합니다. 이렇게 하면 삽입의 트랜잭션 컨텍스트가 `sp1`로 변경됩니다. 값 4를 삽입하려는 문이 오류를 생성하면, 2와 4의 삽입은 이제 롤백된 같은 세이브포인트에 있으므로 손실되고, 값 3도 같은 트랜잭션 컨텍스트에 있습니다. 다른 모든 명령은 무시되므로 애플리케이션은 이제 다음 두 명령 가운데 하나만 선택할 수 있습니다.

```sql
ROLLBACK;
ROLLBACK TO SAVEPOINT sp1;
```

`ROLLBACK`을 선택하면 값 1을 포함한 모든 것이 중단되는 반면, `ROLLBACK TO SAVEPOINT sp1`을 선택하면 값 1을 유지하고 트랜잭션을 계속할 수 있습니다.

## 호환성

이 명령은 SQL 표준을 따릅니다. 표준은 키워드 `SAVEPOINT`가 필수라고 규정하지만, PostgreSQL은 생략할 수 있게 합니다.

## 함께 보기

-   [BEGIN](sql-begin.md)
-   [COMMIT](sql-commit.md)
-   [ROLLBACK](sql-rollback.md)
-   [ROLLBACK TO SAVEPOINT](sql-rollback-to.md)
-   [SAVEPOINT](sql-savepoint.md)
