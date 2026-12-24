<!-- 원문: https://www.postgresql.org/docs/19/ddl-constraints.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 5.5. 제약 조건 {#DDL-CONSTRAINTS}

데이터 타입은 테이블에 저장할 수 있는 데이터의 종류를 제한하는 한 가지 방법입니다. 하지만 많은 애플리케이션에서 데이터 타입이 제공하는 제약은 너무 거칩니다. 예를 들어 제품 가격이 들어 있는 열은 양수만 받아들여야 할 것입니다. 하지만 양수만 받아들이는 표준 데이터 타입은 없습니다. 또 다른 문제는 다른 열이나 행을 기준으로 열 데이터를 제한하고 싶을 수 있다는 것입니다. 예를 들어 제품 정보가 들어 있는 테이블에는 각 제품 번호마다 행이 하나만 있어야 합니다.

이를 위해 SQL에서는 열과 테이블에 제약 조건을 정의할 수 있습니다. 제약 조건을 사용하면 테이블의 데이터를 원하는 만큼 제어할 수 있습니다. 사용자가 제약 조건을 위반하는 데이터를 열에 저장하려고 하면 오류가 발생합니다. 이는 값이 기본값 정의에서 온 경우에도 적용됩니다.

## 5.5.1. 체크 제약 조건 {#DDL-CONSTRAINTS-CHECK-CONSTRAINTS}

체크 제약 조건은 가장 일반적인 제약 조건 타입입니다. 특정 열의 값이 불리언(진릿값) 표현식을 충족해야 한다고 지정할 수 있습니다. 예를 들어 제품 가격이 양수여야 한다고 요구하려면 다음과 같이 할 수 있습니다.

```sql
CREATE TABLE products (
    product_no integer,
    name text,
    price numeric CHECK (price > 0)
);
```

보는 바와 같이 제약 조건 정의는 기본값 정의와 마찬가지로 데이터 타입 뒤에 옵니다. 기본값과 제약 조건은 어떤 순서로든 나열할 수 있습니다. 체크 제약 조건은 키워드 `CHECK` 다음에 괄호로 묶은 표현식으로 구성됩니다. 체크 제약 조건 표현식에는 제약을 받는 열이 포함되어야 합니다. 그러지 않으면 제약 조건이 별 의미가 없습니다.

제약 조건에 별도의 이름을 붙일 수도 있습니다. 그러면 오류 메시지가 명확해지고, 제약 조건을 변경해야 할 때 이름으로 참조할 수 있습니다. 구문은 다음과 같습니다.

```sql
CREATE TABLE products (
    product_no integer,
    name text,
    price numeric CONSTRAINT positive_price CHECK (price > 0)
);
```

즉 이름 있는 제약 조건을 지정하려면 키워드 `CONSTRAINT` 다음에 식별자를 쓰고 그 다음에 제약 조건 정의를 씁니다. (이런 식으로 제약 조건 이름을 지정하지 않으면 시스템이 이름을 선택합니다.)

체크 제약 조건은 여러 열을 참조할 수도 있습니다. 정가와 할인가를 저장하고, 할인가가 정가보다 낮도록 보장하고 싶다고 가정해 보겠습니다.

```sql
CREATE TABLE products (
    product_no integer,
    name text,
    price numeric CHECK (price > 0),
    discounted_price numeric CHECK (discounted_price > 0),
    CHECK (price > discounted_price)
);
```

처음 두 제약 조건은 익숙해 보일 것입니다. 세 번째 제약 조건은 새로운 구문을 사용합니다. 특정 열에 붙지 않고, 쉼표로 구분된 열 목록에 별도의 항목으로 나타납니다. 열 정의와 이런 제약 조건 정의는 섞인 순서로 나열할 수 있습니다.

처음 두 제약 조건을 열 제약 조건이라고 하고, 세 번째는 어떤 하나의 열 정의와 별도로 작성되므로 테이블 제약 조건이라고 합니다. 열 제약 조건은 테이블 제약 조건으로도 쓸 수 있지만, 그 반대가 반드시 가능한 것은 아닙니다. 열 제약 조건은 그것이 붙은 열만 참조해야 하기 때문입니다. (PostgreSQL은 이 규칙을 강제하지 않지만, 테이블 정의가 다른 데이터베이스 시스템에서도 작동하기를 원한다면 따라야 합니다.) 위의 예제는 다음과 같이 쓸 수도 있습니다.

