<!-- 원문: https://www.postgresql.org/docs/19/brin.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 65.5. BRIN 인덱스 {#BRIN}

## 65.5.1. 소개 {#BRIN-INTRO}

BRIN은 Block Range Index(블록 범위 인덱스)의 약자입니다. BRIN은 특정 열이 테이블 안의 물리적 위치와 어떤 자연스러운 상관관계를 갖는 매우 큰 테이블을 처리하도록 설계되었습니다.

BRIN은 *블록 범위*(또는 "페이지 범위") 단위로 작동합니다. 블록 범위는 테이블에서 물리적으로 인접한 페이지의 그룹이며, 각 블록 범위에 대해 인덱스가 어떤 요약 정보를 저장합니다. 예를 들어 상점의 판매 주문을 저장하는 테이블에는 각 주문이 이루어진 날짜 열이 있을 수 있으며, 대부분의 경우 더 이른 주문의 항목이 테이블에서도 더 앞에 나타납니다. 우편번호 열을 저장하는 테이블에는 한 도시의 모든 코드가 자연스럽게 모여 있을 수 있습니다.

BRIN 인덱스는 일반 비트맵 인덱스 스캔을 통해 쿼리를 충족할 수 있으며, 인덱스가 저장한 요약 정보가 쿼리 조건과 *일관되면* 각 범위 안의 모든 페이지에 있는 모든 튜플을 반환합니다. 쿼리 실행기는 이 튜플들을 재검사하고 쿼리 조건과 일치하지 않는 것을 버리는 일을 담당합니다. 다시 말해 이 인덱스는 손실이 있습니다. BRIN 인덱스는 매우 작으므로, 인덱스를 스캔하는 것은 순차 스캔에 비해 오버헤드를 거의 더하지 않으면서도 일치하는 튜플이 없는 것으로 알려진 테이블의 큰 부분을 스캔하지 않게 해 줄 수 있습니다.

BRIN 인덱스가 저장하는 특정 데이터와 인덱스가 충족할 수 있는 특정 쿼리는 인덱스의 각 열에 선택한 연산자 클래스에 따라 달라집니다. 예를 들어 선형 정렬 순서가 있는 데이터 타입에는 각 블록 범위 안의 최솟값과 최댓값을 저장하는 연산자 클래스가 있을 수 있습니다. 기하 타입은 블록 범위에 있는 모든 객체의 경계 상자를 저장할 수 있습니다.

블록 범위의 크기는 인덱스를 생성할 때 `pages_per_range` 저장 매개변수로 결정됩니다. 인덱스 항목의 수는 페이지 단위의 릴레이션 크기를 `pages_per_range`에 선택한 값으로 나눈 것과 같습니다. 따라서 이 숫자가 작을수록 (더 많은 인덱스 항목을 저장해야 하므로) 인덱스가 커지지만, 동시에 저장되는 요약 데이터가 더 정밀해질 수 있고 인덱스 스캔 중에 더 많은 데이터 블록을 건너뛸 수 있습니다.

### 65.5.1.1. 인덱스 유지 관리 {#BRIN-OPERATION}

생성할 때 기존의 모든 힙 페이지를 스캔하고, 끝에 있는 불완전할 수 있는 범위를 포함하여 각 범위에 대해 요약 인덱스 튜플을 생성합니다. 새 페이지가 데이터로 채워지면, 이미 요약된 페이지 범위에서는 새 튜플의 데이터로 요약 정보가 업데이트됩니다. 마지막으로 요약된 범위에 속하지 않는 새 페이지가 생성되면, 새 페이지가 속한 범위는 자동으로 요약 튜플을 얻지 않습니다. 그 튜플들은 나중에 요약 작업이 호출되어 그 범위의 초기 요약을 생성할 때까지 요약되지 않은 상태로 남습니다.

