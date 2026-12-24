<!-- 원문: https://www.postgresql.org/docs/19/btree-gist.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.8. btree_gist: B-tree 동작을 하는 GiST 연산자 클래스 {#BTREE-GIST}

`btree_gist`는 데이터 타입 `int2`, `int4`, `int8`, `float4`, `float8`, `numeric`, `timestamp with time zone`, `timestamp without time zone`, `time with time zone`, `time without time zone`, `date`, `interval`, `oid`, `money`, `char`, `varchar`, `text`, `bytea`, `bit`, `varbit`, `macaddr`, `macaddr8`, `inet`, `cidr`, `uuid`, `bool`과 모든 `enum` 타입에 대해 B-tree와 동등한 동작을 구현하는 GiST 인덱스 연산자 클래스를 제공합니다.

일반적으로 이 연산자 클래스들은 동등한 표준 B-tree 인덱스 메서드보다 성능이 좋지 않으며, 표준 B-tree 코드의 주요 기능 하나, 즉 유일성을 강제하는 기능이 없습니다. 하지만 아래에서 설명하는 것처럼 B-tree 인덱스로는 사용할 수 없는 몇 가지 다른 기능을 제공합니다. 또한 이 연산자 클래스들은 일부 열은 GiST로만 인덱싱할 수 있는 데이터 타입이고 다른 열은 단순한 데이터 타입인 다중 열 GiST 인덱스가 필요할 때 유용합니다. 마지막으로 이 연산자 클래스들은 GiST 테스트와 다른 GiST 연산자 클래스를 개발하기 위한 바탕으로 유용합니다.

일반적인 B-tree 검색 연산자 외에도 `btree_gist`는 `<>`("같지 않음")에 대한 인덱스 지원을 제공합니다. 이는 아래에서 설명하는 것처럼 [배제 제약 조건](sql-createtable.md#SQL-CREATETABLE-EXCLUDE)과 함께 사용하면 유용할 수 있습니다.

또한 자연스러운 거리 척도가 있는 데이터 타입에 대해 `btree_gist`는 거리 연산자 `<->`를 정의하고, 이 연산자를 사용하는 최근접 이웃 검색에 대한 GiST 인덱스 지원을 제공합니다. 거리 연산자는 `int2`, `int4`, `int8`, `float4`, `float8`, `timestamp with time zone`, `timestamp without time zone`, `time without time zone`, `date`, `interval`, `oid`, `money`에 대해 제공됩니다.

기본적으로 `btree_gist`는 `sortsupport`를 사용하여 *정렬* 모드로 GiST 인덱스를 빌드합니다. 이렇게 하면 보통 인덱스 빌드 속도가 훨씬 빨라집니다. 인덱스를 생성할 때 `buffering` 매개변수를 사용하여 버퍼링 빌드 전략으로 되돌리는 것도 여전히 가능합니다.

이 모듈은 "신뢰할 수 있는" 것으로 간주됩니다. 즉 현재 데이터베이스에 대한 `CREATE` 권한이 있는 슈퍼유저가 아닌 사용자도 설치할 수 있습니다.

## F.8.1. 사용 예 {#BTREE-GIST-EXAMPLE-USAGE}

`btree` 대신 `btree_gist`를 사용하는 간단한 예입니다.

```sql
CREATE TABLE test (a int4);
-- create index
CREATE INDEX testidx ON test USING GIST (a);
-- query
SELECT * FROM test WHERE a < 10;
-- nearest-neighbor search: find the ten entries closest to "42"
SELECT *, a <-> 42 AS dist FROM test ORDER BY a <-> 42 LIMIT 10;
```

[배제 제약 조건](sql-createtable.md#SQL-CREATETABLE-EXCLUDE)을 사용하여 동물원의 우리 하나에는 한 종류의 동물만 있을 수 있다는 규칙을 강제합니다.

```text
=> CREATE TABLE zoo (
  cage   INTEGER,
  animal TEXT,
  EXCLUDE USING GIST (cage WITH =, animal WITH <>)
);

=> INSERT INTO zoo VALUES(123, 'zebra');
INSERT 0 1
=> INSERT INTO zoo VALUES(123, 'zebra');
INSERT 0 1
=> INSERT INTO zoo VALUES(123, 'lion');
ERROR:  conflicting key value violates exclusion constraint "zoo_cage_animal_excl"
DETAIL:  Key (cage, animal)=(123, lion) conflicts with existing key (cage, animal)=(123, zebra).
=> INSERT INTO zoo VALUES(124, 'lion');
INSERT 0 1
```

## F.8.2. `inet`/`cidr` 열의 `btree_gist` 인덱스 {#BTREE-GIST-INET-INDEXES}

`btree_gist`가 제공하는 `gist_inet_ops`와 `gist_cidr_ops` 연산자 클래스는 신뢰할 수 없는 것으로 밝혀졌습니다. 인덱스 항목을 생성할 때 사용하는 근사 때문에 인덱스 검색이 관련 행을 찾지 못할 수 있습니다. 이는 이 연산자 클래스를 사용하는 인덱스의 내용을 재정의하지 않고는 고칠 수 없습니다. 따라서 이 연산자 클래스들은 이러한 설계 결함이 없는 내장 GiST `inet_ops` 연산자 클래스로 대체되어 사용 중단되고 있습니다.

첫 단계로 PostgreSQL 버전 19는 `gist_inet_ops`와 `gist_cidr_ops`에서 기본 연산자 클래스 표시를 제거하고, 대신 `inet_ops`를 `inet`과 `cidr` 열의 기본값으로 표시합니다. 그 결과 대부분의 문맥에서 결함이 있는 연산자 클래스가 `inet_ops`로 투명하게 대체됩니다. 정말로 필요하다면 사용할 연산자 클래스를 명시적으로 지정하여 결함이 있는 연산자 클래스를 사용하는 인덱스를 여전히 생성할 수 있습니다. 예를 들면 다음과 같습니다.

```sql
CREATE TABLE mytable (addr inet);
CREATE INDEX dubious_index ON mytable USING GIST (addr gist_inet_ops);
```

하지만 pg_upgrade는 구현상의 제한 때문에 이 변경을 처리할 수 없습니다. `gist_inet_ops`나 `gist_cidr_ops` 인덱스가 들어 있는 v19 이전 데이터베이스를 업그레이드하도록 요청하면, pg_upgrade는 실패하고 업그레이드하기 전에 그 인덱스를 교체하라고 알려 줍니다. 이는 대략 다음과 같은 모습입니다.

```sql
CREATE INDEX good_index ON mytable USING GIST (addr inet_ops);
DROP INDEX bad_index;
```

## F.8.3. 저자 {#BTREE-GIST-AUTHORS}

Teodor Sigaev([teodor@stack.net](mailto:teodor@stack.net)), Oleg Bartunov([oleg@sai.msu.su](mailto:oleg@sai.msu.su)), Janko Richter([jankorichter@yahoo.de](mailto:jankorichter@yahoo.de)), Paul Jungwirth([pj@illuminatedcomputing.com](mailto:pj@illuminatedcomputing.com)). 추가 정보는 [http://www.sai.msu.su/~megera/postgres/gist/](http://www.sai.msu.su/~megera/postgres/gist/)를 참고하세요.