```sql
CREATE TABLE products (
    product_no integer,
    name text,
    price numeric,
    CHECK (price > 0),
    discounted_price numeric,
    CHECK (discounted_price > 0),
    CHECK (price > discounted_price)
);
```

또는 다음과 같이 쓸 수도 있습니다.

```sql
CREATE TABLE products (
    product_no integer,
    name text,
    price numeric CHECK (price > 0),
    discounted_price numeric,
    CHECK (discounted_price > 0 AND price > discounted_price)
);
```

이것은 취향의 문제입니다.

테이블 제약 조건에도 열 제약 조건과 같은 방식으로 이름을 지정할 수 있습니다.

```sql
CREATE TABLE products (
    product_no integer,
    name text,
    price numeric,
    CHECK (price > 0),
    discounted_price numeric,
    CHECK (discounted_price > 0),
    CONSTRAINT valid_discount CHECK (price > discounted_price)
);
```

체크 제약 조건은 체크 표현식이 참 또는 null 값으로 평가되면 충족된다는 점에 유의해야 합니다. 대부분의 표현식은 피연산자가 하나라도 null이면 null 값으로 평가되므로, 제약을 받는 열에 null 값이 들어가는 것을 막지 못합니다. 열에 null 값이 들어가지 않도록 보장하려면 다음 절에서 설명하는 not-null 제약 조건을 사용할 수 있습니다.

!!! note "Note"

    PostgreSQL은 검사 대상인 새 행이나 갱신된 행이 아닌 다른 테이블 데이터를 참조하는 `CHECK` 제약 조건을 지원하지 않습니다. 이 규칙을 위반하는 `CHECK` 제약 조건이 간단한 테스트에서는 작동하는 것처럼 보일 수 있지만, (관련된 다른 행이 나중에 변경되어) 제약 조건이 거짓인 상태에 데이터베이스가 도달하지 않는다고 보장할 수 없습니다. 그러면 데이터베이스 덤프와 복원이 실패할 수 있습니다. 전체 데이터베이스 상태가 제약 조건과 일치하더라도, 제약 조건을 충족하는 순서로 행이 적재되지 않아 복원이 실패할 수 있습니다. 가능하면 `UNIQUE`, `EXCLUDE`, `FOREIGN KEY` 제약 조건을 사용하여 행 간 제한과 테이블 간 제한을 표현하세요.

    지속적으로 유지되는 일관성 보장이 아니라 행을 삽입할 때 다른 행에 대해 한 번만 검사하기를 원한다면, 사용자 정의 [트리거](triggers.md)로 구현할 수 있습니다. (pg_dump는 데이터를 복원한 뒤에야 트리거를 다시 설치하므로 덤프/복원 중에는 검사가 강제되지 않아, 이 방식은 덤프/복원 문제를 피할 수 있습니다.)

!!! note "Note"

    PostgreSQL은 `CHECK` 제약 조건이 불변이라고, 즉 같은 입력 행에 대해 항상 같은 결과를 낸다고 가정합니다. 이 가정이 있기 때문에 `CHECK` 제약 조건을 행이 삽입되거나 갱신될 때만 검사하고 다른 때에는 검사하지 않아도 되는 것입니다. (다른 테이블 데이터를 참조하지 말라는 위의 경고는 사실 이 제한의 특수한 경우입니다.)

    이 가정을 깨뜨리는 흔한 예는 `CHECK` 표현식에서 사용자 정의 함수를 참조한 다음 그 함수의 동작을 변경하는 것입니다. PostgreSQL은 이를 금지하지 않지만, 테이블에 이제 `CHECK` 제약 조건을 위반하는 행이 있어도 알아차리지 못합니다. 그러면 이후의 데이터베이스 덤프와 복원이 실패하게 됩니다. 이런 변경을 처리하는 권장 방법은 (`ALTER TABLE`을 사용하여) 제약 조건을 삭제하고, 함수 정의를 조정한 다음, 제약 조건을 다시 추가하여 모든 테이블 행에 대해 다시 검사하게 하는 것입니다.

## 5.5.2. Not-Null 제약 조건 {#DDL-CONSTRAINTS-NOT-NULL}

