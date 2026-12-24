<!-- 원문: https://www.postgresql.org/docs/19/ddl-default.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 5.2. 기본값 {#DDL-DEFAULT}

열에는 기본값을 할당할 수 있습니다. 새 행을 생성할 때 일부 열의 값을 지정하지 않으면 해당 열은 각각의 기본값으로 채워집니다. 데이터 조작 명령에서 기본값이 무엇인지 알지 못해도 열을 기본값으로 설정하도록 명시적으로 요청할 수도 있습니다. (데이터 조작 명령에 관한 자세한 내용은 [6장](dml.md)에 있습니다.)

기본값을 명시적으로 선언하지 않으면 기본값은 null 값입니다. null 값은 알 수 없는 데이터를 나타낸다고 볼 수 있으므로 보통 이것이 합리적입니다.

테이블 정의에서 기본값은 열의 데이터 타입 뒤에 씁니다. 예를 들면 다음과 같습니다.

```sql
CREATE TABLE products (
    product_no integer,
    name text,
    price numeric DEFAULT 9.99
);
```

기본값은 표현식일 수 있으며, 이 표현식은 (테이블을 생성할 때가 *아니라*) 기본값을 삽입할 때마다 평가됩니다. 흔한 예로 `timestamp` 열의 기본값을 `CURRENT_TIMESTAMP`로 지정하면 행을 삽입한 시각으로 설정됩니다. 또 다른 흔한 예는 각 행에 "일련번호"를 생성하는 것입니다. PostgreSQL에서는 보통 다음과 같이 합니다.

```sql
CREATE TABLE products (
    product_no integer DEFAULT nextval('products_product_no_seq'),
    ...
);
```

여기에서 `nextval()` 함수는 *시퀀스 객체*에서 연속된 값을 제공합니다([9.18절](functions-sequence.md) 참고). 이런 구성은 매우 흔하므로 특별한 줄임 표기가 있습니다.

```sql
CREATE TABLE products (
    product_no SERIAL,
    ...
);
```

`SERIAL` 줄임 표기는 [8.1.4절](datatype-numeric.md#DATATYPE-SERIAL)에서 자세히 설명합니다.
