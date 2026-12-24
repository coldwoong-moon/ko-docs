<!-- 원문: https://www.postgresql.org/docs/19/bloom.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# F.6. bloom: 블룸 필터 인덱스 접근 메서드 {#BLOOM}

`bloom`은 [블룸 필터](https://en.wikipedia.org/wiki/Bloom_filter)를 바탕으로 한 인덱스 접근 메서드를 제공합니다.

블룸 필터는 어떤 요소가 집합의 구성원인지 검사하는 데 사용하는 공간 효율적인 자료 구조입니다. 인덱스 접근 메서드의 경우, 인덱스를 생성할 때 크기가 결정되는 시그니처를 통해 일치하지 않는 튜플을 빠르게 제외할 수 있게 해 줍니다.

시그니처는 인덱싱된 어트리뷰트를 손실이 있는 방식으로 표현한 것이므로 거짓 양성(false positive)을 보고하기 쉽습니다. 즉 집합에 없는 요소가 집합에 있다고 보고될 수 있습니다. 따라서 인덱스 검색 결과는 항상 힙 항목의 실제 어트리뷰트 값을 사용하여 다시 검사해야 합니다. 시그니처가 클수록 거짓 양성의 가능성이 줄어 쓸모없는 힙 방문 횟수가 줄지만, 물론 인덱스도 커져서 스캔이 느려집니다.

이 유형의 인덱스는 테이블에 어트리뷰트가 많고 쿼리가 그 어트리뷰트의 임의의 조합을 검사할 때 가장 유용합니다. 전통적인 btree 인덱스는 블룸 인덱스보다 빠르지만, 블룸 인덱스 하나면 충분한 곳에서 가능한 모든 쿼리를 지원하려면 많은 btree 인덱스가 필요할 수 있습니다. 하지만 블룸 인덱스는 동등 쿼리만 지원하는 반면 btree 인덱스는 부등식 검색과 범위 검색도 수행할 수 있다는 점에 유의하세요.

## F.6.1. 매개변수 {#BLOOM-PARAMETERS}

`bloom` 인덱스는 `WITH` 절에서 다음 매개변수를 받습니다.

`length`
:   각 시그니처(인덱스 항목)의 비트 단위 길이입니다. 가장 가까운 `16`의 배수로 올림합니다. 기본값은 `80`비트이고 최댓값은 `4096`입니다.

`col1 — col32`
:   각 인덱스 열에 대해 생성되는 비트의 수입니다. 각 매개변수의 이름은 그것이 제어하는 인덱스 열의 번호를 나타냅니다. 기본값은 `2`비트이고 최댓값은 `4095`입니다. 실제로 사용되지 않는 인덱스 열에 대한 매개변수는 무시됩니다.

## F.6.2. 예제 {#BLOOM-EXAMPLES}

다음은 블룸 인덱스를 생성하는 예입니다.

```sql
CREATE INDEX bloomidx ON tbloom USING bloom (i1,i2,i3)
       WITH (length=80, col1=2, col2=2, col3=4);
```

이 인덱스는 시그니처 길이 80비트로 생성되며, 어트리뷰트 i1과 i2는 2비트에, 어트리뷰트 i3은 4비트에 매핑됩니다. `length`, `col1`, `col2`는 기본값을 가지므로 그 지정을 생략할 수도 있었습니다.

다음은 블룸 인덱스의 정의와 사용, 그리고 동등한 btree 인덱스와의 비교를 보여 주는 더 완전한 예입니다. 블룸 인덱스는 btree 인덱스보다 상당히 작으며 성능이 더 좋을 수 있습니다.

```text
=# CREATE TABLE tbloom AS
   SELECT
     (random() * 1000000)::int AS i1,
     (random() * 1000000)::int AS i2,
     (random() * 1000000)::int AS i3,
     (random() * 1000000)::int AS i4,
     (random() * 1000000)::int AS i5,
     (random() * 1000000)::int AS i6
   FROM
  generate_series(1,10000000);
SELECT 10000000
```

이 큰 테이블에 대한 순차 스캔은 오랜 시간이 걸립니다.

```text
=# EXPLAIN ANALYZE SELECT * FROM tbloom WHERE i2 = 898732 AND i5 = 123451;
                                              QUERY PLAN
-------------------------------------------------------------------​-----------------------------------
 Seq Scan on tbloom  (cost=0.00..213744.00 rows=250 width=24) (actual time=357.059..357.059 rows=0.00 loops=1)
   Filter: ((i2 = 898732) AND (i5 = 123451))
   Rows Removed by Filter: 10000000
   Buffers: shared hit=63744
 Planning Time: 0.346 ms
 Execution Time: 357.076 ms
(6 rows)
```

btree 인덱스를 정의하더라도 결과는 여전히 순차 스캔입니다.

```text
=# CREATE INDEX btreeidx ON tbloom (i1, i2, i3, i4, i5, i6);
CREATE INDEX
=# SELECT pg_size_pretty(pg_relation_size('btreeidx'));
 pg_size_pretty
----------------
 386 MB
(1 row)
=# EXPLAIN ANALYZE SELECT * FROM tbloom WHERE i2 = 898732 AND i5 = 123451;
                                              QUERY PLAN
-------------------------------------------------------------------​-----------------------------------
 Seq Scan on tbloom  (cost=0.00..213744.00 rows=2 width=24) (actual time=351.016..351.017 rows=0.00 loops=1)
   Filter: ((i2 = 898732) AND (i5 = 123451))
   Rows Removed by Filter: 10000000
   Buffers: shared hit=63744
 Planning Time: 0.138 ms
 Execution Time: 351.035 ms
(6 rows)
```

이런 유형의 검색을 처리하는 데는 테이블에 블룸 인덱스를 정의하는 것이 btree보다 낫습니다.

```text
=# CREATE INDEX bloomidx ON tbloom USING bloom (i1, i2, i3, i4, i5, i6);
CREATE INDEX
=# SELECT pg_size_pretty(pg_relation_size('bloomidx'));
 pg_size_pretty
----------------
 153 MB
(1 row)
=# EXPLAIN ANALYZE SELECT * FROM tbloom WHERE i2 = 898732 AND i5 = 123451;
                                                     QUERY PLAN
-------------------------------------------------------------------​--------------------------------------------------
 Bitmap Heap Scan on tbloom  (cost=1792.00..1799.69 rows=2 width=24) (actual time=22.605..22.606 rows=0.00 loops=1)
   Recheck Cond: ((i2 = 898732) AND (i5 = 123451))
   Rows Removed by Index Recheck: 2300
   Heap Blocks: exact=2256
   Buffers: shared hit=21864
   ->  Bitmap Index Scan on bloomidx  (cost=0.00..178436.00 rows=1 width=0) (actual time=20.005..20.005 rows=2300.00 loops=1)
         Index Cond: ((i2 = 898732) AND (i5 = 123451))
         Index Searches: 1
         Buffers: shared hit=19608
 Planning Time: 0.099 ms
 Execution Time: 22.632 ms
(11 rows)
```

이제 btree 검색의 주된 문제는 검색 조건이 선행 인덱스 열을 제한하지 않을 때 btree가 비효율적이라는 것입니다. btree에 더 나은 전략은 각 열에 별도의 인덱스를 생성하는 것입니다. 그러면 플래너는 다음과 같은 것을 선택합니다.

```text
=# CREATE INDEX btreeidx1 ON tbloom (i1);
CREATE INDEX
=# CREATE INDEX btreeidx2 ON tbloom (i2);
CREATE INDEX
=# CREATE INDEX btreeidx3 ON tbloom (i3);
CREATE INDEX
=# CREATE INDEX btreeidx4 ON tbloom (i4);
CREATE INDEX
=# CREATE INDEX btreeidx5 ON tbloom (i5);
CREATE INDEX
=# CREATE INDEX btreeidx6 ON tbloom (i6);
CREATE INDEX
=# EXPLAIN ANALYZE SELECT * FROM tbloom WHERE i2 = 898732 AND i5 = 123451;
                                                        QUERY PLAN
-------------------------------------------------------------------​--------------------------------------------------------
 Bitmap Heap Scan on tbloom  (cost=9.29..13.30 rows=1 width=24) (actual time=0.032..0.033 rows=0.00 loops=1)
   Recheck Cond: ((i5 = 123451) AND (i2 = 898732))
   Buffers: shared read=6
   ->  BitmapAnd  (cost=9.29..9.29 rows=1 width=0) (actual time=0.047..0.047 rows=0.00 loops=1)
         Buffers: shared hit=6
         ->  Bitmap Index Scan on btreeidx5  (cost=0.00..4.52 rows=11 width=0) (actual time=0.026..0.026 rows=7.00 loops=1)
               Index Cond: (i5 = 123451)
               Index Searches: 1
               Buffers: shared hit=3
         ->  Bitmap Index Scan on btreeidx2  (cost=0.00..4.52 rows=11 width=0) (actual time=0.007..0.007 rows=8.00 loops=1)
               Index Cond: (i2 = 898732)
               Index Searches: 1
               Buffers: shared hit=3
 Planning Time: 0.264 ms
 Execution Time: 0.047 ms
(15 rows)
```

이 쿼리는 단일 인덱스 중 어느 것을 사용하는 것보다 훨씬 빠르게 실행되지만, 인덱스 크기에서 대가를 치릅니다. 단일 열 btree 인덱스는 각각 88.5 MB를 차지하므로 필요한 총 공간은 531 MB이며, 블룸 인덱스가 사용하는 공간의 세 배가 넘습니다.

## F.6.3. 연산자 클래스 인터페이스 {#BLOOM-OPERATOR-CLASS-INTERFACE}

블룸 인덱스의 연산자 클래스에는 인덱싱되는 데이터 타입의 해시 함수와 검색을 위한 동등 연산자만 필요합니다. 다음 예는 `text` 데이터 타입의 연산자 클래스 정의를 보여 줍니다.

```sql
CREATE OPERATOR CLASS text_ops
DEFAULT FOR TYPE text USING bloom AS
    OPERATOR    1   =(text, text),
    FUNCTION    1   hashtext(text);
```

## F.6.4. 한계 {#BLOOM-LIMITATIONS}

-   이 모듈에는 `int4`와 `text`의 연산자 클래스만 포함되어 있습니다.

-   검색에는 `=` 연산자만 지원됩니다. 하지만 앞으로 합집합과 교집합 연산을 갖춘 배열 지원을 추가할 수 있습니다.

-   `bloom` 접근 메서드는 `UNIQUE` 인덱스를 지원하지 않습니다.

-   `bloom` 접근 메서드는 `NULL` 값 검색을 지원하지 않습니다.

## F.6.5. 저자 {#BLOOM-AUTHORS}

Teodor Sigaev [teodor@postgrespro.ru](mailto:teodor@postgrespro.ru), Postgres Professional, 러시아 모스크바

Alexander Korotkov [a.korotkov@postgrespro.ru](mailto:a.korotkov@postgrespro.ru), Postgres Professional, 러시아 모스크바

Oleg Bartunov [obartunov@postgrespro.ru](mailto:obartunov@postgrespro.ru), Postgres Professional, 러시아 모스크바