not-null 제약 조건은 단순히 열이 null 값을 가질 수 없음을 지정합니다. 구문 예는 다음과 같습니다.

```sql
CREATE TABLE products (
    product_no integer NOT NULL,
    name text NOT NULL,
    price numeric
);
```

제약 조건 이름을 명시적으로 지정할 수도 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE TABLE products (
    product_no integer NOT NULL,
    name text CONSTRAINT products_name_not_null NOT NULL,
    price numeric
);
```

not-null 제약 조건은 보통 열 제약 조건으로 씁니다. 테이블 제약 조건으로 쓰는 구문은 다음과 같습니다.

```sql
CREATE TABLE products (
    product_no integer,
    name text,
    price numeric,
    NOT NULL product_no,
    NOT NULL name
);
```

하지만 이 구문은 표준이 아니며 주로 pg_dump가 사용하기 위한 것입니다.

not-null 제약 조건은 체크 제약 조건 `CHECK (column_name IS NOT NULL)`을 생성하는 것과 기능적으로 동등하지만, PostgreSQL에서는 명시적인 not-null 제약 조건을 생성하는 것이 더 효율적입니다.

물론 열은 둘 이상의 제약 조건을 가질 수 있습니다. 제약 조건을 차례로 쓰기만 하면 됩니다.

```sql
CREATE TABLE products (
    product_no integer NOT NULL,
    name text NOT NULL,
    price numeric NOT NULL CHECK (price > 0)
);
```

순서는 중요하지 않습니다. 순서가 반드시 제약 조건을 검사하는 순서를 결정하는 것은 아닙니다.

하지만 열은 명시적인 not-null 제약 조건을 최대 하나만 가질 수 있습니다.

`NOT NULL` 제약 조건에는 반대되는 `NULL` 제약 조건이 있습니다. 이것은 열이 반드시 null이어야 한다는 뜻이 아닙니다. 그런 열은 분명 쓸모가 없을 것입니다. 대신 열이 null일 수 있다는 기본 동작을 선택할 뿐입니다. `NULL` 제약 조건은 SQL 표준에 없으므로 이식성 있는 애플리케이션에서는 사용하지 않아야 합니다. (일부 다른 데이터베이스 시스템과의 호환을 위해 PostgreSQL에 추가되었을 뿐입니다.) 하지만 일부 사용자는 스크립트 파일에서 제약 조건을 쉽게 전환할 수 있어서 이를 좋아합니다. 예를 들어 다음과 같이 시작한 다음,

```sql
CREATE TABLE products (
    product_no integer NULL,
    name text NULL,
    price numeric NULL
);
```

원하는 곳에 키워드 `NOT`을 넣을 수 있습니다.

!!! tip "Tip"

    대부분의 데이터베이스 설계에서 열의 대다수는 not null로 표시해야 합니다.

## 5.5.3. 고유 제약 조건 {#DDL-CONSTRAINTS-UNIQUE-CONSTRAINTS}

고유 제약 조건은 한 열이나 열 그룹에 들어 있는 데이터가 테이블의 모든 행 사이에서 고유하도록 보장합니다. 구문은 다음과 같습니다.

```sql
CREATE TABLE products (
    product_no integer UNIQUE,
    name text,
    price numeric
);
```

위는 열 제약 조건으로 쓴 경우이고, 다음은

```sql
CREATE TABLE products (
    product_no integer,
    name text,
    price numeric,
    UNIQUE (product_no)
);
```

테이블 제약 조건으로 쓴 경우입니다.

열 그룹에 고유 제약 조건을 정의하려면 열 이름을 쉼표로 구분하여 테이블 제약 조건으로 씁니다.

```sql
CREATE TABLE example (
    a integer,
    b integer,
    c integer,
    UNIQUE (a, c)
);
```

이것은 표시된 열의 값 조합이 전체 테이블에서 고유해야 함을 지정합니다. 다만 열 각각이 고유할 필요는 없습니다(보통 고유하지 않습니다).

일반적인 방법으로 고유 제약 조건에 직접 이름을 지정할 수 있습니다.

```sql
CREATE TABLE products (
    product_no integer CONSTRAINT must_be_different UNIQUE,
    name text,
    price numeric
);
```

고유 제약 조건을 추가하면 제약 조건에 나열된 열이나 열 그룹에 고유 B-tree 인덱스가 자동으로 생성됩니다. 일부 행에만 적용되는 고유성 제한은 고유 제약 조건으로 쓸 수 없지만, 고유 [부분 인덱스](indexes-partial.md)를 생성하여 그런 제한을 강제할 수 있습니다.

일반적으로 제약 조건에 포함된 모든 열의 값이 같은 행이 테이블에 둘 이상 있으면 고유 제약 조건을 위반하게 됩니다. 기본적으로 이 비교에서 두 null 값은 같은 것으로 간주되지 않습니다. 즉 고유 제약 조건이 있더라도, 제약을 받는 열 가운데 하나 이상에 null 값이 들어 있는 중복 행을 저장할 수 있습니다. 이 동작은 다음과 같이 `NULLS NOT DISTINCT` 절을 추가하여 변경할 수 있습니다.

```sql
CREATE TABLE products (
    product_no integer UNIQUE NULLS NOT DISTINCT,
    name text,
    price numeric
);
```

또는 다음과 같이 할 수도 있습니다.

```sql
CREATE TABLE products (
    product_no integer,
    name text,
    price numeric,
    UNIQUE NULLS NOT DISTINCT (product_no)
);
```

기본 동작은 `NULLS DISTINCT`를 사용하여 명시적으로 지정할 수 있습니다. SQL 표준에 따르면 고유 제약 조건에서 기본 null 처리 방식은 구현이 정의하는 것이며, 다른 구현의 동작은 다릅니다. 따라서 이식성을 목표로 하는 애플리케이션을 개발할 때는 주의하세요.

## 5.5.4. 기본 키 {#DDL-CONSTRAINTS-PRIMARY-KEYS}

기본 키 제약 조건은 한 열이나 열 그룹을 테이블에 있는 행의 고유 식별자로 사용할 수 있음을 나타냅니다. 그러려면 값이 고유하면서 null이 아니어야 합니다. 따라서 다음 두 테이블 정의는 같은 데이터를 받아들입니다.

```sql
CREATE TABLE products (
    product_no integer UNIQUE NOT NULL,
    name text,
    price numeric
);
```

```sql
CREATE TABLE products (
    product_no integer PRIMARY KEY,
    name text,
    price numeric
);
```

기본 키는 둘 이상의 열에 걸쳐 있을 수 있으며, 구문은 고유 제약 조건과 비슷합니다.

```sql
CREATE TABLE example (
    a integer,
    b integer,
    c integer,
    PRIMARY KEY (a, c)
);
```

기본 키를 추가하면 기본 키에 나열된 열이나 열 그룹에 고유 B-tree 인덱스가 자동으로 생성되고, 해당 열이 강제로 `NOT NULL`로 표시됩니다.

테이블은 기본 키를 최대 하나만 가질 수 있습니다. (고유 제약 조건은 몇 개든 있을 수 있고, 이를 not-null 제약 조건과 결합하면 기능적으로 거의 같지만, 기본 키로 지정할 수 있는 것은 하나뿐입니다.) 관계형 데이터베이스 이론에 따르면 모든 테이블에는 기본 키가 있어야 합니다. PostgreSQL은 이 규칙을 강제하지 않지만, 보통 따르는 것이 가장 좋습니다.

기본 키는 문서화 목적과 클라이언트 애플리케이션 모두에 유용합니다. 예를 들어 행 값을 수정할 수 있는 GUI 애플리케이션은 행을 고유하게 식별하기 위해 테이블의 기본 키를 알아야 할 것입니다. 기본 키가 선언되어 있으면 데이터베이스 시스템도 여러 방식으로 이를 활용합니다. 예를 들어 기본 키는 해당 테이블을 참조하는 외래 키의 기본 대상 열을 정의합니다.

## 5.5.5. 외래 키 {#DDL-CONSTRAINTS-FK}

외래 키 제약 조건은 한 열(또는 열 그룹)의 값이 다른 테이블의 어떤 행에 있는 값과 일치해야 함을 지정합니다. 이렇게 하면 관련된 두 테이블 사이의 *참조 무결성*이 유지된다고 말합니다.

이미 여러 번 사용한 제품 테이블이 있다고 하겠습니다.

```sql
CREATE TABLE products (
    product_no integer PRIMARY KEY,
    name text,
    price numeric
);
```

그리고 그 제품의 주문을 저장하는 테이블도 있다고 가정하겠습니다. 주문 테이블에 실제로 존재하는 제품의 주문만 들어 있도록 보장하려고 합니다. 그래서 주문 테이블에 제품 테이블을 참조하는 외래 키 제약 조건을 정의합니다.

```sql
CREATE TABLE orders (
    order_id integer PRIMARY KEY,
    product_no integer REFERENCES products (product_no),
    quantity integer
);
```

이제 제품 테이블에 나타나지 않는 NULL이 아닌 `product_no` 항목으로 주문을 생성할 수 없습니다.

이런 상황에서 주문 테이블을 *참조하는(referencing)* 테이블, 제품 테이블을 *참조되는(referenced)* 테이블이라고 합니다. 마찬가지로 참조하는 열과 참조되는 열이 있습니다.

위의 명령을 다음과 같이 줄일 수도 있습니다.

```sql
CREATE TABLE orders (
    order_id integer PRIMARY KEY,
    product_no integer REFERENCES products,
    quantity integer
);
```

열 목록이 없으면 참조되는 테이블의 기본 키가 참조되는 열로 사용되기 때문입니다.

일반적인 방법으로 외래 키 제약 조건에 직접 이름을 지정할 수 있습니다.

외래 키는 열 그룹을 제한하고 참조할 수도 있습니다. 이 경우 보통 그렇듯이 테이블 제약 조건 형식으로 써야 합니다. 다음은 인위적인 구문 예입니다.

```sql
CREATE TABLE t1 (
  a integer PRIMARY KEY,
  b integer,
  c integer,
  FOREIGN KEY (b, c) REFERENCES other_table (c1, c2)
);
```

물론 제약을 받는 열의 개수와 타입은 참조되는 열의 개수와 타입과 일치해야 합니다.

때로는 외래 키 제약 조건의 "다른 테이블"이 같은 테이블인 것이 유용합니다. 이를 *자기 참조(self-referential)* 외래 키라고 합니다. 예를 들어 테이블의 행이 트리 구조의 노드를 나타내게 하려면 다음과 같이 쓸 수 있습니다.

```sql
CREATE TABLE tree (
    node_id integer PRIMARY KEY,
    parent_id integer REFERENCES tree,
    name text,
    ...
);
```

최상위 노드의 `parent_id`는 NULL이고, NULL이 아닌 `parent_id` 항목은 테이블의 유효한 행을 참조하도록 제한됩니다.

테이블은 둘 이상의 외래 키 제약 조건을 가질 수 있습니다. 이것은 테이블 사이의 다대다 관계를 구현하는 데 사용합니다. 제품과 주문에 관한 테이블이 있는데, 이제 하나의 주문에 여러 제품이 들어갈 수 있게 하려고 한다고 가정해 보겠습니다(위의 구조에서는 허용되지 않았습니다). 다음과 같은 테이블 구조를 사용할 수 있습니다.

```sql
CREATE TABLE products (
    product_no integer PRIMARY KEY,
    name text,
    price numeric
);

