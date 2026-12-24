<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/aws-cloudwatch/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Amazon CloudWatch 쿼리 편집기

Grafana는 CloudWatch 데이터 소스용 쿼리 편집기를 제공하며, 이를 통해 Amazon CloudWatch에 저장된 로그와 메트릭을 쿼리하고 시각화하고 경보를 설정할 수 있습니다. 쿼리 편집기는 [Explore](../../../visualizations/explore/index.md) 페이지에 있습니다. Grafana에서 데이터 소스를 쿼리하는 방법에 대한 일반 문서는 [데이터 쿼리 및 변환하기](../../../visualizations/panels-visualizations/query-transform-data/index.md)를 참고하세요.

## 주요 개념

CloudWatch를 처음 사용한다면 이 문서 전반에서 다음 용어가 사용됩니다.

| 용어 | 설명 |
| --------------------- | ------------------------------------------------------------------------------------------------------------- |
| **Namespace** | CloudWatch 메트릭의 컨테이너로, 일반적으로 `AWS/EC2`나 `AWS/Lambda`처럼 AWS 서비스마다 하나씩 있습니다. |
| **Metric** | `CPUUtilization`처럼 CloudWatch에 게시된, 시간순으로 정렬된 데이터 포인트 집합입니다. |
| **Dimension** | `InstanceId=i-1234567890abcdef0`처럼 메트릭의 특정 리소스를 식별하는 이름-값 쌍입니다. |
| **Statistic** | `Average`, `Sum`, `Maximum`처럼 일정 기간 동안 메트릭 데이터에 적용되는 집계입니다. |
| **Period** | 메트릭 데이터 포인트를 집계하는 데 사용되는 시간 길이(초)입니다. |
| **Metric math** | 비율이나 메트릭 간 합계를 계산하는 것처럼 메트릭을 결합하거나 변환하는 표현식입니다. |
| **Metrics Insights** | 실시간에 가깝게 메트릭을 필터링하고 집계하는 SQL과 비슷한 쿼리 엔진입니다. |
| **Search expression** | 쿼리 시점에 여러 메트릭과 일치하는 CloudWatch 표현식으로, 와일드카드와 함께 자주 사용됩니다. |
| **Logs Insights QL** | 로그 데이터를 검색하고 집계하는 데 사용되는 CloudWatch Logs 쿼리 언어입니다. |

## 쿼리 편집 모드 선택하기

CloudWatch 데이터 소스는 CloudWatch 메트릭 API와 CloudWatch Logs API 모두에서 데이터를 쿼리할 수 있으며, 각각 자체 전용 쿼리 편집기가 있습니다.

