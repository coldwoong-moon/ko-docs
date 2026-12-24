<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/influxdb/template-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# InfluxDB 템플릿 변수

메트릭 쿼리에 서버, 애플리케이션, 센서 이름 같은 세부 정보를 하드코딩하는 대신 변수를 사용할 수 있습니다. Grafana는 이러한 변수를 대시보드 상단의 드롭다운 선택 상자에 표시하여 대시보드에 표시되는 데이터를 변경할 수 있게 돕습니다. Grafana는 이러한 변수를 템플릿 변수라고 합니다.

변수에 대한 일반 정보는 [변수](../../../visualizations/dashboards/variables/index.md)와 [변수 추가 및 관리하기](../../../visualizations/dashboards/variables/add-template-variables.md)를 참고하세요.

## 시작하기 전에

- [InfluxDB 데이터 소스를 설정합니다](../configure/index.md).
- [Grafana 템플릿 변수](../../../visualizations/dashboards/variables/index.md)를 이해합니다.

## 지원되는 변수 유형

| 변수 유형 | 지원 여부 |
| ------------- | ------------------- |
| Query | 예 |
| Custom | 예 |
| Data source | 예 |
| 임시 필터 | 예(InfluxQL만) |

대시보드를 InfluxDB 인스턴스 간에 전환하려면 데이터 소스 변수를 사용합니다. 우회 방법으로 데이터 소스 이름을 반환하는 쿼리 변수를 사용하지 마세요. 쿼리 기반 우회 방법은 내부 식별자에 의존하므로 Grafana 업그레이드 후 작동하지 않을 수 있습니다. 자세한 내용은 [데이터 소스 변수 추가하기](../../../visualizations/dashboards/variables/add-template-variables.md#add-a-data-source-variable)를 참고하세요.

## 변수를 사용할 수 있는 위치

변수 지원은 쿼리 편집기와 모드에 따라 다릅니다.

| 편집기 | 변수 지원 |
| ---------------------- | ------------------------------------------------------------------------------------------------- |
| InfluxQL 시각적 편집기 | 드롭다운에 데이터베이스의 값과 함께 템플릿 변수가 포함됩니다. |
| InfluxQL 원시 모드 | 완전히 지원합니다. |
| SQL 빌더 모드 | 드롭다운에는 데이터베이스의 테이블과 열만 나열됩니다. 변수를 사용하려면 코드 모드로 전환하세요. |
| SQL 코드 모드 | 완전히 지원합니다. Ctrl+Space를 누르면 변수 제안이 표시됩니다. |
| Flux 코드 편집기 | 완전히 지원합니다. |

## 쿼리 변수 만들기

쿼리 템플릿 변수를 추가하면 InfluxDB 메타데이터 탐색 쿼리를 작성할 수 있습니다. 이러한 쿼리는 측정값 이름, 키 이름, 키 값 같은 결과를 반환합니다.

자세한 내용은 [쿼리 변수 추가하기](../../../visualizations/dashboards/variables/add-template-variables.md#add-a-query-variable)를 참고하세요.

### InfluxQL 쿼리 변수 예제

`hostname` 태그의 모든 값을 포함하는 변수를 만들려면 **Query** 필드에 다음 쿼리를 사용합니다.

```sql
SHOW TAG VALUES WITH KEY = "hostname"
```

주어진 측정값의 키 이름을 가져올 수 있습니다.

```sql
SHOW TAG KEYS [FROM <measurement_name>]
```

사용 가능한 측정값을 나열할 수 있습니다.

```sql
SHOW MEASUREMENTS
```

### Flux 쿼리 변수 예제

Flux로 설정된 데이터 소스의 경우 단일 열의 값을 반환하는 Flux 쿼리를 작성합니다.

```flux
import "influxdata/influxdb/schema"
schema.tagValues(bucket: v.defaultBucket, tag: "hostname")
```

### SQL 쿼리 변수 예제

SQL로 설정된 데이터 소스(InfluxDB 3.x)의 경우 단일 열의 값을 반환하는 SQL 쿼리를 작성합니다.

```sql
SELECT DISTINCT hostname FROM cpu
```

사용 가능한 테이블을 나열할 수 있습니다.

```sql
SHOW TABLES
```

특정 테이블의 열을 나열할 수 있습니다.

```sql
SHOW COLUMNS FROM cpu
```

## 변수의 범위를 대시보드 시간 범위로 지정하기

기본적으로 `SHOW TAG VALUES` 같은 메타데이터 쿼리는 대시보드 시간 범위뿐만 아니라 전체 보존 기간의 값을 반환합니다. 호스트나 센서가 오래전에 보고를 중단했더라도 보존 기간 내에 있는 한 해당 값은 변수 드롭다운에 계속 나타납니다.

변수 결과를 대시보드 시간 범위로 제한하려면 다음을 수행합니다.

1. 변수 쿼리에 시간 조건을 포함합니다. 변수 쿼리는 일반 쿼리와 같은 시간 매크로를 보간합니다. InfluxQL에는 `$timeFilter`, SQL에는 `$__timeFilter(<column>)`, Flux에는 `v.timeRangeStart`와 `v.timeRangeStop`을 사용합니다.
1. 대시보드 시간 범위가 변경될 때 값이 업데이트되도록 변수의 **Refresh** 옵션을 **On time range change**로 설정합니다.

**InfluxQL 예제:**

```sql
SHOW TAG VALUES WITH KEY = "hostname" WHERE $timeFilter
```

**SQL 예제:**

```sql
SELECT DISTINCT hostname FROM cpu WHERE $__timeFilter(time)
```

## 변수 연결 또는 중첩하기

[연결된 변수](../../../visualizations/dashboards/variables/add-template-variables.md#chained-variables)라고도 하는 중첩 변수를 만들 수 있습니다.

예를 들어 `region`이라는 변수가 있으면 선택한 리전의 호스트만 표시하도록 `hosts` 변수를 설정할 수 있습니다.

**InfluxQL:**

```sql
SHOW TAG VALUES WITH KEY = "hostname"  WHERE region = '$region'
```

**SQL:**

```sql
SELECT DISTINCT hostname FROM cpu WHERE region = '$region'
```

키 이름을 포함하는 변수가 있으면 **GROUP BY** 절에서 사용할 수 있습니다. 이를 통해 대시보드 상단의 변수 목록에서 선택하여 그룹화를 조정할 수 있습니다.

## 필터 사용하기

InfluxDB는 InfluxQL에 대해 필터 사용을 지원합니다. 필터를 사용하면 여러 키/값 필터를 정의할 수 있으며, Grafana는 이를 모든 InfluxDB 쿼리에 자동으로 적용합니다. 필터는 표현식도 지원합니다.

필터를 추가하려면 다음을 수행합니다.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Filter and Group by**를 클릭합니다.
1. 필터의 **Name**을 입력합니다.
1. **Display** 드롭다운 목록에서 옵션을 선택하여 대시보드에서 필터가 표시되는 위치를 제어합니다.
1. **Data source** 드롭다운 목록에서 InfluxDB 데이터 소스를 선택합니다.

자세한 내용은 [Filter 및 Group by 문서](../../../visualizations/dashboards/build-dashboards/filter-group-by/index.md)를 참고하세요.

## 변수 구문 선택하기

InfluxDB 데이터 소스는 **Query** 필드에서 사용할 수 있는 두 가지 변수 구문을 지원합니다.

- **`$<varname>`** - 단독 변수 참조에 이 구문을 사용합니다. 단어나 표현식 중간에는 변수를 사용할 수 없습니다.
- **`${varname}`** - 표현식 중간에 변수를 보간하려는 경우 이 구문을 사용합니다.

**InfluxQL 예제:**

```sql
SELECT mean("value") FROM "logins" WHERE "hostname" =~ /^$host$/ AND $timeFilter GROUP BY time($__interval), "hostname"
```

```sql
SELECT mean("value") FROM "logins" WHERE "hostname" =~ /^${host}$/ AND $timeFilter GROUP BY time($__interval), "hostname"
```

InfluxQL에서 **Multi-value** 또는 **Include all value** 옵션을 활성화하면 Grafana는 레이블을 일반 텍스트에서 정규식 호환 문자열로 변환하므로, `=` 대신 `=~`를 사용하고 변수를 `/^$host$/` 같은 정규식으로 감싸야 합니다.

예를 들어 `$host`가 다중 값 변수이고 `server1`과 `server2`를 선택하면 Grafana는 값을 `|`로 연결하고, 괄호로 감싸고, 특수 문자를 이스케이프합니다. 보간된 쿼리는 다음과 같습니다.

```sql
SELECT mean("value") FROM "logins" WHERE "hostname" =~ /^(server1|server2)$/ AND $timeFilter GROUP BY time($__interval), "hostname"
```

**SQL 예제:**

```sql
SELECT $__dateBin(time), mean(usage_system) FROM cpu WHERE $__timeFilter(time) AND host = '$host' GROUP BY $__dateBin(time)
```

```sql
SELECT $__dateBin(time), mean(usage_system) FROM cpu WHERE $__timeFilter(time) AND host IN ($host) GROUP BY $__dateBin(time)
```

SQL에서 **Multi-value** 옵션을 활성화하면 여러 값과 일치시키기 위해 `=` 대신 `IN` 연산자를 사용합니다.

### 원치 않는 값 이스케이프 방지하기

정규식 안에서 변수를 사용하거나 변수가 다중 값인 경우 Grafana는 쿼리가 유효하게 유지되도록 값의 특수 문자를 이스케이프합니다. 대신 수정되지 않은 리터럴 값이 필요하면 `raw` 형식 옵션을 사용합니다.

```sql
SELECT mean("value") FROM "requests" WHERE "path" = '${path:raw}' AND $timeFilter GROUP BY time($__interval)
```

이는 Grafana가 이스케이프할 문자를 값에 의도적으로 포함하는 사용자 지정 변수에 유용합니다. 사용 가능한 모든 형식 옵션은 [고급 변수 형식 옵션](../../../visualizations/dashboards/variables/variable-syntax.md#advanced-variable-format-options)을 참고하세요.

### 템플릿 대시보드 예제

템플릿을 적용한 대시보드의 예를 보려면 [InfluxDB 예제 대시보드](https://play.grafana.org/d/f62a0410-5abb-4dd8-9dfc-caddfc3e2ffd/eccb2445-b0a2-5e83-8e0f-6d5ea53ad575)를 참고하세요.
