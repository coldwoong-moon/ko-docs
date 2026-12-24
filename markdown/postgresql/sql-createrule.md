<!-- 원문: https://www.postgresql.org/docs/19/sql-createrule.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# CREATE RULE {#SQL-CREATERULE}

CREATE RULE: 새 재작성 규칙을 정의합니다

## 개요

```text
CREATE [ OR REPLACE ] RULE name AS ON event
    TO table_name [ WHERE condition ]
    DO [ ALSO | INSTEAD ] { NOTHING | command | ( command ; command ... ) }

where event can be one of:

    SELECT | INSERT | UPDATE | DELETE
```

## 설명

`CREATE RULE`은 지정한 테이블이나 뷰에 적용되는 새 규칙을 정의합니다. `CREATE OR REPLACE RULE`은 새 규칙을 만들거나, 같은 테이블에 대한 같은 이름의 기존 규칙을 대체합니다.

PostgreSQL 규칙 시스템을 사용하면 데이터베이스 테이블에 대한 삽입, 갱신, 삭제 시 수행할 대체 동작을 정의할 수 있습니다. 대략 말하면, 규칙은 지정한 테이블에서 지정한 명령이 실행될 때 추가 명령이 실행되게 합니다. 또는 `INSTEAD` 규칙이 지정한 명령을 다른 명령으로 대체하거나 명령이 전혀 실행되지 않게 할 수도 있습니다. 규칙은 SQL 뷰를 구현하는 데도 사용됩니다. 규칙이 실제로는 명령 변환 메커니즘, 즉 명령 매크로라는 것을 이해하는 것이 중요합니다. 변환은 명령의 실행이 시작되기 전에 일어납니다. 실제로 각 물리적 행마다 독립적으로 실행되는 작업을 원한다면 아마도 규칙이 아니라 트리거를 사용하는 것이 좋습니다. 규칙 시스템에 관한 자세한 정보는 [39장](rules.md)에 있습니다.

현재 `ON SELECT` 규칙은 뷰에만 연결할 수 있습니다. 그러한 규칙의 이름은 `"_RETURN"`이어야 하고, 조건 없는 `INSTEAD` 규칙이어야 하며, 단일 `SELECT` 명령으로 이루어진 동작을 가져야 합니다. 이 명령은 뷰에서 보이는 내용을 정의합니다. (뷰 자체는 기본적으로 저장소가 없는 더미 테이블입니다.) 그러한 규칙은 구현 세부 사항으로 여기는 것이 가장 좋습니다. `CREATE OR REPLACE RULE "_RETURN" AS ...`를 통해 뷰를 다시 정의할 수도 있지만 `CREATE OR REPLACE VIEW`를 사용하는 것이 더 좋은 스타일입니다.

`ON INSERT`, `ON UPDATE`, `ON DELETE` 규칙(또는 그 가운데 목적에 충분한 부분 집합)을 정의하여 뷰에 대한 갱신 동작을 다른 테이블에 대한 적절한 갱신으로 대체하면 갱신 가능한 뷰처럼 보이게 만들 수 있습니다. `INSERT RETURNING` 등을 지원하려면 이 규칙들 각각에 적합한 `RETURNING` 절을 넣어야 합니다.

복잡한 뷰 갱신에 조건부 규칙을 사용하려고 하면 함정이 하나 있습니다. 뷰에 허용하려는 각 동작마다 조건 없는 `INSTEAD` 규칙이 *반드시* 있어야 합니다. 규칙이 조건부이거나 `INSTEAD`가 아니면, 시스템은 어떤 경우에는 뷰의 더미 테이블에 대해 동작을 수행하려고 하게 될 수도 있다고 판단하므로 갱신 동작을 수행하려는 시도를 여전히 거부합니다. 모든 유용한 경우를 조건부 규칙으로 처리하려면, 조건 없는 `DO INSTEAD NOTHING` 규칙을 추가하여 시스템이 더미 테이블을 갱신하도록 요청받는 일이 결코 없음을 알게 하세요. 그런 다음 조건부 규칙을 `INSTEAD`가 아닌 것으로 만드세요. 조건부 규칙은 적용되는 경우에 기본 `INSTEAD NOTHING` 동작에 더해집니다. (하지만 이 방법은 현재 `RETURNING` 쿼리를 지원하지 못합니다.)

!!! note "Note"

    자동으로 갱신 가능할 만큼 단순한 뷰([CREATE VIEW](sql-createview.md) 참고)는 갱신 가능하게 하는 데 사용자가 만든 규칙이 필요하지 않습니다. 그래도 명시적인 규칙을 만들 수는 있지만, 일반적으로 자동 갱신 변환이 명시적인 규칙보다 성능이 좋습니다.

    고려할 만한 또 다른 대안은 규칙 대신 `INSTEAD OF` 트리거([CREATE TRIGGER](sql-createtrigger.md) 참고)를 사용하는 것입니다.

