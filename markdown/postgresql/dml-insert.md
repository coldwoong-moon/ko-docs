<!-- 원문: https://www.postgresql.org/docs/19/dml-insert.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 6.1. 데이터 삽입하기 {#DML-INSERT}

테이블을 생성하면 데이터가 들어 있지 않습니다. 데이터베이스가 쓸모 있으려면 먼저 데이터를 삽입해야 합니다. 데이터는 한 번에 한 행씩 삽입됩니다. 하나의 명령으로 둘 이상의 행을 삽입할 수도 있지만, 완전한 행이 아닌 것은 삽입할 수 없습니다. 일부 열의 값만 알고 있더라도 완전한 행을 만들어야 합니다.

새 행을 생성하려면 [INSERT](sql-insert.md) 명령을 사용합니다. 이 명령에는 테이블 이름과 열 값이 필요합니다. 예를 들어 [5장](ddl.md)의 제품 테이블을 생각해 보겠습니다.

```sql
CREATE TABLE products (
    product_no integer,
    name text,
    price numeric
);
```

행을 삽입하는 명령의 예는 다음과 같습니다.

```sql
INSERT INTO products VALUES (1, 'Cheese', 9.99);
```

데이터 값은 열이 테이블에 나타나는 순서대로 쉼표로 구분하여 나열합니다. 보통 데이터 값은 리터럴(상수)이지만 스칼라 표현식도 허용됩니다.

위의 구문에는 테이블에서 열의 순서를 알아야 한다는 단점이 있습니다. 이를 피하기 위해 열을 명시적으로 나열할 수도 있습니다. 예를 들어 다음 두 명령은 모두 위의 명령과 같은 효과가 있습니다.

```sql
INSERT INTO products (product_no, name, price) VALUES (1, 'Cheese', 9.99);
INSERT INTO products (name, price, product_no) VALUES ('Cheese', 9.99, 1);
```

많은 사용자는 항상 열 이름을 나열하는 것이 좋은 관행이라고 생각합니다.

모든 열의 값이 있지 않다면 일부를 생략할 수 있습니다. 이 경우 해당 열은 기본값으로 채워집니다. 예를 들면 다음과 같습니다.

```sql
INSERT INTO products (product_no, name) VALUES (1, 'Cheese');
INSERT INTO products VALUES (1, 'Cheese');
```

두 번째 형식은 PostgreSQL 확장입니다. 주어진 값의 개수만큼 왼쪽부터 열을 채우고 나머지는 기본값으로 채웁니다.

명확하게 하기 위해 개별 열이나 전체 행에 대해 기본값을 명시적으로 요청할 수도 있습니다.

```sql
INSERT INTO products (product_no, name, price) VALUES (1, 'Cheese', DEFAULT);
INSERT INTO products DEFAULT VALUES;
```

하나의 명령으로 여러 행을 삽입할 수 있습니다.

```sql
INSERT INTO products (product_no, name, price) VALUES
    (1, 'Cheese', 9.99),
    (2, 'Bread', 1.99),
    (3, 'Milk', 2.99);
```

쿼리의 결과(행이 없거나, 하나이거나, 여러 개일 수 있음)를 삽입할 수도 있습니다.

```sql
INSERT INTO products (product_no, name, price)
  SELECT product_no, name, price FROM new_products
    WHERE release_date = 'today';
```

이렇게 하면 삽입할 행을 계산하는 데 SQL 쿼리 메커니즘([7장](queries.md))의 모든 기능을 사용할 수 있습니다.

!!! tip "Tip"

    한 번에 많은 데이터를 삽입할 때는 [COPY](sql-copy.md) 명령을 사용하는 것을 고려하세요. [INSERT](sql-insert.md) 명령만큼 유연하지는 않지만 더 효율적입니다. 대량 적재 성능을 높이는 방법에 관한 자세한 정보는 [14.4절](populate.md)을 참고하세요.