- [CloudWatch Metrics](#query-cloudwatch-metrics)
- [CloudWatch Logs](#query-cloudwatch-logs)

**Region** 설정 오른쪽의 드롭다운을 사용하여 쿼리할 API를 선택합니다.

## CloudWatch Metrics 쿼리 편집기 구성 요소

다음은 CloudWatch 쿼리 편집기의 구성 요소입니다.

| **설정** | **설명** |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Region** | 기본값과 다른 경우 AWS 리전을 선택합니다. |
| **Namespace** | AWS 서비스 네임스페이스입니다. 예: `AWS/EC2`, `AWS/Lambda`. |
| **Metric name** | 시각화하려는 메트릭의 이름입니다. 예: `CPUUtilization`. |
| **Statistic** | 데이터를 집계하는 방법을 선택합니다. 옵션은 `Average`, `Maximum`, `Minimum`, `Sum`, `SampleCount`, `IQM`입니다. `p99` 같은 백분위수처럼 사용자 지정 값을 입력할 수도 있습니다. |
| **Dimensions** | 드롭다운에서 차원을 선택합니다. 예: `InstanceId`, `FunctionName`, `latency`. 쿼리에 여러 차원을 추가할 수 있습니다. |
| **Match exact** | _선택 사항_. 활성화하면 이 옵션은 쿼리 결과를 지정한 차원 및 그 값과 정확히 일치하는 메트릭으로 제한합니다. 스키마가 정확히 일치하도록 하려면 쿼리하는 메트릭의 모든 차원을 쿼리에 명시적으로 정의해야 합니다. 비활성화하면 쿼리는 정의된 스키마와 일치하지만 추가 차원을 가진 메트릭도 반환합니다. |
| **ID** | _선택 사항_. 수식 표현식에서 쿼리를 참조하기 위해 GetMetricData API가 요구하는 고유 식별자입니다. 소문자로 시작해야 하며 문자, 숫자, 밑줄을 포함할 수 있습니다. 지정하지 않으면 Grafana가 `query[refId]` 패턴을 사용하여 ID를 생성합니다(예: 첫 번째 쿼리 행은 `queryA`). |
| **Period** | 데이터 포인트 사이의 최소 시간 간격(초)입니다. 기본값은 `auto`입니다. CloudWatch는 1, 5, 10, 30초 또는 60의 배수에 해당하는 기간을 허용합니다. `auto`로 설정하거나 비워 두면 Grafana는 초 단위 시간 범위를 2000으로 나눈 다음 60, 300, 900, 3600, 21600, 86400 중 다음 값으로 올림하여 기간을 계산합니다. 사용 가능한 기간은 데이터의 경과 시간에 따라 다릅니다. CloudWatch는 [보존 정책](https://aws.amazon.com/about-aws/whats-new/2016/11/cloudwatch-extends-metrics-retention-and-new-user-interface/)에 따라 오래된 메트릭을 더 낮은 해상도로 저장하므로, 오래된 시간 범위에서는 더 짧은 기간을 사용할 수 없습니다. |
| **Label** | _선택 사항_. 사용자 지정 시계열 범례 이름을 추가합니다. 레이블 필드는 CloudWatch 동적 레이블을 사용하여 기본 메트릭 범례 이름을 재정의합니다. ${MIN_MAX_TIME_RANGE} 같은 시간 기반 동적 레이블은 시간 범위 선택기의 현재 시간대에서 범례 값을 가져옵니다. 레이블 패턴과 제한 사항의 전체 목록은 [CloudWatch 동적 레이블](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/graph-dynamic-labels.html)을 참고하세요. |

## Builder 모드와 Code 모드 사용하기

Metric Search, Metric Insights, PromQL 쿼리 유형은 각각 두 가지 편집 모드를 제공합니다. 쿼리 편집기의 **Builder** 및 **Code** 토글을 사용하여 전환하세요.

### Builder 모드

Builder 모드를 사용하면 구문을 작성하지 않고 드롭다운과 양식 필드로 쿼리를 구성할 수 있습니다.

- **Metric Search** 쿼리의 경우 네임스페이스, 메트릭 이름, 통계, 차원을 선택합니다.
- **Metric Insights** 쿼리의 경우 [Metrics Insights 키워드](#use-metrics-insights-keywords)를 사용하여 네임스페이스, 메트릭 이름, 필터, 그룹, 정렬 옵션을 선택합니다. Grafana가 선택 사항을 기반으로 SQL 쿼리를 구성합니다.
- **PromQL** 쿼리의 경우 [PromQL Builder 모드 사용하기](#use-promql-builder-mode)를 참고하세요.

### Code 모드

Code 모드를 사용하면 코드 편집기에서 직접 쿼리를 작성할 수 있습니다.

- **Metric Search** 쿼리의 경우 메트릭 수식 또는 `SEARCH` 표현식을 작성합니다.
- **Metric Insights** 쿼리의 경우 Metrics Insights SQL 쿼리를 작성합니다.
- **PromQL** 쿼리의 경우 [PromQL Code 모드 사용하기](#use-promql-code-mode)를 참고하세요.

코드 편집기에는 키워드, 집계, 네임스페이스, 메트릭, 레이블, 레이블 값을 제안하는 자동 완성 기능이 내장되어 있습니다.
제안은 공백, 쉼표 또는 달러(`$`) 문자를 입력한 후나 <key>CTRL</key>+<key>Space</key>를 누르면 나타납니다.

!!! note

    코드 편집기의 템플릿 변수는 자동 완성을 방해할 수 있습니다.

쿼리를 실행하려면 코드 편집기 위의 **Run query**를 클릭합니다.

## CloudWatch 메트릭 쿼리하기

CloudWatch 쿼리 편집기에서 세 가지 유형의 쿼리를 만들 수 있습니다.

- [Metric Search](#metric-search-queries): 사용 가능한 메트릭을 가져오고 필터링하는 데 도움을 줍니다.
- [Metric Insights](#use-metric-insights-syntax): Metrics Insights 기능을 사용하여 시계열 데이터를 가져옵니다.
- [PromQL](#promql-queries): Prometheus Query Language(PromQL)를 사용하여 CloudWatch 메트릭을 쿼리합니다.

사용할 쿼리 유형은 AWS 메트릭과 상호 작용하려는 방식에 따라 다릅니다. 쿼리 편집기 중앙 상단의 드롭다운을 사용하여 만들려는 유형을 선택하세요.

### Metric Search 쿼리

Metric Search 쿼리는 사용 가능한 메트릭을 찾고 필터링하는 데 도움을 줍니다. 이 쿼리는 와일드카드와 필터를 사용하므로 정확한 메트릭 이름을 몰라도 메트릭을 찾을 수 있습니다.

유효한 메트릭 쿼리에는 지정된 네임스페이스, 메트릭 이름, 하나 이상의 통계가 필요합니다. 차원은 선택 사항이지만, 포함하는 경우 `key`와 `value`를 모두 제공해야 합니다.

`Match Exact` 옵션은 메트릭 쿼리에 차원 필터링이 적용되는 방식을 제어합니다. `match exact`를 활성화하면 쿼리는 차원이 지정한 기준과 정확히 일치하는 메트릭만 반환합니다.

이를 위해서는 다음이 필요합니다.

- 대상 메트릭에 있는 모든 차원을 명시적으로 지정해야 합니다.
- 필터링하지 않으려는 차원에는 와일드카드(\*) 필터를 사용해야 합니다.
- 메트릭 스키마가 [CloudWatch 메트릭 스키마](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/search-expression-syntax.html) 문서에 정의된 것과 정확히 일치해야 합니다.

`Match Exact`를 비활성화하면 필터링할 차원의 일부만 지정할 수 있습니다. 쿼리는 다음과 같은 메트릭을 반환합니다.

- 지정한 네임스페이스 및 메트릭 이름과 일치하는 메트릭
- 정의된 모든 차원 필터와 일치하는 메트릭
- 지정한 차원 외에 추가 차원이 포함될 수 있는 메트릭

이 모드는 더 유연한 쿼리를 제공하지만 예상하지 못한 추가 차원이 있는 메트릭을 반환할 수 있습니다.

데이터 소스는 CloudWatch `GetMetricData` API를 통해 메트릭을 가져오므로, 단일 쿼리는 필터 기준과 일치하는 최대 100개의 메트릭에 대한 데이터를 반환합니다. 이는 AWS가 적용하는 요청당 제한입니다.

템플릿 변수로 메트릭 쿼리를 개선하여 동적이고 재사용 가능한 대시보드를 만들 수 있습니다.

#### 차원 와일드카드로 동적 쿼리 만들기

차원 값에 별표(`*`) 와일드카드를 사용하면 변화하는 AWS 리소스 집합을 자동으로 모니터링하는 동적 쿼리를 만들 수 있습니다.

[Image: CloudWatch 차원 와일드카드](https://grafana.com/static/img/docs/cloudwatch/cloudwatch-dimension-wildcard-8.3.0.png)

이 쿼리는 기본 리전에 있는 모든 EC2 인스턴스의 평균 CPU 사용률을 반환합니다. `Match Exact`를 비활성화하고 `InstanceId`에 와일드카드를 사용하면 쿼리는 추가 차원과 관계없이 모든 EC2 인스턴스의 메트릭을 가져옵니다.

오토 스케일링 이벤트가 발생하면 인스턴스 ID를 수동으로 추적하지 않아도 새 인스턴스가 그래프에 추가됩니다. 다른 메트릭 검색 쿼리와 마찬가지로 AWS는 `GetMetricData` 요청당 최대 100개의 메트릭을 반환합니다.

와일드카드를 지원하기 위해 자동으로 작성된 검색 표현식을 보려면 편집기 창 바닥글에서 [**Inspect queries**](../../../visualizations/panels-visualizations/query-transform-data/index.md#navigate-the-query-editor)를 클릭하고 **Meta Data**를 선택합니다.

검색 표현식에 대해 자세히 알아보려면 [CloudWatch 문서](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/search-expression-syntax.html)를 참고하세요.
검색 표현식은 기본적으로 쿼리된 메트릭이 정의된 차원 이름과 정확히 일치해야 하도록 정의됩니다.
즉, 이 예제에서 쿼리는 이름이 `InstanceId`인 차원을 정확히 하나만 가진 메트릭만 반환합니다.

[Image: CloudWatch Meta Inspector](https://grafana.com/static/img/docs/cloudwatch/cloudwatch-meta-inspector-8.3.0.png)

`Match Exact`를 비활성화하면 추가 차원이 있는 메트릭이 포함되며 와일드카드가 없어도 검색 표현식이 만들어집니다. Grafana는 최소한 네임스페이스, 메트릭 이름, 정의된 모든 차원과 일치하는 메트릭을 검색합니다.

#### 다중 값 템플릿 변수 사용하기

다중 값 템플릿 변수를 기반으로 차원 값을 정의하면 데이터 소스는 검색 표현식을 사용하여 일치하는 메트릭을 쿼리합니다.
이를 통해 하나의 쿼리에서 여러 템플릿 변수를 사용할 수 있으며, `Match Exact` 옵션이 비활성화된 쿼리에도 템플릿 변수를 사용할 수 있습니다.

검색 표현식은 1,024자로 제한되므로 값 목록이 길면 쿼리가 실패할 수 있습니다.
특정 차원 이름에 임의의 값이 있는 모든 메트릭을 쿼리하려면 `All` 옵션 대신 별표(`*`) 와일드카드를 사용하는 것이 좋습니다.

다중 값 템플릿 변수는 차원 값에만 지원됩니다.
`Region`, `Namespace`, `Metric Name`에 다중 값 템플릿 변수를 사용하는 것은 지원되지 않습니다.

#### 메트릭 수식 표현식 사용하기

CloudWatch 메트릭에 수학 함수를 사용하여 새 시계열 메트릭을 만듭니다. 산술 연산자, 단항 뺄셈, 기타 함수를 지원합니다. 사용 가능한 함수는 [AWS Metric Math](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/using-metric-math.html)를 참고하세요.

산술 연산을 적용하려면 원시 메트릭에 고유한 문자열 ID를 할당한 다음 새 메트릭의 `Expression` 필드에서 이 ID를 참조합니다.

!!! note

    `queryA * 2`처럼 표현식 필드를 사용하여 다른 쿼리를 참조하면 해당 쿼리를 기반으로 경보 규칙을 만들 수 없습니다.

### 여러 AWS 모니터링 계정의 메트릭 쿼리하기

Metric Search 편집기에서 `Builder` 모드를 선택하면 새 Account 필드가 표시됩니다. `Account` 필드를 사용하여 해당 쿼리의 대상으로 할 연결된 모니터링 계정을 지정합니다. 기본적으로 `All` 옵션이 지정되며, 이 경우 연결된 모든 계정을 대상으로 합니다.

`Code` 모드에서는 모든 수식 표현식을 지정할 수 있습니다. 쿼리 편집기 헤더에 Monitoring account 배지가 표시되면 이 필드에 입력한 모든 `SEARCH` 표현식은 기본적으로 교차 계정이 되며 연결된 계정의 메트릭을 쿼리할 수 있습니다. 쿼리는 여러 계정에 걸쳐 실행되지만 자동 완성 기능은 현재 교차 계정 리소스를 가져오지 않으므로, 교차 계정 쿼리를 작성할 때는 리소스 이름을 수동으로 지정해야 합니다.
[AWS 문서](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Unified-Cross-Account.html)에 설명된 대로 검색을 하나의 계정이나 일련의 계정으로 제한할 수 있습니다.

### period 매크로

CloudWatch [`SEARCH`](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/search-expression-syntax.html) 표현식을 사용하는 경우 기간을 명시적으로 지정하는 대신 `$__period_auto` 매크로를 사용하는 것을 고려하세요. `$__period_auto` 매크로는 선택한 시간 범위에 적합한 [CloudWatch 기간](https://docs.aws.amazon.com/AmazonCloudWatch/latest/APIReference/API_GetMetricData.html)으로 해석됩니다.

### Grafana 패널에서 CloudWatch 콘솔로 딥 링크 연결하기

패널에서 시계열을 마우스 왼쪽 버튼으로 클릭하면 `View in CloudWatch console` 링크가 있는 컨텍스트 메뉴가 표시됩니다.
링크를 클릭하면 새 탭이 열리면서 CloudWatch 콘솔로 이동하고 해당 쿼리의 모든 메트릭이 표시됩니다.
CloudWatch 콘솔에 로그인하지 않은 경우 링크가 로그인 페이지로 이동시킵니다.
제공된 링크는 모든 계정에서 유효하지만, Grafana에서 선택한 데이터 소스에 해당하는 계정에 로그인한 경우에만 예상한 메트릭이 표시됩니다.

[Image: CloudWatch 딥 링크](https://grafana.com/media/docs/cloudwatch/cloudwatch-deep-link-v12.1.png)

이 기능은 [메트릭 수식 표현식](#use-metric-math-expressions)을 기반으로 하는 메트릭에는 사용할 수 없습니다.

### Metric Insights 구문 사용하기

Metric Insights는 SQL의 변형과 다음 쿼리 구문을 사용합니다.

```sql
SELECT FUNCTION(MetricName)
FROM Namespace | SCHEMA(...)
[ WHERE labelKey OPERATOR labelValue [AND|...]]
[ GROUP BY labelKey [, ...]]
[ ORDER BY FUNCTION() [DESC | ASC] ]
[ LIMIT number]
```

Metrics Insights 구문에 대한 자세한 내용은 [AWS 레퍼런스 문서](https://docs.aws.amazon.com/console/cloudwatch/metricsinsights-syntax)를 참고하세요.

Metrics Insights 제한에 대한 정보는 [AWS 기능 문서](https://docs.aws.amazon.com/console/cloudwatch/metricsinsights)를 참고하세요.

[템플릿 변수](../../../visualizations/dashboards/variables/add-template-variables.md)를 사용하여 쿼리를 보강할 수도 있습니다.

### Metrics Insights 키워드 사용하기

다음 표에는 일반적인 Metrics Insights 쿼리 키워드가 요약되어 있습니다.

| 키워드 | 설명 |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `FUNCTION` | 필수입니다. 사용할 집계 함수를 지정하고 쿼리할 메트릭의 이름도 지정합니다. 유효한 값은 AVG, COUNT, MAX, MIN, SUM입니다. |
| `MetricName` | 필수입니다. 예: `CPUUtilization`. |
| `FROM` | 필수입니다. 메트릭의 소스를 지정합니다. 쿼리할 메트릭이 포함된 메트릭 네임스페이스나 SCHEMA 테이블 함수를 지정할 수 있습니다. 네임스페이스 예로는 `AWS/EC2`, `AWS/Lambda`가 있습니다. |
| `SCHEMA` | 선택 사항입니다. 쿼리 결과를 정확히 일치하는 메트릭이나 일치하지 않는 메트릭으로만 좁힙니다. |
| `WHERE` | 선택 사항입니다. 쿼리 결과를 지정한 표현식과 일치하는 메트릭으로만 필터링합니다. 예: `WHERE InstanceType != 'c3.4xlarge'`. |
| `GROUP BY` | 선택 사항입니다. 쿼리 결과를 여러 시계열로 그룹화합니다. 예: `GROUP BY ServiceName`. |
| `ORDER BY` | 선택 사항입니다. 시계열이 반환되는 순서를 지정합니다. 옵션은 `ASC`, `DESC`입니다. |
| `LIMIT` | 선택 사항입니다. 반환되는 시계열 수를 제한합니다. |

### PromQL 쿼리

**PromQL** 쿼리 유형을 사용하면 [Prometheus Query Language(PromQL)](https://prometheus.io/docs/prometheus/latest/querying/basics/)로 CloudWatch 메트릭을 쿼리할 수 있습니다. 이는 Prometheus 호환 쿼리 API를 통해 CloudWatch 메트릭을 노출하는 [Amazon CloudWatch의 관리형 PromQL 지원](https://aws.amazon.com/blogs/mt/introducing-opentelemetry-promql-support-in-amazon-cloudwatch/)을 사용합니다.

쿼리 유형 드롭다운에서 **PromQL**을 선택합니다. 데이터 소스 설정을 변경할 필요는 없습니다. Grafana는 선택한 **Region**의 CloudWatch 엔드포인트로 서명된 요청을 보내므로, PromQL 쿼리는 다른 CloudWatch 쿼리와 같은 인증 및 리전 설정을 사용합니다.

!!! note

    선택한 AWS 리전에서 메트릭에 대해 PromQL 지원을 사용할 수 있어야 합니다. 사용 가능 여부와 CloudWatch의 PromQL 구현에 대한 자세한 내용은 [AWS 문서](https://aws.amazon.com/blogs/mt/introducing-opentelemetry-promql-support-in-amazon-cloudwatch/)를 참고하세요.

PromQL 쿼리 유형에는 두 가지 편집 모드가 있습니다. **Builder** 및 **Code** 토글을 사용하여 전환하세요.

- [Builder 모드](#use-promql-builder-mode): 시각적 쿼리 작성 인터페이스를 제공합니다.
- [Code 모드](#use-promql-code-mode): 원시 PromQL을 작성하는 코드 편집기를 제공합니다.

모드를 전환해도 Grafana는 쿼리를 동기화된 상태로 유지합니다. Grafana가 Code 모드 쿼리를 Builder 모드로 표현할 수 없으면 쿼리의 일부가 손실될 수 있으므로 전환하기 전에 **Parsing error: Switch to builder mode?**를 표시합니다. 그래도 전환하려면 **Continue**를, Code 모드에서 계속 편집하려면 **Cancel**을 클릭합니다.

어느 모드에서든 **Explain**을 활성화하면 현재 PromQL 표현식에 대한 단계별 설명이 표시됩니다.

[템플릿 변수](../template-variables/index.md)로 PromQL 쿼리를 보강할 수 있습니다. Grafana는 쿼리를 CloudWatch로 보내기 전에 표현식의 템플릿 변수를 보간합니다.

#### PromQL Builder 모드 사용하기

Builder 모드는 PromQL 쿼리를 직접 작성하지 않고 구성할 수 있는 시각적 인터페이스를 제공합니다.

1. **Metric** 아래에서 메트릭을 선택합니다.
1. **Label filters** 아래에서 레이블 키와 값을 선택하여 결과를 좁힙니다.
1. 선택 사항: **Operations** 아래에서 집계와 함수 같은 연산을 추가하여 쿼리를 변환합니다.

Grafana가 선택 사항을 바탕으로 PromQL 표현식을 구성합니다. 생성된 표현식을 보거나 다듬으려면 언제든지 Code 모드로 전환하세요.

#### PromQL Code 모드 사용하기

Code 모드는 원시 PromQL 표현식을 작성하는 코드 편집기를 제공합니다.

편집기는 다음을 자동 완성합니다.

- 현재 리전에서 사용 가능한 CloudWatch 메트릭의 메트릭 이름(입력하는 동안)
- 선택한 메트릭의 레이블 키(`{}` 안에서)
- 레이블의 값(`key="` 뒤에서)

**Metrics browser**를 클릭하면 현재 리전의 CloudWatch 메트릭을 나열하는 시각적 브라우저가 열립니다. 메트릭을 선택하여 레이블을 나열하고, 레이블과 값을 선택하여 선택기를 작성한 다음, **Use query**를 클릭하여 선택기를 편집기에 입력합니다.

#### PromQL 쿼리 옵션

다음 옵션은 Builder 모드와 Code 모드의 PromQL 쿼리에서 모두 사용할 수 있습니다. 옵션을 표시하려면 **Options**를 펼치세요.

| **옵션** | **설명** |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Legend** | 시계열 이름을 제어합니다. `Auto`는 각 시리즈를 구분하는 레이블만 표시합니다. `Verbose`는 전체 레이블 집합을 표시합니다. `Custom`을 사용하면 `{{InstanceId}}` 같은 레이블 이름으로 템플릿을 제공할 수 있습니다. 기본값은 `Auto`입니다. |
| **Min step** | 데이터 포인트 사이의 최소 간격입니다. Grafana는 시간 범위와 최대 데이터 포인트 수를 바탕으로 스텝을 계산하며, 이 값보다 작은 스텝은 사용하지 않습니다. `15s`, `1m`, `1h` 같은 기간 문자열을 지원합니다. Grafana가 스텝을 계산하게 하려면 필드를 비워 둡니다. |
| **Format** | 반환되는 데이터의 형식입니다. 그래프를 렌더링하려면 `Time series`를, 표 형식 데이터를 렌더링하려면 `Table`을 선택합니다. 기본값은 `Time series`입니다. |
| **Type** | 쿼리 유형입니다. 선택한 시간 범위의 데이터를 반환하려면 `Range`를, 시간 범위 끝의 단일 값을 반환하려면 `Instant`를 선택합니다. 기본값은 `Range`입니다. |

## CloudWatch Logs 쿼리하기

로그 쿼리 편집기는 선택한 리전과 로그 그룹 또는 Amazon CloudWatch Logs 데이터 소스 집합에 대한 CloudWatch Logs 쿼리를 작성하는 데 도움을 줍니다.

지원되는 세 가지 쿼리 언어 옵션을 사용하여 CloudWatch Logs를 쿼리할 수 있습니다.

- **Logs Insights QL** - CloudWatch Logs용으로 특별히 설계된 AWS 네이티브 쿼리 언어입니다. `fields`, `filter`, `stats`, `sort` 같은 명령이 있는 SQL과 비슷한 구문을 사용합니다. CloudWatch 로그 구조에 최적화되어 있으며 타임스탬프 파싱, JSON 로그에서 필드 추출, 집계 수행을 위한 내장 함수를 제공합니다.
- **OpenSearch SQL** - OpenSearch SQL은 OpenSearch의 데이터를 쿼리하기 위해 SQL과 비슷한 구문을 사용하는 쿼리 언어입니다. 표준 SQL 쿼리를 지원하며 SQL에 익숙한 사용자를 위해 설계되었습니다.
- **OpenSearch PPL** - OpenSearch 쿼리 언어는 Elasticsearch의 쿼리 DSL(Domain Specific Language)을 기반으로 합니다. Unix 명령줄 도구나 Splunk 검색 언어와 비슷한 파이프 기반 구문을 사용하며, 복잡한 불리언 논리, 범위 쿼리, 와일드카드 매칭, 전문 검색 기능을 지원합니다.

**CloudWatch Logs 쿼리를 만들려면 다음을 수행합니다.**

1. 리전을 선택합니다.
1. 쿼리 유형 드롭다운에서 **CloudWatch Logs**를 선택합니다.
1. Logs Mode 선택기를 사용하여 Logs Insights 쿼리와 Log Anomalies 쿼리 중에서 선택합니다.

**Log Anomalies**

[이상 감지](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/LogsAnomalyDetection.html)는 머신러닝과 패턴 인식을 사용하여 일반적인 로그 내용의 기준선을 설정합니다.  
Log Anomalies 쿼리 편집기는 CloudWatch 서비스에서 감지된 이상 목록을 가져옵니다. 편집기에서 로그 이상을 쿼리하려면 먼저 AWS CloudWatch 콘솔에서 로그 이상 감지기를 만들어야 합니다.
로그 추세 셀에는 선택한 쿼리 시간 범위 동안 패턴이 발생한 횟수가 표시됩니다.
테이블에는 한 번에 50개의 로그 이상이 표시됩니다. 목록을 좁히려면 ARN과 억제 상태로 이상을 필터링할 수 있습니다.

이 외에도 Logs Insights QL 편집기와 `anomaly` 명령을 `patterns` 명령과 함께 사용하여 로그 이상을 실시간으로 정의하고 표시할 수 있습니다. 자세한 내용은 [CloudWatch Logs Insights](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/LogsAnomalyDetection-Insights.html) 문서를 참고하세요.

**Logs Insights**

**Query language** 드롭다운은 **Logs Mode**가 Logs Insights로 설정된 경우에만 사용할 수 있습니다.

1. **Query language** 드롭다운에서 사용할 쿼리 언어를 선택합니다.
1. 쿼리할 로그 그룹, CloudWatch Logs 데이터 소스 또는 둘 다를 지정합니다.
1. 기본 입력 영역을 사용하여 로그 쿼리를 작성합니다. Amazon CloudWatch는 OpenSearch SQL 및 PPL 명령의 일부만 지원합니다. 지원되는 구문에 대해 자세히 알아보려면 [Amazon CloudWatch Logs 문서](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_AnalyzeLogData_Languages.html)를 참고하세요

### 쿼리할 로그 그룹 지정하기

쿼리에서 로그 그룹을 대상으로 지정하려면 다음 방법 중 하나를 사용합니다.

- **Log group name**: 특정 로그 그룹을 선택합니다. 기본 동작입니다. 최대 50개의 로그 그룹을 선택할 수 있습니다.
    **Select log groups**를 클릭하여 쿼리 대상 로그 그룹을 선택합니다.
    쿼리 편집기 헤더에 **Monitoring account** 배지가 나타나면 여러 계정의 로그 그룹을 검색하고 선택할 수 있습니다.
    **Accounts** 필터를 사용하여 계정별로 결과를 좁힙니다.
    목록이 큰 경우 접두사 검색을 사용하여 선택 범위를 좁힙니다. 선택기는 로그 그룹을 페이지 단위로 로드하므로, 로그 그룹이 많은 경우 스크롤하여 더 많은 결과를 로드할 수 있습니다.
- **Name prefix**: **Name prefix** 쿼리 범위를 선택하고 최대 5개의 로그 그룹 이름 접두사를 제공합니다. 쿼리는 이름이 지정한 접두사로 시작하는 로그 그룹을 대상으로 실행됩니다. 각 접두사는 3자 이상이어야 하며 `*`를 포함할 수 없습니다. 이 옵션은 **Logs Insights QL**에서만 사용할 수 있습니다.
- **All log groups**: **All log groups** 쿼리 범위를 선택합니다. 선택한 리전의 모든 로그 그룹을 쿼리합니다. 이 옵션은 **Logs Insights QL**에서만 사용할 수 있습니다.

**Name prefix** 또는 **All log groups** 쿼리 범위로 로그 그룹을 지정할 때 선택적 필터를 적용할 수도 있습니다.

- **Class**: [로그 그룹 클래스](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CloudWatch_Logs_Log_Classes.html)로 필터링합니다. **Standard** 또는 **Infrequent Access**를 선택합니다.
- **Accounts**: AWS 계정으로 필터링합니다. 이 옵션은 쿼리 편집기 헤더에 **Monitoring account** 배지가 나타나는 경우에만 사용할 수 있습니다. 최대 20개의 계정을 선택할 수 있습니다.

### 쿼리할 Amazon CloudWatch Logs 데이터 소스 지정하기

Amazon CloudWatch Logs 데이터 소스는 로그를 생성하는 서비스나 애플리케이션과 로그 유형에 따라 로그를 분류합니다. 로그 그룹을 보완하며 개별 로그 그룹 이름을 몰라도 로그를 쿼리할 수 있게 합니다. Amazon CloudWatch가 로그를 분류하는 방법에 대한 자세한 내용은 AWS 문서의 [데이터 소스 검색 및 관리](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/data-source-discovery-management.html)를 참고하세요.

데이터 소스 선택기를 사용하기 전에 Grafana 데이터 소스의 IAM 역할 또는 IAM 사용자에게 `logs:ListAggregateLogGroupSummaries` 권한이 있는지 확인합니다. 전체 IAM 정책 예제는 [IAM 정책 예제](../configure/index.md#iam-policy-examples)를 참고하세요.

CloudWatch Logs 데이터 소스로 로그를 쿼리하려면 다음 단계를 따릅니다.

1. **Select data sources**를 클릭합니다.
1. 데이터 소스 이름 또는 유형을 검색합니다.
1. 최대 10개의 데이터 소스를 선택합니다.
1. **Apply selection**을 클릭합니다.

CloudWatch Logs 데이터 소스 선택을 특정 로그 그룹이나 **Name prefix** 및 **All log groups** 쿼리 범위와 결합할 수 있습니다. **Monitoring account** 배지가 나타나면 선택기에 모니터링 계정과 연결된 소스 계정의 데이터 소스가 포함됩니다.

CloudWatch 데이터 소스는 선택한 CloudWatch Logs 데이터 소스를 Logs Insights QL 및 OpenSearch PPL 쿼리에 자동으로 추가합니다.

!!! note

    **Logs Insights QL**, **OpenSearch PPL** 또는 **OpenSearch SQL**을 사용할 때는 리전을 지정하고, 로그 그룹을 선택하거나 CloudWatch Logs 데이터 소스를 선택하거나 지원되는 로그 그룹 쿼리 범위를 선택하여 쿼리할 로그를 정의해야 합니다.

    **OpenSearch SQL**에서는 여러 가지 방법으로 로그 그룹을 지정할 수 있습니다. 자세한 내용은 [OpenSearch SQL로 로그 그룹 및 Amazon CloudWatch Logs 데이터 소스 쿼리하기](#query-log-groups-with-opensearch-sql) 절을 참고하세요.

CloudWatch Logs Insights 콘솔에서 로그 데이터를 대화형으로 보고 검색하고 분석하려면 **View in CloudWatch console**을 클릭합니다. CloudWatch 콘솔에 로그인하지 않은 경우 링크가 로그인 페이지로 이동시킵니다.

### OpenSearch SQL로 로그 그룹 및 Amazon CloudWatch Logs 데이터 소스 쿼리하기 {#query-log-groups-with-opensearch-sql}

OpenSearch SQL로 로그 그룹과 Amazon CloudWatch Logs 데이터 소스를 쿼리할 때 `$__source` 매크로를 사용하여 쿼리 편집기에서 선택한 로그 그룹과 CloudWatch Logs 데이터 소스를 자동으로 참조할 수 있습니다. UI를 통해 두 유형의 선택을 모두 관리할 수 있으므로 이 방법을 권장합니다.

```sql
SELECT window.start, COUNT(*) AS exceptionCount
FROM `$__source`
WHERE `@message` LIKE '%Exception%'
```

`$__source` 매크로는 UI에서 선택한 로그 그룹과 CloudWatch Logs 데이터 소스에 맞는 구문으로 확장됩니다.

또는 `FROM` 절에 단일 로그 그룹을 직접 수동으로 지정할 수 있습니다.

```sql
SELECT window.start, COUNT(*) AS exceptionCount
FROM `log_group`
WHERE `@message` LIKE '%Exception%'
```

여러 로그 그룹을 쿼리할 때는 **반드시** `logGroups(logGroupIdentifier: [...])` 구문을 사용해야 합니다.

```sql
SELECT window.start, COUNT(*) AS exceptionCount
FROM `logGroups(logGroupIdentifier: ['LogGroup1', 'LogGroup2'])`
WHERE `@message` LIKE '%Exception%'
```

모니터링 계정의 로그 그룹을 참조하려면 LogGroup 이름 대신 ARN을 사용하세요.

[`stats` 명령](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/CWL_Insights-Visualizing-Log-Data.html)을 사용하여 시계열 데이터를 반환하는 쿼리를 작성할 수도 있습니다.
[Explore](../../../visualizations/explore/index.md)에서 `stats` 쿼리를 만들 때는 Metrics Explore 모드인지 확인하세요.

### 경보용 쿼리 만들기

경보에는 숫자 데이터를 반환하는 쿼리가 필요하며, CloudWatch Logs는 이를 지원합니다.
예를 들어 `stats` 명령을 사용하여 경보를 활성화할 수 있습니다.

다음은 "Exception" 텍스트가 포함된 메시지에 대해 경보를 설정하는 데 유효한 쿼리입니다.

```
filter @message like /Exception/
    | stats count(*) as exceptionCount by bin(1h)
    | sort exceptionCount desc
```

!!! note

    쿼리에 경보를 설정하려고 할 때 `input data must be a wide series but got ...` 같은 오류가 발생하면 쿼리가 Time series 패널에 출력할 수 있는 유효한 숫자 데이터를 반환하는지 확인합니다.

Grafana 경보에 대한 자세한 내용은 [Alerting](../../../alerting/index.md)을 참고하세요.

## 일반적인 사용 사례

다음 시나리오는 쿼리 편집기의 기능을 결합하여 실제 모니터링 문제를 해결하는 방법을 보여 줍니다.

- **EC2 플릿 모니터링하기:** `InstanceId` 차원을 와일드카드(`*`)로 설정하고 `Match Exact`를 비활성화한 `AWS/EC2` `CPUUtilization`용 Metric Search 쿼리를 사용합니다. 플릿이 확장되면 그래프에 새 인스턴스가 자동으로 포함됩니다.
- **Lambda 오류 및 호출 추적하기:** `AWS/Lambda` 네임스페이스에서 `Errors`와 `Invocations` 메트릭을 쿼리한 다음 `errors / invocations * 100` 같은 메트릭 수식 표현식을 추가하여 오류율을 차트로 표시합니다.
- **가장 사용량이 많은 리소스 순위 매기기:** `ORDER BY`와 `LIMIT`가 있는 Metrics Insights 쿼리를 사용하여 메트릭 기준 상위 N개 리소스를 반환합니다. 예를 들어 평균 CPU 사용률이 가장 높은 EC2 인스턴스 10개를 반환합니다.
- **애플리케이션 오류 조사하기:** `filter`와 `stats`가 있는 CloudWatch Logs 쿼리를 사용하여 시간에 따른 오류 수를 센 다음, 급증 구간을 같은 대시보드의 메트릭 패널과 연관시킵니다.
- **로그 오류율에 경보 설정하기:** `stats` 명령으로 숫자 데이터를 반환하는 Logs 쿼리를 작성한 다음 결과에 대한 경보 규칙을 만듭니다. [경보용 쿼리 만들기](#create-queries-for-alerting)를 참고하세요.

## 교차 계정 관측 가능성

CloudWatch 플러그인은 한 리전 내에서 여러 계정에 걸쳐 있는 애플리케이션을 모니터링하고 문제를 해결합니다. 교차 계정 관측 가능성을 사용하면 계정 경계를 넘어 메트릭과 로그를 원활하게 검색, 시각화, 분석할 수 있습니다.

교차 계정 관측 가능성을 활성화하려면 다음 단계를 완료합니다.

1. [Amazon CloudWatch 문서](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-Unified-Cross-Account.html)로 이동하여 교차 계정 관측 가능성을 활성화하는 지침을 따릅니다.

1. 플러그인을 실행하는 역할/사용자에 연결된 IAM 정책에 [두 개의 API 작업](../configure/index.md#cross-account-observability-permissions)을 추가합니다.

교차 계정 쿼리는 플러그인의 **Logs**, **Metric search**, **Metric Insights** 모드에서 사용할 수 있습니다.
설정을 마치면 쿼리 편집기 헤더에 **Monitoring account** 배지가 표시됩니다.

[Image: Monitoring account 배지](https://grafana.com/static/img/docs/cloudwatch/cloudwatch-monitoring-badge-9.3.0.png)

## 쿼리 캐싱

[쿼리 및 리소스 캐싱](../../../administration/data-source-management/index.md#query-and-resource-caching)을 활성화하면 Grafana가 데이터 소스 쿼리와 리소스 요청의 결과를 임시로 저장합니다. 쿼리 캐싱은 Grafana Cloud와 Grafana Enterprise의 CloudWatch Metrics에서 사용할 수 있습니다. AWS에서 쿼리 결과를 폴링하는 방식 때문에 CloudWatch Logs Insights에서는 사용할 수 없습니다.