## 매개변수

`name`
:   만들 규칙의 이름입니다. 같은 테이블에 대한 다른 모든 규칙의 이름과 달라야 합니다. 같은 테이블과 같은 이벤트 유형에 대한 여러 규칙은 이름의 알파벳순으로 적용됩니다.

`event`
:   이벤트는 `SELECT`, `INSERT`, `UPDATE`, `DELETE` 가운데 하나입니다. `ON CONFLICT` 절이 들어 있는 `INSERT`는 `INSERT`나 `UPDATE` 규칙이 있는 테이블에 사용할 수 없다는 점에 유의하세요. 대신 갱신 가능한 뷰를 사용하는 것을 고려하세요.

`table_name`
:   규칙이 적용되는 테이블이나 뷰의 이름(선택적으로 스키마로 한정)입니다.

`condition`
:   (`boolean`을 반환하는) 임의의 SQL 조건 표현식입니다. 조건 표현식은 `NEW`와 `OLD`를 제외한 어떤 테이블도 참조할 수 없으며, 집계 함수를 포함할 수 없습니다.

`INSTEAD`
:   `INSTEAD`는 원래 명령 *대신* 명령을 실행해야 함을 나타냅니다.

`ALSO`
:   `ALSO`는 원래 명령에 *더하여* 명령을 실행해야 함을 나타냅니다.

    `ALSO`와 `INSTEAD` 가운데 어느 것도 지정하지 않으면 `ALSO`가 기본값입니다.

`command`
:   규칙 동작을 이루는 하나 이상의 명령입니다. 유효한 명령은 `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `NOTIFY`입니다.

`condition`과 `command` 안에서는 특수 테이블 이름 `NEW`와 `OLD`를 사용하여 참조되는 테이블의 값을 가리킬 수 있습니다. `NEW`는 `ON INSERT`와 `ON UPDATE` 규칙에서 삽입되거나 갱신되는 새 행을 가리키는 데 유효합니다. `OLD`는 `ON UPDATE`와 `ON DELETE` 규칙에서 갱신되거나 삭제되는 기존 행을 가리키는 데 유효합니다.

## 참고

테이블에 대한 규칙을 만들거나 변경하려면 테이블의 소유자여야 합니다.

뷰의 `INSERT`, `UPDATE`, `DELETE`에 대한 규칙에는 뷰의 열을 내보내는 `RETURNING` 절을 추가할 수 있습니다. 이 절은 규칙이 각각 `INSERT RETURNING`, `UPDATE RETURNING`, `DELETE RETURNING` 명령으로 실행되는 경우 출력을 계산하는 데 사용됩니다. 규칙이 `RETURNING`이 없는 명령으로 실행되면 규칙의 `RETURNING` 절은 무시됩니다. 현재 구현은 조건 없는 `INSTEAD` 규칙에만 `RETURNING`을 포함할 수 있게 합니다. 또한 같은 이벤트에 대한 모든 규칙을 통틀어 `RETURNING` 절은 최대 하나만 있을 수 있습니다. (이렇게 하면 결과를 계산하는 데 사용할 후보 `RETURNING` 절이 하나만 있도록 보장됩니다.) 사용할 수 있는 규칙에 `RETURNING` 절이 없으면 뷰에 대한 `RETURNING` 쿼리는 거부됩니다.

순환 규칙을 피하도록 주의하는 것이 매우 중요합니다. 예를 들어 다음 두 규칙 정의는 각각 PostgreSQL이 받아들이지만, `SELECT` 명령을 실행하면 규칙이 재귀적으로 확장되어 PostgreSQL이 오류를 보고하게 됩니다.

```sql
CREATE RULE "_RETURN" AS
    ON SELECT TO t1
    DO INSTEAD
        SELECT * FROM t2;

CREATE RULE "_RETURN" AS
    ON SELECT TO t2
    DO INSTEAD
        SELECT * FROM t1;

SELECT * FROM t1;
```

현재 규칙 동작에 `NOTIFY` 명령이 들어 있으면 `NOTIFY` 명령은 무조건 실행됩니다. 즉 규칙이 적용되어야 하는 행이 전혀 없더라도 `NOTIFY`가 실행됩니다. 예를 들어 다음에서

```sql
CREATE RULE notify_me AS ON UPDATE TO mytable DO ALSO NOTIFY mytable;

UPDATE mytable SET name = 'foo' WHERE id = 42;
```

조건 `id = 42`와 일치하는 행이 있는지와 관계없이 `UPDATE` 중에 `NOTIFY` 이벤트 하나가 전송됩니다. 이는 구현상의 제한이며 향후 릴리스에서 수정될 수 있습니다.

## 호환성

전체 쿼리 재작성 시스템과 마찬가지로 `CREATE RULE`은 PostgreSQL 언어 확장입니다.

## 함께 보기

-   [ALTER RULE](sql-alterrule.md)
-   [DROP RULE](sql-droprule.md)
