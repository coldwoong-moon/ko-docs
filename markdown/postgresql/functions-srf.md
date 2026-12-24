<!-- 원문: https://www.postgresql.org/docs/19/functions-srf.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.27. 집합 반환 함수 {#FUNCTIONS-SRF}

이 절에서는 둘 이상의 행을 반환할 수 있는 함수를 설명합니다. 이 부류에서 가장 널리 사용하는 함수는 [표 9.70](#FUNCTIONS-SRF-SERIES)과 [표 9.71](#FUNCTIONS-SRF-SUBSCRIPTS)에 자세히 나온 시리즈 생성 함수입니다. 더 특수한 다른 집합 반환 함수는 이 매뉴얼의 다른 곳에서 설명합니다. 여러 집합 반환 함수를 결합하는 방법은 [7.2.1.4절](queries-table-expressions.md#QUERIES-TABLEFUNCTIONS)을 참고하세요.

<a id="FUNCTIONS-SRF-SERIES"></a>**표 9.70. 시리즈 생성 함수**

| 함수<br>설명 |
| --- |
| `generate_series ( start integer, stop integer [, step integer ] )` → `setof integer`<br>`generate_series ( start bigint, stop bigint [, step bigint ] )` → `setof bigint`<br>`generate_series ( start numeric, stop numeric [, step numeric ] )` → `setof numeric`<br>`step` 간격으로 `start`부터 `stop`까지 일련의 값을 생성합니다. `step`의 기본값은 1입니다. |
| `generate_series ( start timestamp, stop timestamp, step interval )` → `setof timestamp`<br>`generate_series ( start timestamp with time zone, stop timestamp with time zone, step interval [, timezone text ] )` → `setof timestamp with time zone`<br>`step` 간격으로 `start`부터 `stop`까지 일련의 값을 생성합니다. 시간대를 인식하는 형식에서는 `timezone` 인수로 지정한 시간대나 생략한 경우 현재 [TimeZone](runtime-config-client.md#GUC-TIMEZONE) 설정에 따라 시각과 일광 절약 시간 조정을 계산합니다. |

`step`이 양수일 때 `start`가 `stop`보다 크면 0개의 행이 반환됩니다. 반대로 `step`이 음수일 때 `start`가 `stop`보다 작으면 0개의 행이 반환됩니다. 입력 가운데 하나라도 `NULL`이면 역시 0개의 행이 반환됩니다. `step`이 0이면 오류입니다. 몇 가지 예는 다음과 같습니다.

```text
SELECT * FROM generate_series(2,4);
 generate_series
-----------------
               2
               3
               4
(3 rows)

SELECT * FROM generate_series(5,1,-2);
 generate_series
-----------------
               5
               3
               1
(3 rows)

SELECT * FROM generate_series(4,3);
 generate_series
-----------------
(0 rows)

SELECT generate_series(1.1, 4, 1.3);
 generate_series
-----------------
             1.1
             2.4
             3.7
(3 rows)

-- this example relies on the date-plus-integer operator:
SELECT current_date + s.a AS dates FROM generate_series(0,14,7) AS s(a);
   dates
------------
 2004-02-05
 2004-02-12
 2004-02-19
(3 rows)

SELECT * FROM generate_series('2008-03-01 00:00'::timestamp,
                              '2008-03-04 12:00', '10 hours');
   generate_series
---------------------
 2008-03-01 00:00:00
 2008-03-01 10:00:00
 2008-03-01 20:00:00
 2008-03-02 06:00:00
 2008-03-02 16:00:00
 2008-03-03 02:00:00
 2008-03-03 12:00:00
 2008-03-03 22:00:00
 2008-03-04 08:00:00
(9 rows)

-- this example assumes that TimeZone is set to UTC; note the DST transition:
SELECT * FROM generate_series('2001-10-22 00:00 -04:00'::timestamptz,
                              '2001-11-01 00:00 -05:00'::timestamptz,
                              '1 day'::interval, 'America/New_York');
    generate_series
------------------------
 2001-10-22 04:00:00+00
 2001-10-23 04:00:00+00
 2001-10-24 04:00:00+00
 2001-10-25 04:00:00+00
 2001-10-26 04:00:00+00
 2001-10-27 04:00:00+00
 2001-10-28 04:00:00+00
 2001-10-29 05:00:00+00
 2001-10-30 05:00:00+00
 2001-10-31 05:00:00+00
 2001-11-01 05:00:00+00
(11 rows)
```

<a id="FUNCTIONS-SRF-SUBSCRIPTS"></a>**표 9.71. 첨자 생성 함수**

| 함수<br>설명 |
| --- |
| `generate_subscripts ( array anyarray, dim integer )` → `setof integer`<br>주어진 배열의 `dim`번째 차원의 유효한 첨자로 이루어진 시리즈를 생성합니다. |
| `generate_subscripts ( array anyarray, dim integer, reverse boolean )` → `setof integer`<br>주어진 배열의 `dim`번째 차원의 유효한 첨자로 이루어진 시리즈를 생성합니다. `reverse`가 참이면 시리즈를 역순으로 반환합니다. |

`generate_subscripts`는 주어진 배열의 지정한 차원에 대해 유효한 첨자의 집합을 생성하는 편의 함수입니다. 요청한 차원이 없는 배열이거나 입력 가운데 하나라도 `NULL`이면 0개의 행이 반환됩니다. 몇 가지 예는 다음과 같습니다.

```text
-- basic usage:
SELECT generate_subscripts('{NULL,1,NULL,2}'::int[], 1) AS s;
 s
---
 1
 2
 3
 4
(4 rows)

-- presenting an array, the subscript and the subscripted
-- value requires a subquery:
SELECT * FROM arrays;
         a
--------------------
 {-1,-2}
 {100,200,300}
(2 rows)

SELECT a AS array, s AS subscript, a[s] AS value
FROM (SELECT generate_subscripts(a, 1) AS s, a FROM arrays) foo;
     array     | subscript | value
---------------+-----------+-------
 {-1,-2}       |         1 |    -1
 {-1,-2}       |         2 |    -2
 {100,200,300} |         1 |   100
 {100,200,300} |         2 |   200
 {100,200,300} |         3 |   300
(5 rows)

-- unnest a 2D array:
CREATE OR REPLACE FUNCTION unnest2(anyarray)
RETURNS SETOF anyelement AS $$
SELECT $1[i][j]
   FROM generate_subscripts($1,1) g1(i),
        generate_subscripts($1,2) g2(j);
$$ LANGUAGE sql IMMUTABLE;
CREATE FUNCTION
SELECT * FROM unnest2(ARRAY[[1,2],[3,4]]);
 unnest2
---------
       1
       2
       3
       4
(4 rows)
```

`FROM` 절의 함수 뒤에 `WITH ORDINALITY`를 붙이면 함수의 출력 열에 `bigint` 열이 추가됩니다. 이 열은 1부터 시작하여 함수 출력의 각 행마다 1씩 증가합니다. 이는 `unnest()` 같은 집합 반환 함수의 경우에 가장 유용합니다.

```text
-- set returning function WITH ORDINALITY:
SELECT * FROM pg_ls_dir('.') WITH ORDINALITY AS t(ls,n);
       ls        | n
-----------------+----
 pg_serial       |  1
 pg_twophase     |  2
 postmaster.opts |  3
 pg_notify       |  4
 postgresql.conf |  5
 pg_tblspc       |  6
 logfile         |  7
 base            |  8
 postmaster.pid  |  9
 pg_ident.conf   | 10
 global          | 11
 pg_xact         | 12
 pg_snapshots    | 13
 pg_multixact    | 14
 PG_VERSION      | 15
 pg_wal          | 16
 pg_hba.conf     | 17
 pg_stat_tmp     | 18
 pg_subtrans     | 19
(19 rows)
```
