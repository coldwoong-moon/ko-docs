<!-- 원문: https://www.postgresql.org/docs/19/rules-materializedviews.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 39.3. 구체화된 뷰 {#RULES-MATERIALIZEDVIEWS}

PostgreSQL의 구체화된 뷰는 뷰와 마찬가지로 규칙 시스템을 사용하지만, 결과를 테이블과 비슷한 형태로 지속시킵니다. 다음 둘 사이의

```sql
CREATE MATERIALIZED VIEW mymatview AS SELECT * FROM mytab;
```

그리고 다음과 같습니다.

```sql
CREATE TABLE mymatview AS SELECT * FROM mytab;
```

주된 차이는, 구체화된 뷰는 이후에 직접 갱신할 수 없으며, 구체화된 뷰를 생성하는 데 사용한 쿼리가 뷰의 쿼리가 저장되는 것과 정확히 같은 방식으로 저장되어 다음과 같이 구체화된 뷰의 새로운 데이터를 생성할 수 있다는 것입니다.

```sql
REFRESH MATERIALIZED VIEW mymatview;
```

PostgreSQL 시스템 카탈로그에 있는 구체화된 뷰에 관한 정보는 테이블이나 뷰의 경우와 정확히 같습니다. 따라서 파서에게 구체화된 뷰는 테이블이나 뷰와 똑같은 릴레이션입니다. 쿼리에서 구체화된 뷰를 참조하면 데이터는 테이블에서처럼 구체화된 뷰에서 직접 반환됩니다. 규칙은 구체화된 뷰를 채우는 데만 사용됩니다.

구체화된 뷰에 저장된 데이터에 접근하는 것은 기반 테이블에 직접 또는 뷰를 통해 접근하는 것보다 훨씬 빠른 경우가 많지만, 데이터가 항상 최신인 것은 아닙니다. 하지만 최신 데이터가 필요하지 않은 경우도 있습니다. 판매를 기록하는 테이블을 생각해 보세요.

```sql
CREATE TABLE invoice (
    invoice_no    integer        PRIMARY KEY,
    seller_no     integer,       -- ID of salesperson
    invoice_date  date,          -- date of sale
    invoice_amt   numeric(13,2)  -- amount of sale
);
```

사람들이 과거 판매 데이터를 빠르게 그래프로 그릴 수 있기를 원한다면 요약하고 싶을 수 있으며, 현재 날짜의 불완전한 데이터에는 신경 쓰지 않을 수 있습니다.

```sql
CREATE MATERIALIZED VIEW sales_summary AS
  SELECT
      seller_no,
      invoice_date,
      sum(invoice_amt)::numeric(13,2) AS sales_amt
    FROM invoice
    WHERE invoice_date < CURRENT_DATE
    GROUP BY
      seller_no,
      invoice_date;

CREATE UNIQUE INDEX sales_summary_seller
  ON sales_summary (seller_no, invoice_date);
```

이 구체화된 뷰는 영업 사원을 위해 만든 대시보드에 그래프를 표시하는 데 유용할 수 있습니다. 다음 SQL 문을 사용하여 매일 밤 통계를 업데이트하는 작업을 예약할 수 있습니다.

```sql
REFRESH MATERIALIZED VIEW sales_summary;
```

구체화된 뷰의 또 다른 용도는 외부 데이터 래퍼를 통해 원격 시스템에서 가져온 데이터에 더 빠르게 접근할 수 있게 하는 것입니다. 아래는 `file_fdw`를 사용하는 간단한 예와 소요 시간이지만, 로컬 시스템의 캐시를 사용하고 있으므로 원격 시스템에 접근하는 것과 비교한 성능 차이는 보통 여기에 표시된 것보다 클 것입니다. `file_fdw`는 인덱스를 지원하지 않는 반면, 구체화된 뷰에 인덱스를 둘 수 있는 기능도 활용하고 있다는 점에 주목하세요. 이 이점은 다른 종류의 외부 데이터 접근에는 적용되지 않을 수 있습니다.

설정:

