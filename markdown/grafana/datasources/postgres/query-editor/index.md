<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/postgres/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# PostgreSQL 쿼리 편집기

PostgreSQL 쿼리 편집기를 사용하면 데이터 소스에 대한 쿼리를 만들고 실행할 수 있습니다. 쿼리 편집기와 데이터 변환의 일반적인 개념은 [데이터 쿼리 및 변환하기](../../../visualizations/panels-visualizations/query-transform-data/index.md)를 참고하세요.

[Explore 페이지](../../../visualizations/explore/index.md)나 대시보드 패널에서 PostgreSQL 쿼리 편집기를 열 수 있습니다. 패널의 오른쪽 위에 있는 줄임표를 클릭하고 **Edit**를 선택합니다.

!!! note

    데이터 소스 설정에 기본 데이터베이스가 설정되어 있어야 합니다. 설정되어 있지 않거나 제거되면 데이터베이스가 다시 설정될 때까지 데이터 소스가 쿼리를 실행하지 않습니다.

## PostgreSQL 쿼리 편집기 구성 요소

PostgreSQL 쿼리 편집기에는 **Builder**와 **Code**의 두 가지 모드가 있습니다.

Builder 모드는 시각적 인터페이스를 사용하여 쿼리를 만들 수 있게 도와줍니다. Code 모드는 고급 쿼리를 지원하며 복잡한 SQL 쿼리를 작성할 수 있게 합니다.

### PostgreSQL Builder 모드

다음 구성 요소는 PostgreSQL 쿼리를 만드는 데 도움이 됩니다.

