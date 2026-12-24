<!-- 원문: https://www.postgresql.org/docs/19/ddl-temporal-tables.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 5.7. 시간 테이블 {#DDL-TEMPORAL-TABLES}

*시간 테이블*(temporal table)을 사용하면 이력의 여러 차원을 추적할 수 있습니다. *적용 시간*(application time)은 바깥세상에 있는 어떤 것의 이력을 추적하고, *시스템 시간*(system time)은 데이터베이스 자체의 이력을 추적합니다. (둘 다 하는 데이터베이스를 *이중 시간*(bitemporal)이라고도 합니다.) 이 절에서는 시간 테이블에서 이런 이력을 표현하고 관리하는 방법을 설명합니다.

## 5.7.1. 적용 시간 {#DDL-APPLICATION-TIME}

*적용 시간*은 테이블이 기술하는 엔터티의 이력을 가리킵니다. 시간 테이블이 아닌 일반적인 테이블에는 각 엔터티마다 행이 하나 있습니다. 시간 테이블에서는 행들이 이력의 서로 겹치지 않는 기간을 기술하는 한 엔터티가 여러 행을 가질 수 있습니다. 적용 시간을 사용하려면 각 행에 그 행이 언제 적용되는지를 표현하는 시작 시각과 종료 시각이 있어야 합니다.

다음 SQL은 적용 시간을 저장할 수 있는 시간 테이블을 생성합니다.

```sql
CREATE TABLE products (
    product_no integer,
    price numeric,
    valid_at daterange
);
```