```sql
CREATE EXTENSION file_fdw;
CREATE SERVER local_file FOREIGN DATA WRAPPER file_fdw;
CREATE FOREIGN TABLE words (word text NOT NULL)
  SERVER local_file
  OPTIONS (filename '/usr/share/dict/words');
CREATE MATERIALIZED VIEW wrd AS SELECT * FROM words;
CREATE UNIQUE INDEX wrd_word ON wrd (word);
CREATE EXTENSION pg_trgm;
CREATE INDEX wrd_trgm ON wrd USING gist (word gist_trgm_ops);
VACUUM ANALYZE wrd;
```

이제 단어의 맞춤법을 검사해 봅시다. `file_fdw`를 직접 사용하면 다음과 같습니다.

```text
SELECT count(*) FROM words WHERE word = 'caterpiler';

 count
-------
     0
(1 row)
```

`EXPLAIN ANALYZE`로 보면 다음과 같습니다.

```text
 Aggregate  (cost=21763.99..21764.00 rows=1 width=0) (actual time=188.180..188.181 rows=1.00 loops=1)
   ->  Foreign Scan on words  (cost=0.00..21761.41 rows=1032 width=0) (actual time=188.177..188.177 rows=0.00 loops=1)
         Filter: (word = 'caterpiler'::text)
         Rows Removed by Filter: 479829
         Foreign File: /usr/share/dict/words
         Foreign File Size: 4953699
 Planning time: 0.118 ms
 Execution time: 188.273 ms
```

대신 구체화된 뷰를 사용하면 쿼리가 훨씬 빠릅니다.

```text
 Aggregate  (cost=4.44..4.45 rows=1 width=0) (actual time=0.042..0.042 rows=1.00 loops=1)
   ->  Index Only Scan using wrd_word on wrd  (cost=0.42..4.44 rows=1 width=0) (actual time=0.039..0.039 rows=0.00 loops=1)
         Index Cond: (word = 'caterpiler'::text)
         Heap Fetches: 0
         Index Searches: 1
 Planning time: 0.164 ms
 Execution time: 0.117 ms
```

어느 쪽이든 단어의 철자가 틀렸으므로, 원했을 법한 단어를 찾아봅시다. 다시 `file_fdw`와 `pg_trgm`을 사용합니다.

```text
SELECT word FROM words ORDER BY word <-> 'caterpiler' LIMIT 10;

     word
---------------
 cater
 caterpillar
 Caterpillar
 caterpillars
 caterpillar's
 Caterpillar's
 caterer
 caterer's
 caters
 catered
(10 rows)
```

```text
 Limit  (cost=11583.61..11583.64 rows=10 width=32) (actual time=1431.591..1431.594 rows=10.00 loops=1)
   ->  Sort  (cost=11583.61..11804.76 rows=88459 width=32) (actual time=1431.589..1431.591 rows=10.00 loops=1)
         Sort Key: ((word <-> 'caterpiler'::text))
         Sort Method: top-N heapsort  Memory: 25kB
         ->  Foreign Scan on words  (cost=0.00..9672.05 rows=88459 width=32) (actual time=0.057..1286.455 rows=479829.00 loops=1)
               Foreign File: /usr/share/dict/words
               Foreign File Size: 4953699
 Planning time: 0.128 ms
 Execution time: 1431.679 ms
```

구체화된 뷰를 사용하면 다음과 같습니다.

```text
 Limit  (cost=0.29..1.06 rows=10 width=10) (actual time=187.222..188.257 rows=10.00 loops=1)
   ->  Index Scan using wrd_trgm on wrd  (cost=0.29..37020.87 rows=479829 width=10) (actual time=187.219..188.252 rows=10.00 loops=1)
         Order By: (word <-> 'caterpiler'::text)
         Index Searches: 1
 Planning time: 0.196 ms
 Execution time: 198.640 ms
```

원격 데이터를 로컬 데이터베이스에 주기적으로 업데이트하는 것을 용인할 수 있다면 성능상의 이점이 상당할 수 있습니다.
