<!-- 원문: https://www.postgresql.org/docs/19/sql-set-constraints.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# SET CONSTRAINTS {#SQL-SET-CONSTRAINTS}

SET CONSTRAINTS: 현재 트랜잭션의 제약 조건 검사 시점을 설정합니다

## 개요

```text
SET CONSTRAINTS { ALL | name [, ...] } { DEFERRED | IMMEDIATE }
```

## 설명

`SET CONSTRAINTS`는 현재 트랜잭션 안에서 제약 조건 검사의 동작을 설정합니다. `IMMEDIATE` 제약 조건은 각 문의 끝에 검사됩니다. `DEFERRED` 제약 조건은 트랜잭션이 커밋될 때까지 검사되지 않습니다. 각 제약 조건에는 자체적인 `IMMEDIATE` 또는 `DEFERRED` 모드가 있습니다.

제약 조건을 만들 때 `DEFERRABLE INITIALLY DEFERRED`, `DEFERRABLE INITIALLY IMMEDIATE`, `NOT DEFERRABLE`이라는 세 가지 특성 가운데 하나가 지정됩니다. 세 번째 종류는 항상 `IMMEDIATE`이며 `SET CONSTRAINTS` 명령의 영향을 받지 않습니다. 처음 두 종류는 모든 트랜잭션을 표시된 모드로 시작하지만, 트랜잭션 안에서 `SET CONSTRAINTS`로 그 동작을 변경할 수 있습니다.

제약 조건 이름의 목록이 있는 `SET CONSTRAINTS`는 그 제약 조건들의 모드만 변경합니다(모두 지연 가능해야 합니다). 각 제약 조건 이름은 스키마로 한정할 수 있습니다. 스키마 이름을 지정하지 않으면 현재 스키마 검색 경로를 사용하여 일치하는 첫 번째 이름을 찾습니다. `SET CONSTRAINTS ALL`은 지연 가능한 모든 제약 조건의 모드를 변경합니다.

`SET CONSTRAINTS`가 제약 조건의 모드를 `DEFERRED`에서 `IMMEDIATE`로 변경하면 새 모드는 소급하여 적용됩니다. 즉, 트랜잭션의 끝에 검사했을 미처리 데이터 수정 사항을 대신 `SET CONSTRAINTS` 명령을 실행하는 동안 검사합니다. 그러한 제약 조건 가운데 하나라도 위반되면 `SET CONSTRAINTS`는 실패합니다(그리고 제약 조건 모드를 변경하지 않습니다). 따라서 `SET CONSTRAINTS`를 사용하여 트랜잭션의 특정 시점에 제약 조건 검사가 일어나도록 강제할 수 있습니다.

현재 `UNIQUE`, `PRIMARY KEY`, `REFERENCES`(외래 키), `EXCLUDE` 제약 조건만 이 설정의 영향을 받습니다. `NOT NULL`과 `CHECK` 제약 조건은 항상 행이 삽입되거나 수정될 때 즉시 검사됩니다(문의 끝이 *아닙니다*). `DEFERRABLE`로 선언하지 않은 고유성 제약 조건과 배제 제약 조건도 즉시 검사됩니다.

"제약 조건 트리거"로 선언된 트리거의 실행도 이 설정으로 제어됩니다. 연관된 제약 조건을 검사해야 하는 것과 같은 시점에 실행됩니다.

## 참고

PostgreSQL은 제약 조건 이름이 스키마 안에서 고유할 것을 요구하지 않으므로(테이블별로만 요구합니다), 지정한 제약 조건 이름과 일치하는 것이 둘 이상일 수 있습니다. 이 경우 `SET CONSTRAINTS`는 일치하는 모든 것에 작용합니다. 스키마로 한정하지 않은 이름의 경우, 검색 경로에 있는 어떤 스키마에서 일치하는 것을 찾으면 경로에서 나중에 나타나는 스키마는 검색하지 않습니다.

이 명령은 현재 트랜잭션 안에서만 제약 조건의 동작을 변경합니다. 트랜잭션 블록 외부에서 실행하면 경고를 내보내고 그 밖에는 아무런 효과가 없습니다.

## 호환성

이 명령은 PostgreSQL에서 `NOT NULL`과 `CHECK` 제약 조건에 적용되지 않는다는 제한을 제외하면 SQL 표준에 정의된 동작을 따릅니다. 또한 PostgreSQL은 지연할 수 없는 고유성 제약 조건을 표준이 제시하는 것처럼 문의 끝이 아니라 즉시 검사합니다.
