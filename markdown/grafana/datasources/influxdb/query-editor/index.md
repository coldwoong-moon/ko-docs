<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/influxdb/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# InfluxDB 쿼리 편집기

InfluxDB 쿼리 편집기는 InfluxDB 데이터 소스에 대한 쿼리를 작성하고 실행하는 데 도움을 줍니다. [Explore 페이지](../../../visualizations/explore/index.md)에서 접근하거나, 대시보드 패널의 오른쪽 상단에 있는 줄임표를 클릭하고 **Edit**를 선택하여 접근할 수 있습니다.

편집기는 SQL, InfluxQL, Flux의 세 가지 쿼리 언어를 지원합니다. 각 언어에는 고유한 편집 환경과 매크로 시스템이 있습니다. SQL과 InfluxQL은 시각적 빌더 모드와 코드 편집 모드를 모두 제공하고, Flux는 코드 편집기만 제공합니다. 쿼리 편집기를 사용하여 [로그 데이터](#query-logs)를 가져올 수도 있습니다.

Grafana 쿼리 편집기에 대한 일반적인 정보는 [데이터 쿼리 및 변환](../../../visualizations/panels-visualizations/query-transform-data/index.md)을 참고하세요.

같은 데이터에 대한 InfluxQL 쿼리와 SQL 쿼리를 비교하려면 Grafana Play의 다음 데모 대시보드를 살펴보세요.

[Grafana Play: Influx: 혼합 쿼리를 사용하는 막대 차트와 시계열](https://play.grafana.org/d/dea43745-7fac-4bf4-85d0-d06b168de92b/)

## 시작하기 전에

- [InfluxDB 데이터 소스를 설정](../configure/index.md)했는지 확인합니다.
- 자격 증명에 대상 데이터베이스나 버킷을 쿼리할 수 있는 적절한 권한이 있는지 확인합니다.

## 주요 개념

InfluxDB를 처음 사용한다면 다음 용어가 쿼리 편집기 전반에서 사용된다는 점을 알아 두세요.

| 용어 | 설명 |
| -------------------- | ------------------------------------------------------------------------------------------------ |
| **측정값(Measurement)** | 필드, 태그, 타임스탬프의 논리적 그룹으로, 관계형 데이터베이스의 테이블과 비슷합니다. |
| **필드(Field)** | 측정값에서 실제 데이터 값(숫자, 문자열, 불리언 값)을 저장하는 열입니다. |
| **태그(Tag)** | 메타데이터와 인덱싱에 사용되는 열입니다. 태그는 인덱싱되며 필터링에 최적화되어 있습니다. |
| **보존 정책(Retention policy)** | 자동으로 삭제되기 전에 데이터가 저장되는 기간을 제어하는 InfluxDB 1.x 설정입니다. |
| **버킷(Bucket)** | 데이터베이스와 보존 정책을 결합한 InfluxDB 2.x 및 3.x 저장 위치입니다. |

## 쿼리 편집기 선택하기

InfluxDB 데이터 소스에는 세 가지 쿼리 편집기가 있으며, 각각 [데이터 소스 설정](../configure/index.md)에서 선택한 쿼리 언어에 해당합니다.

- [InfluxQL](#influxql-query-editor)
- [SQL](#sql-query-editor)
- [Flux](#flux-query-editor)

편집기 옵션은 쿼리 언어에 따라 다릅니다.

## InfluxQL 쿼리 편집기

InfluxQL 쿼리 편집기는 메트릭과 태그를 선택하여 InfluxQL 쿼리를 만드는 데 도움을 줍니다. `visual editor mode`와 `raw query mode`의 두 가지 모드가 있습니다. 두 모드 사이를 전환하려면 오른쪽 상단의 **연필 아이콘**을 클릭합니다.

시각적 쿼리 편집기 모드에는 다음 구성 요소가 있습니다.

- **FROM** - 쿼리할 측정값을 선택합니다.
- **WHERE** - **+ 기호**를 클릭하여 필터를 선택합니다. 정규 표현식을 입력하거나 정규 표현식 태그 값에 텍스트 입력을 사용할 수 있습니다.
- **SELECT** - 드롭다운에서 필드와 함수를 선택합니다. **+ 기호**를 클릭하여 여러 필드와 함수를 추가할 수 있습니다.
- **GROUP BY** - 드롭다운 메뉴에서 태그를 선택합니다.
- **TIMEZONE** - *선택 사항* 특정 시간대로 데이터를 그룹화합니다.
- **ORDER BY TIME** - 시간을 기준으로 데이터를 오름차순이나 내림차순으로 정렬합니다.
- **LIMIT** - *선택 사항* 쿼리가 반환하는 행 수를 제한합니다.
- **SLIMIT** - *선택 사항* 쿼리가 반환하는 시리즈 수를 제한합니다. 자세한 내용은 [SLIMIT 절](https://docs.influxdata.com/influxdb/cloud/query-data/influxql/explore-data/limit-and-slimit/#slimit-clause)을 참고하세요.
- **FORMAT AS** - 드롭다운 메뉴에서 형식 옵션(시계열, 테이블, 로그)을 선택합니다.
- **ALIAS** - 별칭을 추가합니다. 자세한 내용은 [별칭 패턴](#alias-patterns)을 참고하세요.

### 원시 쿼리 편집기 모드

원시 쿼리 모드로 전환하여 원시 InfluxQL 쿼리를 작성할 수 있습니다. 쿼리 편집기 오른쪽 상단의 연필을 클릭하여 모드를 전환합니다. 시각적 편집기 모드로 전환하면 원시 쿼리 모드에서 변경한 내용은 사라집니다.

원시 쿼리 모드를 사용하는 경우 쿼리에 `WHERE $timeFilter`를 포함해야 합니다. 시간별 그룹화와 집계 함수도 제공해야 합니다. 그렇지 않으면 InfluxDB가 수십만 개의 데이터 포인트를 반환하여 브라우저가 멈출 수 있습니다.

### 정규 표현식으로 일치시키기

메트릭 이름이나 태그 필터 값에 정규 표현식을 입력할 수 있습니다.
`/measurement/` 예제와 같이 정규 표현식 패턴을 슬래시(`/`)로 감쌉니다.

Grafana는 InfluxDB 정규 표현식 일치 조건 연산자(`=~`)를 사용하도록 필터 태그 조건을 자동으로 조정합니다.

### 필드 및 집계 함수

`SELECT` 행에서 사용할 필드와 함수를 지정할 수 있습니다.

**시간별로 그룹화**하는 경우 집계 함수를 사용해야 합니다. `derivative` 같은 특정 함수에도 집계 함수가 필요합니다.

쿼리 편집기 입력은 InfluxDB `SELECT` 절을 생성합니다. 예를 들면 다음과 같습니다.

```sql
SELECT derivative(mean("value"), 10s) / 10 AS "REQ/s"
FROM....
```

SELECT 문에서 \*를 사용하여 모든 필드를 선택할 수도 있습니다.

```sql
SELECT * FROM <measurement_name>
```

### 결과를 GROUP BY로 그룹화하기

태그별로 결과를 그룹화하려면 **GROUP BY** 행에 태그를 지정합니다.

1. GROUP BY 행에서 **+ 기호**를 클릭합니다.
1. 드롭다운에서 태그를 선택합니다.

여러 옵션으로 GROUP BY할 수 있습니다.

GROUP BY 옵션을 제거하려면 옵션 옆의 **X 아이콘**을 클릭합니다.

### 별칭 패턴

| 별칭 패턴 | 대체되는 값 |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$m` | 측정값 이름입니다. |
| `$measurement` | 측정값 이름입니다. |
| `$1` - `$9` | 측정값 이름의 일부입니다(측정값 이름을 점으로 구분하는 경우). |
| `$col` | 열 이름입니다. |
| `$tag_exampletag` | `exampletag` 태그의 값입니다. 구문은 `$tag_yourTagName`이며 `$tag_`로 시작해야 합니다. ALIAS BY 필드에서 태그를 별칭으로 사용하려면 쿼리에서 해당 태그로 그룹화해야 합니다. |

`[[tag_hostname]]` 패턴 대체 구문을 사용할 수도 있습니다.

예를 들어 ALIAS BY 필드에 `Host: [[tag_hostname]]` 값을 입력하면 각 범례 값에 대해 `hostname` 태그 값으로 대체됩니다.

범례 값의 예는 `Host: server1`입니다.

## SQL 쿼리 편집기

Grafana는 InfluxDB 3.x와 최신 클라우드 제품(Cloud Serverless, Cloud Dedicated, Clustered)에 대해 [SQL 쿼리 언어](https://docs.influxdata.com/influxdb/cloud-serverless/query-data/sql/)를 지원합니다. SQL은 InfluxData가 새 배포에 권장하는 쿼리 언어입니다.

SQL 쿼리 편집기는 두 가지 모드를 제공합니다.

- **Builder 모드** - 드롭다운 메뉴에서 테이블, 열, 필터, 집계를 선택하여 SQL 쿼리를 구성하도록 도와주는 시각적 쿼리 빌더입니다. SQL을 직접 작성하지 않고 쿼리를 작성할 때 유용합니다.
- **Code 모드** - 자동 완성과 구문 강조를 제공하는, 원시 SQL 쿼리 작성용 텍스트 편집기입니다. 쿼리 편집기 상단의 토글을 사용하여 모드를 전환합니다.

SQL 쿼리는 FlightSQL(gRPC) 프로토콜을 사용하여 InfluxDB에 연결하며, 이 프로토콜은 대규모 결과 집합에 대해 고성능 데이터 전송을 제공합니다.

### 출력 형식 지정하기

SQL 쿼리 편집기는 두 가지 출력 형식을 지원합니다.

- **Time series**(기본값) - 데이터를 시계열 프레임으로 반환합니다. 쿼리에 타임스탬프 열이 포함되어야 합니다.
- **Table** - 데이터를 테이블 프레임으로 반환하며, 시계열이 아닌 쿼리나 원시 결과를 표시하려는 경우에 유용합니다.

쿼리 편집기의 **Format** 드롭다운에서 형식을 선택합니다.

### 매크로

쿼리에서 매크로를 사용하여 Grafana 컨텍스트의 값으로 자동 대체할 수 있습니다.

| 매크로 예 | 대체되는 값 |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `$__timeFrom` | `cast('2020-06-11T13:31:00Z' as timestamp)` 같은 현재 활성 시간 선택의 시작입니다. |
| `$__timeTo` | `cast('2020-06-11T14:31:00Z' as timestamp)` 같은 현재 활성 시간 선택의 끝입니다. |
| `$__timeFilter(<column>)` | 지정한 열에 적용되는 시간 범위 필터입니다. `<column> >= $__timeFrom AND <column> <= $__timeTo`로 확장됩니다. |
| `$__interval` | `interval '5 second'`처럼 활성 시간 선택의 시간 범위를 기반으로 Grafana가 계산한 간격에 해당하는 간격 문자열입니다. |
| `$__dateBin(<column>)` | `$__interval`을 사용하여 [`date_bin`](https://docs.influxdata.com/influxdb/cloud-serverless/reference/sql/functions/time-and-date/#date_bin) 함수를 적용합니다. 열은 타임스탬프여야 합니다. |
| `$__dateBinAlias(<column>)` | `_binned` 접미사 별칭과 함께 [`date_bin`](https://docs.influxdata.com/influxdb/cloud-serverless/reference/sql/functions/time-and-date/#date_bin) 함수를 적용합니다. 열은 타임스탬프여야 합니다. |
| `$__timeGroup(<column>)` | `$__interval`과 함께 `date_bin()`을 사용하여 시간 간격별로 결과를 그룹화합니다. 열은 타임스탬프여야 합니다. |
| `$__timeGroupAlias(<column>)` | `$__interval`과 함께 `date_bin()`을 사용하여 시간 간격별로 결과를 그룹화하고 `_binned` 접미사 별칭을 추가합니다. 열은 타임스탬프여야 합니다. |

### SQL 쿼리 예제

**기본 시계열 쿼리:**

```sql
SELECT time, usage_system, usage_user
FROM cpu
WHERE $__timeFilter(time)
ORDER BY time
```

**date_bin을 사용하는 집계된 시계열 쿼리:**

```sql
SELECT
  $__dateBin(time) AS time,
  mean(usage_system) AS avg_system,
  mean(usage_user) AS avg_user
FROM cpu
WHERE $__timeFilter(time)
GROUP BY $__dateBin(time)
ORDER BY time
```

**테이블 간 JOIN 사용하기:**

SQL은 InfluxQL이나 Flux에서는 사용할 수 없는 JOIN을 지원합니다.

```sql
SELECT
  c.time,
  c.usage_system,
  m.used_percent AS mem_used
FROM cpu c
INNER JOIN mem m ON c.time = m.time AND c.host = m.host
WHERE $__timeFilter(c.time)
ORDER BY c.time
```

**WHERE 절로 필터링하기:**

```sql
SELECT $__dateBin(time) AS time, mean(usage_system) AS avg_system
FROM cpu
WHERE $__timeFilter(time)
  AND host = 'server01'
  AND cpu = 'cpu-total'
GROUP BY $__dateBin(time)
ORDER BY time
```

지원되는 SQL 문, 연산자, 함수의 전체 목록은 InfluxData의 [SQL 레퍼런스 문서](https://docs.influxdata.com/influxdb/cloud-serverless/reference/sql/)를 참고하세요.

## Flux 쿼리 편집기

Grafana는 InfluxDB v1.8 이상을 실행할 때 Flux를 지원합니다.
데이터 소스가 [Flux용으로 설정](../configure/index.md)되어 있으면 쿼리 편집기에서 [Flux](https://docs.influxdata.com/flux/v0/)를 사용할 수 있으며, 쿼리 편집기는 매크로를 지원하는 원시 Flux 쿼리용 텍스트 편집기 역할을 합니다.

자세한 내용과 연결 세부 정보는 [InfluxDB 1.8 API 호환성](https://github.com/influxdata/influxdb-client-go/#influxdb-18-api-compatibility)을 참고하세요.

### 매크로 사용하기

쿼리에 매크로를 입력하여 Grafana 컨텍스트의 값으로 대체할 수 있습니다.

매크로는 [InfluxData Chronograf](https://www.influxdata.com/time-series-platform/chronograf/)에서 복사하여 붙여넣기를 지원합니다.

| 매크로 예 | 대체되는 값 |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `v.timeRangeStart` | `2020-06-11T13:31:00Z` 같은 현재 활성 시간 선택의 시작입니다. |
| `v.timeRangeStop` | `2020-06-11T14:31:00Z` 같은 현재 활성 시간 선택의 끝입니다. |
| `v.windowPeriod` | `5s`처럼 활성 시간 선택의 시간 범위를 기반으로 Grafana가 계산한 간격에 해당하는 Flux 호환 간격 문자열입니다. |
| `v.defaultBucket` | 데이터 소스 설정의 **Default Bucket** 값입니다. |
| `v.organization` | 데이터 소스 설정의 **Organization** 설정입니다. |

예를 들어 다음 Flux 쿼리를 살펴보겠습니다.

```flux
from(bucket: v.defaultBucket)
  |> range(start: v.timeRangeStart, stop: v.timeRangeStop)
  |> filter(fn: (r) => r["_measurement"] == "cpu" or r["_measurement"] == "swap")
  |> filter(fn: (r) => r["_field"] == "usage_system" or r["_field"] == "free")
  |> aggregateWindow(every: v.windowPeriod, fn: mean)
  |> yield(name: "mean")
```

Grafana는 이 Flux 쿼리를 다음과 같이 보간하여 InfluxDB로 보내며, 간격과 기간 값은 활성 시간 선택에 따라 변경됩니다.

```flux
from(bucket: "grafana")
  |> range(start: 2020-06-11T13:59:07Z, stop: 2020-06-11T14:59:07Z)
  |> filter(fn: (r) => r["_measurement"] == "cpu" or r["_measurement"] == "swap")
  |> filter(fn: (r) => r["_field"] == "usage_system" or r["_field"] == "free")
  |> aggregateWindow(every: 2s, fn: mean)
  |> yield(name: "mean")
```

Query inspector로 쿼리의 보간된 버전을 보려면 [패널 검사기](../../../visualizations/panels-visualizations/panel-inspector/index.md)를 참고하세요.

## 로그 쿼리하기

[Explore](../../../visualizations/explore/index.md)와 대시보드 [로그 패널](../../../visualizations/panels-visualizations/visualizations/logs/index.md)에서 InfluxDB의 로그 데이터를 쿼리하고 표시할 수 있습니다.

**InfluxQL:** 쿼리 편집기에서 InfluxDB 데이터 소스를 선택합니다. **FROM** 섹션 옆의 **Select measurement field**에서 로그 데이터가 들어 있는 측정값을 선택한 다음, 로그 메시지를 표시할 적절한 필드를 선택합니다. **WHERE** 필드 옆의 **+ 기호**를 클릭하여 추가 필터를 더합니다. **FORMAT AS**를 **Logs**로 설정합니다.

**SQL:** 타임스탬프 열과 로그 메시지가 들어 있는 텍스트 열을 반환하는 SQL 쿼리를 작성합니다. **Format**을 **Table**로 설정합니다. 예를 들면 다음과 같습니다.

```sql
SELECT time, message, level, host
FROM syslog
WHERE $__timeFilter(time)
ORDER BY time DESC
```

**Flux:** 로그 메시지가 들어 있는 `_value` 필드와 함께 Flux 쿼리를 사용합니다.

InfluxDB가 결과를 반환하면 로그 패널에 막대 차트와 함께 로그 행이 표시됩니다. x축은 시간을 나타내고 y축은 빈도 또는 개수를 보여 줍니다.

## 다음 단계

- 동적 대시보드를 위해 [템플릿 변수를 사용](../template-variables/index.md)합니다.
- [어노테이션을 설정](../annotations/index.md)하여 그래프 위에 이벤트를 겹쳐 표시합니다.
- InfluxDB 쿼리를 기반으로 [경보 규칙을 만듭니다](../alerting/index.md).