CREATE TABLE orders (
    order_id integer PRIMARY KEY,
    shipping_address text,
    ...
);

CREATE TABLE order_items (
    product_no integer REFERENCES products,
    order_id integer REFERENCES orders,
    quantity integer,
    PRIMARY KEY (product_no, order_id)
);
```

마지막 테이블에서 기본 키가 외래 키와 겹친다는 점에 주목하세요.

외래 키가 어떤 제품과도 관련되지 않은 주문의 생성을 막는다는 것은 알고 있습니다. 하지만 제품을 참조하는 주문이 생성된 뒤 그 제품이 제거되면 어떻게 될까요? SQL에서는 이것도 처리할 수 있습니다. 직관적으로 몇 가지 선택지가 있습니다.

-   참조되는 제품의 삭제를 금지합니다

-   주문도 함께 삭제합니다

-   다른 방법은?

이를 보여 주기 위해 위의 다대다 관계 예제에 다음 정책을 구현해 보겠습니다. 누군가 (`order_items`를 통해) 주문에서 아직 참조하고 있는 제품을 제거하려고 하면 금지합니다. 누군가 주문을 제거하면 주문 항목도 함께 제거됩니다.

```sql
CREATE TABLE products (
    product_no integer PRIMARY KEY,
    name text,
    price numeric
);