- **Format** - 드롭다운에서 쿼리 결과 형식을 선택합니다. 기본값은 **Table**입니다. **Time series** 형식 옵션을 사용하는 경우 열 중 하나는 `time`이어야 합니다. 자세한 내용은 [시계열 쿼리](#time-series-queries)를 참고하세요.
- **Table** - 드롭다운에서 테이블을 선택합니다. 테이블은 선택한 데이터베이스에 해당합니다.
- **Data operations** - *선택 사항* 드롭다운에서 집계를 선택합니다. **+** 기호를 클릭하여 데이터 작업을 여러 개 추가할 수 있습니다. 데이터 작업을 제거하려면 **X** 기호를 클릭합니다.
- **Column** - 집계를 실행할 열을 선택합니다.
- **Alias** - *선택 사항* 드롭다운에서 별칭을 추가합니다. 상자에 입력하고 **Enter**를 클릭하여 직접 만든 별칭을 추가할 수도 있습니다. **X**를 클릭하여 별칭을 제거합니다.
- **Filter** - 필터를 추가하려면 전환합니다.
- **Filter by column value** - *선택 사항* **Filter**를 켜면 드롭다운에서 필터링할 열을 추가할 수 있습니다. 더 많은 열로 필터링하려면 조건 드롭다운 오른쪽에 있는 **+** 기호를 클릭합니다. 조건 옆의 드롭다운에서 연산자를 선택합니다. 필터를 여러 개 추가한 경우 모든 조건이 참인 결과를 표시하려면 `AND` 연산자를, 조건 중 하나라도 참인 결과를 표시하려면 `OR` 연산자를 추가할 수 있습니다. 두 번째 드롭다운을 사용하여 필터 값을 선택합니다. 필터를 제거하려면 해당 필터의 드롭다운 옆에 있는 **X**를 클릭합니다. 날짜 유형 열을 선택한 후 연산자 목록에서 **Macros**를 선택하고 `timeFilter`를 선택하면 선택한 날짜 열과 함께 `$__timeFilter` 매크로를 쿼리에 추가할 수 있습니다.
- **Group** - **Group by column**을 추가하려면 전환합니다.
- **Group by column** - 드롭다운에서 그룹화할 열을 선택합니다. 여러 열로 그룹화하려면 **+** 기호를 클릭합니다. 열을 제거하려면 **X**를 클릭합니다.
- **Order** - `ORDER BY` 문을 추가하려면 전환합니다.
- **Order by** - 드롭다운에서 정렬할 열을 선택합니다. 오름차순(`ASC`) 또는 내림차순(`DESC`)을 선택합니다.
- **Limit** - 가져오는 결과의 수에 선택적 제한을 추가할 수 있습니다. 기본값은 50입니다.
- **Preview** - 쿼리 빌더가 생성한 SQL 쿼리의 미리 보기를 전환합니다. 미리 보기는 기본적으로 켜져 있습니다.

## PostgreSQL Code 모드

고급 쿼리를 만들려면 편집기 창의 오른쪽 위에서 **Code**를 클릭하여 **Code 모드**로 전환합니다. Code 모드는 테이블, 열, SQL 키워드, 표준 SQL 함수, Grafana 템플릿 변수, Grafana 매크로의 자동 완성을 지원합니다. 테이블을 지정하기 전에는 열을 자동 완성할 수 없습니다.

!!! note

    테이블이나 열 이름이 예약어이거나 대소문자가 섞여 있거나 특수 문자가 포함되어 있으면 SQL에서 큰따옴표를 사용합니다. 예: `"user"` 또는 `"Created At"`.

[그림: sql_code_editor.png](https://grafana.com/static/img/docs/v92/sql_code_editor.png)

형식으로 **Table** 또는 **Time Series**를 선택합니다. 쿼리의 서식을 지정하려면 오른쪽 아래의 **{}**를 클릭합니다. Code 모드 편집기를 펼치려면 **아래쪽 캐럿**을 클릭합니다. **CTRL/CMD + Return**은 쿼리를 실행하는 키보드 단축키입니다.

!!! warning

    Code 모드에서 쿼리를 변경한 내용은 Builder 모드로 옮겨지지 않고 버려집니다. 변경 사항을 저장할 수 있도록 코드를 클립보드에 복사하라는 메시지가 표시됩니다.

## 매크로

쿼리에 매크로를 추가하여 구문을 단순하게 만들고 날짜 범위 필터 같은 동적 요소를 사용할 수 있습니다.

Grafana는 쿼리를 실행하기 전에 매크로를 네이티브 PostgreSQL SQL로 확장합니다. [TimescaleDB](https://www.timescale.com/) 확장이 활성화되어 있으면 `$__timeGroup`과 `$__timeGroupAlias`는 더 효율적인 그룹화를 위해 `time_bucket()`을 사용합니다.

### 시계열 매크로

| 매크로 예제 | 설명 |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$__time(dateColumn)` | 열의 이름을 `time`으로 바꿉니다. 예: `dateColumn AS "time"`. 네이티브 날짜/시간 열에 사용합니다. |
| `$__timeEpoch(dateColumn)` | UNIX 에포크(초)로 변환하고 열의 이름을 `time`으로 바꿉니다. 예: `extract(epoch from dateColumn) as "time"`. 열 인수가 필요합니다. |
| `$__timeFilter(dateColumn)` | 값을 지정된 열 이름을 사용하는 시간 범위 필터로 바꿉니다. 예: `dateColumn BETWEEN '2020-07-13T20:19:09.254Z' AND '2020-07-13T21:19:09.254Z'`. |
| `$__timeFrom()` | 값을 현재 활성 시간 선택의 시작 시각(RFC3339Nano)으로 바꿉니다. 예: `'2020-07-13T20:19:09.254Z'`. |
| `$__timeTo()` | 값을 현재 활성 시간 선택의 종료 시각(RFC3339Nano)으로 바꿉니다. 예: `'2020-07-13T20:19:09.254Z'`. |
| `$__timeGroup(dateColumn,'5m')` | 값을 `GROUP BY` 절에 사용하기에 적합한 표현식으로 바꿉니다. 예: `floor(extract(epoch from dateColumn)/300)*300`. TimescaleDB 사용 시: `time_bucket('300s', dateColumn)`. |
| `$__timeGroup(dateColumn,'5m', 0)` | `$__timeGroup(dateColumn,'5m')`과 같지만, 시리즈의 누락된 포인트를 `0`을 기본값으로 하여 Grafana가 추가하도록 하는 채우기 매개변수를 포함합니다. 채우기는 시계열 쿼리에만 적용됩니다. |
| `$__timeGroup(dateColumn,'5m', NULL)` | `$__timeGroup(dateColumn,'5m', 0)`과 같지만 누락된 포인트의 값으로 `NULL`을 사용합니다. 채우기는 시계열 쿼리에만 적용됩니다. |
| `$__timeGroup(dateColumn,'5m', previous)` | `$__timeGroup(dateColumn,'5m', 0)`과 같지만 시리즈의 이전 값을 채우기 값으로 사용합니다. 이전 값이 없으면 `NULL`을 사용합니다. 채우기는 시계열 쿼리에만 적용됩니다. |
| `$__timeGroupAlias(dateColumn,'5m')` | `$__timeGroup`과 같지만 열 별칭 `AS "time"`이 추가됩니다. TimescaleDB를 사용하면 `time_bucket()`을 사용합니다. |

### UNIX 에포크 매크로

| 매크로 예제 | 설명 |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `$__unixEpochFilter(dateColumn)` | 값을 UNIX 에포크(초)를 저장하는 열의 시간 범위 필터로 바꿉니다. 예: `dateColumn >= 1494410783 AND dateColumn <= 1494497183`. |
| `$__unixEpochFrom()` | 값을 현재 활성 시간 선택의 시작 시각을 나타내는 UNIX 타임스탬프(초)로 바꿉니다. 예: `1494410783`. |
| `$__unixEpochTo()` | 값을 현재 활성 시간 선택의 종료 시각을 나타내는 UNIX 타임스탬프(초)로 바꿉니다. 예: `1494497183`. |
| `$__unixEpochNanoFilter(dateColumn)` | 값을 UNIX 에포크를 나노초로 저장하는 열의 시간 범위 필터로 바꿉니다. 예: `dateColumn >= 1494410783152415214 AND dateColumn <= 1494497183142514872`. |
| `$__unixEpochNanoFrom()` | 값을 현재 활성 시간 선택의 시작 시각을 나타내는 나노초 타임스탬프로 바꿉니다. 예: `1494410783152415214`. |
| `$__unixEpochNanoTo()` | 값을 현재 활성 시간 선택의 종료 시각을 나타내는 나노초 타임스탬프로 바꿉니다. 예: `1494497183142514872`. |
| `$__unixEpochGroup(dateColumn,'5m', [fillmode])` | `$__timeGroup`과 같지만 UNIX 에포크(초)를 저장하는 열에 사용합니다. 예: `floor((dateColumn)/300)*300`. `fillMode`는 시계열 쿼리에만 적용됩니다. |
| `$__unixEpochGroupAlias(dateColumn,'5m', [fillmode])` | `$__unixEpochGroup`과 같지만 열 별칭 `AS "time"`이 추가됩니다. `fillMode`는 시계열 쿼리에만 적용됩니다. |

### 간격 변수

나열된 매크로 외에도 다음 Grafana [간격 변수](../../../visualizations/dashboards/variables/add-template-variables.md#__interval)가 쿼리 실행 전에 치환됩니다.

| 변수 | 설명 |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$__interval` | 시간 범위와 패널 너비를 기반으로 계산된 간격(예: `5m`)으로 치환됩니다. `$__timeGroup`에서 또는 사용자 지정 표현식에서 직접 사용합니다. |
| `$__interval_ms` | `$__interval`과 같지만 단위가 밀리초입니다(예: `300000`). |

[데이터 소스 설정](../configure/index.md#min-time-interval)의 **Min time interval** 옵션이나 패널의 쿼리 옵션에서 이러한 변수의 하한을 설정할 수 있습니다.

### 매크로 동작

매크로를 사용할 때 다음 동작을 염두에 두세요.

- **주석 제거:** Grafana는 매크로를 확장하기 전에 SQL 주석(`--` 줄 주석과 `/* */` 블록 주석)을 제거합니다. 주석 안에 있는 매크로는 확장되지 않습니다.
- **TimescaleDB 모드:** 데이터 소스 설정에서 **TimescaleDB** 토글이 활성화되어 있으면 `$__timeGroup`과 `$__timeGroupAlias`는 `floor(extract(epoch ...))` 대신 PostgreSQL `time_bucket()` 함수를 사용합니다.
- **후행 쉼표 패턴:** `$__timeGroup(...)` 호출 바로 뒤에 쉼표(`,`)가 오면 자동으로 `$__timeGroupAlias(...)`로 처리되어 `AS "time"` 별칭이 추가됩니다. 이것은 레거시 편의 기능입니다. 명확하게 하려면 `$__timeGroupAlias`를 명시적으로 사용하세요.
- **확장된 SQL 검사:** 매크로 확장 후의 최종 SQL을 보려면 패널에서 [쿼리 검사기](../../../visualizations/panels-visualizations/query-transform-data/index.md#query-inspector)를 열고 데이터베이스로 전송된 쿼리를 확인합니다.

## 테이블 쿼리

**Format** 옵션이 **Table**로 설정되어 있으면 거의 모든 유형의 SQL 쿼리를 실행할 수 있습니다. 테이블 패널은 쿼리의 결과 열과 행을 자동으로 표시합니다.

[그림: 테이블 쿼리](https://grafana.com/media/docs/postgres/PostgreSQL-query-editor-v11.4.png)

SQL 키워드 `AS` 구문을 사용하여 테이블 패널 열의 이름을 변경하거나 맞춤 설정할 수 있습니다.

```sql
SELECT
  title as "Title",
  "user".login as "Created By",
  dashboard.created as "Created On"
FROM dashboard
INNER JOIN "user" on "user".id = dashboard.created_by
WHERE $__timeFilter(dashboard.created)
```

쿼리에서 [템플릿 변수](../template-variables/index.md)를 사용하여 재사용할 수 있는 동적 대시보드를 만들 수 있습니다. 예를 들어 `hostname`이라는 변수로 필터링하려면 다음과 같이 합니다.

```sql
SELECT
  $__time("time_date_time"),
  value_double AS value,
  hostname
FROM test_data
WHERE
  $__timeFilter("time_date_time")
  AND hostname IN($hostname)
ORDER BY time
```

PostgreSQL에서 템플릿 변수를 만들고 사용하는 방법에 대한 자세한 내용은 [PostgreSQL 템플릿 변수](../template-variables/index.md)를 참고하세요.

### 시간 범위 열이 있는 테이블 쿼리

테이블 형식 쿼리는 `time` 열 외에 `timeend` 열도 지원합니다. 둘 다 있으면 Grafana는 행을 단일 지점이 아닌 시간 범위로 취급합니다. 유지 관리 기간이나 배포처럼 지속 시간이 있는 이벤트를 표시하는 데 유용합니다.

```sql
SELECT
  start_time AS "time",
  end_time AS "timeend",
  description,
  status
FROM maintenance_windows
WHERE $__timeFilter(start_time)
```

## 시계열 쿼리

시계열 쿼리를 만들고 실행하려면 **Format** 옵션을 **Time series**로 설정합니다.

!!! note

    시계열 쿼리를 실행하려면 SQL `datetime` 값이나 UNIX 에포크 시간(초)을 나타내는 숫자 데이터 유형을 반환하는 `time`이라는 열을 포함해야 합니다. 또한 패널에서 올바르게 시각화하려면 쿼리 결과를 `time` 열로 정렬해야 합니다.

이 섹션의 예제는 다음 테이블의 데이터를 참조합니다.

```text
+---------------------+--------------+---------------------+----------+
| time_date_time      | value_double | CreatedAt           | hostname |
+---------------------+--------------+---------------------+----------+
| 2020-01-02 03:05:00 | 3.0          | 2020-01-02 03:05:00 | 10.0.1.1 |
| 2020-01-02 03:06:00 | 4.0          | 2020-01-02 03:06:00 | 10.0.1.2 |
| 2020-01-02 03:10:00 | 6.0          | 2020-01-02 03:10:00 | 10.0.1.1 |
| 2020-01-02 03:11:00 | 7.0          | 2020-01-02 03:11:00 | 10.0.1.2 |
| 2020-01-02 03:20:00 | 5.0          | 2020-01-02 03:20:00 | 10.0.1.2 |
+---------------------+--------------+---------------------+----------+
```

시계열 쿼리 결과는 [와이드 데이터 프레임 형식](https://grafana.com/developers/plugin-tools/key-concepts/data-frames#wide-format)으로 반환됩니다. 데이터 프레임 쿼리 결과에서 시간 또는 문자열 유형 열을 제외한 모든 열은 값 필드로 변환됩니다. 문자열 열은 필드 레이블이 됩니다.

### 메트릭 열 감지

PostgreSQL 플러그인은 **문자열 유형 열**(`text`, `varchar`, `char`, `bpchar`)을 결과를 여러 시리즈로 나누는 레이블 열로 식별합니다. 숫자와 시간 열은 값 필드가 됩니다.

!!! note

    이전 버전과의 호환성을 위해, 세 개의 열을 반환하고 그중 하나가 `metric`이라는 문자열 열인 쿼리에는 이 규칙의 예외가 적용됩니다. 메트릭 열은 필드 레이블로 변환되는 대신 필드 이름으로 사용되고, 시리즈 이름은 해당 열의 값으로 설정됩니다. 다음 예제를 참고하세요.

### 누락된 시계열 포인트 채우기

`$__timeGroup`이나 `$__unixEpochGroup`을 채우기 매개변수(세 번째 인수)와 함께 사용하면 Grafana가 시계열 데이터의 간격을 채웁니다. 데이터의 간격이 불규칙하거나 데이터 포인트가 누락된 경우에 유용합니다. 채우기는 시계열 형식 쿼리에서만 작동합니다.

사용할 수 있는 채우기 모드는 다음과 같습니다.

| 채우기 모드 | 동작 |
| ------------------- | ------------------------------------------------------------------------------------- |
| `0`(또는 임의의 숫자) | 누락된 포인트를 지정된 숫자 값으로 채웁니다. |
| `NULL` | 누락된 포인트를 `NULL`로 채워 선 차트에 간격을 만듭니다. |
| `previous` | 누락된 포인트에 마지막으로 알려진 값을 사용합니다. 이전 값이 없으면 `NULL`을 사용합니다. |

예를 들어 `$__timeGroupAlias("CreatedAt",'5m', 0)`은 데이터를 5분 간격으로 그룹화하고 간격을 `0`으로 채웁니다.

!!! note

    Grafana 13.0부터 `$__timeGroup`과 `$__unixEpochGroup`의 채우기 모드에는 쿼리가 행을 반환하지 않거나 시간 범위가 데이터 경계를 벗어날 때 잘못된 데이터 포인트가 생기는 것을 막는 추가 안전장치가 포함되어 있습니다.

### 행 제한

Grafana는 과도한 메모리 사용을 막기 위해 쿼리 결과에 서버 측 행 제한을 적용합니다. 쿼리가 제한보다 많은 행을 반환하면 결과가 잘립니다. 반환되는 행의 수를 줄이려면 대시보드 시간 범위를 좁히거나, `$__timeGroup` 간격을 늘리거나, 쿼리에 `LIMIT` 절을 추가합니다.

**`metric` 열이 있는 예제:**

```sql
SELECT
  $__timeGroupAlias("time_date_time",'5m'),
  min("value_double"),
  'min' as metric
FROM test_data
WHERE $__timeFilter("time_date_time")
GROUP BY time
ORDER BY time
```

데이터 프레임 결과는 다음과 같습니다.

```text
+---------------------+-----------------+
| Name: time          | Name: min       |
| Labels:             | Labels:         |
| Type: []time.Time   | Type: []float64 |
+---------------------+-----------------+
| 2020-01-02 03:05:00 | 3               |
| 2020-01-02 03:10:00 | 6               |
+---------------------+-----------------+
```

기본 시리즈 이름 형식을 맞춤 설정하려면 [표준 옵션 정의](../../../visualizations/panels-visualizations/configure-standard-options/index.md#display-name)를 참고하세요.

다음은 시계열 쿼리 예제입니다.

**그룹화가 없는 예제(원시 포인트):**

그룹화하지 않고 원시 시간과 값 포인트를 반환하려면 `$__time`을 사용하여 날짜/시간 열에 `time`이라는 별칭을 지정합니다.

```sql
SELECT
  $__time("time_date_time"),
  "value_double" as value
FROM test_data
WHERE $__timeFilter("time_date_time")
ORDER BY time
```

**$\_\_timeGroupAlias 매크로의 채우기 매개변수를 사용하여 null 값을 0으로 변환하는 예제:**

```sql
SELECT
  $__timeGroupAlias("CreatedAt",'5m',0),
  sum(value) as value,
  hostname
FROM test_data
WHERE
  $__timeFilter("CreatedAt")
GROUP BY time, hostname
ORDER BY time
```

다음 예제의 데이터 프레임 결과를 기반으로 시계열 패널은 *value 10.0.1.1*과 *value 10.0.1.2*라는 두 시리즈를 생성합니다. 시리즈 이름을 *10.0.1.1*과 *10.0.1.2*로 표시하려면 [표준 옵션 정의](../../../visualizations/panels-visualizations/configure-standard-options/index.md#display-name) 표시 값 `${__field.labels.hostname}`을 사용합니다.

데이터 프레임 결과는 다음과 같습니다.

```text
+---------------------+---------------------------+---------------------------+
| Name: time          | Name: value               | Name: value               |
| Labels:             | Labels: hostname=10.0.1.1 | Labels: hostname=10.0.1.2 |
| Type: []time.Time   | Type: []float64           | Type: []float64           |
+---------------------+---------------------------+---------------------------+
| 2020-01-02 03:05:00 | 3                         | 4                         |
| 2020-01-02 03:10:00 | 6                         | 7                         |
+---------------------+---------------------------+---------------------------+
```

**열이 여러 개인 예제:**

```sql
SELECT
  $__timeGroupAlias("time_date_time",'5m'),
  min("value_double") as "min_value",
  max("value_double") as "max_value"
FROM test_data
WHERE $__timeFilter("time_date_time")
GROUP BY time
ORDER BY time
```

데이터 프레임 결과는 다음과 같습니다.

```text
+---------------------+-----------------+-----------------+
| Name: time          | Name: min_value | Name: max_value |
| Labels:             | Labels:         | Labels:         |
| Type: []time.Time   | Type: []float64 | Type: []float64 |
+---------------------+-----------------+-----------------+
| 2020-01-02 03:04:00 | 3               | 4               |
| 2020-01-02 03:05:00 | 6               | 7               |
+---------------------+-----------------+-----------------+
```

**UNIX 에포크 시간 열이 있는 예제:**

시간 열이 UNIX 에포크(초)를 저장하는 경우 `$__timeEpoch`를 사용하여 `time`이라는 별칭을 지정하고 WHERE 절에 `$__unixEpochFilter`를 사용합니다.

```sql
SELECT
  $__timeEpoch(epoch_seconds_column),
  value_column as value
FROM my_table
WHERE $__unixEpochFilter(epoch_seconds_column)
ORDER BY time
```

에포크 열이 있는 그룹화된 시계열에는 `$__unixEpochGroupAlias`와 `$__unixEpochFilter`를 사용합니다. 자세한 내용은 [매크로](#macros) 테이블을 참고하세요.

## EXPLAIN 쿼리

Code 모드에서 `EXPLAIN`과 `EXPLAIN ANALYZE` 쿼리를 실행하여 쿼리 실행 계획을 검사할 수 있습니다. 결과는 테이블로 반환되며, Grafana 안에서 직접 느린 쿼리를 진단하는 데 유용합니다.

```sql
EXPLAIN ANALYZE
SELECT
  $__timeGroupAlias("time_date_time", '5m'),
  avg("value_double") AS value
FROM test_data
WHERE $__timeFilter("time_date_time")
GROUP BY time
ORDER BY time
```

Grafana 매크로는 쿼리가 실행되기 전에 확장되므로 `EXPLAIN` 쿼리에서 `$__timeFilter`와 다른 매크로를 사용하여 대시보드 시간 범위의 실제 실행 계획을 볼 수 있습니다. 계획 출력을 표시하려면 **Format**을 **Table**로 설정합니다.

## 다음 단계

- [템플릿 변수](../template-variables/index.md)를 사용하여 재사용할 수 있는 동적 대시보드를 만듭니다.
- PostgreSQL의 [어노테이션](../annotations/index.md)을 추가하여 이벤트를 패널에 겹쳐 표시합니다.
- 메트릭이 임계값을 넘을 때 알림을 받도록 [경보를 설정](../alerting/index.md)합니다(시계열 형식만).
- 쿼리에 문제가 발생하면 [문제를 해결](../troubleshooting/index.md)합니다.