시간 테이블의 레코드는 [그림 5.1](#TEMPORAL-ENTITIES-FIGURE)에서처럼 시간 축 위에 그려 볼 수 있습니다. 여기에서는 두 제품을 기술하는 세 개의 레코드를 보여 줍니다. 각 레코드는 제품 번호, 가격, 적용 시간의 세 가지 속성을 가진 튜플입니다. 제품 5는 처음에 2020년 1월 1일부터 5.00의 가격으로 제공되었지만, 2022년 1월 1일부터 8.00이 되었습니다. 두 번째 레코드에는 종료 시각이 지정되어 있지 않으며, 이는 무기한, 즉 미래의 모든 시간에 대해 참임을 나타냅니다. 마지막 레코드는 제품 6이 2021년 1월 1일에 9.00으로 출시되었다가 2024년 1월 1일에 취소되었음을 보여 줍니다.

<a id="TEMPORAL-ENTITIES-FIGURE"></a>**그림 5.1. 적용 시간 예제**

![temporal-entities](../../postgresql/images/temporal-entities.svg)

테이블에서 이 레코드들은 다음과 같습니다.

```text
 product_no | price |        valid_at
------------+-------+-------------------------
          5 |  5.00 | [2020-01-01,2022-01-01)
          5 |  8.00 | [2022-01-01,)
          6 |  9.00 | [2021-01-01,2024-01-01)
```

적용 시간은 단일 열(범위 또는 다중 범위)로 저장되므로 범위 타입 표기법으로 표시합니다. 범위에는 시작점이 포함되지만 끝점은 포함되지 않습니다. 이렇게 하면 인접한 두 범위가 겹치지 않으면서 모든 시점을 포함합니다. 범위 타입에 관한 자세한 정보는 [8.17절](rangetypes.md)을 참고하세요.

원칙적으로 적용 시간 범위/다중 범위가 있는 테이블은 적용 시간의 "순간"을 저장하는 테이블, 즉 초, 밀리초, 나노초 또는 사용할 수 있는 가장 세밀한 단위마다 하나씩 저장하는 테이블과 동등합니다. 하지만 그런 테이블에는 행이 너무 많아지므로, 범위/다중 범위는 같은 정보를 압축된 형태로 나타내는 최적화를 제공합니다. 또한 범위와 다중 범위는 레코드가 자주 바뀌지 않아 별개의 "버전"이 오랜 기간 지속되는 전형적인 시간 관련 작업에 더 편리한 인터페이스를 제공합니다.

### 5.7.1.1. 시간 기본 키와 고유 제약 조건 {#DDL-APPLICATION-TIME-PRIMARY-KEYS}

적용 시간이 있는 테이블은 시간 테이블이 아닌 테이블과 엔터티 고유성의 개념이 다릅니다. 시간 기본 키를 사용하여 시간에 따른 엔터티 고유성을 강제할 수 있습니다. 일반 기본 키에는 열이 하나 이상 있고, 모든 열이 `NOT NULL`이며, 모든 열의 값을 결합한 것이 고유합니다. 시간 기본 키에도 그런 열이 하나 이상 있지만, 행이 언제 적용되는지를 나타내는 범위 타입 또는 다중 범위 타입의 마지막 열이 추가로 있습니다. 키의 일반 부분은 어느 순간에든 고유해야 하지만, 적용 시간이 겹치지 않으면 고유하지 않은 행도 허용됩니다.

시간 기본 키를 생성하는 구문은 다음과 같습니다.

```sql
CREATE TABLE products (
    product_no integer,
    price numeric,
    valid_at daterange,
    PRIMARY KEY (product_no, valid_at WITHOUT OVERLAPS)
);
```

이 예제에서 `product_no`는 키에서 시간과 관련 없는 부분이고, `valid_at`은 적용 시간이 들어 있는 범위 열입니다.

`WITHOUT OVERLAPS` 열은 (키의 다른 부분과 마찬가지로) 암묵적으로 `NOT NULL`입니다. 또한 빈 값, 즉 `'empty'` 범위나 `{}` 다중 범위를 포함할 수 없습니다. 빈 적용 시간은 아무런 의미가 없기 때문입니다.

기본 키가 아닌 시간 고유 제약 조건을 생성할 수도 있습니다. 구문은 비슷합니다.

```sql
CREATE TABLE products (
    product_no integer,
    price numeric,
    valid_at daterange,
    UNIQUE (product_no, valid_at WITHOUT OVERLAPS)
);
```

시간 고유 제약 조건도 적용 시간에 빈 범위/다중 범위를 금지하지만, 그 열이 (고유 제약 조건의 다른 열과 마찬가지로) null인 것은 허용됩니다.

시간 기본 키와 고유 제약 조건은 B-Tree 인덱스가 아니라 GiST 인덱스([65.2절](https://www.postgresql.org/docs/19/gist.html) 참고)로 뒷받침됩니다. 실제로 시간 기본 키나 제약 조건을 생성하려면 데이터베이스에 키의 시간과 관련 없는 부분을 위한 GiST 연산자 클래스가 있도록 [btree_gist](btree-gist.md) 확장을 설치해야 합니다.

시간 기본 키와 고유 제약 조건은 배제 제약 조건([5.5.6절](ddl-constraints.md#DDL-CONSTRAINTS-EXCLUSION) 참고)과 동작이 같습니다. 여기서 각 일반 키 부분은 같음으로 비교되고 적용 시간은 겹침으로 비교됩니다. 예를 들면 `EXCLUDE USING gist (id WITH =, valid_at WITH &&)`와 같습니다. 유일한 차이는 빈 적용 시간도 금지한다는 것입니다.

### 5.7.1.2. 시간 외래 키 {#DDL-APPLICATION-TIME-FOREIGN-KEYS}

시간 외래 키는 적용 시간이 있는 한 테이블에서 적용 시간이 있는 다른 테이블로의 참조입니다. 시간과 관련 없는 참조에 참조되는 키가 존재해야 하는 것과 마찬가지로, 시간 참조에도 참조되는 키가 존재해야 하지만 (적어도) 참조가 존재하는 이력 전체에 걸쳐 존재해야 합니다. 따라서 `variants` 테이블이 `products` 테이블을 참조하고, 제품 5의 변형이 `[2020-01-01,2026-01-01)`의 적용 시간을 가진다면, 제품 5는 그 기간 내내 존재해야 합니다.

다음 스키마로 `variants` 테이블을 생성할 수 있습니다(아직 외래 키는 없습니다).

```sql
CREATE TABLE variants (
  id         integer,
  product_no integer,
  name       text,
  valid_at   daterange,
  PRIMARY KEY (id, valid_at WITHOUT OVERLAPS)
);
```

모범 사례로 시간 기본 키를 포함했지만, 외래 키에 반드시 필요한 것은 아닙니다.

[그림 5.2](#TEMPORAL-REFERENCES-FIGURE)는 제품 5(녹색)와 이를 참조하는 두 변형(노란색)을 같은 시간 축에 표시합니다. 변형 8(Medium)이 먼저 출시되었고, 그다음 변형 9(XXL)가 출시되었습니다. 참조되는 제품이 두 변형의 이력 전체에 걸쳐 존재하므로 둘 다 외래 키 제약 조건을 충족합니다.

<a id="TEMPORAL-REFERENCES-FIGURE"></a>**그림 5.2. 시간 외래 키 예제**

![temporal-references](../../postgresql/images/temporal-references.svg)

테이블에서 이 레코드들은 다음과 같습니다.

```text
 id | product_no |  name  |        valid_at
----+------------+--------+-------------------------
  8 |          5 | Medium | [2021-01-01,2023-06-01)
  9 |          5 | XXL    | [2022-03-01,2024-06-01)
```

시간 참조가 참조되는 테이블의 단일 행으로 충족될 필요는 없다는 점에 유의하세요. 제품 5는 변형 8의 이력 중간에 가격이 바뀌었지만 참조는 여전히 유효합니다. 참조되는 이력이 참조하는 행을 포함하는지 검사할 때는 일치하는 모든 행의 조합을 사용합니다.

테이블에 시간 외래 키를 추가하는 구문은 다음과 같습니다.

```sql
CREATE TABLE variants (
  id         integer,
  product_no integer,
  name       text,
  valid_at   daterange,
  PRIMARY KEY (id, valid_at WITHOUT OVERLAPS),
  FOREIGN KEY (product_no, PERIOD valid_at) REFERENCES products (product_no, PERIOD valid_at)
);
```

참조하는 테이블과 참조되는 테이블 모두에서 적용 시간 열에 키워드 `PERIOD`를 사용해야 한다는 점에 유의하세요.

참조되는 테이블에는 참조되는 열과 일치하는 시간 기본 키나 고유 제약 조건이 있어야 합니다.

PostgreSQL은 `NO ACTION` 동작을 사용하는 시간 외래 키를 지원하지만, `RESTRICT`, `CASCADE`, `SET NULL`, `SET DEFAULT`는 지원하지 않습니다.

## 5.7.2. 시스템 시간 {#DDL-SYSTEM-TIME}

*시스템 시간*은 테이블이 기술하는 엔터티가 아니라 데이터베이스 테이블의 이력을 가리킵니다. 각 행이 언제 삽입/갱신/삭제되었는지를 담습니다.

PostgreSQL은 현재 시스템 시간을 지원하지 않지만 트리거를 사용하여 흉내 낼 수 있으며, 이런 기능을 제공하는 외부 확장도 있습니다.