페이지 범위의 초기 요약을 시작하는 방법은 여러 가지입니다. 테이블이 수동으로 또는 [autovacuum](routine-vacuuming.md#AUTOVACUUM)에 의해 vacuum되면, 요약되지 않은 기존 페이지 범위가 모두 요약됩니다. 또한 인덱스의 [autosummarize](sql-createindex.md#INDEX-RELOPTION-AUTOSUMMARIZE) 매개변수가 활성화되어 있으면(기본적으로는 활성화되어 있지 않음), 그 데이터베이스에서 autovacuum이 실행될 때마다 테이블 자체를 autovacuum이 처리하는지에 관계없이 채워진 모든 요약되지 않은 페이지 범위에 대해 요약이 일어납니다. 아래를 참고하세요.

마지막으로 다음 함수를 사용할 수 있습니다(이 함수들이 실행되는 동안 [search_path](runtime-config-client.md#GUC-SEARCH-PATH)는 일시적으로 `pg_catalog, pg_temp`로 변경됩니다).

-   `brin_summarize_new_values(regclass)`는 요약되지 않은 모든 범위를 요약합니다.
-   `brin_summarize_range(regclass, bigint)`는 주어진 페이지가 들어 있는 범위가 요약되지 않은 경우 그 범위만 요약합니다.

자동 요약이 활성화되어 있으면, 다음 블록 범위의 첫 번째 페이지에 첫 번째 항목이 삽입된 것이 감지될 때 블록 범위에 대한 대상 지정 요약을 실행하라는 요청이 `autovacuum`에 전송되고, 다음번에 autovacuum 워커가 같은 데이터베이스에서 실행을 마칠 때 이행됩니다. 요청 큐가 가득 차 있으면 요청이 기록되지 않고 서버 로그에 다음과 같은 메시지가 전송됩니다.

```text
LOG:  request for BRIN range summarization for index "brin_wi_idx" page 128 was not recorded
```

이런 일이 발생하면 테이블에 대한 다음 일반 vacuum이 실행되거나 위에서 언급한 함수 중 하나가 호출될 때까지 그 범위는 요약되지 않은 상태로 남습니다.

반대로 `brin_desummarize_range(regclass, bigint)` 함수를 사용하여 범위의 요약을 해제할 수 있습니다. 이는 기존 값이 변경되어 인덱스 튜플이 더 이상 그다지 좋은 표현이 아닐 때 유용합니다. 자세한 내용은 [9.29.8절](functions-admin.md#FUNCTIONS-ADMIN-INDEX)을 참고하세요.

## 65.5.2. 내장 연산자 클래스 {#BRIN-BUILTIN-OPCLASSES}

핵심 PostgreSQL 배포판에는 [표 65.4](#BRIN-BUILTIN-OPCLASSES-TABLE)에 나와 있는 BRIN 연산자 클래스가 포함되어 있습니다.

*minmax* 연산자 클래스는 범위 안의 인덱스 열에 나타나는 최솟값과 최댓값을 저장합니다. *inclusion* 연산자 클래스는 범위 안의 인덱스 열에 있는 값들을 포함하는 값을 저장합니다. *bloom* 연산자 클래스는 범위 안의 모든 값에 대한 블룸 필터를 구축합니다. *minmax-multi* 연산자 클래스는 범위 안의 인덱스 열에 나타나는 값을 나타내는 여러 개의 최솟값과 최댓값을 저장합니다.

<a id="BRIN-BUILTIN-OPCLASSES-TABLE"></a>**표 65.4. 내장 BRIN 연산자 클래스**

| 이름 | 인덱싱 가능한 연산자 |
| --- | --- |
| `bit_minmax_ops` | `= (bit,bit)` |
| `bit_minmax_ops` | `< (bit,bit)` |
| `bit_minmax_ops` | `> (bit,bit)` |
| `bit_minmax_ops` | `<= (bit,bit)` |
| `bit_minmax_ops` | `>= (bit,bit)` |
| `box_inclusion_ops` | `@> (box,point)` |
| `box_inclusion_ops` | `<< (box,box)` |
| `box_inclusion_ops` | `&< (box,box)` |
| `box_inclusion_ops` | `&> (box,box)` |
| `box_inclusion_ops` | `>> (box,box)` |
| `box_inclusion_ops` | `<@ (box,box)` |
| `box_inclusion_ops` | `@> (box,box)` |
| `box_inclusion_ops` | `~= (box,box)` |
| `box_inclusion_ops` | `&& (box,box)` |
| `box_inclusion_ops` | `<<| (box,box)` |
| `box_inclusion_ops` | `&<| (box,box)` |
| `box_inclusion_ops` | `|&> (box,box)` |
| `box_inclusion_ops` | `|>> (box,box)` |
| `bpchar_bloom_ops` | `= (character,character)` |
| `bpchar_minmax_ops` | `= (character,character)` |
| `bpchar_minmax_ops` | `< (character,character)` |
| `bpchar_minmax_ops` | `<= (character,character)` |
| `bpchar_minmax_ops` | `> (character,character)` |
| `bpchar_minmax_ops` | `>= (character,character)` |
| `bytea_bloom_ops` | `= (bytea,bytea)` |
| `bytea_minmax_ops` | `= (bytea,bytea)` |
| `bytea_minmax_ops` | `< (bytea,bytea)` |
| `bytea_minmax_ops` | `<= (bytea,bytea)` |
| `bytea_minmax_ops` | `> (bytea,bytea)` |
| `bytea_minmax_ops` | `>= (bytea,bytea)` |
| `char_bloom_ops` | `= ("char","char")` |
| `char_minmax_ops` | `= ("char","char")` |
| `char_minmax_ops` | `< ("char","char")` |
| `char_minmax_ops` | `<= ("char","char")` |
| `char_minmax_ops` | `> ("char","char")` |
| `char_minmax_ops` | `>= ("char","char")` |
| `date_bloom_ops` | `= (date,date)` |
| `date_minmax_ops` | `= (date,date)` |
| `date_minmax_ops` | `< (date,date)` |
| `date_minmax_ops` | `<= (date,date)` |
| `date_minmax_ops` | `> (date,date)` |
| `date_minmax_ops` | `>= (date,date)` |
| `date_minmax_multi_ops` | `= (date,date)` |
| `date_minmax_multi_ops` | `< (date,date)` |
| `date_minmax_multi_ops` | `<= (date,date)` |
| `date_minmax_multi_ops` | `> (date,date)` |
| `date_minmax_multi_ops` | `>= (date,date)` |
| `float4_bloom_ops` | `= (float4,float4)` |
| `float4_minmax_ops` | `= (float4,float4)` |
| `float4_minmax_ops` | `< (float4,float4)` |
| `float4_minmax_ops` | `> (float4,float4)` |
| `float4_minmax_ops` | `<= (float4,float4)` |
| `float4_minmax_ops` | `>= (float4,float4)` |
| `float4_minmax_multi_ops` | `= (float4,float4)` |
| `float4_minmax_multi_ops` | `< (float4,float4)` |
| `float4_minmax_multi_ops` | `> (float4,float4)` |
| `float4_minmax_multi_ops` | `<= (float4,float4)` |
| `float4_minmax_multi_ops` | `>= (float4,float4)` |
| `float8_bloom_ops` | `= (float8,float8)` |
| `float8_minmax_ops` | `= (float8,float8)` |
| `float8_minmax_ops` | `< (float8,float8)` |
| `float8_minmax_ops` | `<= (float8,float8)` |
| `float8_minmax_ops` | `> (float8,float8)` |
| `float8_minmax_ops` | `>= (float8,float8)` |
| `float8_minmax_multi_ops` | `= (float8,float8)` |
| `float8_minmax_multi_ops` | `< (float8,float8)` |
| `float8_minmax_multi_ops` | `<= (float8,float8)` |
| `float8_minmax_multi_ops` | `> (float8,float8)` |
| `float8_minmax_multi_ops` | `>= (float8,float8)` |
| `inet_inclusion_ops` | `<< (inet,inet)` |
| `inet_inclusion_ops` | `<<= (inet,inet)` |
| `inet_inclusion_ops` | `>> (inet,inet)` |
| `inet_inclusion_ops` | `>>= (inet,inet)` |
| `inet_inclusion_ops` | `= (inet,inet)` |
| `inet_inclusion_ops` | `&& (inet,inet)` |
| `inet_bloom_ops` | `= (inet,inet)` |
| `inet_minmax_ops` | `= (inet,inet)` |
| `inet_minmax_ops` | `< (inet,inet)` |
| `inet_minmax_ops` | `<= (inet,inet)` |
| `inet_minmax_ops` | `> (inet,inet)` |
| `inet_minmax_ops` | `>= (inet,inet)` |
| `inet_minmax_multi_ops` | `= (inet,inet)` |
| `inet_minmax_multi_ops` | `< (inet,inet)` |
| `inet_minmax_multi_ops` | `<= (inet,inet)` |
| `inet_minmax_multi_ops` | `> (inet,inet)` |
| `inet_minmax_multi_ops` | `>= (inet,inet)` |
| `int2_bloom_ops` | `= (int2,int2)` |
| `int2_minmax_ops` | `= (int2,int2)` |
| `int2_minmax_ops` | `< (int2,int2)` |
| `int2_minmax_ops` | `> (int2,int2)` |
| `int2_minmax_ops` | `<= (int2,int2)` |
| `int2_minmax_ops` | `>= (int2,int2)` |
| `int2_minmax_multi_ops` | `= (int2,int2)` |
| `int2_minmax_multi_ops` | `< (int2,int2)` |
| `int2_minmax_multi_ops` | `> (int2,int2)` |
| `int2_minmax_multi_ops` | `<= (int2,int2)` |
| `int2_minmax_multi_ops` | `>= (int2,int2)` |
| `int4_bloom_ops` | `= (int4,int4)` |
| `int4_minmax_ops` | `= (int4,int4)` |
| `int4_minmax_ops` | `< (int4,int4)` |
| `int4_minmax_ops` | `> (int4,int4)` |
| `int4_minmax_ops` | `<= (int4,int4)` |
| `int4_minmax_ops` | `>= (int4,int4)` |
| `int4_minmax_multi_ops` | `= (int4,int4)` |
| `int4_minmax_multi_ops` | `< (int4,int4)` |
| `int4_minmax_multi_ops` | `> (int4,int4)` |
| `int4_minmax_multi_ops` | `<= (int4,int4)` |
| `int4_minmax_multi_ops` | `>= (int4,int4)` |
| `int8_bloom_ops` | `= (bigint,bigint)` |
| `int8_minmax_ops` | `= (bigint,bigint)` |
| `int8_minmax_ops` | `< (bigint,bigint)` |
| `int8_minmax_ops` | `> (bigint,bigint)` |
| `int8_minmax_ops` | `<= (bigint,bigint)` |
| `int8_minmax_ops` | `>= (bigint,bigint)` |
| `int8_minmax_multi_ops` | `= (bigint,bigint)` |
| `int8_minmax_multi_ops` | `< (bigint,bigint)` |
| `int8_minmax_multi_ops` | `> (bigint,bigint)` |
| `int8_minmax_multi_ops` | `<= (bigint,bigint)` |
| `int8_minmax_multi_ops` | `>= (bigint,bigint)` |
| `interval_bloom_ops` | `= (interval,interval)` |
| `interval_minmax_ops` | `= (interval,interval)` |
| `interval_minmax_ops` | `< (interval,interval)` |
| `interval_minmax_ops` | `<= (interval,interval)` |
| `interval_minmax_ops` | `> (interval,interval)` |
| `interval_minmax_ops` | `>= (interval,interval)` |
| `interval_minmax_multi_ops` | `= (interval,interval)` |
| `interval_minmax_multi_ops` | `< (interval,interval)` |
| `interval_minmax_multi_ops` | `<= (interval,interval)` |
| `interval_minmax_multi_ops` | `> (interval,interval)` |
| `interval_minmax_multi_ops` | `>= (interval,interval)` |
| `macaddr_bloom_ops` | `= (macaddr,macaddr)` |
| `macaddr_minmax_ops` | `= (macaddr,macaddr)` |
| `macaddr_minmax_ops` | `< (macaddr,macaddr)` |
| `macaddr_minmax_ops` | `<= (macaddr,macaddr)` |
| `macaddr_minmax_ops` | `> (macaddr,macaddr)` |
| `macaddr_minmax_ops` | `>= (macaddr,macaddr)` |
| `macaddr_minmax_multi_ops` | `= (macaddr,macaddr)` |
| `macaddr_minmax_multi_ops` | `< (macaddr,macaddr)` |
| `macaddr_minmax_multi_ops` | `<= (macaddr,macaddr)` |
| `macaddr_minmax_multi_ops` | `> (macaddr,macaddr)` |
| `macaddr_minmax_multi_ops` | `>= (macaddr,macaddr)` |
| `macaddr8_bloom_ops` | `= (macaddr8,macaddr8)` |
| `macaddr8_minmax_ops` | `= (macaddr8,macaddr8)` |
| `macaddr8_minmax_ops` | `< (macaddr8,macaddr8)` |
| `macaddr8_minmax_ops` | `<= (macaddr8,macaddr8)` |
| `macaddr8_minmax_ops` | `> (macaddr8,macaddr8)` |
| `macaddr8_minmax_ops` | `>= (macaddr8,macaddr8)` |
| `macaddr8_minmax_multi_ops` | `= (macaddr8,macaddr8)` |
| `macaddr8_minmax_multi_ops` | `< (macaddr8,macaddr8)` |
| `macaddr8_minmax_multi_ops` | `<= (macaddr8,macaddr8)` |
| `macaddr8_minmax_multi_ops` | `> (macaddr8,macaddr8)` |
| `macaddr8_minmax_multi_ops` | `>= (macaddr8,macaddr8)` |
| `name_bloom_ops` | `= (name,name)` |
| `name_minmax_ops` | `= (name,name)` |
| `name_minmax_ops` | `< (name,name)` |
| `name_minmax_ops` | `<= (name,name)` |
| `name_minmax_ops` | `> (name,name)` |
| `name_minmax_ops` | `>= (name,name)` |
| `numeric_bloom_ops` | `= (numeric,numeric)` |
| `numeric_minmax_ops` | `= (numeric,numeric)` |
| `numeric_minmax_ops` | `< (numeric,numeric)` |
| `numeric_minmax_ops` | `<= (numeric,numeric)` |
| `numeric_minmax_ops` | `> (numeric,numeric)` |
| `numeric_minmax_ops` | `>= (numeric,numeric)` |
| `numeric_minmax_multi_ops` | `= (numeric,numeric)` |
| `numeric_minmax_multi_ops` | `< (numeric,numeric)` |
| `numeric_minmax_multi_ops` | `<= (numeric,numeric)` |
| `numeric_minmax_multi_ops` | `> (numeric,numeric)` |
| `numeric_minmax_multi_ops` | `>= (numeric,numeric)` |
| `oid_bloom_ops` | `= (oid,oid)` |
| `oid_minmax_ops` | `= (oid,oid)` |
| `oid_minmax_ops` | `< (oid,oid)` |
| `oid_minmax_ops` | `> (oid,oid)` |
| `oid_minmax_ops` | `<= (oid,oid)` |
| `oid_minmax_ops` | `>= (oid,oid)` |
| `oid_minmax_multi_ops` | `= (oid,oid)` |
| `oid_minmax_multi_ops` | `< (oid,oid)` |
| `oid_minmax_multi_ops` | `> (oid,oid)` |
| `oid_minmax_multi_ops` | `<= (oid,oid)` |
| `oid_minmax_multi_ops` | `>= (oid,oid)` |
| `pg_lsn_bloom_ops` | `= (pg_lsn,pg_lsn)` |
| `pg_lsn_minmax_ops` | `= (pg_lsn,pg_lsn)` |
| `pg_lsn_minmax_ops` | `< (pg_lsn,pg_lsn)` |
| `pg_lsn_minmax_ops` | `> (pg_lsn,pg_lsn)` |
| `pg_lsn_minmax_ops` | `<= (pg_lsn,pg_lsn)` |
| `pg_lsn_minmax_ops` | `>= (pg_lsn,pg_lsn)` |
| `pg_lsn_minmax_multi_ops` | `= (pg_lsn,pg_lsn)` |
| `pg_lsn_minmax_multi_ops` | `< (pg_lsn,pg_lsn)` |
| `pg_lsn_minmax_multi_ops` | `> (pg_lsn,pg_lsn)` |
| `pg_lsn_minmax_multi_ops` | `<= (pg_lsn,pg_lsn)` |
| `pg_lsn_minmax_multi_ops` | `>= (pg_lsn,pg_lsn)` |
| `range_inclusion_ops` | `= (anyrange,anyrange)` |
| `range_inclusion_ops` | `< (anyrange,anyrange)` |
| `range_inclusion_ops` | `<= (anyrange,anyrange)` |
| `range_inclusion_ops` | `>= (anyrange,anyrange)` |
| `range_inclusion_ops` | `> (anyrange,anyrange)` |
| `range_inclusion_ops` | `&& (anyrange,anyrange)` |
| `range_inclusion_ops` | `@> (anyrange,anyelement)` |
| `range_inclusion_ops` | `@> (anyrange,anyrange)` |
| `range_inclusion_ops` | `<@ (anyrange,anyrange)` |
| `range_inclusion_ops` | `<< (anyrange,anyrange)` |
| `range_inclusion_ops` | `>> (anyrange,anyrange)` |
| `range_inclusion_ops` | `&< (anyrange,anyrange)` |
| `range_inclusion_ops` | `&> (anyrange,anyrange)` |
| `range_inclusion_ops` | `-|- (anyrange,anyrange)` |
| `text_bloom_ops` | `= (text,text)` |
| `text_minmax_ops` | `= (text,text)` |
| `text_minmax_ops` | `< (text,text)` |
| `text_minmax_ops` | `<= (text,text)` |
| `text_minmax_ops` | `> (text,text)` |
| `text_minmax_ops` | `>= (text,text)` |
| `tid_bloom_ops` | `= (tid,tid)` |
| `tid_minmax_ops` | `= (tid,tid)` |
| `tid_minmax_ops` | `< (tid,tid)` |
| `tid_minmax_ops` | `> (tid,tid)` |
| `tid_minmax_ops` | `<= (tid,tid)` |
| `tid_minmax_ops` | `>= (tid,tid)` |
| `tid_minmax_multi_ops` | `= (tid,tid)` |
| `tid_minmax_multi_ops` | `< (tid,tid)` |
| `tid_minmax_multi_ops` | `> (tid,tid)` |
| `tid_minmax_multi_ops` | `<= (tid,tid)` |
| `tid_minmax_multi_ops` | `>= (tid,tid)` |
| `timestamp_bloom_ops` | `= (timestamp,timestamp)` |
| `timestamp_minmax_ops` | `= (timestamp,timestamp)` |
| `timestamp_minmax_ops` | `< (timestamp,timestamp)` |
| `timestamp_minmax_ops` | `<= (timestamp,timestamp)` |
| `timestamp_minmax_ops` | `> (timestamp,timestamp)` |
| `timestamp_minmax_ops` | `>= (timestamp,timestamp)` |
| `timestamp_minmax_multi_ops` | `= (timestamp,timestamp)` |
| `timestamp_minmax_multi_ops` | `< (timestamp,timestamp)` |
| `timestamp_minmax_multi_ops` | `<= (timestamp,timestamp)` |
| `timestamp_minmax_multi_ops` | `> (timestamp,timestamp)` |
| `timestamp_minmax_multi_ops` | `>= (timestamp,timestamp)` |
| `timestamptz_bloom_ops` | `= (timestamptz,timestamptz)` |
| `timestamptz_minmax_ops` | `= (timestamptz,timestamptz)` |
| `timestamptz_minmax_ops` | `< (timestamptz,timestamptz)` |
| `timestamptz_minmax_ops` | `<= (timestamptz,timestamptz)` |
| `timestamptz_minmax_ops` | `> (timestamptz,timestamptz)` |
| `timestamptz_minmax_ops` | `>= (timestamptz,timestamptz)` |
| `timestamptz_minmax_multi_ops` | `= (timestamptz,timestamptz)` |
| `timestamptz_minmax_multi_ops` | `< (timestamptz,timestamptz)` |
| `timestamptz_minmax_multi_ops` | `<= (timestamptz,timestamptz)` |
| `timestamptz_minmax_multi_ops` | `> (timestamptz,timestamptz)` |
| `timestamptz_minmax_multi_ops` | `>= (timestamptz,timestamptz)` |
| `time_bloom_ops` | `= (time,time)` |
| `time_minmax_ops` | `= (time,time)` |
| `time_minmax_ops` | `< (time,time)` |
| `time_minmax_ops` | `<= (time,time)` |
| `time_minmax_ops` | `> (time,time)` |
| `time_minmax_ops` | `>= (time,time)` |
| `time_minmax_multi_ops` | `= (time,time)` |
| `time_minmax_multi_ops` | `< (time,time)` |
| `time_minmax_multi_ops` | `<= (time,time)` |
| `time_minmax_multi_ops` | `> (time,time)` |
| `time_minmax_multi_ops` | `>= (time,time)` |
| `timetz_bloom_ops` | `= (timetz,timetz)` |
| `timetz_minmax_ops` | `= (timetz,timetz)` |
| `timetz_minmax_ops` | `< (timetz,timetz)` |
| `timetz_minmax_ops` | `<= (timetz,timetz)` |
| `timetz_minmax_ops` | `> (timetz,timetz)` |
| `timetz_minmax_ops` | `>= (timetz,timetz)` |
| `timetz_minmax_multi_ops` | `= (timetz,timetz)` |
| `timetz_minmax_multi_ops` | `< (timetz,timetz)` |
| `timetz_minmax_multi_ops` | `<= (timetz,timetz)` |
| `timetz_minmax_multi_ops` | `> (timetz,timetz)` |
| `timetz_minmax_multi_ops` | `>= (timetz,timetz)` |
| `uuid_bloom_ops` | `= (uuid,uuid)` |
| `uuid_minmax_ops` | `= (uuid,uuid)` |
| `uuid_minmax_ops` | `< (uuid,uuid)` |
| `uuid_minmax_ops` | `> (uuid,uuid)` |
| `uuid_minmax_ops` | `<= (uuid,uuid)` |
| `uuid_minmax_ops` | `>= (uuid,uuid)` |
| `uuid_minmax_multi_ops` | `= (uuid,uuid)` |
| `uuid_minmax_multi_ops` | `< (uuid,uuid)` |
| `uuid_minmax_multi_ops` | `> (uuid,uuid)` |
| `uuid_minmax_multi_ops` | `<= (uuid,uuid)` |
| `uuid_minmax_multi_ops` | `>= (uuid,uuid)` |
| `varbit_minmax_ops` | `= (varbit,varbit)` |
| `varbit_minmax_ops` | `< (varbit,varbit)` |
| `varbit_minmax_ops` | `> (varbit,varbit)` |
| `varbit_minmax_ops` | `<= (varbit,varbit)` |
| `varbit_minmax_ops` | `>= (varbit,varbit)` |

### 65.5.2.1. 연산자 클래스 매개변수 {#BRIN-BUILTIN-OPCLASSES--PARAMETERS}

일부 내장 연산자 클래스에는 연산자 클래스의 동작에 영향을 주는 매개변수를 지정할 수 있습니다. 각 연산자 클래스에는 허용되는 자체 매개변수 집합이 있습니다. `bloom`과 `minmax-multi` 연산자 클래스에만 매개변수를 지정할 수 있습니다.

bloom 연산자 클래스는 다음 매개변수를 받습니다.

`n_distinct_per_range`
:   BRIN bloom 인덱스가 블룸 필터의 크기를 정하는 데 사용하는, 블록 범위에 있는 고유한 null이 아닌 값의 추정 개수를 정의합니다. 이는 [ALTER TABLE](sql-altertable.md)의 `n_distinct` 옵션과 비슷하게 동작합니다. 양수 값으로 설정하면 각 블록 범위에 이 개수만큼의 고유한 null이 아닌 값이 들어 있다고 가정합니다. -1보다 크거나 같아야 하는 음수 값으로 설정하면, 고유한 null이 아닌 값의 개수가 블록 범위에서 가능한 최대 튜플 수(블록당 약 290행)에 따라 선형으로 증가한다고 가정합니다. 기본값은 `-0.1`이며, 고유한 null이 아닌 값의 최소 개수는 `16`입니다.

`false_positive_rate`
:   BRIN bloom 인덱스가 블룸 필터의 크기를 정하는 데 사용하는, 원하는 거짓 양성률을 정의합니다. 값은 0.0001에서 0.25 사이여야 합니다. 기본값은 0.01이며, 이는 1%의 거짓 양성률입니다.

minmax-multi 연산자 클래스는 다음 매개변수를 받습니다.

`values_per_range`
:   BRIN minmax 인덱스가 블록 범위를 요약하기 위해 저장하는 값의 최대 개수를 정의합니다. 각 값은 점을 나타내거나 구간의 경계를 나타낼 수 있습니다. 값은 8에서 256 사이여야 하며 기본값은 32입니다.

## 65.5.3. 확장성 {#BRIN-EXTENSIBILITY}

BRIN 인터페이스는 추상화 수준이 높아서, 접근 메서드 구현자는 접근하는 데이터 타입의 의미 체계만 구현하면 됩니다. 동시성, 로깅, 인덱스 구조 검색은 BRIN 계층 자체가 처리합니다.

BRIN 접근 메서드가 작동하게 하는 데 필요한 것은, 인덱스에 저장된 요약 값의 동작과 이 값이 스캔 키와 상호 작용하는 방식을 정의하는 몇 가지 사용자 정의 메서드를 구현하는 것뿐입니다. 요컨대 BRIN은 확장성을 일반성, 코드 재사용, 깔끔한 인터페이스와 결합합니다.

BRIN용 연산자 클래스가 제공해야 하는 메서드는 네 가지입니다.

`BrinOpcInfo *opcInfo(Oid type_oid)`
:   인덱스 열의 요약 데이터에 관한 내부 정보를 반환합니다. 반환값은 palloc으로 할당한 `BrinOpcInfo`를 가리켜야 하며, 그 정의는 다음과 같습니다.

    ```text
    typedef struct BrinOpcInfo
    {
        /* Number of columns stored in an index column of this opclass */
        uint16      oi_nstored;

        /* Opaque pointer for the opclass' private use */
        void       *oi_opaque;

        /* Type cache entries of the stored columns */
        TypeCacheEntry *oi_typcache[FLEXIBLE_ARRAY_MEMBER];
    } BrinOpcInfo;
    ```

    `BrinOpcInfo.oi_opaque`는 인덱스 스캔 중에 지원 함수 사이에 정보를 전달하기 위해 연산자 클래스 루틴이 사용할 수 있습니다.

`bool consistent(BrinDesc *bdesc, BrinValues *column, ScanKey *keys, int nkeys)`
:   모든 ScanKey 항목이 범위에 대해 주어진 인덱싱된 값과 일관되는지를 반환합니다. 사용할 어트리뷰트 번호는 스캔 키의 일부로 전달됩니다. 같은 어트리뷰트에 대한 여러 스캔 키가 한 번에 전달될 수 있으며, 항목의 수는 `nkeys` 매개변수로 결정됩니다.

`bool consistent(BrinDesc *bdesc, BrinValues *column, ScanKey key)`
:   ScanKey가 범위에 대해 주어진 인덱싱된 값과 일관되는지를 반환합니다. 사용할 어트리뷰트 번호는 스캔 키의 일부로 전달됩니다. 이는 consistent 함수의 더 오래된, 하위 호환되는 변형입니다.

`bool addValue(BrinDesc *bdesc, BrinValues *column, Datum newval, bool isnull)`
:   인덱스 튜플과 인덱싱된 값이 주어지면, 튜플의 지정된 어트리뷰트가 새 값도 추가로 나타내도록 수정합니다. 튜플에 어떤 수정이라도 이루어졌으면 `true`를 반환합니다.

`bool unionTuples(BrinDesc *bdesc, BrinValues *a, BrinValues *b)`
:   두 인덱스 튜플을 통합합니다. 두 인덱스 튜플이 주어지면, 그중 첫 번째 튜플의 지정된 어트리뷰트가 두 튜플을 모두 나타내도록 수정합니다. 두 번째 튜플은 수정되지 않습니다.

BRIN용 연산자 클래스는 선택적으로 다음 메서드를 지정할 수 있습니다.

`void options(local_relopts *relopts)`
:   연산자 클래스의 동작을 제어하는, 사용자에게 보이는 매개변수 집합을 정의합니다.

    `options` 함수에는 `local_relopts` 구조체에 대한 포인터가 전달되며, 이 구조체를 연산자 클래스별 옵션의 집합으로 채워야 합니다. 이 옵션은 `PG_HAS_OPCLASS_OPTIONS()`와 `PG_GET_OPCLASS_OPTIONS()` 매크로를 사용하여 다른 지원 함수에서 접근할 수 있습니다.

    BRIN에서는 인덱싱된 값의 키 추출과 키의 표현이 모두 유연하므로, 사용자가 지정한 매개변수에 따라 달라질 수 있습니다.

핵심 배포판에는 minmax, minmax-multi, inclusion, bloom의 네 가지 유형의 연산자 클래스에 대한 지원이 포함되어 있습니다. 이를 사용하는 연산자 클래스 정의는 핵심 데이터 타입에 대해 적절하게 제공됩니다. 사용자는 소스 코드를 전혀 작성하지 않고도 동등한 정의를 사용하여 다른 데이터 타입에 대한 추가 연산자 클래스를 정의할 수 있습니다. 적절한 카탈로그 항목을 선언하는 것으로 충분합니다. 연산자 전략의 의미 체계에 관한 가정은 지원 함수의 소스 코드에 내장되어 있다는 점에 유의하세요.

위에서 설명한 네 가지 주요 지원 함수의 구현을 작성한다면, 완전히 다른 의미 체계를 구현하는 연산자 클래스도 가능합니다. 주 릴리스 사이의 하위 호환성은 보장되지 않는다는 점에 유의하세요. 예를 들어 이후 릴리스에서는 추가 지원 함수가 필요할 수 있습니다.

전순서 집합을 구현하는 데이터 타입에 대한 연산자 클래스를 작성하려면, [표 65.5](#BRIN-EXTENSIBILITY-MINMAX-TABLE)에 나와 있는 것처럼 해당 연산자와 함께 minmax 지원 함수를 사용할 수 있습니다. 모든 연산자 클래스 멤버(함수와 연산자)는 필수입니다.

<a id="BRIN-EXTENSIBILITY-MINMAX-TABLE"></a>**표 65.5. Minmax 연산자 클래스의 함수와 지원 번호**

| 연산자 클래스 멤버 | 객체 |
| --- | --- |
| 지원 함수 1 | 내부 함수 `brin_minmax_opcinfo()` |
| 지원 함수 2 | 내부 함수 `brin_minmax_add_value()` |
| 지원 함수 3 | 내부 함수 `brin_minmax_consistent()` |
| 지원 함수 4 | 내부 함수 `brin_minmax_union()` |
| 연산자 전략 1 | 작음 연산자 |
| 연산자 전략 2 | 작거나 같음 연산자 |
| 연산자 전략 3 | 같음 연산자 |
| 연산자 전략 4 | 크거나 같음 연산자 |
| 연산자 전략 5 | 큼 연산자 |

다른 타입 안에 포함되는 값을 갖는 복잡한 데이터 타입에 대한 연산자 클래스를 작성하려면, [표 65.6](#BRIN-EXTENSIBILITY-INCLUSION-TABLE)에 나와 있는 것처럼 해당 연산자와 함께 inclusion 지원 함수를 사용할 수 있습니다. 어떤 언어로든 작성할 수 있는 추가 함수 하나만 있으면 됩니다. 추가 기능을 위해 더 많은 함수를 정의할 수 있습니다. 모든 연산자는 선택 사항입니다. 일부 연산자에는 표에 의존성으로 나와 있는 것처럼 다른 연산자가 필요합니다.

<a id="BRIN-EXTENSIBILITY-INCLUSION-TABLE"></a>**표 65.6. Inclusion 연산자 클래스의 함수와 지원 번호**

| 연산자 클래스 멤버 | 객체 | 의존성 |
| --- | --- | --- |
| 지원 함수 1 | 내부 함수 `brin_inclusion_opcinfo()` |  |
| 지원 함수 2 | 내부 함수 `brin_inclusion_add_value()` |  |
| 지원 함수 3 | 내부 함수 `brin_inclusion_consistent()` |  |
| 지원 함수 4 | 내부 함수 `brin_inclusion_union()` |  |
| 지원 함수 11 | 두 요소를 병합하는 함수 |  |
| 지원 함수 12 | 두 요소를 병합할 수 있는지 검사하는 선택적 함수 |  |
| 지원 함수 13 | 한 요소가 다른 요소 안에 포함되는지 검사하는 선택적 함수 |  |
| 지원 함수 14 | 요소가 비어 있는지 검사하는 선택적 함수 |  |
| 연산자 전략 1 | 왼쪽에 있음 연산자 | 연산자 전략 4 |
| 연산자 전략 2 | 오른쪽으로 벗어나지 않음 연산자 | 연산자 전략 5 |
| 연산자 전략 3 | 겹침 연산자 |  |
| 연산자 전략 4 | 왼쪽으로 벗어나지 않음 연산자 | 연산자 전략 1 |
| 연산자 전략 5 | 오른쪽에 있음 연산자 | 연산자 전략 2 |
| 연산자 전략 6, 18 | 동일하거나 같음 연산자 | 연산자 전략 7 |
| 연산자 전략 7, 16, 24, 25 | 포함하거나 같음 연산자 |  |
| 연산자 전략 8, 26, 27 | 포함되거나 같음 연산자 | 연산자 전략 3 |
| 연산자 전략 9 | 위로 벗어나지 않음 연산자 | 연산자 전략 11 |
| 연산자 전략 10 | 아래에 있음 연산자 | 연산자 전략 12 |
| 연산자 전략 11 | 위에 있음 연산자 | 연산자 전략 9 |
| 연산자 전략 12 | 아래로 벗어나지 않음 연산자 | 연산자 전략 10 |
| 연산자 전략 20 | 작음 연산자 | 연산자 전략 5 |
| 연산자 전략 21 | 작거나 같음 연산자 | 연산자 전략 5 |
| 연산자 전략 22 | 큼 연산자 | 연산자 전략 1 |
| 연산자 전략 23 | 크거나 같음 연산자 | 연산자 전략 1 |

지원 함수 번호 1부터 10까지는 BRIN 내부 함수용으로 예약되어 있으므로, SQL 수준 함수는 번호 11부터 시작합니다. 지원 함수 번호 11은 인덱스를 구축하는 데 필요한 주 함수입니다. 이 함수는 연산자 클래스와 같은 데이터 타입의 인수 두 개를 받아 이들의 합집합을 반환해야 합니다. inclusion 연산자 클래스는 `STORAGE` 매개변수로 정의하면 다른 데이터 타입의 합집합 값을 저장할 수 있습니다. 합집합 함수의 반환값은 `STORAGE` 데이터 타입과 일치해야 합니다.

지원 함수 번호 12와 14는 내장 데이터 타입의 불규칙성을 지원하기 위해 제공됩니다. 함수 번호 12는 병합할 수 없는 서로 다른 패밀리의 네트워크 주소를 지원하는 데 사용됩니다. 함수 번호 14는 빈 범위를 지원하는 데 사용됩니다. 함수 번호 13은 선택 사항이지만 권장되는 함수로, 새 값을 합집합 함수에 전달하기 전에 검사할 수 있게 합니다. 합집합이 바뀌지 않을 때 BRIN 프레임워크가 일부 작업을 단축할 수 있으므로, 이 함수를 사용하면 인덱스 성능을 개선할 수 있습니다.

같음 연산자만 구현하고 해싱을 지원하는 데이터 타입에 대한 연산자 클래스를 작성하려면, [표 65.7](#BRIN-EXTENSIBILITY-BLOOM-TABLE)에 나와 있는 것처럼 해당 연산자와 함께 bloom 지원 프로시저를 사용할 수 있습니다. 모든 연산자 클래스 멤버(프로시저와 연산자)는 필수입니다.

<a id="BRIN-EXTENSIBILITY-BLOOM-TABLE"></a>**표 65.7. Bloom 연산자 클래스의 프로시저와 지원 번호**

| 연산자 클래스 멤버 | 객체 |
| --- | --- |
| 지원 프로시저 1 | 내부 함수 `brin_bloom_opcinfo()` |
| 지원 프로시저 2 | 내부 함수 `brin_bloom_add_value()` |
| 지원 프로시저 3 | 내부 함수 `brin_bloom_consistent()` |
| 지원 프로시저 4 | 내부 함수 `brin_bloom_union()` |
| 지원 프로시저 5 | 내부 함수 `brin_bloom_options()` |
| 지원 프로시저 11 | 요소의 해시를 계산하는 함수 |
| 연산자 전략 1 | 같음 연산자 |

지원 프로시저 번호 1-10은 BRIN 내부 함수용으로 예약되어 있으므로, SQL 수준 함수는 번호 11부터 시작합니다. 지원 함수 번호 11은 인덱스를 구축하는 데 필요한 주 함수입니다. 이 함수는 연산자 클래스와 같은 데이터 타입의 인수 하나를 받아 그 값의 해시를 반환해야 합니다.

minmax-multi 연산자 클래스도 전순서 집합을 구현하는 데이터 타입을 위한 것이며, minmax 연산자 클래스의 간단한 확장으로 볼 수 있습니다. minmax 연산자 클래스는 각 블록 범위의 값을 하나의 연속된 구간으로 요약하지만, minmax-multi는 이상값의 처리를 개선하기 위해 여러 개의 더 작은 구간으로 요약할 수 있습니다. [표 65.8](#BRIN-EXTENSIBILITY-MINMAX-MULTI-TABLE)에 나와 있는 것처럼 해당 연산자와 함께 minmax-multi 지원 프로시저를 사용할 수 있습니다. 모든 연산자 클래스 멤버(프로시저와 연산자)는 필수입니다.

<a id="BRIN-EXTENSIBILITY-MINMAX-MULTI-TABLE"></a>**표 65.8. minmax-multi 연산자 클래스의 프로시저와 지원 번호**

| 연산자 클래스 멤버 | 객체 |
| --- | --- |
| 지원 프로시저 1 | 내부 함수 `brin_minmax_multi_opcinfo()` |
| 지원 프로시저 2 | 내부 함수 `brin_minmax_multi_add_value()` |
| 지원 프로시저 3 | 내부 함수 `brin_minmax_multi_consistent()` |
| 지원 프로시저 4 | 내부 함수 `brin_minmax_multi_union()` |
| 지원 프로시저 5 | 내부 함수 `brin_minmax_multi_options()` |
| 지원 프로시저 11 | 두 값 사이의 거리(범위의 길이)를 계산하는 함수 |
| 연산자 전략 1 | 작음 연산자 |
| 연산자 전략 2 | 작거나 같음 연산자 |
| 연산자 전략 3 | 같음 연산자 |
| 연산자 전략 4 | 크거나 같음 연산자 |
| 연산자 전략 5 | 큼 연산자 |

minmax와 inclusion 연산자 클래스는 모두 데이터 타입 간 연산자를 지원하지만, 이를 사용하면 의존성이 더 복잡해집니다. minmax 연산자 클래스에는 두 인수의 데이터 타입이 같은 완전한 연산자 집합이 정의되어 있어야 합니다. 추가 연산자 집합을 정의하면 추가 데이터 타입을 지원할 수 있습니다. inclusion 연산자 클래스의 연산자 전략은 [표 65.6](#BRIN-EXTENSIBILITY-INCLUSION-TABLE)에 나와 있는 것처럼 다른 연산자 전략에 의존하거나, 자신과 같은 연산자 전략에 의존합니다. 이들에는 `STORAGE` 데이터 타입을 왼쪽 인수로, 지원되는 다른 데이터 타입을 지원되는 연산자의 오른쪽 인수로 하여 정의된 의존성 연산자가 필요합니다. minmax의 예로는 `float4_minmax_ops`를, inclusion의 예로는 `box_inclusion_ops`를 참고하세요.
