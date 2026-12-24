<!-- 원문: https://github.com/pgvector/pgvector/blob/v1.0.0/README.md | pgvector 1.0.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# pgvector

Postgres를 위한 오픈 소스 벡터 유사도 검색

벡터를 나머지 데이터와 함께 저장하세요. 다음을 지원합니다:

- 정확한 최근접 이웃 검색과 근사 최근접 이웃 검색
- 단정밀도, 반정밀도, 이진, 희소 벡터
- L2 거리, 내적, 코사인 거리, L1 거리, 해밍 거리, 자카드 거리
- Postgres 클라이언트가 있는 모든 [언어](#languages)

[ACID](https://en.wikipedia.org/wiki/ACID) 준수, 특정 시점 복구, JOIN을 비롯한 Postgres의 다른 [훌륭한 기능](https://www.postgresql.org/about/)도 모두 사용할 수 있습니다

벡터가 많으신가요? [양자화](#scaling)로 확장하세요

[![빌드 상태](https://github.com/pgvector/pgvector/actions/workflows/build.yml/badge.svg)](https://github.com/pgvector/pgvector/actions)

## 설치

### Linux와 Mac

확장을 컴파일하고 설치합니다(Postgres 15 이상 지원)

```sh
cd /tmp
git clone --branch v1.0.0 https://github.com/pgvector/pgvector.git
cd pgvector
make
make install # may need sudo
```

문제가 생기면 [설치 참고 사항](#installation-notes-linux-and-mac)을 확인하세요

[Docker](#docker), [Homebrew](#homebrew), [PGXN](#pgxn), [APT](#apt), [Yum](#yum), [pkg](#pkg), [APK](#apk), [conda-forge](#conda-forge)로도 설치할 수 있으며, [Postgres.app](#postgresapp)과 많은 [호스팅 제공업체](#hosted-postgres)에는 미리 설치되어 있습니다. [GitHub Actions](https://github.com/pgvector/setup-pgvector)를 위한 안내도 있습니다.

### Windows

[Visual Studio의 C++ 지원](https://learn.microsoft.com/en-us/cpp/build/building-on-the-command-line?view=msvc-170#download-and-install-the-tools)이 설치되어 있는지 확인하고 `x64 Native Tools Command Prompt for VS [version]`을 관리자 권한으로 실행하세요. 그런 다음 `nmake`로 빌드합니다:

```cmd
set "PGROOT=C:\Program Files\PostgreSQL\19"
cd %TEMP%
git clone --branch v1.0.0 https://github.com/pgvector/pgvector.git
cd pgvector
nmake /F Makefile.win
nmake /F Makefile.win install
```

문제가 생기면 [설치 참고 사항](#installation-notes-windows)을 확인하세요

[Docker](#docker)나 [conda-forge](#conda-forge)로도 설치할 수 있습니다.

## 시작하기

확장을 활성화합니다(사용하려는 데이터베이스마다 한 번씩 수행)

```tsql
CREATE EXTENSION vector;
```

3차원 벡터 열을 만듭니다

```sql
CREATE TABLE items (id bigserial PRIMARY KEY, embedding vector(3));
```

벡터를 삽입합니다

```sql
INSERT INTO items (embedding) VALUES ('[1,2,3]'), ('[4,5,6]');
```

L2 거리로 최근접 이웃을 가져옵니다

```sql
SELECT * FROM items ORDER BY embedding <-> '[3,1,2]' LIMIT 5;
```

내적(`<#>`), 코사인 거리(`<=>`), L1 거리(`<+>`)도 지원합니다

참고: Postgres는 연산자에 대해 `ASC` 순서의 인덱스 스캔만 지원하므로 `<#>`는 음의 내적을 반환합니다

## 저장하기

벡터 열이 있는 새 테이블을 만듭니다

```sql
CREATE TABLE items (id bigserial PRIMARY KEY, embedding vector(3));
```

또는 기존 테이블에 벡터 열을 추가합니다

```sql
ALTER TABLE items ADD COLUMN embedding vector(3);
```

[반정밀도](#half-precision-vectors), [이진](#binary-vectors), [희소](#sparse-vectors) 벡터도 지원합니다

벡터를 삽입합니다

```sql
INSERT INTO items (embedding) VALUES ('[1,2,3]'), ('[4,5,6]');
```

또는 `COPY`로 벡터를 대량으로 로드합니다([예제](https://github.com/pgvector/pgvector-python/blob/master/examples/loading/example.py))

```sql
COPY items (embedding) FROM STDIN WITH (FORMAT BINARY);
```

벡터를 업서트합니다

```sql
INSERT INTO items (id, embedding) VALUES (1, '[1,2,3]'), (2, '[4,5,6]')
    ON CONFLICT (id) DO UPDATE SET embedding = EXCLUDED.embedding;
```

벡터를 갱신합니다

```sql
UPDATE items SET embedding = '[1,2,3]' WHERE id = 1;
```

벡터를 삭제합니다

```sql
DELETE FROM items WHERE id = 1;
```

## 쿼리하기

벡터의 최근접 이웃을 가져옵니다

```sql
SELECT * FROM items ORDER BY embedding <-> '[3,1,2]' LIMIT 5;
```

지원하는 거리 함수는 다음과 같습니다:

- `<->` - L2 거리
- `<#>` - (음의) 내적
- `<=>` - 코사인 거리
- `<+>` - L1 거리
- `<~>` - 해밍 거리(이진 벡터)
- `<%>` - 자카드 거리(이진 벡터)

행의 최근접 이웃을 가져옵니다

```sql
SELECT * FROM items WHERE id != 1 ORDER BY embedding <-> (SELECT embedding FROM items WHERE id = 1) LIMIT 5;
```

일정 거리 안에 있는 행을 가져옵니다

```sql
SELECT * FROM items WHERE embedding <-> '[3,1,2]' < 5;
```

참고: 인덱스를 사용하려면 `ORDER BY`와 `LIMIT`를 함께 사용하세요

#### 거리

거리를 가져옵니다

```sql
SELECT embedding <-> '[3,1,2]' AS distance FROM items;
```

내적의 경우 -1을 곱하세요(`<#>`가 음의 내적을 반환하기 때문)

```tsql
SELECT (embedding <#> '[3,1,2]') * -1 AS inner_product FROM items;
```

코사인 유사도에는 1 - 코사인 거리를 사용하세요

```sql
SELECT 1 - (embedding <=> '[3,1,2]') AS cosine_similarity FROM items;
```

#### 집계

벡터의 평균을 구합니다

```sql
SELECT AVG(embedding) FROM items;
```

벡터 그룹별 평균을 구합니다

```sql
SELECT category_id, AVG(embedding) FROM items GROUP BY category_id;
```

## 인덱싱

기본적으로 pgvector는 정확한 최근접 이웃 검색을 수행하며, 이는 완벽한 재현율을 제공합니다.

인덱스를 추가하면 재현율을 일부 희생하고 속도를 얻는 근사 최근접 이웃 검색을 사용할 수 있습니다. 일반적인 인덱스와 달리, 근사 인덱스를 추가한 뒤에는 쿼리 결과가 달라집니다.

지원하는 인덱스 유형은 다음과 같습니다:

- [HNSW](#hnsw)
- [IVFFlat](#ivfflat)

## HNSW

HNSW 인덱스는 다층 그래프를 만듭니다. (속도-재현율 절충 면에서) IVFFlat보다 쿼리 성능이 좋지만, 빌드 시간이 더 오래 걸리고 메모리를 더 많이 사용합니다. 또한 IVFFlat과 같은 학습 단계가 없으므로 테이블에 데이터가 없어도 인덱스를 만들 수 있습니다.

사용하려는 거리 함수마다 인덱스를 추가하세요.

L2 거리

```sql
CREATE INDEX ON items USING hnsw (embedding vector_l2_ops);
```

참고: `halfvec`에는 `halfvec_l2_ops`를, `sparsevec`에는 `sparsevec_l2_ops`를 사용하세요(다른 거리 함수도 마찬가지입니다)

내적

```sql
CREATE INDEX ON items USING hnsw (embedding vector_ip_ops);
```

코사인 거리

```sql
CREATE INDEX ON items USING hnsw (embedding vector_cosine_ops);
```

L1 거리

```sql
CREATE INDEX ON items USING hnsw (embedding vector_l1_ops);
```

해밍 거리

```sql
CREATE INDEX ON items USING hnsw (embedding bit_hamming_ops);
```

자카드 거리

```sql
CREATE INDEX ON items USING hnsw (embedding bit_jaccard_ops);
```

지원하는 타입은 다음과 같습니다:

- `vector` - 최대 2,000차원
- `halfvec` - 최대 4,000차원
- `bit` - 최대 64,000차원
- `sparsevec` - 최대 1,000개의 0이 아닌 요소

### 인덱스 옵션

HNSW 매개변수를 지정합니다

- `m` - 계층당 최대 연결 수(기본값 16)
- `ef_construction` - 그래프를 구성하기 위한 동적 후보 목록의 크기(기본값 64)

```sql
CREATE INDEX ON items USING hnsw (embedding vector_l2_ops) WITH (m = 16, ef_construction = 64);
```

`ef_construction` 값이 클수록 재현율이 좋아지지만 인덱스 빌드 시간과 삽입 속도에서 손해를 봅니다.

### 쿼리 옵션

검색을 위한 동적 후보 목록의 크기를 지정합니다(기본값 40)

```sql
SET hnsw.ef_search = 100;
```

값이 클수록 재현율이 좋아지지만 속도에서 손해를 봅니다.

단일 쿼리에만 설정하려면 트랜잭션 안에서 `SET LOCAL`을 사용하세요

```sql
BEGIN;
SET LOCAL hnsw.ef_search = 100;
SELECT ...
COMMIT;
```

방문할 튜플의 최대 개수를 지정합니다(기본값 20,000)

```sql
SET hnsw.max_scan_tuples = 20000;
```

참고: 이 값은 근사치이며 초기 스캔에는 영향을 주지 않습니다

사용할 메모리의 최대량을 `work_mem`의 배수로 지정합니다(기본값 1)

```sql
SET hnsw.scan_mem_multiplier = 2;
```

### 인덱스 빌드 시간

그래프가 `maintenance_work_mem`에 들어가면 인덱스가 훨씬 빠르게 빌드됩니다

```sql
SET maintenance_work_mem = '8GB';
```

그래프가 더 이상 들어가지 않으면 알림이 표시됩니다

```text
NOTICE:  hnsw graph no longer fits into maintenance_work_mem after 100000 tuples
DETAIL:  Building will take significantly more time.
HINT:  Increase maintenance_work_mem to speed up builds.
```

참고: 서버의 메모리를 고갈시킬 만큼 `maintenance_work_mem`을 크게 설정하지 마세요

다른 인덱스 유형과 마찬가지로 초기 데이터를 로드한 뒤에 인덱스를 만드는 편이 더 빠릅니다

병렬 워커 수(기본값 2)를 늘려 인덱스 생성 속도를 높일 수도 있습니다

```sql
SET max_parallel_maintenance_workers = 7; -- plus leader
```

워커 수가 많으면 `max_parallel_workers`(기본값 8)를 늘려야 할 수 있습니다

[인덱스 옵션](#index-options)도 빌드 시간에 큰 영향을 줍니다(재현율이 낮지 않다면 기본값을 사용하세요)

대규모에서 빌드 시간을 줄이려면 [이진 양자화](#binary-quantization)를 사용하세요

### 인덱싱 진행 상황

[인덱싱 진행 상황](https://www.postgresql.org/docs/current/progress-reporting.html#CREATE-INDEX-PROGRESS-REPORTING)을 확인합니다

```sql
SELECT phase, round(100.0 * blocks_done / nullif(blocks_total, 0), 1) AS "%" FROM pg_stat_progress_create_index;
```

HNSW의 단계는 다음과 같습니다:

1. `initializing`
2. `loading tuples`

## IVFFlat

IVFFlat 인덱스는 벡터를 리스트로 나눈 다음, 쿼리 벡터에 가장 가까운 리스트의 부분 집합을 검색합니다. HNSW보다 빌드가 빠르고 메모리를 덜 사용하지만, (속도-재현율 절충 면에서) 쿼리 성능은 낮습니다.

좋은 재현율을 얻는 세 가지 핵심은 다음과 같습니다:

1. 테이블에 데이터가 어느 정도 있는 *뒤에* 인덱스를 만듭니다
2. 적절한 리스트 수를 선택합니다. 행이 1백만 개 이하이면 `rows / 1000`, 1백만 개가 넘으면 `sqrt(rows)`에서 시작하는 것이 좋습니다
3. 쿼리할 때 적절한 [프로브](#query-options_1) 수를 지정합니다(클수록 재현율에 좋고 작을수록 속도에 좋음). `sqrt(lists)`에서 시작하는 것이 좋습니다

사용하려는 거리 함수마다 인덱스를 추가하세요.

L2 거리

```sql
CREATE INDEX ON items USING ivfflat (embedding vector_l2_ops) WITH (lists = 100);
```

참고: `halfvec`에는 `halfvec_l2_ops`를 사용하세요(다른 거리 함수도 마찬가지입니다)

내적

```sql
CREATE INDEX ON items USING ivfflat (embedding vector_ip_ops) WITH (lists = 100);
```

코사인 거리

```sql
CREATE INDEX ON items USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
```

해밍 거리

```sql
CREATE INDEX ON items USING ivfflat (embedding bit_hamming_ops) WITH (lists = 100);
```

지원하는 타입은 다음과 같습니다:

- `vector` - 최대 2,000차원
- `halfvec` - 최대 4,000차원
- `bit` - 최대 64,000차원

### 쿼리 옵션

프로브 수를 지정합니다(기본값은 -1이며 `sqrt(lists)`를 뜻합니다)

```sql
SET ivfflat.probes = 10;
```

값이 클수록 재현율이 좋아지지만 속도에서 손해를 봅니다. 정확한 최근접 이웃 검색을 하려면 리스트 수와 같게 설정할 수 있습니다(이때 플래너는 인덱스를 사용하지 않습니다)

단일 쿼리에만 설정하려면 트랜잭션 안에서 `SET LOCAL`을 사용하세요

```sql
BEGIN;
SET LOCAL ivfflat.probes = 10;
SELECT ...
COMMIT;
```

### 인덱스 빌드 시간

병렬 워커 수(기본값 2)를 늘려 큰 테이블의 인덱스 생성 속도를 높입니다

```sql
SET max_parallel_maintenance_workers = 7; -- plus leader
```

워커 수가 많으면 `max_parallel_workers`(기본값 8)도 늘려야 할 수 있습니다

### 인덱싱 진행 상황

[인덱싱 진행 상황](https://www.postgresql.org/docs/current/progress-reporting.html#CREATE-INDEX-PROGRESS-REPORTING)을 확인합니다

```sql
SELECT phase, round(100.0 * tuples_done / nullif(tuples_total, 0), 1) AS "%" FROM pg_stat_progress_create_index;
```

IVFFlat의 단계는 다음과 같습니다:

1. `initializing`
2. `performing k-means`
3. `assigning tuples`
4. `loading tuples`

참고: `%`는 `loading tuples` 단계에서만 채워집니다

## 필터링

`WHERE` 절이 있는 최근접 이웃 쿼리를 인덱싱하는 방법은 몇 가지가 있습니다.

```sql
SELECT * FROM items WHERE category_id = 123 ORDER BY embedding <-> '[3,1,2]' LIMIT 5;
```

필터 열에 인덱스를 만드는 것부터 시작하는 것이 좋습니다. 많은 경우 이것으로 빠르고 정확한 최근접 이웃 검색을 할 수 있습니다. Postgres에는 이를 위한 여러 [인덱스 유형](https://www.postgresql.org/docs/current/indexes-types.html)이 있습니다: B-tree(기본값), hash, GiST, SP-GiST, GIN, BRIN.

```sql
CREATE INDEX ON items (category_id);
```

열이 여러 개이면 [다중 열 인덱스](https://www.postgresql.org/docs/current/indexes-multicolumn.html)를 고려하세요.

```sql
CREATE INDEX ON items (location_id, category_id);
```

정확한 인덱스는 낮은 비율의 행과 일치하는 조건에서 잘 동작합니다. 그렇지 않으면 [근사 인덱스](#indexing)가 더 나을 수 있습니다.

```sql
CREATE INDEX ON items USING hnsw (embedding vector_l2_ops);
```

몇 개 안 되는 고유 값으로만 필터링한다면 [부분 인덱싱](https://www.postgresql.org/docs/current/indexes-partial.html)을 고려하세요.

```sql
CREATE INDEX ON items USING hnsw (embedding vector_l2_ops) WHERE (category_id = 123);
```

많은 서로 다른 값으로 필터링한다면 [파티셔닝](https://www.postgresql.org/docs/current/ddl-partitioning.html)을 고려하세요.

```sql
CREATE TABLE items (embedding vector(3), category_id int) PARTITION BY LIST (category_id);
```

거리로 필터링한다면 [구체화된 CTE](https://www.postgresql.org/docs/current/queries-with.html#QUERIES-WITH-CTE-MATERIALIZATION)를 사용하고, HNSW에서 최상의 성능을 얻으려면 거리 필터를 그 바깥에 두세요(Postgres 실행기의 [현재 동작](https://www.postgresql.org/message-id/flat/CAOdR5yGUoMQ6j7M5hNUXrySzaqZVGf_Ne%2B8fwZMRKTFxU1nbJg%40mail.gmail.com) 때문입니다).

```sql
WITH nearest_items AS MATERIALIZED (
    SELECT id, embedding <-> '[1,2,3]' AS distance FROM items ORDER BY distance LIMIT 5
) SELECT * FROM nearest_items WHERE distance < 5 ORDER BY distance;
```

## 멀티테넌시

테넌트가 여럿인 애플리케이션에서 테넌트끼리 근사 인덱스를 공유하면, 한 테넌트의 벡터가 다른 테넌트의 재현율(과 속도)에 영향을 줄 수 있습니다.

테넌트를 격리하려면 [목록 파티셔닝](https://www.postgresql.org/docs/current/ddl-partitioning.html)이나 별도의 테이블을 사용하세요.

```sql
CREATE TABLE items (customer_id int, embedding vector(3)) PARTITION BY LIST (customer_id);
```

## 반정밀도 벡터

반정밀도 벡터를 저장하려면 `halfvec` 타입을 사용하세요

```sql
CREATE TABLE items (id bigserial PRIMARY KEY, embedding halfvec(3));
```

## 반정밀도 인덱싱

인덱스를 더 작게 만들려면 벡터를 반정밀도로 인덱싱하세요

```sql
CREATE INDEX ON items USING hnsw ((embedding::halfvec(3)) halfvec_l2_ops);
```

최근접 이웃을 가져옵니다

```sql
SELECT * FROM items ORDER BY embedding::halfvec(3) <-> '[1,2,3]' LIMIT 5;
```

## 이진 벡터

이진 벡터를 저장하려면 `bit` 타입을 사용하세요([예제](https://github.com/pgvector/pgvector-python/blob/master/examples/imagehash/example.py))

```sql
CREATE TABLE items (id bigserial PRIMARY KEY, embedding bit(3));
INSERT INTO items (embedding) VALUES ('000'), ('111');
```

해밍 거리로 최근접 이웃을 가져옵니다

```sql
SELECT * FROM items ORDER BY embedding <~> '101' LIMIT 5;
```

자카드 거리(`<%>`)도 지원합니다

## 이진 양자화

이진 양자화에는 표현식 인덱싱을 사용하세요

```sql
CREATE INDEX ON items USING hnsw ((binary_quantize(embedding)::bit(3)) bit_hamming_ops);
```

해밍 거리로 최근접 이웃을 가져옵니다

```sql
SELECT * FROM items ORDER BY binary_quantize(embedding)::bit(3) <~> binary_quantize('[1,-2,3]') LIMIT 5;
```

재현율을 높이려면 원래 벡터로 순위를 다시 매기세요

```sql
SELECT * FROM (
    SELECT * FROM items ORDER BY binary_quantize(embedding)::bit(3) <~> binary_quantize('[1,-2,3]') LIMIT 20
) ORDER BY embedding <=> '[1,-2,3]' LIMIT 5;
```

## 희소 벡터

희소 벡터를 저장하려면 `sparsevec` 타입을 사용하세요

```sql
CREATE TABLE items (id bigserial PRIMARY KEY, embedding sparsevec(5));
```

벡터를 삽입합니다

```sql
INSERT INTO items (embedding) VALUES ('{1:1,3:2,5:3}/5'), ('{1:4,3:5,5:6}/5');
```

형식은 `{index1:value1,index2:value2}/dimensions`이며, 인덱스는 SQL 배열처럼 1부터 시작합니다

L2 거리로 최근접 이웃을 가져옵니다

```sql
SELECT * FROM items ORDER BY embedding <-> '{1:3,3:1,5:2}/5' LIMIT 5;
```

## 하이브리드 검색

하이브리드 검색을 하려면 Postgres [전문 검색](https://www.postgresql.org/docs/current/textsearch-intro.html)과 함께 사용하세요.

```sql
SELECT id, content FROM items, plainto_tsquery('hello search') query
    WHERE textsearch @@ query ORDER BY ts_rank_cd(textsearch, query) DESC LIMIT 5;
```

결과를 결합하는 데는 [상호 순위 융합(Reciprocal Rank Fusion)](https://github.com/pgvector/pgvector-python/blob/master/examples/hybrid_search/rrf.py)이나 [크로스 인코더](https://github.com/pgvector/pgvector-python/blob/master/examples/hybrid_search/cross_encoder.py)를 사용할 수 있습니다.

## 부분 벡터 인덱싱

부분 벡터를 인덱싱하려면 표현식 인덱싱을 사용하세요

```sql
CREATE INDEX ON items USING hnsw ((subvector(embedding, 1, 3)::vector(3)) vector_cosine_ops);
```

코사인 거리로 최근접 이웃을 가져옵니다

```sql
SELECT * FROM items ORDER BY subvector(embedding, 1, 3)::vector(3) <=> subvector('[1,2,3,4,5]'::vector, 1, 3) LIMIT 5;
```

재현율을 높이려면 전체 벡터로 순위를 다시 매기세요

```sql
SELECT * FROM (
    SELECT * FROM items ORDER BY subvector(embedding, 1, 3)::vector(3) <=> subvector('[1,2,3,4,5]'::vector, 1, 3) LIMIT 20
) ORDER BY embedding <=> '[1,2,3,4,5]' LIMIT 5;
```

## 성능

### 튜닝

[PgTune](https://pgtune.leopard.in.ua/) 같은 도구를 사용해 Postgres 서버 매개변수의 초깃값을 설정하세요. 예를 들어 `shared_buffers`는 보통 서버 메모리의 25%여야 합니다. 설정 파일은 다음으로 찾을 수 있습니다:

```sql
SHOW config_file;
```

개별 설정은 다음으로 확인합니다:

```sql
SHOW shared_buffers;
```

변경 사항을 적용하려면 반드시 Postgres를 다시 시작하세요.

### 저장

작업 집합을 줄이려면 `vector` 대신 `halfvec` 타입을 사용하세요.

최상의 성능을 얻으려면 `PLAIN` 저장소를 사용하세요.

```sql
CREATE TABLE items (embedding halfvec(3) STORAGE PLAIN);
```

### 로드

데이터를 대량으로 로드하려면 `COPY`를 사용하세요([예제](https://github.com/pgvector/pgvector-python/blob/master/examples/loading/example.py)).

```sql
COPY items (embedding) FROM STDIN WITH (FORMAT BINARY);
```

최상의 성능을 얻으려면 초기 데이터를 로드한 *뒤에* 인덱스를 추가하세요.

### 인덱싱

[HNSW](#index-build-time)와 [IVFFlat](#index-build-time_1)의 인덱스 빌드 시간을 참고하세요.

대규모에서 인덱스 크기와 빌드 시간을 줄이려면 [이진 양자화](#binary-quantization)를 사용하세요.

프로덕션 환경에서는 쓰기를 차단하지 않도록 인덱스를 동시(concurrently)에 만드세요.

```sql
CREATE INDEX CONCURRENTLY ...
```

### 쿼리

성능을 디버깅하려면 `EXPLAIN (ANALYZE, BUFFERS)`를 사용하세요.

```sql
EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM items ORDER BY embedding <-> '[3,1,2]' LIMIT 5;
```

#### 정확한 검색

인덱스가 없는 쿼리의 속도를 높이려면 `max_parallel_workers_per_gather`를 늘리세요.

```sql
SET max_parallel_workers_per_gather = 4;
```

벡터가 ([OpenAI 임베딩](https://platform.openai.com/docs/guides/embeddings#which-distance-function-should-i-use)처럼) 길이 1로 정규화되어 있다면, 최상의 성능을 얻기 위해 내적을 사용하세요.

```tsql
SELECT * FROM items ORDER BY embedding <#> '[3,1,2]' LIMIT 5;
```

#### 근사 검색

대규모에서 인덱스를 메모리에 유지하려면 순위 재지정과 함께 [이진 양자화](#binary-quantization)를 사용하세요.

IVFFlat 인덱스를 사용하는 쿼리의 속도를 높이려면 (재현율을 희생하고) 역 리스트의 수를 늘리세요.

```sql
CREATE INDEX ON items USING ivfflat (embedding vector_l2_ops) WITH (lists = 1000);
```

### 배큠

HNSW 인덱스의 배큠은 시간이 걸릴 수 있습니다. 먼저 재인덱싱하면 속도를 높일 수 있습니다.

```sql
REINDEX INDEX CONCURRENTLY index_name;
VACUUM table_name;
```

배큠 진행 상황을 확인합니다(1.0부터)

```sql
SET client_min_messages = DEBUG;
VACUUM table_name;
```

## 확장

작업 집합을 줄이려면:

1. 테이블에는 `vector` 대신 `halfvec` 타입을 사용하세요
2. 인덱스에는 [이진 양자화](#binary-quantization)를 사용하세요(검색할 때는 순위 재지정과 함께)

단일 인스턴스의 메모리, CPU, 저장소를 늘려 수직으로 확장하세요. 기존 도구를 사용해 [매개변수를 튜닝](#tuning)하고 [성능을 모니터링](#monitoring)하세요.

[복제본](https://www.postgresql.org/docs/current/hot-standby.html)으로 수평 확장하거나, 샤딩을 위해 [Citus](https://github.com/citusdata/citus), [PgDog](https://github.com/pgdogdev/pgdog) 또는 다른 방법을 사용하세요([예제](https://github.com/pgvector/pgvector-python/blob/master/examples/citus/example.py)).

## 모니터링

[pg_stat_statements](https://www.postgresql.org/docs/current/pgstatstatements.html)나 [PgHero](https://github.com/ankane/pghero) 같은 기존 도구를 사용해 성능을 모니터링하세요.

근사 검색의 결과를 정확한 검색의 결과와 비교해 재현율을 모니터링하세요.

```sql
BEGIN;
SET LOCAL enable_indexscan = off; -- use exact search
SELECT ...
COMMIT;
```

## 언어

Postgres 클라이언트가 있는 모든 언어에서 pgvector를 사용할 수 있습니다. 한 언어에서 벡터를 생성해 저장하고 다른 언어에서 쿼리할 수도 있습니다.

언어 | 라이브러리 / 예제
--- | ---
Ada | [pgvector-ada](https://github.com/pgvector/pgvector-ada)
Algol | [pgvector-algol](https://github.com/pgvector/pgvector-algol)
C | [pgvector-c](https://github.com/pgvector/pgvector-c)
C++ | [pgvector-cpp](https://github.com/pgvector/pgvector-cpp)
C#, F#, Visual Basic | [pgvector-dotnet](https://github.com/pgvector/pgvector-dotnet)
COBOL | [pgvector-cobol](https://github.com/pgvector/pgvector-cobol)
Crystal | [pgvector-crystal](https://github.com/pgvector/pgvector-crystal)
D | [pgvector-d](https://github.com/pgvector/pgvector-d)
Dart | [pgvector-dart](https://github.com/pgvector/pgvector-dart)
Elixir | [pgvector-elixir](https://github.com/pgvector/pgvector-elixir)
Erlang | [pgvector-erlang](https://github.com/pgvector/pgvector-erlang)
Fortran | [pgvector-fortran](https://github.com/pgvector/pgvector-fortran)
Gleam | [pgvector-gleam](https://github.com/pgvector/pgvector-gleam)
Go | [pgvector-go](https://github.com/pgvector/pgvector-go)
Haskell | [pgvector-haskell](https://github.com/pgvector/pgvector-haskell)
Java, Kotlin, Groovy, Scala | [pgvector-java](https://github.com/pgvector/pgvector-java)
JavaScript, TypeScript | [pgvector-node](https://github.com/pgvector/pgvector-node)
Julia | [Pgvector.jl](https://github.com/pgvector/Pgvector.jl)
Lisp | [pgvector-lisp](https://github.com/pgvector/pgvector-lisp)
Lua | [pgvector-lua](https://github.com/pgvector/pgvector-lua)
Nim | [pgvector-nim](https://github.com/pgvector/pgvector-nim)
OCaml | [pgvector-ocaml](https://github.com/pgvector/pgvector-ocaml)
Pascal | [pgvector-pascal](https://github.com/pgvector/pgvector-pascal)
Perl | [pgvector-perl](https://github.com/pgvector/pgvector-perl)
PHP | [pgvector-php](https://github.com/pgvector/pgvector-php)
Prolog | [pgvector-prolog](https://github.com/pgvector/pgvector-prolog)
Python | [pgvector-python](https://github.com/pgvector/pgvector-python)
R | [pgvector-r](https://github.com/pgvector/pgvector-r)
Racket | [pgvector-racket](https://github.com/pgvector/pgvector-racket)
Raku | [pgvector-raku](https://github.com/pgvector/pgvector-raku)
Ruby | [pgvector-ruby](https://github.com/pgvector/pgvector-ruby), [Neighbor](https://github.com/ankane/neighbor)
Rust | [pgvector-rust](https://github.com/pgvector/pgvector-rust)
Swift | [pgvector-swift](https://github.com/pgvector/pgvector-swift)
Tcl | [pgvector-tcl](https://github.com/pgvector/pgvector-tcl)
Zig | [pgvector-zig](https://github.com/pgvector/pgvector-zig)

## 자주 묻는 질문

#### 단일 테이블에 벡터를 몇 개나 저장할 수 있나요?

파티셔닝하지 않은 테이블은 Postgres에서 기본적으로 32TB로 제한됩니다. 파티셔닝한 테이블은 그 크기의 파티션을 수천 개 가질 수 있습니다.

#### 복제가 지원되나요?

네, pgvector는 미리 쓰기 로그(WAL)를 사용하므로 복제와 특정 시점 복구가 가능합니다.

#### 2,000차원이 넘는 벡터를 인덱싱하려면 어떻게 하나요?

[반정밀도 벡터](#half-precision-vectors)나 [반정밀도 인덱싱](#half-precision-indexing)을 사용하면 최대 4,000차원까지, [이진 양자화](#binary-quantization)를 사용하면 최대 64,000차원까지 인덱싱할 수 있습니다. 다른 방법으로는 (이를 지원하는 모델에 대한) [부분 벡터 인덱싱](#indexing-subvectors)이나 [차원 축소](https://en.wikipedia.org/wiki/Dimensionality_reduction)가 있습니다.

#### 같은 열에 차원이 다른 벡터를 저장할 수 있나요?

(`vector(n)` 대신) `vector`를 타입으로 사용할 수 있습니다.

```sql
CREATE TABLE embeddings (model_id bigint, item_id bigint, embedding vector, PRIMARY KEY (model_id, item_id));
```

하지만 차원 수가 같은 행에만 ([표현식](https://www.postgresql.org/docs/current/indexes-expressional.html) 인덱싱과 [부분](https://www.postgresql.org/docs/current/indexes-partial.html) 인덱싱을 사용해) 인덱스를 만들 수 있습니다:

```sql
CREATE INDEX ON embeddings USING hnsw ((embedding::vector(3)) vector_l2_ops) WHERE (model_id = 123);
```

쿼리는 다음과 같이 합니다:

```sql
SELECT * FROM embeddings WHERE model_id = 123 ORDER BY embedding::vector(3) <-> '[3,1,2]' LIMIT 5;
```

#### 더 높은 정밀도로 벡터를 저장할 수 있나요?

더 높은 정밀도로 벡터를 저장하려면 `double precision[]`이나 `numeric[]` 타입을 사용할 수 있습니다.

```sql
CREATE TABLE items (id bigserial PRIMARY KEY, embedding double precision[]);

-- use {} instead of [] for Postgres arrays
INSERT INTO items (embedding) VALUES ('{1,2,3}'), ('{4,5,6}');
```

선택적으로, 데이터를 `vector` 타입으로 변환할 수 있고 예상한 차원을 가지는지 보장하도록 [체크 제약 조건](https://www.postgresql.org/docs/current/ddl-constraints.html)을 추가하세요.

```sql
ALTER TABLE items ADD CHECK (vector_dims(embedding::vector) = 3);
```

(더 낮은 정밀도로) 인덱싱하려면 [표현식 인덱싱](https://www.postgresql.org/docs/current/indexes-expressional.html)을 사용하세요:

```sql
CREATE INDEX ON items USING hnsw ((embedding::vector(3)) vector_l2_ops);
```

쿼리는 다음과 같이 합니다:

```sql
SELECT * FROM items ORDER BY embedding::vector(3) <-> '[3,1,2]' LIMIT 5;
```

#### 인덱스가 메모리에 들어가야 하나요?

아니요. 하지만 다른 인덱스 유형과 마찬가지로 메모리에 들어가면 성능이 더 좋을 가능성이 높습니다. 인덱스의 크기는 다음으로 얻을 수 있습니다:

```sql
SELECT pg_size_pretty(pg_relation_size('index_name'));
```

인덱스를 더 작게 만들려면 [반정밀도 인덱싱](#half-precision-indexing)이나 [이진 양자화](#binary-quantization)를 사용하세요.

## 문제 해결

#### 쿼리가 왜 인덱스를 사용하지 않나요?

쿼리에 `ORDER BY`와 `LIMIT`가 있어야 하고, `ORDER BY`는 (표현식이 아닌) 거리 연산자의 결과를 오름차순으로 정렬해야 합니다.

```sql
-- index
ORDER BY embedding <=> '[3,1,2]' LIMIT 5;

-- no index
ORDER BY 1 - (embedding <=> '[3,1,2]') DESC LIMIT 5;
```

다음과 같이 플래너가 쿼리에 인덱스를 사용하도록 유도할 수 있습니다:

```sql
BEGIN;
SET LOCAL enable_seqscan = off;
SELECT ...
COMMIT;
```

또한 테이블이 작으면 테이블 스캔이 더 빠를 수 있습니다.

#### 쿼리가 왜 병렬 테이블 스캔을 사용하지 않나요?

플래너는 비용을 추정할 때 [행 외부 저장소(out-of-line storage)](https://www.postgresql.org/docs/current/storage-toast.html)를 고려하지 않으므로 직렬 스캔이 더 저렴해 보일 수 있습니다. 다음과 같이 쿼리의 병렬 스캔 비용을 줄일 수 있습니다:

```sql
BEGIN;
SET LOCAL min_parallel_table_scan_size = 1;
SET LOCAL parallel_setup_cost = 1;
SELECT ...
COMMIT;
```

또는 벡터를 인라인으로 저장하도록 선택합니다:

```sql
ALTER TABLE items ALTER COLUMN embedding SET STORAGE PLAIN;
```

#### HNSW 인덱스를 추가한 뒤 쿼리 결과가 왜 줄었나요?

결과는 방문할 튜플의 최대 개수(`hnsw.max_scan_tuples`)와 사용할 메모리의 최대량(`work_mem` * `hnsw.scan_mem_multiplier`)으로 제한됩니다.

1.0 이전에서는 [반복 인덱스 스캔](https://github.com/pgvector/pgvector/tree/v0.8.7#iterative-index-scans)을 활성화하세요.

```sql
SET hnsw.iterative_scan = strict_order;
```

또한 `NULL` 벡터는 인덱싱되지 않는다는 점에 유의하세요(코사인 거리에서는 영벡터도 마찬가지입니다).

#### IVFFlat 인덱스를 추가한 뒤 쿼리 결과가 왜 줄었나요?

리스트 수에 비해 데이터가 너무 적은 상태에서 인덱스를 만들었을 가능성이 높습니다. 테이블에 데이터가 더 쌓일 때까지 인덱스를 삭제하세요.

```sql
DROP INDEX index_name;
```

결과는 프로브 수(`ivfflat.probes`)로도 제한될 수 있습니다. 반복 인덱스 스캔을 활성화하면 이 문제를 해결할 수 있습니다.

```sql
SET ivfflat.iterative_scan = relaxed_order;
SET ivfflat.max_probes = 100;
```

참고: 이렇게 하면 결과가 거리 순서에서 약간 벗어날 수 있습니다(엄격한 순서를 얻으려면 구체화된 CTE를 사용하세요)

또한 `NULL` 벡터는 인덱싱되지 않는다는 점에 유의하세요(코사인 거리에서는 영벡터도 마찬가지입니다).

## 레퍼런스

- [Vector](#vector-type)
- [Halfvec](#halfvec-type)
- [Bit](#bit-type)
- [Sparsevec](#sparsevec-type)

### Vector 타입

각 벡터는 `4 * dimensions + 8`바이트의 저장 공간을 차지합니다. 각 요소는 (Postgres의 `real` 타입과 같은) 단정밀도 부동 소수점 수이며, 모든 요소는 유한해야 합니다(`NaN`, `Infinity`, `-Infinity` 불가). 벡터는 최대 16,000차원을 가질 수 있습니다.

### Vector 연산자

연산자 | 설명 | 추가된 버전
--- | --- | ---
\+ | 요소별 덧셈 |
\- | 요소별 뺄셈 |
\* | 요소별 곱셈 | 0.5.0
\|\| | 연결 | 0.7.0
<-> | 유클리드 거리 |
<#> | 음의 내적 |
<=> | 코사인 거리 |
<+> | 택시 거리 | 0.7.0

### Vector 함수

함수 | 설명 | 추가된 버전
--- | --- | ---
binary_quantize(vector) → bit | 이진 양자화 | 0.7.0
cosine_distance(vector, vector) → double precision | 코사인 거리 |
inner_product(vector, vector) → double precision | 내적 |
l1_distance(vector, vector) → double precision | 택시 거리 | 0.5.0
l2_distance(vector, vector) → double precision | 유클리드 거리 |
l2_normalize(vector) → vector | 유클리드 노름으로 정규화 | 0.7.0
subvector(vector, integer, integer) → vector | 부분 벡터 | 0.7.0
vector_dims(vector) → integer | 차원 수 |
vector_norm(vector) → double precision | 유클리드 노름 |

### Vector 집계 함수

함수 | 설명 | 추가된 버전
--- | --- | ---
avg(vector) → vector | 평균 |
sum(vector) → vector | 합계 | 0.5.0

### Halfvec 타입

각 반정밀도 벡터는 `2 * dimensions + 8`바이트의 저장 공간을 차지합니다. 각 요소는 반정밀도 부동 소수점 수이며, 모든 요소는 유한해야 합니다(`NaN`, `Infinity`, `-Infinity` 불가). 반정밀도 벡터는 최대 16,000차원을 가질 수 있습니다.

### Halfvec 연산자

연산자 | 설명 | 추가된 버전
--- | --- | ---
\+ | 요소별 덧셈 | 0.7.0
\- | 요소별 뺄셈 | 0.7.0
\* | 요소별 곱셈 | 0.7.0
\|\| | 연결 | 0.7.0
<-> | 유클리드 거리 | 0.7.0
<#> | 음의 내적 | 0.7.0
<=> | 코사인 거리 | 0.7.0
<+> | 택시 거리 | 0.7.0

### Halfvec 함수

함수 | 설명 | 추가된 버전
--- | --- | ---
binary_quantize(halfvec) → bit | 이진 양자화 | 0.7.0
cosine_distance(halfvec, halfvec) → double precision | 코사인 거리 | 0.7.0
inner_product(halfvec, halfvec) → double precision | 내적 | 0.7.0
l1_distance(halfvec, halfvec) → double precision | 택시 거리 | 0.7.0
l2_distance(halfvec, halfvec) → double precision | 유클리드 거리 | 0.7.0
l2_norm(halfvec) → double precision | 유클리드 노름 | 0.7.0
l2_normalize(halfvec) → halfvec | 유클리드 노름으로 정규화 | 0.7.0
subvector(halfvec, integer, integer) → halfvec | 부분 벡터 | 0.7.0
vector_dims(halfvec) → integer | 차원 수 | 0.7.0

### Halfvec 집계 함수

함수 | 설명 | 추가된 버전
--- | --- | ---
avg(halfvec) → halfvec | 평균 | 0.7.0
sum(halfvec) → halfvec | 합계 | 0.7.0

### Bit 타입

각 비트 벡터는 `dimensions / 8 + 8`바이트의 저장 공간을 차지합니다. 자세한 내용은 [Postgres 문서](https://www.postgresql.org/docs/current/datatype-bit.html)를 참고하세요.

### Bit 연산자

연산자 | 설명 | 추가된 버전
--- | --- | ---
<~> | 해밍 거리 | 0.7.0
<%> | 자카드 거리 | 0.7.0

### Bit 함수

함수 | 설명 | 추가된 버전
--- | --- | ---
hamming_distance(bit, bit) → double precision | 해밍 거리 | 0.7.0
jaccard_distance(bit, bit) → double precision | 자카드 거리 | 0.7.0

### Sparsevec 타입

각 희소 벡터는 `8 * non-zero elements + 16`바이트의 저장 공간을 차지합니다. 각 요소는 단정밀도 부동 소수점 수이며, 모든 요소는 유한해야 합니다(`NaN`, `Infinity`, `-Infinity` 불가). 희소 벡터는 0이 아닌 요소를 최대 16,000개 가질 수 있습니다.

### Sparsevec 연산자

연산자 | 설명 | 추가된 버전
--- | --- | ---
<-> | 유클리드 거리 | 0.7.0
<#> | 음의 내적 | 0.7.0
<=> | 코사인 거리 | 0.7.0
<+> | 택시 거리 | 0.7.0

### Sparsevec 함수

함수 | 설명 | 추가된 버전
--- | --- | ---
cosine_distance(sparsevec, sparsevec) → double precision | 코사인 거리 | 0.7.0
inner_product(sparsevec, sparsevec) → double precision | 내적 | 0.7.0
l1_distance(sparsevec, sparsevec) → double precision | 택시 거리 | 0.7.0
l2_distance(sparsevec, sparsevec) → double precision | 유클리드 거리 | 0.7.0
l2_norm(sparsevec) → double precision | 유클리드 노름 | 0.7.0
l2_normalize(sparsevec) → sparsevec | 유클리드 노름으로 정규화 | 0.7.0
vector_dims(sparsevec) → integer | 차원 수 | 1.0.0

## 설치 참고 사항 - Linux와 Mac

### Postgres 위치

컴퓨터에 Postgres가 여러 개 설치되어 있으면 다음과 같이 [pg_config](https://www.postgresql.org/docs/current/app-pgconfig.html)의 경로를 지정하세요:

```sh
export PG_CONFIG=/Library/PostgreSQL/19/bin/pg_config
```

그런 다음 설치 안내를 다시 실행하세요(필요하면 `make` 전에 `make clean`을 실행하세요). `make install`에 `sudo`가 필요하면 다음을 사용하세요:

```sh
sudo --preserve-env=PG_CONFIG make install
```

Mac에서 흔한 경로는 다음과 같습니다:

- EDB 설치 프로그램 - `/Library/PostgreSQL/19/bin/pg_config`
- Homebrew (arm64) - `/opt/homebrew/opt/postgresql@19/bin/pg_config`
- Homebrew (x86-64) - `/usr/local/opt/postgresql@19/bin/pg_config`

참고: `19`를 사용 중인 Postgres 서버 버전으로 바꾸세요

### 헤더 누락

`fatal error: postgres.h: No such file or directory`로 컴파일에 실패하면, Postgres 개발 파일이 서버에 설치되어 있는지 확인하세요.

Ubuntu와 Debian에서는 다음을 사용하세요:

```sh
sudo apt install postgresql-server-dev-19
```

참고: `19`를 사용 중인 Postgres 서버 버전으로 바꾸세요

### SDK 누락

Mac에서 컴파일에 실패하고 출력에 `warning: no such sysroot directory`가 포함되어 있으면, Postgres 설치가 더 이상 존재하지 않는 경로를 가리키고 있는 것입니다.

```sh
pg_config --cppflags
```

Postgres를 다시 설치하면 해결됩니다.

## 설치 참고 사항 - Windows

### 헤더 누락

`Cannot open include file: 'postgres.h': No such file or directory`로 컴파일에 실패하면 `PGROOT`가 올바른지 확인하세요.

### 아키텍처 불일치

`error C2196: case value '4' already used`로 컴파일에 실패하면 `x64 Native Tools Command Prompt`를 사용하고 있는지 확인하세요. 그런 다음 `nmake /F Makefile.win clean`을 실행하고 설치 안내를 다시 실행하세요.

### 심볼 누락

Postgres 17.0-17.2에서 `unresolved external symbol float_to_shortest_decimal_bufn`으로 링크에 실패하면 Postgres 17.3 이상으로 업그레이드하세요.

### 권한

`Access is denied`로 설치에 실패하면 관리자 권한으로 설치 안내를 다시 실행하세요.

## 추가 설치 방법

### Docker

다음과 같이 [Docker 이미지](https://hub.docker.com/r/pgvector/pgvector)를 가져옵니다:

```sh
docker pull pgvector/pgvector:pg19-trixie
```

이것은 [Postgres 이미지](https://hub.docker.com/_/postgres)에 pgvector를 추가한 것입니다(`19`를 사용 중인 Postgres 서버 버전으로 바꾸고 같은 방식으로 실행하세요).

지원하는 태그는 다음과 같습니다:

- `pg19-trixie`, `1.0.0-pg19-trixie`, `pg19`, `1.0.0-pg19`
- `pg18-trixie`, `1.0.0-pg18-trixie`, `pg18`, `1.0.0-pg18`
- `pg17-trixie`, `1.0.0-pg17-trixie`, `pg17`, `1.0.0-pg17`
- `pg16-trixie`, `1.0.0-pg16-trixie`, `pg16`, `1.0.0-pg16`
- `pg15-trixie`, `1.0.0-pg15-trixie`, `pg15`, `1.0.0-pg15`
- `pg19-bookworm`, `1.0.0-pg19-bookworm`
- `pg18-bookworm`, `1.0.0-pg18-bookworm`
- `pg17-bookworm`, `1.0.0-pg17-bookworm`
- `pg16-bookworm`, `1.0.0-pg16-bookworm`
- `pg15-bookworm`, `1.0.0-pg15-bookworm`

이미지를 직접 빌드할 수도 있습니다:

```sh
git clone --branch v1.0.0 https://github.com/pgvector/pgvector.git
cd pgvector
docker build --pull --build-arg PG_MAJOR=19 -t myuser/pgvector .
```

`maintenance_work_mem`을 늘린다면, 병렬 HNSW 인덱스 빌드에서 오류가 나지 않도록 `--shm-size`가 적어도 그 크기 이상인지 확인하세요.

```sh
docker run --shm-size=1g ...
```

### Homebrew

Homebrew Postgres에서는 다음을 사용할 수 있습니다:

```sh
brew install pgvector
```

참고: 이렇게 하면 `postgresql@19`와 `postgresql@18` 포뮬러에만 추가됩니다

### PGXN

다음과 같이 [PostgreSQL Extension Network](https://pgxn.org/dist/vector)에서 설치합니다:

```sh
pgxn install vector
```

### APT

Debian과 Ubuntu 패키지는 [PostgreSQL APT 저장소](https://wiki.postgresql.org/wiki/Apt)에서 받을 수 있습니다. [설정 안내](https://wiki.postgresql.org/wiki/Apt#Quickstart)를 따른 뒤 다음을 실행하세요:

```sh
sudo apt install postgresql-19-pgvector
```

참고: `19`를 사용 중인 Postgres 서버 버전으로 바꾸세요

### Yum

RPM 패키지는 [PostgreSQL Yum 저장소](https://yum.postgresql.org/)에서 받을 수 있습니다. 사용 중인 배포판의 [설정 안내](https://www.postgresql.org/download/linux/redhat/)를 따른 뒤 다음을 실행하세요:

```sh
sudo yum install pgvector_19
# or
sudo dnf install pgvector_19
```

참고: `19`를 사용 중인 Postgres 서버 버전으로 바꾸세요

### pkg

다음과 같이 FreeBSD 패키지를 설치합니다:

```sh
pkg install postgresql18-pgvector
```

또는 다음과 같이 포트를 설치합니다:

```sh
cd /usr/ports/databases/pgvector
make install
```

### APK

다음과 같이 Alpine 패키지를 설치합니다:

```sh
apk add postgresql-pgvector
```

### conda-forge

Conda Postgres에서는 다음과 같이 [conda-forge](https://anaconda.org/conda-forge/pgvector)에서 설치합니다:

```sh
conda install -c conda-forge pgvector
```

이 방법은 [@mmcauliffe](https://github.com/mmcauliffe)가 [커뮤니티에서 관리](https://github.com/conda-forge/pgvector-feedstock)합니다

### Postgres.app

[최신 릴리스](https://postgresapp.com/downloads.html)를 내려받으세요.

## 호스팅 Postgres

pgvector는 [이 제공업체들](https://github.com/pgvector/pgvector/issues/54)에서 사용할 수 있습니다.

## 업그레이드

최신 버전을 [설치](#installation)하세요(처음 설치할 때와 같은 방법을 사용하세요). 그런 다음 업그레이드하려는 각 데이터베이스에서 다음을 실행합니다:

```sql
ALTER EXTENSION vector UPDATE;
```

현재 데이터베이스의 버전은 다음으로 확인할 수 있습니다:

```sql
SELECT extversion FROM pg_extension WHERE extname = 'vector';
```

## 업그레이드 참고 사항

### 1.0

#### HNSW

pgvector 1.0은 HNSW에 대해 반복 인덱스 스캔을 기본적으로 활성화합니다. 안타깝게도 Postgres 실행기의 [현재 동작](https://www.postgresql.org/message-id/flat/CAOdR5yGUoMQ6j7M5hNUXrySzaqZVGf_Ne%2B8fwZMRKTFxU1nbJg%40mail.gmail.com) 때문에 거리 필터가 있는 쿼리에서 성능이 저하될 수 있습니다.

```sql
SELECT id FROM items WHERE embedding <-> '[1,2,3]' < 5 ORDER BY embedding <-> '[1,2,3]' LIMIT 5;
```

업그레이드하기 전에, 이런 쿼리가 구체화된 CTE를 사용하고 거리 필터를 그 바깥에 두도록 수정하세요

```sql
WITH nearest_items AS MATERIALIZED (
    SELECT id, embedding <-> '[1,2,3]' AS distance FROM items ORDER BY distance LIMIT 5
) SELECT id FROM nearest_items WHERE distance < 5 ORDER BY distance;
```

또는 반복 인덱스 스캔을 기본적으로 비활성화할 수 있습니다

```sql
ALTER DATABASE dbname SET hnsw.iterative_scan = off;
```

#### IVFFlat

이제 프로브 수의 기본값은 `sqrt(lists)`이며, 설정하지 않았을 때 더 나은 재현율을 제공합니다. 필요하면 다음과 같이 이전 값으로 되돌릴 수 있습니다:

```sql
ALTER DATABASE dbname SET ivfflat.probes = 1;
```

#### I/O

이제 인덱스가 비동기 I/O를 지원합니다. 최상의 성능을 얻으려면 `effective_io_concurrency`가 하드웨어에 맞게 [올바르게 설정](#tuning)되어 있는지 확인하세요.

```sql
SHOW effective_io_concurrency;
```

#### Docker

이제 Docker 태그는 [Postgres 이미지](https://hub.docker.com/_/postgres)에 맞춰 기본적으로 Trixie를 사용합니다. Bookworm용 태그도 [여전히 지원됩니다](#docker).

## 감사의 말

다음에 감사드립니다:

- [PASE: PostgreSQL Ultra-High-Dimensional Approximate Nearest Neighbor Search Extension](https://dl.acm.org/doi/pdf/10.1145/3318464.3386131)
- [Faiss: A Library for Efficient Similarity Search and Clustering of Dense Vectors](https://github.com/facebookresearch/faiss)
- [Using the Triangle Inequality to Accelerate k-means](https://cdn.aaai.org/ICML/2003/ICML03-022.pdf)
- [k-means++: The Advantage of Careful Seeding](https://theory.stanford.edu/~sergei/papers/kMeansPP-soda.pdf)
- [Concept Decompositions for Large Sparse Text Data using Clustering](https://www.cs.utexas.edu/users/inderjit/public_papers/concept_mlj.pdf)
- [Efficient and Robust Approximate Nearest Neighbor Search using Hierarchical Navigable Small World Graphs](https://arxiv.org/pdf/1603.09320)

## 이력

[변경 이력](https://github.com/pgvector/pgvector/blob/master/CHANGELOG.md)을 확인하세요

## 기여하기

누구나 이 프로젝트의 개선을 도울 수 있습니다. 도울 수 있는 몇 가지 방법은 다음과 같습니다:

- [버그 신고하기](https://github.com/pgvector/pgvector/issues)
- 버그를 고치고 [풀 리퀘스트 제출하기](https://github.com/pgvector/pgvector/pulls)
- 문서를 작성하거나, 명확하게 하거나, 고치기
- 새 기능을 제안하거나 추가하기

개발을 시작하려면:

```sh
git clone https://github.com/pgvector/pgvector.git
cd pgvector
make
make install
```

모든 테스트를 실행하려면:

```sh
make installcheck        # regression tests
make prove_installcheck  # TAP tests
```

단일 테스트를 실행하려면:

```sh
make installcheck REGRESS=functions                            # regression test
make prove_installcheck PROVE_TESTS=test/t/001_ivfflat_wal.pl  # TAP test
```

어서션을 활성화하려면:

```sh
make clean && PG_CFLAGS="-DUSE_ASSERT_CHECKING" make && make install
```

벤치마킹을 활성화하려면:

```sh
make clean && PG_CFLAGS="-DHNSW_BENCH -DIVFFLAT_BENCH" make && make install
```

메모리 사용량을 표시하려면:

```sh
make clean && PG_CFLAGS="-DHNSW_MEMORY -DIVFFLAT_MEMORY" make && make install
```

k-means 지표를 얻으려면:

```sh
make clean && PG_CFLAGS="-DIVFFLAT_KMEANS_DEBUG" make && make install
```

기여자를 위한 자료

- [확장 빌드 인프라](https://www.postgresql.org/docs/current/extend-pgxs.html)
- [인덱스 접근 방법 인터페이스 정의](https://www.postgresql.org/docs/current/indexam.html)
- [일반 WAL 레코드](https://www.postgresql.org/docs/current/generic-wal.html)
