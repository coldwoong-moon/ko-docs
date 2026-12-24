<!-- 원문: https://www.postgresql.org/docs/19/functions-aggregate.html | PostgreSQL 19.0 | 라이선스: PostgreSQL License | 번역 상태: 완료 -->

# 9.22. 집계 함수 {#FUNCTIONS-AGGREGATE}

*집계 함수*는 입력 값의 집합에서 단일 결과를 계산합니다. 내장 범용 집계 함수는 [표 9.63](#FUNCTIONS-AGGREGATE-TABLE)에, 통계 집계는 [표 9.64](#FUNCTIONS-AGGREGATE-STATISTICS-TABLE)에 나열되어 있습니다. 내장 그룹 내 순서 집합 집계 함수는 [표 9.65](#FUNCTIONS-ORDEREDSET-TABLE)에, 내장 그룹 내 가상 집합 집계 함수는 [표 9.66](#FUNCTIONS-HYPOTHETICAL-TABLE)에 나열되어 있습니다. 집계 함수와 밀접하게 관련된 그룹화 연산은 [표 9.67](#FUNCTIONS-GROUPING-TABLE)에 나열되어 있습니다. 집계 함수의 특수한 구문 고려 사항은 [4.2.7절](sql-expressions.md#SYNTAX-AGGREGATES)에서 설명합니다. 추가적인 입문 정보는 [2.7절](tutorial-agg.md)을 참고하세요.

*부분 모드*(Partial Mode)를 지원하는 집계 함수는 병렬 집계 같은 여러 최적화에 참여할 수 있습니다.

아래의 모든 집계는 ([4.2.7절](sql-expressions.md#SYNTAX-AGGREGATES)에 설명된 대로) 선택적인 `ORDER BY` 절을 받지만, 출력이 순서의 영향을 받는 집계에만 그 절을 표시했습니다.

<a id="FUNCTIONS-AGGREGATE-TABLE"></a>**표 9.63. 범용 집계 함수**

| 함수<br>설명 | 부분 모드 |
| --- | --- |
| `any_value ( anyelement )` → `same as input type`<br>null이 아닌 입력 값 가운데 임의의 값을 반환합니다. | 예 |
| `array_agg ( anynonarray ORDER BY input_sort_columns )` → `anyarray`<br>null을 포함한 모든 입력 값을 배열로 모읍니다. | 예 |
| `array_agg ( anyarray ORDER BY input_sort_columns )` → `anyarray`<br>모든 입력 배열을 한 차원 높은 배열로 연결합니다. (입력은 모두 차원이 같아야 하며, 비어 있거나 null일 수 없습니다.) | 예 |
| `avg ( smallint )` → `numeric`<br>`avg ( integer )` → `numeric`<br>`avg ( bigint )` → `numeric`<br>`avg ( numeric )` → `numeric`<br>`avg ( real )` → `double precision`<br>`avg ( double precision )` → `double precision`<br>`avg ( interval )` → `interval`<br>null이 아닌 모든 입력 값의 평균(산술 평균)을 계산합니다. | 예 |
| `bit_and ( smallint )` → `smallint`<br>`bit_and ( integer )` → `integer`<br>`bit_and ( bigint )` → `bigint`<br>`bit_and ( bit )` → `bit`<br>null이 아닌 모든 입력 값의 비트 AND를 계산합니다. | 예 |
| `bit_or ( smallint )` → `smallint`<br>`bit_or ( integer )` → `integer`<br>`bit_or ( bigint )` → `bigint`<br>`bit_or ( bit )` → `bit`<br>null이 아닌 모든 입력 값의 비트 OR을 계산합니다. | 예 |
| `bit_xor ( smallint )` → `smallint`<br>`bit_xor ( integer )` → `integer`<br>`bit_xor ( bigint )` → `bigint`<br>`bit_xor ( bit )` → `bit`<br>null이 아닌 모든 입력 값의 비트 배타적 OR을 계산합니다. 순서가 없는 값 집합의 체크섬으로 유용할 수 있습니다. | 예 |
| `bool_and ( boolean )` → `boolean`<br>null이 아닌 모든 입력 값이 참이면 참을, 그러지 않으면 거짓을 반환합니다. | 예 |
| `bool_or ( boolean )` → `boolean`<br>null이 아닌 입력 값 가운데 하나라도 참이면 참을, 그러지 않으면 거짓을 반환합니다. | 예 |
| `count ( * )` → `bigint`<br>입력 행의 개수를 계산합니다. | 예 |
| `count ( "any" )` → `bigint`<br>입력 값이 null이 아닌 입력 행의 개수를 계산합니다. | 예 |
| `every ( boolean )` → `boolean`<br>`bool_and`에 해당하는 SQL 표준 함수입니다. | 예 |
| `json_agg ( anyelement ORDER BY input_sort_columns )` → `json`<br>`jsonb_agg ( anyelement ORDER BY input_sort_columns )` → `jsonb`<br>null을 포함한 모든 입력 값을 JSON 배열로 모읍니다. 값은 `to_json`이나 `to_jsonb`에 따라 JSON으로 변환됩니다. | 아니요 |
| `json_agg_strict ( anyelement )` → `json`<br>`jsonb_agg_strict ( anyelement )` → `jsonb`<br>null을 건너뛰고 모든 입력 값을 JSON 배열로 모읍니다. 값은 `to_json`이나 `to_jsonb`에 따라 JSON으로 변환됩니다. | 아니요 |
| `json_arrayagg ( [ value_expression ] [ ORDER BY sort_expression ] [ { NULL | ABSENT } ON NULL ] [ RETURNING data_type [ FORMAT JSON [ ENCODING UTF8 ] ] ])`<br>`json_array`와 같은 방식으로 동작하지만 집계 함수이므로 `value_expression` 매개변수를 하나만 받습니다. `ABSENT ON NULL`을 지정하면 모든 NULL 값이 생략됩니다. `ORDER BY`를 지정하면 요소가 입력 순서가 아니라 그 순서로 배열에 나타납니다.<br>`SELECT json_arrayagg(v) FROM (VALUES(2),(1)) t(v)` → `[2, 1]` | 아니요 |
| `json_objectagg ( [ { key_expression { VALUE | ':' } value_expression } ] [ { NULL | ABSENT } ON NULL ] [ { WITH | WITHOUT } UNIQUE [ KEYS ] ] [ RETURNING data_type [ FORMAT JSON [ ENCODING UTF8 ] ] ])`<br>`json_object`처럼 동작하지만 집계 함수이므로 `key_expression`과 `value_expression` 매개변수를 하나씩만 받습니다.<br>`SELECT json_objectagg(k:v) FROM (VALUES ('a'::text,current_date),('b',current_date + 1)) AS t(k,v)` → `{ "a" : "2022-05-10", "b" : "2022-05-11" }` | 아니요 |
| `json_object_agg ( key "any", value "any" ORDER BY input_sort_columns )` → `json`<br>`jsonb_object_agg ( key "any", value "any" ORDER BY input_sort_columns )` → `jsonb`<br>모든 키/값 쌍을 JSON 객체로 모읍니다. 키 인수는 텍스트로 강제 변환되고, 값 인수는 `to_json`이나 `to_jsonb`에 따라 변환됩니다. 값은 null일 수 있지만 키는 null일 수 없습니다. 키가 두 번 이상 나타나면 `json` 결과는 모든 쌍을 유지하지만 `jsonb` 결과는 그 키의 마지막 값만 유지합니다. | 아니요 |
| `json_object_agg_strict ( key "any", value "any" )` → `json`<br>`jsonb_object_agg_strict ( key "any", value "any" )` → `jsonb`<br>모든 키/값 쌍을 JSON 객체로 모읍니다. 키 인수는 텍스트로 강제 변환되고, 값 인수는 `to_json`이나 `to_jsonb`에 따라 변환됩니다. `key`는 null일 수 없습니다. `value`가 null이면 그 쌍은 건너뜁니다. 중복 키는 null 값을 가진 쌍을 제거한 뒤 `json_object_agg`와 `jsonb_object_agg`처럼 처리됩니다. | 아니요 |
| `json_object_agg_unique ( key "any", value "any" )` → `json`<br>`jsonb_object_agg_unique ( key "any", value "any" )` → `jsonb`<br>모든 키/값 쌍을 JSON 객체로 모읍니다. 키 인수는 텍스트로 강제 변환되고, 값 인수는 `to_json`이나 `to_jsonb`에 따라 변환됩니다. 값은 null일 수 있지만 키는 null일 수 없습니다. 중복 키가 있으면 오류가 발생합니다. | 아니요 |
| `json_object_agg_unique_strict ( key "any", value "any" )` → `json`<br>`jsonb_object_agg_unique_strict ( key "any", value "any" )` → `jsonb`<br>모든 키/값 쌍을 JSON 객체로 모읍니다. 키 인수는 텍스트로 강제 변환되고, 값 인수는 `to_json`이나 `to_jsonb`에 따라 변환됩니다. `key`는 null일 수 없습니다. `value`가 null이면 그 쌍은 건너뜁니다. (null 값을 가진 쌍을 포함하여) 중복 키가 있으면 오류가 발생합니다. | 아니요 |
| `max ( see text )` → `same as input type`<br>null이 아닌 입력 값의 최댓값을 계산합니다. 모든 숫자, 문자열, 날짜/시간, 열거형 타입과 `bytea`, `inet`, `interval`, `money`, `oid`, `oid8`, `pg_lsn`, `tid`, `xid8`, 그리고 정렬 가능한 데이터 타입이 들어 있는 배열과 복합 타입에 사용할 수 있습니다. | 예 |
| `min ( see text )` → `same as input type`<br>null이 아닌 입력 값의 최솟값을 계산합니다. 모든 숫자, 문자열, 날짜/시간, 열거형 타입과 `bytea`, `inet`, `interval`, `money`, `oid`, `oid8`, `pg_lsn`, `tid`, `xid8`, 그리고 정렬 가능한 데이터 타입이 들어 있는 배열과 복합 타입에 사용할 수 있습니다. | 예 |
| `range_agg ( value anyrange )` → `anymultirange`<br>`range_agg ( value anymultirange )` → `anymultirange`<br>null이 아닌 입력 값의 합집합을 계산합니다. | 아니요 |
| `range_intersect_agg ( value anyrange )` → `anyrange`<br>`range_intersect_agg ( value anymultirange )` → `anymultirange`<br>null이 아닌 입력 값의 교집합을 계산합니다. | 아니요 |
| `string_agg ( value text, delimiter text )` → `text`<br>`string_agg ( value bytea, delimiter bytea ORDER BY input_sort_columns )` → `bytea`<br>null이 아닌 입력 값을 문자열로 연결합니다. 첫 번째 이후의 각 값 앞에는 대응하는 `delimiter`가 (null이 아니면) 붙습니다. | 예 |
| `sum ( smallint )` → `bigint`<br>`sum ( integer )` → `bigint`<br>`sum ( bigint )` → `numeric`<br>`sum ( numeric )` → `numeric`<br>`sum ( real )` → `real`<br>`sum ( double precision )` → `double precision`<br>`sum ( interval )` → `interval`<br>`sum ( money )` → `money`<br>null이 아닌 입력 값의 합계를 계산합니다. | 예 |
| `xmlagg ( xml ORDER BY input_sort_columns )` → `xml`<br>null이 아닌 XML 입력 값을 연결합니다([9.16.1.8절](functions-xml.md#FUNCTIONS-XML-XMLAGG) 참고). | 아니요 |

`count`를 제외하면 이 함수들은 선택된 행이 없을 때 null 값을 반환한다는 점에 유의해야 합니다. 특히 행이 없는 `sum`은 예상할 수 있는 0이 아니라 null을 반환하고, `array_agg`는 입력 행이 없을 때 빈 배열이 아니라 null을 반환합니다. 필요하면 `coalesce` 함수를 사용하여 null을 0이나 빈 배열로 대체할 수 있습니다.

집계 함수 `array_agg`, `json_agg`, `jsonb_agg`, `json_agg_strict`, `jsonb_agg_strict`, `json_object_agg`, `jsonb_object_agg`, `json_object_agg_strict`, `jsonb_object_agg_strict`, `json_object_agg_unique`, `jsonb_object_agg_unique`, `json_object_agg_unique_strict`, `jsonb_object_agg_unique_strict`, `string_agg`, `xmlagg`와, 이와 비슷한 사용자 정의 집계 함수는 입력 값의 순서에 따라 의미 있게 다른 결과 값을 생성합니다. 이 순서는 기본적으로 지정되지 않지만, [4.2.7절](sql-expressions.md#SYNTAX-AGGREGATES)에 나온 것처럼 집계 호출 안에 `ORDER BY` 절을 써서 제어할 수 있습니다. 또는 정렬된 서브쿼리에서 입력 값을 제공해도 보통 잘 작동합니다. 예를 들면 다음과 같습니다.

```text
SELECT xmlagg(x) FROM (SELECT x FROM test ORDER BY y DESC) AS tab;
```

외부 쿼리 수준에 조인 같은 추가 처리가 들어 있으면 이 방법이 실패할 수 있다는 점에 주의하세요. 집계를 계산하기 전에 서브쿼리 출력의 순서가 바뀔 수 있기 때문입니다.

!!! note "Note"

    불리언 집계 `bool_and`와 `bool_or`는 표준 SQL 집계 `every`와 `any` 또는 `some`에 해당합니다. PostgreSQL은 `every`를 지원하지만 `any`나 `some`은 지원하지 않습니다. 표준 구문에 다음과 같은 모호함이 내재되어 있기 때문입니다.

    ```sql
    SELECT b1 = ANY((SELECT b2 FROM t2 ...)) FROM t1 ...;
    ```

    여기에서 `ANY`는 서브쿼리를 도입하는 것으로도, 서브쿼리가 불리언 값을 가진 한 행을 반환하면 집계 함수인 것으로도 간주할 수 있습니다. 따라서 이 집계들에 표준 이름을 붙일 수 없습니다.

!!! note "Note"

    다른 SQL 데이터베이스 관리 시스템으로 작업하는 데 익숙한 사용자는 전체 테이블에 적용한 `count` 집계의 성능에 실망할 수 있습니다. 다음과 같은 쿼리는

    ```sql
    SELECT count(*) FROM sometable;
    ```

    테이블 크기에 비례하는 노력이 필요합니다. PostgreSQL은 전체 테이블이나, 테이블의 모든 행이 포함된 인덱스 전체를 스캔해야 합니다.

[표 9.64](#FUNCTIONS-AGGREGATE-STATISTICS-TABLE)에 통계 분석에 일반적으로 사용하는 집계 함수가 나와 있습니다. (더 흔히 사용하는 집계의 목록이 복잡해지지 않도록 따로 분리한 것뿐입니다.) `numeric_type`을 받는 것으로 표시된 함수는 `smallint`, `integer`, `bigint`, `numeric`, `real`, `double precision` 타입 모두에 사용할 수 있습니다. 설명에서 `N`을 언급하는 경우, 이는 모든 입력 표현식이 null이 아닌 입력 행의 개수를 의미합니다. 모든 경우에 계산이 의미가 없으면(예를 들어 `N`이 0일 때) null이 반환됩니다.

<a id="FUNCTIONS-AGGREGATE-STATISTICS-TABLE"></a>**표 9.64. 통계용 집계 함수**

| 함수<br>설명 | 부분 모드 |
| --- | --- |
| `corr ( Y double precision, X double precision )` → `double precision`<br>상관 계수를 계산합니다. | 예 |
| `covar_pop ( Y double precision, X double precision )` → `double precision`<br>모공분산을 계산합니다. | 예 |
| `covar_samp ( Y double precision, X double precision )` → `double precision`<br>표본 공분산을 계산합니다. | 예 |
| `regr_avgx ( Y double precision, X double precision )` → `double precision`<br>독립 변수의 평균 `sum(X)/N`을 계산합니다. | 예 |
| `regr_avgy ( Y double precision, X double precision )` → `double precision`<br>종속 변수의 평균 `sum(Y)/N`을 계산합니다. | 예 |
| `regr_count ( Y double precision, X double precision )` → `bigint`<br>두 입력이 모두 null이 아닌 행의 개수를 계산합니다. | 예 |
| `regr_intercept ( Y double precision, X double precision )` → `double precision`<br>(`X`, `Y`) 쌍으로 결정되는 최소 제곱 적합 선형 방정식의 y절편을 계산합니다. | 예 |
| `regr_r2 ( Y double precision, X double precision )` → `double precision`<br>상관 계수의 제곱을 계산합니다. | 예 |
| `regr_slope ( Y double precision, X double precision )` → `double precision`<br>(`X`, `Y`) 쌍으로 결정되는 최소 제곱 적합 선형 방정식의 기울기를 계산합니다. | 예 |
| `regr_sxx ( Y double precision, X double precision )` → `double precision`<br>독립 변수의 "제곱합" `sum(X^2) - sum(X)^2/N`을 계산합니다. | 예 |
| `regr_sxy ( Y double precision, X double precision )` → `double precision`<br>독립 변수와 종속 변수를 곱한 "곱의 합" `sum(X*Y) - sum(X) * sum(Y)/N`을 계산합니다. | 예 |
| `regr_syy ( Y double precision, X double precision )` → `double precision`<br>종속 변수의 "제곱합" `sum(Y^2) - sum(Y)^2/N`을 계산합니다. | 예 |
| `stddev` ( `numeric_type` ) → `real`이나 `double precision`의 경우 `double precision`, 그 밖의 경우 `numeric`<br>이는 `stddev_samp`의 역사적 별칭입니다. | 예 |
| `stddev_pop` ( `numeric_type` ) → `real`이나 `double precision`의 경우 `double precision`, 그 밖의 경우 `numeric`<br>입력 값의 모표준편차를 계산합니다. | 예 |
| `stddev_samp` ( `numeric_type` ) → `real`이나 `double precision`의 경우 `double precision`, 그 밖의 경우 `numeric`<br>입력 값의 표본 표준편차를 계산합니다. | 예 |
| `variance` ( `numeric_type` ) → `real`이나 `double precision`의 경우 `double precision`, 그 밖의 경우 `numeric`<br>이는 `var_samp`의 역사적 별칭입니다. | 예 |
| `var_pop` ( `numeric_type` ) → `real`이나 `double precision`의 경우 `double precision`, 그 밖의 경우 `numeric`<br>입력 값의 모분산(모표준편차의 제곱)을 계산합니다. | 예 |
| `var_samp` ( `numeric_type` ) → `real`이나 `double precision`의 경우 `double precision`, 그 밖의 경우 `numeric`<br>입력 값의 표본 분산(표본 표준편차의 제곱)을 계산합니다. | 예 |

[표 9.65](#FUNCTIONS-ORDEREDSET-TABLE)에 *순서 집합 집계* 구문을 사용하는 몇 가지 집계 함수가 나와 있습니다. 이 함수들은 "역분포" 함수라고도 합니다. 집계되는 입력은 `ORDER BY`로 도입하며, 집계되지 않고 한 번만 계산되는 *직접 인수*도 받을 수 있습니다. 이 함수들은 모두 집계되는 입력의 null 값을 무시합니다. `fraction` 매개변수를 받는 함수의 경우 분수 값은 0과 1 사이여야 하며, 그러지 않으면 오류가 발생합니다. 하지만 null인 `fraction` 값은 단순히 null 결과를 생성합니다.

<a id="FUNCTIONS-ORDEREDSET-TABLE"></a>**표 9.65. 순서 집합 집계 함수**

| 함수<br>설명 | 부분 모드 |
| --- | --- |
| `mode () WITHIN GROUP ( ORDER BY anyelement )` → `anyelement`<br>집계되는 인수의 가장 빈번한 값인 *최빈값*을 계산합니다(빈도가 같은 값이 여러 개이면 임의로 첫 번째를 선택). 집계되는 인수는 정렬 가능한 타입이어야 합니다. | 아니요 |
| `percentile_cont ( fraction double precision ) WITHIN GROUP ( ORDER BY double precision )` → `double precision`<br>`percentile_cont ( fraction double precision ) WITHIN GROUP ( ORDER BY interval )` → `interval`<br>집계되는 인수 값의 정렬된 집합 안에서 지정한 `fraction`에 해당하는 값인 *연속 백분위수*를 계산합니다. 필요하면 인접한 입력 항목 사이를 보간합니다. | 아니요 |
| `percentile_cont ( fractions double precision[] ) WITHIN GROUP ( ORDER BY double precision )` → `double precision[]`<br>`percentile_cont ( fractions double precision[] ) WITHIN GROUP ( ORDER BY interval )` → `interval[]`<br>여러 연속 백분위수를 계산합니다. 결과는 `fractions` 매개변수와 차원이 같은 배열이며, null이 아닌 각 요소가 그 백분위수에 해당하는 (보간되었을 수 있는) 값으로 바뀝니다. | 아니요 |
| `percentile_disc ( fraction double precision ) WITHIN GROUP ( ORDER BY anyelement )` → `anyelement`<br>집계되는 인수 값의 정렬된 집합 안에서 순서상 위치가 지정한 `fraction`과 같거나 그것을 넘는 첫 번째 값인 *이산 백분위수*를 계산합니다. 집계되는 인수는 정렬 가능한 타입이어야 합니다. | 아니요 |
| `percentile_disc ( fractions double precision[] ) WITHIN GROUP ( ORDER BY anyelement )` → `anyarray`<br>여러 이산 백분위수를 계산합니다. 결과는 `fractions` 매개변수와 차원이 같은 배열이며, null이 아닌 각 요소가 그 백분위수에 해당하는 입력 값으로 바뀝니다. 집계되는 인수는 정렬 가능한 타입이어야 합니다. | 아니요 |

[표 9.66](#FUNCTIONS-HYPOTHETICAL-TABLE)에 나열된 "가상 집합" 집계는 각각 [9.23절](functions-window.md)에 정의된 같은 이름의 윈도 함수와 연결됩니다. 각각의 경우 집계의 결과는, `args`로 구성된 "가상" 행이 `sorted_args`가 나타내는 정렬된 행 그룹에 추가되었다면 연결된 윈도 함수가 그 행에 대해 반환했을 값입니다. 이 함수들 각각에서 `args`에 주어진 직접 인수 목록은 `sorted_args`에 주어진 집계되는 인수와 개수 및 타입이 일치해야 합니다. 대부분의 내장 집계와 달리 이 집계들은 strict가 아니므로 null이 들어 있는 입력 행을 버리지 않습니다. null 값은 `ORDER BY` 절에 지정된 규칙에 따라 정렬됩니다.

<a id="FUNCTIONS-HYPOTHETICAL-TABLE"></a>**표 9.66. 가상 집합 집계 함수**

| 함수<br>설명 | 부분 모드 |
| --- | --- |
| `rank ( args ) WITHIN GROUP ( ORDER BY sorted_args )` → `bigint`<br>빈틈이 있는 가상 행의 순위, 즉 그 피어 그룹의 첫 번째 행의 행 번호를 계산합니다. | 아니요 |
| `dense_rank ( args ) WITHIN GROUP ( ORDER BY sorted_args )` → `bigint`<br>빈틈이 없는 가상 행의 순위를 계산합니다. 이 함수는 사실상 피어 그룹을 셉니다. | 아니요 |
| `percent_rank ( args ) WITHIN GROUP ( ORDER BY sorted_args )` → `double precision`<br>가상 행의 상대 순위, 즉 (`rank` - 1) / (전체 행 수 - 1)을 계산합니다. 따라서 값의 범위는 0부터 1까지(양 끝 포함)입니다. | 아니요 |
| `cume_dist ( args ) WITHIN GROUP ( ORDER BY sorted_args )` → `double precision`<br>누적 분포, 즉 (가상 행보다 앞에 있거나 피어인 행의 수) / (전체 행 수)를 계산합니다. 따라서 값의 범위는 1/`N`부터 1까지입니다. | 아니요 |

<a id="FUNCTIONS-GROUPING-TABLE"></a>**표 9.67. 그룹화 연산**

| 함수<br>설명 |
| --- |
| `GROUPING ( group_by_expression(s) )` → `integer`<br>현재 그룹화 집합에 포함되지 않은 `GROUP BY` 표현식을 나타내는 비트 마스크를 반환합니다. 비트는 가장 오른쪽 인수가 최하위 비트에 대응하도록 할당됩니다. 각 비트는 대응하는 표현식이 현재 결과 행을 생성하는 그룹화 집합의 그룹화 기준에 포함되어 있으면 0이고, 포함되어 있지 않으면 1입니다. |

[표 9.67](#FUNCTIONS-GROUPING-TABLE)에 나온 그룹화 연산은 결과 행을 구별하기 위해 그룹화 집합([7.2.4절](queries-table-expressions.md#QUERIES-GROUPING-SETS) 참고)과 함께 사용합니다. `GROUPING` 함수의 인수는 실제로 평가되지 않지만, 연결된 쿼리 수준의 `GROUP BY` 절에 주어진 표현식과 정확히 일치해야 합니다. 예를 들면 다음과 같습니다.

```text
=> SELECT * FROM items_sold;
 make  | model | sales
-------+-------+-------
 Foo   | GT    |  10
 Foo   | Tour  |  20
 Bar   | City  |  15
 Bar   | Sport |  5
(4 rows)

=> SELECT make, model, GROUPING(make,model), sum(sales) FROM items_sold GROUP BY ROLLUP(make,model);
 make  | model | grouping | sum
-------+-------+----------+-----
 Foo   | GT    |        0 | 10
 Foo   | Tour  |        0 | 20
 Bar   | City  |        0 | 15
 Bar   | Sport |        0 | 5
 Foo   |       |        1 | 30
 Bar   |       |        1 | 20
       |       |        3 | 50
(7 rows)
```

여기에서 처음 네 행의 `grouping` 값 `0`은 두 그룹화 열 모두에 대해 정상적으로 그룹화되었음을 보여 줍니다. 값 `1`은 마지막에서 두 번째와 세 번째 행에서 `model`이 그룹화에 사용되지 않았음을 나타내고, 값 `3`은 마지막 행에서 `make`와 `model` 모두 그룹화에 사용되지 않았음을 나타냅니다(따라서 이 행은 모든 입력 행에 대한 집계입니다).
