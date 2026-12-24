<!-- 원문: https://www.postgresql.org/docs/19/dml-returning.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 6.4. 수정된 행의 데이터 반환하기 {#DML-RETURNING}

수정된 행을 조작하는 동안 그 행에서 데이터를 얻는 것이 유용할 때가 있습니다. `INSERT`, `UPDATE`, `DELETE`, `MERGE` 명령에는 모두 이를 지원하는 선택적인 `RETURNING` 절이 있습니다. `RETURNING`을 사용하면 데이터를 수집하기 위해 추가 데이터베이스 쿼리를 수행하지 않아도 되며, 그러지 않으면 수정된 행을 확실하게 식별하기 어려울 때 특히 유용합니다.

`RETURNING` 절에 허용되는 내용은 `SELECT` 명령의 출력 목록과 같습니다([7.3절](queries-select-lists.md) 참고). 명령의 대상 테이블의 열 이름이나 그 열을 사용하는 값 표현식을 포함할 수 있습니다. 흔히 사용하는 줄임 표기는 `RETURNING *`이며, 대상 테이블의 모든 열을 순서대로 선택합니다.

`INSERT`에서 `RETURNING`이 사용할 수 있는 기본 데이터는 삽입된 그대로의 행입니다. 단순한 삽입에서는 클라이언트가 제공한 데이터를 반복할 뿐이므로 별로 유용하지 않습니다. 하지만 계산된 기본값에 의존할 때는 매우 편리할 수 있습니다. 예를 들어 고유 식별자를 제공하기 위해 [`serial`](datatype-numeric.md#DATATYPE-SERIAL) 열을 사용할 때, `RETURNING`은 새 행에 할당된 ID를 반환할 수 있습니다.

```sql
CREATE TABLE users (firstname text, lastname text, id serial PRIMARY KEY);

INSERT INTO users (firstname, lastname) VALUES ('Joe', 'Cool') RETURNING id;
```

`RETURNING` 절은 `INSERT ... SELECT`와 함께 사용할 때도 매우 유용합니다.

`UPDATE`에서 `RETURNING`이 사용할 수 있는 기본 데이터는 수정된 행의 새 내용입니다. 예를 들면 다음과 같습니다.

```sql
UPDATE products SET price = price * 1.10
  WHERE price <= 99.99
  RETURNING name, price AS new_price;
```

`DELETE`에서 `RETURNING`이 사용할 수 있는 기본 데이터는 삭제된 행의 내용입니다. 예를 들면 다음과 같습니다.

```sql
DELETE FROM products
  WHERE obsoletion_date = 'today'
  RETURNING *;
```

`MERGE`에서 `RETURNING`이 사용할 수 있는 기본 데이터는 원본 행의 내용과 삽입, 갱신 또는 삭제된 대상 행의 내용입니다. 원본과 대상에 같은 열이 많은 경우가 꽤 흔하므로, `RETURNING *`를 지정하면 중복된 열이 많아질 수 있습니다. 따라서 원본 행이나 대상 행만 반환하도록 한정하는 것이 더 유용한 경우가 많습니다. 예를 들면 다음과 같습니다.

```sql
MERGE INTO products p USING new_products n ON p.product_no = n.product_no
  WHEN NOT MATCHED THEN INSERT VALUES (n.product_no, n.name, n.price)
  WHEN MATCHED THEN UPDATE SET name = n.name, price = n.price
  RETURNING p.*;
```

이러한 각 명령에서 수정된 행의 이전 내용과 새 내용을 명시적으로 반환할 수도 있습니다. 예를 들면 다음과 같습니다.

```sql
UPDATE products SET price = price * 1.10
  WHERE price <= 99.99
  RETURNING name, old.price AS old_price, new.price AS new_price,
            new.price - old.price AS price_change;
```

이 예제에서 `new.price`라고 쓰는 것은 `price`라고만 쓰는 것과 같지만 의미가 더 분명해집니다.

이전 값과 새 값을 반환하는 이 구문은 `INSERT`, `UPDATE`, `DELETE`, `MERGE` 명령에서 사용할 수 있지만, 보통 `INSERT`의 이전 값은 `NULL`이고 `DELETE`의 새 값은 `NULL`입니다. 하지만 이러한 명령에서도 이 구문이 유용한 상황이 있습니다. 예를 들어 [`ON CONFLICT DO SELECT/UPDATE`](sql-insert.md#SQL-ON-CONFLICT) 절이 있는 `INSERT`에서 충돌하는 행의 이전 값은 `NULL`이 아닙니다. 마찬가지로 [재작성 규칙](sql-createrule.md)에 의해 `DELETE`가 `UPDATE`로 바뀌면 새 값이 `NULL`이 아닐 수 있습니다.

대상 테이블에 트리거([37장](triggers.md))가 있으면 `RETURNING`이 사용할 수 있는 데이터는 트리거가 수정한 행입니다. 따라서 트리거가 계산한 열을 확인하는 것도 `RETURNING`의 흔한 용도입니다.