CREATE TABLE orders (
    order_id integer PRIMARY KEY,
    shipping_address text,
    ...
);

CREATE TABLE order_items (
    product_no integer REFERENCES products ON DELETE RESTRICT,
    order_id integer REFERENCES orders ON DELETE CASCADE,
    quantity integer,
    PRIMARY KEY (product_no, order_id)
);
```

기본 `ON DELETE` 동작은 `ON DELETE NO ACTION`이며, 지정하지 않아도 됩니다. 이는 참조되는 테이블에서 삭제가 진행되도록 허용한다는 뜻입니다. 하지만 외래 키 제약 조건은 여전히 충족되어야 하므로 이 작업은 보통 오류로 끝납니다. 다만 외래 키 제약 조건의 검사를 트랜잭션의 나중 시점으로 지연할 수도 있습니다(이 장에서는 다루지 않습니다). 그런 경우 `NO ACTION` 설정은 제약 조건을 검사하기 전에 다른 명령으로 상황을 "바로잡을" 수 있게 합니다. 예를 들어 참조되는 테이블에 적절한 다른 행을 삽입하거나, 참조하는 테이블에서 이제 참조할 대상이 없어진 행을 삭제할 수 있습니다.

`RESTRICT`는 `NO ACTION`보다 엄격한 설정입니다. 참조되는 행의 삭제를 막습니다. `RESTRICT`는 검사를 트랜잭션의 나중 시점으로 지연하는 것을 허용하지 않습니다.

`CASCADE`는 참조되는 행이 삭제될 때 그 행을 참조하는 행도 자동으로 삭제되어야 함을 지정합니다.

다른 두 가지 옵션으로 `SET NULL`과 `SET DEFAULT`가 있습니다. 이 옵션은 참조되는 행이 삭제될 때 참조하는 행의 참조하는 열을 각각 null이나 기본값으로 설정합니다. 그렇다고 해서 제약 조건을 지키지 않아도 되는 것은 아니라는 점에 유의하세요. 예를 들어 동작이 `SET DEFAULT`를 지정하지만 기본값이 외래 키 제약 조건을 충족하지 않으면 작업이 실패합니다.

`ON DELETE` 동작의 적절한 선택은 관련된 테이블이 어떤 종류의 객체를 나타내는지에 따라 달라집니다. 참조하는 테이블이 참조되는 테이블이 나타내는 것의 구성 요소이고 독립적으로 존재할 수 없다면 `CASCADE`가 적절할 수 있습니다. 두 테이블이 독립적인 객체를 나타낸다면 `RESTRICT`나 `NO ACTION`이 더 적절합니다. 그러면 실제로 두 객체를 모두 삭제하려는 애플리케이션은 이를 명시적으로 밝히고 두 개의 삭제 명령을 실행해야 합니다. 위 예제에서 주문 항목은 주문의 일부이므로, 주문이 삭제되면 자동으로 삭제되는 것이 편리합니다. 하지만 제품과 주문은 서로 다른 것이므로, 제품을 삭제할 때 일부 주문 항목이 자동으로 삭제되게 하는 것은 문제가 될 수 있습니다. 외래 키 관계가 선택적인 정보를 나타낸다면 `SET NULL`이나 `SET DEFAULT` 동작이 적절할 수 있습니다. 예를 들어 제품 테이블에 제품 관리자에 대한 참조가 있는데 제품 관리자 항목이 삭제된다면, 제품의 제품 관리자를 null이나 기본값으로 설정하는 것이 유용할 수 있습니다.

`SET NULL`과 `SET DEFAULT` 동작에는 설정할 열을 지정하는 열 목록을 줄 수 있습니다. 보통은 외래 키 제약 조건의 모든 열이 설정됩니다. 일부만 설정하는 것은 몇몇 특수한 경우에 유용합니다. 다음 예제를 생각해 보세요.

```sql
CREATE TABLE tenants (
    tenant_id integer PRIMARY KEY
);

