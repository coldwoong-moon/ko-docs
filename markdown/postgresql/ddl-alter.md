<!-- 원문: https://www.postgresql.org/docs/19/ddl-alter.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 5.8. 테이블 수정하기 {#DDL-ALTER}

테이블을 생성한 뒤 실수를 했다는 것을 깨닫거나 애플리케이션의 요구 사항이 바뀌면, 테이블을 삭제하고 다시 생성할 수 있습니다. 하지만 테이블이 이미 데이터로 채워져 있거나 다른 데이터베이스 객체(예: 외래 키 제약 조건)가 테이블을 참조하고 있다면 이것은 편리한 방법이 아닙니다. 따라서 PostgreSQL은 기존 테이블을 수정하는 명령들을 제공합니다. 이것은 테이블에 들어 있는 데이터를 변경하는 것과 개념적으로 다르다는 점에 유의하세요. 여기에서는 테이블의 정의, 즉 구조를 변경하는 데 관심이 있습니다.

다음과 같은 작업을 할 수 있습니다.

-   열 추가

-   열 제거

-   제약 조건 추가

-   제약 조건 제거

-   기본값 변경

-   열 데이터 타입 변경

-   열 이름 바꾸기

-   테이블 이름 바꾸기

이 모든 작업은 [ALTER TABLE](sql-altertable.md) 명령으로 수행하며, 이 명령의 레퍼런스 페이지에는 여기에서 설명하는 것보다 자세한 내용이 있습니다.

## 5.8.1. 열 추가하기 {#DDL-ALTER-ADDING-A-COLUMN}

열을 추가하려면 다음과 같은 명령을 사용합니다.

```sql
ALTER TABLE products ADD COLUMN description text;
```

새 열은 처음에 지정된 기본값으로 채워집니다(`DEFAULT` 절을 지정하지 않으면 null).

!!! tip "Tip"

    상수 기본값을 가진 열을 추가할 때는 `ALTER TABLE` 문을 실행하는 시점에 테이블의 각 행을 갱신할 필요가 없습니다. 대신 다음에 행에 접근할 때 기본값이 반환되고 테이블을 다시 쓸 때 적용되므로, 큰 테이블에서도 `ALTER TABLE`이 매우 빠릅니다.

    기본값이 변동성인 경우(예: `clock_timestamp()`) 각 행을 `ALTER TABLE`이 실행되는 시점에 계산한 값으로 갱신해야 합니다. 특히 어차피 열을 대부분 기본값이 아닌 값으로 채울 생각이라면, 오래 걸릴 수 있는 갱신 작업을 피하기 위해 기본값 없이 열을 추가하고, `UPDATE`를 사용하여 올바른 값을 삽입한 다음, 아래에서 설명하는 대로 원하는 기본값을 추가하는 것이 나을 수 있습니다.

일반적인 구문을 사용하여 열에 제약 조건도 동시에 정의할 수 있습니다.

```sql
ALTER TABLE products ADD COLUMN description text CHECK (description <> '');
```

사실 `CREATE TABLE`에서 열 설명에 적용할 수 있는 모든 옵션을 여기에서 사용할 수 있습니다. 하지만 기본값은 지정한 제약 조건을 충족해야 하며, 그러지 않으면 `ADD`가 실패한다는 점을 기억하세요. 또는 새 열을 올바르게 채운 뒤에 나중에 제약 조건을 추가할 수도 있습니다(아래 참고).

## 5.8.2. 열 제거하기 {#DDL-ALTER-REMOVING-A-COLUMN}

열을 제거하려면 다음과 같은 명령을 사용합니다.

```sql
ALTER TABLE products DROP COLUMN description;
```

열에 있던 데이터는 모두 사라집니다. 열과 관련된 테이블 제약 조건도 삭제됩니다. 하지만 다른 테이블의 외래 키 제약 조건이 열을 참조하고 있다면 PostgreSQL은 그 제약 조건을 조용히 삭제하지 않습니다. `CASCADE`를 추가하여 열에 의존하는 모든 것의 삭제를 허가할 수 있습니다.

```sql
ALTER TABLE products DROP COLUMN description CASCADE;
```

이 동작의 기반이 되는 일반적인 메커니즘에 관한 설명은 [5.16절](ddl-depend.md)을 참고하세요.

## 5.8.3. 제약 조건 추가하기 {#DDL-ALTER-ADDING-A-CONSTRAINT}

제약 조건을 추가하려면 테이블 제약 조건 구문을 사용합니다. 예를 들면 다음과 같습니다.

