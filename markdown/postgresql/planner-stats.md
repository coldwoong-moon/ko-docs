<!-- 원문: https://www.postgresql.org/docs/19/planner-stats.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 14.2. 플래너가 사용하는 통계 {#PLANNER-STATS}

## 14.2.1. 단일 열 통계 {#PLANNER-STATS-SINGLE-COLUMN}

앞 절에서 본 것처럼 쿼리 플래너는 쿼리 플랜을 잘 선택하기 위해 쿼리가 가져오는 행의 수를 추정해야 합니다. 이 절에서는 시스템이 이러한 추정에 사용하는 통계를 간단히 살펴봅니다.

통계의 한 구성 요소는 각 테이블과 인덱스에 있는 항목의 총수와 각 테이블과 인덱스가 차지하는 디스크 블록의 수입니다. 이 정보는 [`pg_class`](https://www.postgresql.org/docs/19/catalog-pg-class.html) 테이블의 `reltuples`와 `relpages` 열에 보관됩니다. 다음과 비슷한 쿼리로 볼 수 있습니다.

```text
SELECT relname, relkind, reltuples, relpages
FROM pg_class
WHERE relname LIKE 'tenk1%';

       relname        | relkind | reltuples | relpages
----------------------+---------+-----------+----------
 tenk1                | r       |     10000 |      345
 tenk1_hundred        | i       |     10000 |       11
 tenk1_thous_tenthous | i       |     10000 |       30
 tenk1_unique1        | i       |     10000 |       30
 tenk1_unique2        | i       |     10000 |       30
(5 rows)
```

여기에서 `tenk1`에는 10000개의 행이 들어 있고 그 인덱스도 마찬가지이지만, 인덱스는 (놀랍지 않게도) 테이블보다 훨씬 작다는 것을 알 수 있습니다.

효율성을 위해 `reltuples`와 `relpages`는 즉시 갱신되지 않으므로 보통 어느 정도 오래된 값이 들어 있습니다. 이 값들은 `VACUUM`, `ANALYZE`와 `CREATE INDEX` 같은 몇 가지 DDL 명령이 갱신합니다. 전체 테이블을 스캔하지 않는(흔한 경우) `VACUUM`이나 `ANALYZE` 작업은 스캔한 테이블 부분을 기준으로 `reltuples` 개수를 증분 갱신하므로 근삿값이 됩니다. 어떤 경우든 플래너는 `pg_class`에서 찾은 값을 현재 물리적 테이블 크기에 맞게 조정하여 더 가까운 근삿값을 얻습니다.

대부분의 쿼리는 검토할 행을 제한하는 `WHERE` 절 때문에 테이블의 행 가운데 일부만 가져옵니다. 따라서 플래너는 `WHERE` 절의 *선택도*, 즉 `WHERE` 절의 각 조건과 일치하는 행의 비율을 추정해야 합니다. 이 작업에 사용되는 정보는 [`pg_statistic`](https://www.postgresql.org/docs/19/catalog-pg-statistic.html) 시스템 카탈로그에 저장됩니다. `pg_statistic`의 항목은 `ANALYZE`와 `VACUUM ANALYZE` 명령이 갱신하며, 갓 갱신되었을 때도 항상 근삿값입니다.

통계를 수동으로 살펴볼 때는 `pg_statistic`을 직접 보는 것보다 그 뷰인 [`pg_stats`](https://www.postgresql.org/docs/19/view-pg-stats.html)를 보는 것이 좋습니다. `pg_stats`는 더 쉽게 읽을 수 있도록 설계되었습니다. 또한 `pg_stats`는 모두가 읽을 수 있는 반면 `pg_statistic`은 슈퍼유저만 읽을 수 있습니다. (이렇게 하면 권한이 없는 사용자가 통계에서 다른 사람의 테이블 내용에 관해 알아내는 것을 막습니다. `pg_stats` 뷰는 현재 사용자가 읽을 수 있는 테이블에 관한 행만 보여 주도록 제한됩니다.) 예를 들어 다음과 같이 할 수 있습니다.

```text
SELECT attname, inherited, n_distinct,
       array_to_string(most_common_vals, E'\n') as most_common_vals
FROM pg_stats
WHERE tablename = 'road';

 attname | inherited | n_distinct |          most_common_vals
---------+-----------+------------+------------------------------------
 name    | f         | -0.5681108 | I- 580                        Ramp+
         |           |            | I- 880                        Ramp+
         |           |            | Sp Railroad                       +
         |           |            | I- 580                            +
         |           |            | I- 680                        Ramp+
         |           |            | I- 80                         Ramp+
         |           |            | 14th                          St  +
         |           |            | I- 880                            +
         |           |            | Mac Arthur                    Blvd+
         |           |            | Mission                       Blvd+
...
 name    | t         |    -0.5125 | I- 580                        Ramp+
         |           |            | I- 880                        Ramp+
         |           |            | I- 580                            +
         |           |            | I- 680                        Ramp+
         |           |            | I- 80                         Ramp+
         |           |            | Sp Railroad                       +
         |           |            | I- 880                            +
         |           |            | State Hwy 13                  Ramp+
         |           |            | I- 80                             +
         |           |            | State Hwy 24                  Ramp+
...
 thepath | f         |          0 |
 thepath | t         |          0 |
(4 rows)
```

같은 열에 대해 두 행이 표시된다는 점에 주목하세요. 하나는 `road` 테이블에서 시작하는 전체 상속 계층에 해당하고(`inherited`=`t`), 다른 하나는 `road` 테이블 자체만 포함합니다(`inherited`=`f`). (간결하게 하기 위해 `name` 열에 대해 가장 흔한 값 가운데 처음 열 개만 표시했습니다.)

`ANALYZE`가 `pg_statistic`에 저장하는 정보의 양, 특히 각 열의 `most_common_vals`와 `histogram_bounds` 배열에 있는 항목의 최대 수는, `ALTER TABLE SET STATISTICS` 명령을 사용하여 열별로 설정하거나 [default_statistics_target](runtime-config-query.md#GUC-DEFAULT-STATISTICS-TARGET) 구성 변수를 설정하여 전역으로 설정할 수 있습니다. 기본 한도는 현재 100개 항목입니다. 한도를 높이면 특히 데이터 분포가 불규칙한 열에 대해 플래너가 더 정확하게 추정할 수 있지만, 대신 `pg_statistic`에서 더 많은 공간을 소비하고 추정치를 계산하는 데 시간이 약간 더 걸립니다. 반대로 데이터 분포가 단순한 열에는 더 낮은 한도로 충분할 수 있습니다.

플래너의 통계 사용에 관한 자세한 내용은 [69장](https://www.postgresql.org/docs/19/planner-stats-details.html)에서 찾을 수 있습니다.

## 14.2.2. 확장 통계 {#PLANNER-STATS-EXTENDED}

쿼리 절에 사용된 여러 열이 서로 상관되어 있어서 느린 쿼리가 나쁜 실행 플랜을 실행하는 것을 흔히 볼 수 있습니다. 플래너는 보통 여러 조건이 서로 독립적이라고 가정하는데, 열 값이 상관되어 있으면 이 가정이 성립하지 않습니다. 일반적인 통계는 개별 열 단위라는 특성 때문에 열 사이의 상관관계에 관한 지식을 담을 수 없습니다. 하지만 PostgreSQL에는 그런 정보를 담을 수 있는 *다변량 통계*를 계산하는 기능이 있습니다.

가능한 열 조합의 수가 매우 많으므로 다변량 통계를 자동으로 계산하는 것은 현실적이지 않습니다. 대신 *확장 통계 객체*(더 흔히는 그냥 *통계 객체*라고 함)를 만들어, 관심 있는 열 집합에 걸친 통계를 얻도록 서버에 지시할 수 있습니다.

통계 객체는 [`CREATE STATISTICS`](sql-createstatistics.md) 명령을 사용하여 만듭니다. 이런 객체를 만들면 단지 통계에 관심이 있음을 나타내는 카탈로그 항목이 만들어질 뿐입니다. 실제 데이터 수집은 `ANALYZE`(수동 명령이나 백그라운드 자동 분석)가 수행합니다. 수집된 값은 [`pg_statistic_ext_data`](https://www.postgresql.org/docs/19/catalog-pg-statistic-ext-data.html) 카탈로그에서 살펴볼 수 있습니다.

`ANALYZE`는 일반적인 단일 열 통계를 계산하기 위해 가져오는 것과 같은 테이블 행 샘플을 기반으로 확장 통계를 계산합니다. 앞 절에서 설명한 것처럼 테이블이나 테이블의 열에 대한 통계 목표를 높이면 샘플 크기가 커지므로, 통계 목표가 클수록 보통 확장 통계가 더 정확해지고 계산하는 데 시간도 더 걸립니다.

다음 하위 절에서는 현재 지원되는 확장 통계의 종류를 설명합니다.

### 14.2.2.1. 함수 종속성 {#PLANNER-STATS-EXTENDED-FUNCTIONAL-DEPS}

가장 단순한 종류의 확장 통계는 데이터베이스 정규형의 정의에 사용되는 개념인 *함수 종속성*을 추적합니다. `a`의 값을 알면 `b`의 값을 결정하기에 충분할 때, 즉 `a`의 값은 같지만 `b`의 값이 다른 두 행이 없을 때, 열 `b`가 열 `a`에 함수적으로 종속된다고 합니다. 완전히 정규화된 데이터베이스에서 함수 종속성은 기본 키와 슈퍼키에만 존재해야 합니다. 하지만 실제로는 많은 데이터 집합이 여러 가지 이유로 완전히 정규화되어 있지 않습니다. 성능을 위해 의도적으로 비정규화하는 것이 일반적인 예입니다. 완전히 정규화된 데이터베이스에서도 일부 열 사이에 부분적인 상관관계가 있을 수 있으며, 이는 부분 함수 종속성으로 표현할 수 있습니다.

함수 종속성의 존재는 특정 쿼리에서 추정의 정확성에 직접 영향을 줍니다. 쿼리에 독립 열과 종속 열 모두에 대한 조건이 들어 있으면 종속 열에 대한 조건은 결과 크기를 더 줄이지 않습니다. 하지만 함수 종속성에 관한 지식이 없으면 쿼리 플래너는 조건이 독립적이라고 가정하여 결과 크기를 과소평가하게 됩니다.

플래너에 함수 종속성을 알리기 위해 `ANALYZE`는 열 사이의 종속성을 측정한 값을 수집할 수 있습니다. 모든 열 집합 사이의 종속성 정도를 평가하는 것은 비용이 지나치게 많이 들므로, 데이터 수집은 `dependencies` 옵션으로 정의된 통계 객체에 함께 나타나는 열 그룹으로 제한됩니다. `ANALYZE`와 이후의 쿼리 계획 모두에서 불필요한 오버헤드를 피하기 위해, 강하게 상관된 열 그룹에 대해서만 `dependencies` 통계를 만드는 것이 좋습니다.

다음은 함수 종속성 통계를 수집하는 예입니다.

```text
CREATE STATISTICS stts (dependencies) ON city, zip FROM zipcodes;

ANALYZE zipcodes;

SELECT stxkeys AS k, jsonb_pretty(stxddependencies::text::jsonb) AS dep
  FROM pg_statistic_ext JOIN pg_statistic_ext_data ON (oid = stxoid)
  WHERE stxname = 'stts';
-[ RECORD 1 ]--------------------
k   | 1 5
dep | [                          +
    |     {                      +
    |         "degree": 1.000000,+
    |         "attributes": [    +
    |             1              +
    |         ],                 +
    |         "dependency": 5    +
    |     },                     +
    |     {                      +
    |         "degree": 0.423130,+
    |         "attributes": [    +
    |             5              +
    |         ],                 +
    |         "dependency": 1    +
    |     }                      +
    | ]
(1 row)
```

여기에서 열 1(우편 번호)은 열 5(도시)를 완전히 결정하므로 계수가 1.0인 반면, 도시는 약 42%의 경우에만 우편 번호를 결정함을 알 수 있습니다. 이는 둘 이상의 우편 번호로 표현되는 도시가 많다는(58%) 의미입니다.

함수적으로 종속된 열이 관련된 쿼리의 선택도를 계산할 때, 플래너는 과소평가하지 않도록 종속성 계수를 사용하여 조건별 선택도 추정치를 조정합니다.

#### 14.2.2.1.1. 함수 종속성의 한계 {#PLANNER-STATS-EXTENDED-FUNCTIONAL-DEPS-LIMITS}

함수 종속성은 현재 열을 상수 값과 비교하는 단순한 같음 조건과 상수 값이 있는 `IN` 절을 고려할 때만 적용됩니다. 두 열을 비교하거나 열을 표현식과 비교하는 같음 조건, 범위 절, `LIKE`나 다른 유형의 조건에 대한 추정을 개선하는 데는 사용되지 않습니다.

함수 종속성으로 추정할 때 플래너는 관련된 열에 대한 조건이 서로 양립하므로 중복된다고 가정합니다. 조건이 양립하지 않으면 올바른 추정치는 0개의 행이지만 그 가능성은 고려되지 않습니다. 예를 들어 다음과 같은 쿼리가 있으면

```sql
SELECT * FROM zipcodes WHERE city = 'San Francisco' AND zip = '94105';
```

플래너는 `city` 절이 선택도를 바꾸지 않는다고 보고 무시하며, 이는 올바릅니다. 하지만 다음에 대해서도 같은 가정을 합니다.

```sql
SELECT * FROM zipcodes WHERE city = 'San Francisco' AND zip = '90210';
```

실제로는 이 쿼리를 만족하는 행이 0개인데도 그렇습니다. 하지만 함수 종속성 통계는 그런 결론을 내릴 만큼 충분한 정보를 제공하지 않습니다.

실제 상황에서는 이 가정이 보통 충족되는 경우가 많습니다. 예를 들어 애플리케이션에 쿼리에 사용할 양립하는 도시와 우편 번호 값만 선택할 수 있게 하는 GUI가 있을 수 있습니다. 하지만 그렇지 않다면 함수 종속성은 적합한 선택이 아닐 수 있습니다.

### 14.2.2.2. 다변량 N-Distinct 개수 {#PLANNER-STATS-EXTENDED-N-DISTINCT-COUNTS}

단일 열 통계는 각 열에 있는 서로 다른 값의 수를 저장합니다. 플래너에 단일 열 통계 데이터만 있으면 둘 이상의 열을 결합할 때(예: `GROUP BY a, b`) 서로 다른 값의 수에 대한 추정이 자주 틀려서 나쁜 플랜을 선택하게 됩니다.

이런 추정을 개선하기 위해 `ANALYZE`는 열 그룹에 대한 n-distinct 통계를 수집할 수 있습니다. 앞에서와 마찬가지로 가능한 모든 열 그룹에 대해 이렇게 하는 것은 현실적이지 않으므로, `ndistinct` 옵션으로 정의된 통계 객체에 함께 나타나는 열 그룹에 대해서만 데이터를 수집합니다. 나열된 열 집합에서 둘 이상의 열로 이루어진 가능한 각 조합에 대해 데이터를 수집합니다.

앞의 예제를 계속하면, 우편 번호 테이블의 n-distinct 개수는 다음과 같을 수 있습니다.

```text
CREATE STATISTICS stts2 (ndistinct) ON city, state, zip FROM zipcodes;

ANALYZE zipcodes;

SELECT stxkeys AS k, jsonb_pretty(stxdndistinct::text::jsonb) AS nd
  FROM pg_statistic_ext JOIN pg_statistic_ext_data on (oid = stxoid)
  WHERE stxname = 'stts2';
-[ RECORD 1 ]-------------------
k  | 1 2 5
nd | [                          +
   |     {                      +
   |         "ndistinct": 33178,+
   |         "attributes": [    +
   |             1,             +
   |             2              +
   |         ]                  +
   |     },                     +
   |     {                      +
   |         "ndistinct": 33178,+
   |         "attributes": [    +
   |             1,             +
   |             5              +
   |         ]                  +
   |     },                     +
   |     {                      +
   |         "ndistinct": 27435,+
   |         "attributes": [    +
   |             2,             +
   |             5              +
   |         ]                  +
   |     },                     +
   |     {                      +
   |         "ndistinct": 33178,+
   |         "attributes": [    +
   |             1,             +
   |             2,             +
   |             5              +
   |         ]                  +
   |     }                      +
   | ]
(1 row)
```

이는 서로 다른 값이 33178개인 열 조합이 세 가지 있음을 나타냅니다. 우편 번호와 주, 우편 번호와 도시, 우편 번호와 도시와 주입니다(이 테이블에서 우편 번호만으로도 고유하므로 모두 같은 것은 예상된 결과입니다). 반면 도시와 주의 조합에는 서로 다른 값이 27435개만 있습니다.

실제로 그룹화에 사용되고, 그룹 수의 잘못된 추정 때문에 나쁜 플랜이 나오는 열 조합에 대해서만 `ndistinct` 통계 객체를 만드는 것이 좋습니다. 그러지 않으면 `ANALYZE` 주기가 낭비될 뿐입니다.

### 14.2.2.3. 다변량 MCV 목록 {#PLANNER-STATS-EXTENDED-MCV-LISTS}

각 열에 대해 저장되는 또 다른 유형의 통계는 가장 흔한 값(MCV) 목록입니다. 이를 사용하면 개별 열에 대해 매우 정확하게 추정할 수 있지만, 여러 열에 대한 조건이 있는 쿼리에서는 상당히 잘못 추정할 수 있습니다.

이런 추정을 개선하기 위해 `ANALYZE`는 열 조합에 대한 MCV 목록을 수집할 수 있습니다. 함수 종속성과 n-distinct 계수와 마찬가지로 가능한 모든 열 그룹에 대해 이렇게 하는 것은 현실적이지 않습니다. MCV 목록은 (함수 종속성과 n-distinct 계수와 달리) 흔한 열 값을 저장하므로 이 경우에는 더욱 그렇습니다. 따라서 `mcv` 옵션으로 정의된 통계 객체에 함께 나타나는 열 그룹에 대해서만 데이터를 수집합니다.

앞의 예제를 계속하면, 우편 번호 테이블의 MCV 목록은 다음과 같을 수 있습니다(더 단순한 유형의 통계와 달리 MCV 내용을 살펴보려면 함수가 필요합니다).

```text
CREATE STATISTICS stts3 (mcv) ON city, state FROM zipcodes;

ANALYZE zipcodes;

SELECT m.* FROM pg_statistic_ext join pg_statistic_ext_data on (oid = stxoid),
                pg_mcv_list_items(stxdmcv) m WHERE stxname = 'stts3';

 index |         values         | nulls | frequency | base_frequency
-------+------------------------+-------+-----------+----------------
     0 | {Washington, DC}       | {f,f} |  0.003467 |        2.7e-05
     1 | {Apo, AE}              | {f,f} |  0.003067 |        1.9e-05
     2 | {Houston, TX}          | {f,f} |  0.002167 |       0.000133
     3 | {El Paso, TX}          | {f,f} |     0.002 |       0.000113
     4 | {New York, NY}         | {f,f} |  0.001967 |       0.000114
     5 | {Atlanta, GA}          | {f,f} |  0.001633 |        3.3e-05
     6 | {Sacramento, CA}       | {f,f} |  0.001433 |        7.8e-05
     7 | {Miami, FL}            | {f,f} |    0.0014 |          6e-05
     8 | {Dallas, TX}           | {f,f} |  0.001367 |        8.8e-05
     9 | {Chicago, IL}          | {f,f} |  0.001333 |        5.1e-05
   ...
(99 rows)
```

이는 도시와 주의 가장 흔한 조합이 DC의 Washington이며, 실제 빈도(샘플에서)가 약 0.35%임을 나타냅니다. 이 조합의 기본 빈도(단순한 열별 빈도에서 계산)는 0.0027%에 불과하여 두 자릿수나 과소평가하게 됩니다.

실제로 조건에 함께 사용되고, 그룹 수의 잘못된 추정 때문에 나쁜 플랜이 나오는 열 조합에 대해서만 MCV 통계 객체를 만드는 것이 좋습니다. 그러지 않으면 `ANALYZE`와 계획 주기가 낭비될 뿐입니다.