CREATE TABLE users (
    tenant_id integer REFERENCES tenants ON DELETE CASCADE,
    user_id integer NOT NULL,
    PRIMARY KEY (tenant_id, user_id)
);

CREATE TABLE posts (
    tenant_id integer REFERENCES tenants ON DELETE CASCADE,
    post_id integer NOT NULL,
    author_id integer,
    PRIMARY KEY (tenant_id, post_id),
    FOREIGN KEY (tenant_id, author_id) REFERENCES users ON DELETE SET NULL (author_id)
);
```

열을 지정하지 않으면 외래 키가 `tenant_id` 열도 null로 설정하게 되지만, 이 열은 기본 키의 일부로서 여전히 필요합니다.

`ON DELETE`와 비슷하게, 참조되는 열이 변경(갱신)될 때 호출되는 `ON UPDATE`도 있습니다. 가능한 동작은 같지만, `SET NULL`과 `SET DEFAULT`에 열 목록을 지정할 수 없습니다. 이 경우 `CASCADE`는 참조되는 열의 갱신된 값을 참조하는 행에 복사해야 한다는 뜻입니다. `ON UPDATE NO ACTION`(기본값)과 `ON UPDATE RESTRICT` 사이에도 눈에 띄는 차이가 있습니다. 전자는 갱신을 진행하도록 허용하고, 갱신 후의 상태에 대해 외래 키 제약 조건을 검사합니다. 후자는 갱신 후의 상태가 여전히 제약 조건을 충족하더라도 갱신이 실행되는 것을 막습니다. 따라서 참조되는 행을 구별되지만 같다고 비교되는 값(예를 들어 대소문자를 구분하지 않는 콜레이션을 가진 문자열 타입을 사용할 때, 대소문자만 다른 문자열)으로 갱신하는 것이 금지됩니다.

보통 참조하는 행은 참조하는 열 가운데 하나라도 null이면 외래 키 제약 조건을 충족하지 않아도 됩니다. 외래 키 선언에 `MATCH FULL`을 추가하면, 참조하는 행은 참조하는 열이 모두 null인 경우에만 제약 조건 충족을 면합니다(따라서 null과 null이 아닌 값이 섞여 있으면 `MATCH FULL` 제약 조건은 반드시 실패합니다). 참조하는 행이 외래 키 제약 조건의 충족을 피할 수 없게 하려면 참조하는 열을 `NOT NULL`로 선언하세요.

외래 키는 기본 키이거나 고유 제약 조건을 구성하는 열, 또는 부분 인덱스가 아닌 고유 인덱스의 열을 참조해야 합니다. 이는 참조하는 행에 일치하는 행이 있는지 효율적으로 조회할 수 있도록 참조되는 열에 항상 인덱스가 있다는 뜻입니다. 참조되는 테이블에서 행을 `DELETE`하거나 참조되는 열을 `UPDATE`하면 이전 값과 일치하는 행을 찾기 위해 참조하는 테이블을 스캔해야 하므로, 참조하는 열에도 인덱스를 만드는 것이 좋은 경우가 많습니다. 하지만 항상 필요한 것은 아니고 인덱스를 만드는 방법에도 선택지가 많으므로, 외래 키 제약 조건을 선언해도 참조하는 열에 인덱스가 자동으로 생성되지는 않습니다.

데이터의 갱신과 삭제에 관한 자세한 정보는 [6장](dml.md)에 있습니다. [CREATE TABLE](sql-createtable.md)의 레퍼런스 문서에서 외래 키 제약 조건 구문의 설명도 참고하세요.

## 5.5.6. 배제 제약 조건 {#DDL-CONSTRAINTS-EXCLUSION}

배제 제약 조건은 지정한 연산자를 사용하여 지정한 열이나 표현식에 대해 임의의 두 행을 비교할 때, 이러한 연산자 비교 가운데 하나 이상이 거짓이나 null을 반환하도록 보장합니다. 구문은 다음과 같습니다.

```sql
CREATE TABLE circles (
    c circle,
    EXCLUDE USING gist (c WITH &&)
);
```

자세한 내용은 [`CREATE TABLE ... CONSTRAINT ... EXCLUDE`](sql-createtable.md#SQL-CREATETABLE-EXCLUDE)도 참고하세요.

배제 제약 조건을 추가하면 제약 조건 선언에 지정한 타입의 인덱스가 자동으로 생성됩니다.