```sql
ALTER TABLE products ADD CHECK (name <> '');
ALTER TABLE products ADD CONSTRAINT some_name UNIQUE (product_no);
ALTER TABLE products ADD FOREIGN KEY (product_group_id) REFERENCES product_groups;
```

보통 테이블 제약 조건으로 쓰지 않는 not-null 제약 조건을 추가하려면 다음과 같은 특별한 구문을 사용할 수 있습니다.

```sql
ALTER TABLE products ALTER COLUMN product_no SET NOT NULL;
```

열에 이미 not-null 제약 조건이 있으면 이 명령은 조용히 아무 일도 하지 않습니다.

제약 조건은 즉시 검사되므로, 제약 조건을 추가하려면 먼저 테이블 데이터가 제약 조건을 충족해야 합니다.

## 5.8.4. 제약 조건 제거하기 {#DDL-ALTER-REMOVING-A-CONSTRAINT}

제약 조건을 제거하려면 그 이름을 알아야 합니다. 직접 이름을 지정했다면 쉽습니다. 그러지 않았다면 시스템이 생성한 이름을 할당했으므로 그 이름을 알아내야 합니다. psql 명령 `\d tablename`이 도움이 됩니다. 다른 인터페이스도 테이블의 세부 사항을 살펴보는 방법을 제공할 수 있습니다. 그런 다음 명령은 다음과 같습니다.

```sql
ALTER TABLE products DROP CONSTRAINT some_name;
```

열을 삭제할 때와 마찬가지로, 다른 것이 의존하는 제약 조건을 삭제하려면 `CASCADE`를 추가해야 합니다. 한 예로 외래 키 제약 조건은 참조되는 열의 고유 제약 조건이나 기본 키 제약 조건에 의존합니다.

not-null 제약 조건을 삭제할 때는 간소화된 구문을 사용할 수 있습니다.

```sql
ALTER TABLE products ALTER COLUMN product_no DROP NOT NULL;
```

이것은 not-null 제약 조건을 추가하는 `SET NOT NULL` 구문과 대응합니다. 열에 not-null 제약 조건이 없으면 이 명령은 조용히 아무 일도 하지 않습니다. (열은 not-null 제약 조건을 최대 하나만 가질 수 있으므로, 이 명령이 어떤 제약 조건에 작용하는지는 모호하지 않습니다.)

## 5.8.5. 열의 기본값 변경하기 {#DDL-ALTER-COLUMN-DEFAULT}

열에 새 기본값을 설정하려면 다음과 같은 명령을 사용합니다.

```sql
ALTER TABLE products ALTER COLUMN price SET DEFAULT 7.77;
```

이것은 테이블의 기존 행에는 영향을 주지 않으며, 이후의 `INSERT` 명령에 대한 기본값만 변경한다는 점에 유의하세요.

기본값을 제거하려면 다음을 사용합니다.

```sql
ALTER TABLE products ALTER COLUMN price DROP DEFAULT;
```

이것은 사실상 기본값을 null로 설정하는 것과 같습니다. 따라서 정의되지 않은 기본값을 삭제해도 오류가 아닙니다. 기본값이 암묵적으로 null 값이기 때문입니다.

## 5.8.6. 열의 데이터 타입 변경하기 {#DDL-ALTER-COLUMN-TYPE}

열을 다른 데이터 타입으로 변환하려면 다음과 같은 명령을 사용합니다.

```sql
ALTER TABLE products ALTER COLUMN price TYPE numeric(10,2);
```

이 명령은 열의 기존 항목을 모두 암시적 캐스트로 새 타입으로 변환할 수 있는 경우에만 성공합니다. 더 복잡한 변환이 필요하면 이전 값에서 새 값을 계산하는 방법을 지정하는 `USING` 절을 추가할 수 있습니다.

PostgreSQL은 열의 기본값(있는 경우)과 열과 관련된 모든 제약 조건을 새 타입으로 변환하려고 시도합니다. 하지만 이러한 변환은 실패하거나 예상치 못한 결과를 낼 수 있습니다. 타입을 변경하기 전에 열의 모든 제약 조건을 삭제하고, 변경한 뒤에 적절히 수정한 제약 조건을 다시 추가하는 것이 가장 좋은 경우가 많습니다.

## 5.8.7. 열 이름 바꾸기 {#DDL-ALTER-RENAMING-COLUMN}

열의 이름을 바꾸려면 다음과 같이 합니다.

```sql
ALTER TABLE products RENAME COLUMN product_no TO product_number;
```

## 5.8.8. 테이블 이름 바꾸기 {#DDL-ALTER-RENAMING-TABLE}

테이블의 이름을 바꾸려면 다음과 같이 합니다.

```sql
ALTER TABLE products RENAME TO items;
```
