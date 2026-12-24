<!-- 원문: https://www.postgresql.org/docs/19/btree-gin.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.7. btree_gin: B-tree 동작을 하는 GIN 연산자 클래스 {#BTREE-GIN}

`btree_gin`은 데이터 타입 `int2`, `int4`, `int8`, `float4`, `float8`, `timestamp with time zone`, `timestamp without time zone`, `time with time zone`, `time without time zone`, `date`, `interval`, `oid`, `money`, `"char"`, `varchar`, `text`, `bytea`, `bit`, `varbit`, `macaddr`, `macaddr8`, `inet`, `cidr`, `uuid`, `name`, `bool`, `bpchar`, 그리고 모든 `enum` 타입에 대해 B-tree와 동등한 동작을 구현하는 GIN 연산자 클래스를 제공합니다.

일반적으로 이 연산자 클래스들은 동등한 표준 B-tree 인덱스 메서드보다 성능이 좋지 않으며, 표준 B-tree 코드의 주요 기능 하나, 즉 유일성을 강제하는 기능이 없습니다. 하지만 GIN 테스트와 다른 GIN 연산자 클래스를 개발하기 위한 바탕으로는 유용합니다. 또한 GIN으로 인덱싱할 수 있는 열과 B-tree로 인덱싱할 수 있는 열을 모두 검사하는 쿼리의 경우, 비트맵 AND로 결합해야 하는 별도의 두 인덱스를 생성하는 것보다 이 연산자 클래스 중 하나를 사용하는 다중 열 GIN 인덱스를 생성하는 것이 더 효율적일 수 있습니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.7.1. 사용 예 {#BTREE-GIN-EXAMPLE-USAGE}

```sql
CREATE TABLE test (a int4);
-- create index
CREATE INDEX testidx ON test USING GIN (a);
-- query
SELECT * FROM test WHERE a < 10;
```

## F.7.2. 저자 {#BTREE-GIN-AUTHORS}

Teodor Sigaev([teodor@stack.net](mailto:teodor@stack.net))와 Oleg Bartunov([oleg@sai.msu.su](mailto:oleg@sai.msu.su)). 추가 정보는 [http://www.sai.msu.su/~megera/oddmuse/index.cgi/Gin](http://www.sai.msu.su/~megera/oddmuse/index.cgi/Gin)를 참고하세요.
