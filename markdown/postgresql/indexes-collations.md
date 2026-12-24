<!-- 원문: https://www.postgresql.org/docs/19/indexes-collations.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 11.11. 인덱스와 콜레이션 {#INDEXES-COLLATIONS}

인덱스는 인덱스 열마다 하나의 콜레이션만 지원할 수 있습니다. 여러 콜레이션에 관심이 있다면 여러 인덱스가 필요할 수 있습니다.

다음 문을 생각해 보세요.

```sql
CREATE TABLE test1c (
    id integer,
    content varchar COLLATE "x"
);

CREATE INDEX test1c_content_index ON test1c (content);
```

인덱스는 자동으로 기반 열의 콜레이션을 사용합니다. 따라서 다음 형식의 쿼리는

```sql
SELECT * FROM test1c WHERE content > constant;
```

비교가 기본적으로 열의 콜레이션을 사용하므로 인덱스를 사용할 수 있습니다. 하지만 이 인덱스는 다른 콜레이션이 관련된 쿼리의 속도를 높일 수 없습니다. 따라서 이를테면 다음 형식의 쿼리에도

```sql
SELECT * FROM test1c WHERE content > constant COLLATE "y";
```

관심이 있다면, 다음과 같이 `"y"` 콜레이션을 지원하는 추가 인덱스를 만들 수 있습니다.

```sql
CREATE INDEX test1c_content_y_index ON test1c (content COLLATE "y");
```
