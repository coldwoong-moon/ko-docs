<!-- 원문: https://www.postgresql.org/docs/19/ddl-depend.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 5.16. 의존성 추적 {#DDL-DEPEND}

외래 키 제약 조건, 뷰, 트리거, 함수 등이 있는 많은 테이블로 이루어진 복잡한 데이터베이스 구조를 생성하면, 객체 사이의 의존성 망이 암묵적으로 만들어집니다. 예를 들어 외래 키 제약 조건이 있는 테이블은 참조하는 테이블에 의존합니다.

전체 데이터베이스 구조의 무결성을 보장하기 위해, PostgreSQL은 다른 객체가 아직 의존하는 객체를 삭제할 수 없게 합니다. 예를 들어 [5.5.5절](ddl-constraints.md#DDL-CONSTRAINTS-FK)에서 살펴본 제품 테이블을 주문 테이블이 의존하는 상태에서 삭제하려고 하면 다음과 같은 오류 메시지가 표시됩니다.

```text
DROP TABLE products;

ERROR:  cannot drop table products because other objects depend on it
DETAIL:  constraint orders_product_no_fkey on table orders depends on table products
HINT:  Use DROP ... CASCADE to drop the dependent objects too.
```

오류 메시지에는 유용한 힌트가 들어 있습니다. 의존하는 모든 객체를 개별적으로 삭제하기 번거롭다면 다음을 실행할 수 있습니다.

```text
DROP TABLE products CASCADE;
```

그러면 의존하는 모든 객체와 그 객체에 의존하는 객체가 재귀적으로 모두 제거됩니다. 이 경우 주문 테이블은 제거되지 않고 외래 키 제약 조건만 제거됩니다. 외래 키 제약 조건에 의존하는 것이 없으므로 거기에서 멈춥니다. (`DROP ... CASCADE`가 무엇을 할지 확인하려면 `CASCADE` 없이 `DROP`을 실행하고 `DETAIL` 출력을 읽어 보세요.)

PostgreSQL의 거의 모든 `DROP` 명령은 `CASCADE` 지정을 지원합니다. 물론 가능한 의존성의 성격은 객체의 타입에 따라 다릅니다. `CASCADE` 대신 `RESTRICT`를 써서 다른 객체가 의존하는 객체의 삭제를 막는 기본 동작을 얻을 수도 있습니다.

!!! note "Note"

    SQL 표준에 따르면 `DROP` 명령에는 `RESTRICT`나 `CASCADE`를 반드시 지정해야 합니다. 실제로 이 규칙을 강제하는 데이터베이스 시스템은 없지만, 기본 동작이 `RESTRICT`인지 `CASCADE`인지는 시스템마다 다릅니다.

`DROP` 명령에 여러 객체를 나열하는 경우, `CASCADE`는 지정한 그룹 외부에 의존성이 있을 때만 필요합니다. 예를 들어 `DROP TABLE tab1, tab2`라고 할 때 `tab2`에서 `tab1`을 참조하는 외래 키가 있다고 해서 성공하는 데 `CASCADE`가 필요한 것은 아닙니다.

본문이 문자열 리터럴로 정의된 사용자 정의 함수나 프로시저의 경우, PostgreSQL은 인수 타입과 결과 타입처럼 외부에서 볼 수 있는 함수의 속성과 관련된 의존성을 추적하지만, 함수 본문을 검사해야만 알 수 있는 의존성은 추적하지 *않습니다*. 예를 들어 다음 상황을 생각해 보세요.

```sql
CREATE TYPE rainbow AS ENUM ('red', 'orange', 'yellow',
                             'green', 'blue', 'purple');

CREATE TABLE my_colors (color rainbow, note text);

CREATE FUNCTION get_color_note (rainbow) RETURNS text AS
  'SELECT note FROM my_colors WHERE color = $1'
  LANGUAGE SQL;
```

(SQL 언어 함수에 관한 설명은 [36.5절](xfunc-sql.md)을 참고하세요.) PostgreSQL은 `get_color_note` 함수가 `rainbow` 타입에 의존한다는 것을 알고 있습니다. 타입을 삭제하면 함수의 인수 타입이 더 이상 정의되지 않으므로 함수도 삭제해야 합니다. 하지만 PostgreSQL은 `get_color_note`가 `my_colors` 테이블에 의존한다고 간주하지 않으므로, 테이블을 삭제해도 함수를 삭제하지 않습니다. 이 방식에는 단점도 있지만 이점도 있습니다. 테이블이 없더라도 함수는 어떤 의미에서 여전히 유효합니다. 실행하면 오류가 발생하지만, 같은 이름의 새 테이블을 생성하면 함수가 다시 작동합니다.

반면 본문이 SQL 표준 스타일로 작성된 SQL 언어 함수나 프로시저의 경우, 함수를 정의할 때 본문을 구문 분석하고 파서가 인식한 모든 의존성을 저장합니다. 따라서 위의 함수를 다음과 같이 작성하면,

```sql
CREATE FUNCTION get_color_note (rainbow) RETURNS text
BEGIN ATOMIC
  SELECT note FROM my_colors WHERE color = $1;
END;
```

`my_colors` 테이블에 대한 함수의 의존성이 알려지고 `DROP`이 이를 강제합니다.
