<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/loki/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Loki 쿼리 편집기

Loki 데이터 소스의 쿼리 편집기는 Loki 쿼리 언어인 [LogQL](https://grafana.com/docs/loki/latest/logql/)을 사용하는 [로그](#create-a-log-query) 쿼리와 [메트릭](#create-a-metric-query) 쿼리를 만드는 데 도움을 줍니다.

Grafana에서 데이터 소스를 쿼리하는 방법에 대한 일반 문서는 [데이터 쿼리 및 변환하기](../../../visualizations/panels-visualizations/query-transform-data/index.md)를 참고하세요.

## 쿼리 편집 모드 선택하기

Loki 쿼리 편집기에는 두 가지 모드가 있습니다.

- 시각적 쿼리 디자이너를 제공하는 [Builder 모드](#builder-mode).
- 쿼리를 작성하기 위한 기능이 풍부한 편집기를 제공하는 [Code 모드](#code-mode).

편집기 모드를 전환하려면 해당하는 **Builder**와 **Code** 탭을 선택합니다.

쿼리를 실행하려면 편집기 상단에 있는 **Run queries**를 선택합니다.

!!! note

    [Explore](../../../visualizations/explore/index.md)에서 Loki 쿼리를 실행하려면 **Run query**를 선택합니다.

각 모드는 동기화되므로 몇 가지 제한 사항이 있지만 작업 내용을 잃지 않고 모드를 전환할 수 있습니다. Builder 모드는 일부 복잡한 쿼리를 지원하지 않습니다.
이러한 쿼리가 있는 상태에서 Code 모드에서 Builder 모드로 전환하면, 계속할 경우 쿼리의 일부가 어떻게 손실될 수 있는지 설명하는 경고 메시지가 편집기에 표시됩니다.
그런 다음 그래도 Builder 모드로 전환할지 결정할 수 있습니다.

[템플릿 변수](../template-variables/index.md)를 사용하여 쿼리를 보강할 수도 있습니다.

LogQL 로그 쿼리와 메트릭 쿼리 예제를 보려면 Grafana Play의 다음 데모 대시보드를 살펴보세요. 패널의 편집기를 열면 쿼리를 볼 수 있습니다.

[Grafana Play: Loki NGINX 서비스 메시 - 패턴 버전](https://play.grafana.org/d/-lPcmrp7z/)

## 도구 모음 요소

쿼리 편집기 도구 모음에는 다음 요소가 있습니다.

- **Kick start your query** - 클릭하면 LogQL 쿼리를 빠르게 만들기 시작하는 데 도움이 되는 샘플 쿼리 목록이 표시됩니다. 로그 쿼리 시작 예제와 메트릭 쿼리 시작 예제가 포함됩니다. 각 항목 옆의 화살표를 클릭하여 사용할 수 있는 쿼리 옵션을 확인한 다음 계속해서 쿼리를 완성합니다.

- **Label browser** - Loki 레이블 브라우저를 사용하여 레이블과 값을 탐색하고 쿼리를 만듭니다.

Loki를 탐색하고 쿼리를 만들려면 다음을 수행합니다.

1. 찾을 레이블을 선택합니다.
1. 선택한 레이블의 값을 검색합니다.

    검색 필드는 유사 검색을 지원하며, 레이블 브라우저는 가능한 레이블 조합만 나열하는 패싯도 지원합니다.

1. 선택한 레이블에 따라 로그 줄을 표시하려면 **Show logs** 버튼을 선택하고, 초당 요청 수 같은 메트릭에 따른 비율을 표시하려면 **Show logs rate** 버튼을 선택합니다. 또한 **Validate selector** 버튼을 클릭하여 선택기를 검증할 수 있습니다. 처음부터 다시 시작하려면 **Clear**를 클릭합니다.

[그림: Loki 레이블 브라우저](https://grafana.com/static/img/docs/explore/Loki_label_browser.png)

- **Explain query** - 전환하면 모든 쿼리 구성 요소와 연산에 대한 단계별 설명을 표시합니다.

[그림: 설명 결과](https://grafana.com/static/img/docs/prometheus/explain-results.png)

- **Builder/Code** - 도구 모음에서 해당하는 **Builder** 또는 **Code** 탭을 클릭하여 편집기 모드를 선택합니다.

## Builder 모드

Builder 모드는 LogQL을 직접 입력할 필요 없이 시각적 인터페이스를 사용하여 쿼리를 만들 수 있게 도와줍니다. 이 옵션은 Loki와 LogQL을 사용해 본 경험이 적거나 없는 사용자에게 가장 적합합니다.

### 레이블 필터

드롭다운 목록에서 레이블과 해당 값을 선택합니다.
레이블을 선택하면 Grafana가 서버에서 사용할 수 있는 값을 가져옵니다.

레이블을 추가하려면 `+` 버튼을, 제거하려면 `x` 버튼을 사용합니다. 레이블을 여러 개 추가할 수 있습니다.

다음 옵션 중에서 비교 연산자를 선택합니다.

- `=` - 같음
- `!=` - 같지 않음
- `=~` - 정규 표현식과 일치함
- `!~` - 정규 표현식과 일치하지 않음

선택한 레이블에 따라 가능한 모든 값을 표시하는 드롭다운을 사용하여 값을 선택합니다.

### 연산

쿼리에 연산을 추가하려면 `+ Operations` 버튼을 선택합니다.
쿼리 편집기는 연산을 관련 섹션으로 그룹화하며, 연산 드롭다운이 열려 있는 동안 입력하여 목록을 검색하고 필터링할 수 있습니다.

쿼리 편집기는 쿼리의 연산을 연산 섹션에 상자로 표시합니다.
각 연산의 헤더에는 이름이 표시되고, 헤더 위로 커서를 가져가면 추가 작업 버튼이 나타납니다.

| 버튼 | 작업 |
| ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| [그림: loki_operation_replace.png](https://grafana.com/static/img/docs/v95/loki_operation_replace.png) | 연산을 같은 유형의 다른 연산으로 바꿉니다. |
| [그림: loki_operation_description.png](https://grafana.com/static/img/docs/v95/loki_operation_description.png) | 연산의 설명 툴팁을 엽니다. |
| [그림: loki_operation_remove.png](https://grafana.com/static/img/docs/v95/loki_operation_remove.png) | 연산을 제거합니다. |

쿼리 편집기는 연산을 다음 섹션으로 그룹화합니다.

- Aggregations - [내장 집계 연산자](https://grafana.com/docs/loki/latest/logql/metric_queries/#built-in-aggregation-operators) 참고
- Range functions - [범위 벡터 집계](https://grafana.com/docs/loki/latest/logql/metric_queries/#range-vector-aggregation) 참고
- Formats - [로그 쿼리](https://grafana.com/docs/loki/latest/logql/log_queries/#log-queries) 참고
- Binary operations - [이항 연산자](https://grafana.com/docs/loki/latest/logql/#binary-operators) 참고
- Label filters - [레이블 필터 표현식](https://grafana.com/docs/loki/latest/logql/log_queries/#label-filter-expression) 참고
- Line filters - [줄 필터 표현식](https://grafana.com/docs/loki/latest/logql/log_queries/#label-filter-expression) 참고

일부 연산은 특정 순서로 사용할 때만 의미가 있습니다. 연산을 추가하여 의미 없는 쿼리가 되는 경우 쿼리 편집기는 연산을 올바른 위치에 추가합니다.
연산의 순서를 직접 바꾸려면 연산 상자의 이름을 끌어 원하는 위치에 놓습니다. 자세한 내용은 [연산 순서](https://grafana.com/docs/loki/latest/logql/#order-of-operations)를 참고하세요.

### 힌트

경우에 따라 쿼리 편집기는 선택한 로그 스트림에 가장 적합한 연산을 감지할 수 있습니다. 감지하면 **+ Operations** 버튼 옆에 힌트를 표시합니다. 힌트를 클릭하면 해당 연산이 쿼리에 추가됩니다.

### Builder 모드 예제

다음 단계에서는 LogQL을 작성하지 않고 `payments` 앱의 오류 줄 비율을 세는 메트릭 쿼리를 만듭니다.

1. **Label filters**에서 `app` 레이블과 `payments` 값을 선택합니다.
1. **+ Operations**를 선택한 다음 **Line filters**에서 **Line contains** 연산을 추가하고 `error`를 입력합니다.
1. **+ Operations**를 다시 선택한 다음 **Range functions**에서 범위가 `[5m]`인 **Rate**를 추가합니다.
1. **Aggregations**에서 **Sum**을 추가하여 결과를 단일 시리즈로 결합합니다.

빌더는 이에 해당하는 LogQL 쿼리를 생성합니다.

```logql
sum(rate({app="payments"} |= `error` [5m]))
```

언제든지 [Code 모드](#code-mode)로 전환하여 생성된 쿼리를 보거나 다듬을 수 있습니다.

## Code 모드

**Code 모드**에서는 자동 완성, 구문 강조, 쿼리 검증 기능이 있는 텍스트 편집기를 사용하여 복잡한 쿼리를 작성할 수 있습니다.
쿼리 작성에 더 도움이 되는 [레이블 브라우저](#toolbar-elements)도 제공합니다.

Loki 쿼리 언어에 대한 자세한 내용은 [Loki 문서](https://grafana.com/docs/loki/latest/logql/)를 참고하세요.

### 자동 완성 사용하기

Code 모드의 자동 완성 기능은 입력하는 동안 자동으로 작동합니다.

쿼리 편집기는 정적 함수, 집계, 키워드뿐만 아니라 레이블 같은 동적 항목도 자동 완성할 수 있습니다.
자동 완성 드롭다운에는 사용할 수 있는 경우 제안된 항목에 대한 문서가 포함됩니다.

## 옵션

다음 옵션은 **Builder** 모드와 **Code** 모드에서 모두 같습니다.

- **Legend** - 이름이나 패턴을 사용하여 시계열 이름을 제어합니다. 예를 들어 `{{hostname}}`은 `hostname` 레이블의 레이블 값으로 치환됩니다.

- **Type** - 실행할 쿼리 유형을 선택합니다. `instant` 유형은 시간 범위의 **To** 시간을 사용하여 단일 시점에 대해 쿼리합니다. `range` 유형은 선택한 시간 범위에 걸쳐 쿼리합니다.

- **Line limit** - 쿼리가 반환하는 로그 줄 수의 상한을 정의합니다. 기본값은 `1000`입니다.

- **Direction** - 검색 순서를 결정합니다. **Backward**는 시간 범위의 끝에서 시작하는 역방향 검색입니다. **Forward**는 시간 범위의 처음에서 시작하는 정방향 검색입니다. 기본값은 **Backward**입니다.

- **Step** - Loki 메트릭 쿼리의 step 매개변수를 설정합니다. 기본값은 `$__auto` 변수의 값과 같으며, Grafana는 시간 범위와 그래프의 너비(픽셀)를 사용하여 이를 계산합니다.

## 로그 쿼리 만들기

Loki 로그 쿼리는 로그 줄의 내용을 반환합니다.
[Explore](../../../visualizations/explore/index.md)를 통해, 그리고 대시보드에서는 [로그 패널](../../../visualizations/panels-visualizations/visualizations/logs/index.md)로 Loki의 로그 데이터를 쿼리하고 표시할 수 있습니다.

로그 쿼리의 결과를 표시하려면 Loki 데이터 소스를 선택한 다음 LogQL 쿼리를 입력합니다.

로그 쿼리와 LogQL에 대한 자세한 내용은 [Loki 로그 쿼리 문서](https://grafana.com/docs/loki/latest/logql/log_queries/)를 참고하세요.

### 로그 쿼리 예제

로그 쿼리는 레이블로 로그 스트림을 선택하는 스트림 선택기와, 일치하는 줄을 필터링하고 파싱하는 선택적 파이프라인의 두 부분으로 구성됩니다. 레이블 매처를 사용하는 로그의 값으로 바꾸세요.

`payments` 앱의 모든 로그 줄을 반환합니다.

```logql
{app="payments"}
```

`error`라는 단어가 포함된 줄만 유지하고 상태 확인 노이즈를 제거합니다.

```logql
{app="payments"} |= `error` != `healthcheck`
```

정규 표현식으로 줄을 일치시킵니다(예: 모든 4xx 또는 5xx 상태).

```logql
{app="nginx"} |~ `status=(4|5)..`
```

구조화된 로그를 파싱한 다음 추출된 필드로 필터링합니다. 이 예제는 `logfmt` 로그를 파싱하고 500ms보다 느린 요청을 유지합니다.

```logql
{app="payments"} | logfmt | duration > 500ms
```

JSON 로그를 파싱하고 오류 수준 항목만 유지합니다.

```logql
{namespace="prod", app="checkout"} | json | level=`error`
```

**사용 사례: 실패하는 서비스 디버그하기.** 네임스페이스 및 앱 선택기를 파서 및 레이블 필터와 결합하여 인시던트 중에 한 서비스의 오류를 분리합니다.

```logql
{namespace="prod", app="checkout"} |= `error` | logfmt | status >= 500
```

### 로그 컨텍스트 표시하기

Explore에서 **Show context** 버튼을 클릭하여 로그 결과 주변의 컨텍스트를 가져올 수 있습니다. 그런 다음 관심 있는 로그 메시지의 앞뒤에 나온 같은 로그 스트림의 로그를 조사할 수 있습니다.

초기 로그 컨텍스트 쿼리는 선택한 로그 줄의 스트림을 정의하는 모든 레이블로 만들어집니다. 로그 컨텍스트 쿼리 편집기를 사용하여 로그 스트림에서 레이블 필터를 하나 이상 제거하여 검색을 넓힐 수 있습니다. 원래 쿼리에서 파서를 사용했다면 추출된 레이블 필터를 사용하여 검색을 다듬을 수 있습니다.

로그 컨텍스트가 로드하는 시간 구간의 크기도 조정할 수 있으므로, 컨텍스트 보기를 벗어나지 않고 주변 로그의 범위를 넓히거나 좁힐 수 있습니다.

여러 로그 컨텍스트 창을 살펴볼 때 같은 레이블을 반복해서 선택하고 제거하는 일을 줄이기 위해 Grafana는 선택한 레이블을 저장하고 열려 있는 각 컨텍스트 창에 적용합니다. 이를 통해 필터를 다시 적용하지 않고도 다양한 로그 컨텍스트 창을 탐색할 수 있습니다.

필터를 초기화하고 초기 로그 컨텍스트 쿼리를 사용하려면 쿼리 미리 보기 옆의 **Revert to initial query** 버튼을 클릭합니다.

### 실시간 로그 테일링하기

Loki는 [Explore](../../../visualizations/explore/index.md)에서 로그의 실시간 테일링을 지원합니다.

실시간 테일링은 두 개의 웹소켓 연결에 의존합니다. 하나는 브라우저와 Grafana 서버 사이의 연결이고, 다른 하나는 Grafana 서버와 Loki 서버 사이의 연결입니다.

로그 테일링을 시작하려면 Explore 보기의 오른쪽 위 모서리에 있는 **Live** 버튼을 클릭합니다.

[그림: loki_tailing.png](https://grafana.com/static/img/docs/v95/loki_tailing.png)

#### 프록시 예제

리버스 프록시를 사용하는 경우 실시간 테일링을 사용할 수 있도록 적절히 설정하세요.

**브라우저와 Grafana 서버 사이의 프록시에 Apache2 사용하기:**

```
ProxyPassMatch "^/(api/datasources/proxy/\d+/loki/api/v1/tail)" "ws://127.0.0.1:3000/$1"
```

**NGINX 사용하기:**

이 예제는 기본 NGINX 프록시 설정을 제공합니다.
Grafana 서버를 `http://localhost:3000/`에서 사용할 수 있고, Loki 서버가 프록시 없이 로컬에서 실행 중이며, 외부 사이트가 HTTPS를 사용한다고 가정합니다.
Loki도 NGINX 프록시 뒤에서 호스팅한다면 Loki에 대해 다음 설정을 반복하세요.

NGINX 설정의 `http` 섹션에 다음 map 정의를 추가합니다.

```
  map $http_upgrade $connection_upgrade {
    default upgrade;
    '' close;
  }
```

`server` 섹션에 다음 설정을 추가합니다.

```
  location ~ /(api/datasources/proxy/\d+/loki/api/v1/tail) {
      proxy_pass          http://localhost:3000$request_uri;
      proxy_set_header    Host              $host;
      proxy_set_header    X-Real-IP         $remote_addr;
      proxy_set_header    X-Forwarded-for   $proxy_add_x_forwarded_for;
      proxy_set_header    X-Forwarded-Proto "https";
      proxy_set_header    Connection        $connection_upgrade;
      proxy_set_header    Upgrade           $http_upgrade;
  }

  location / {
      proxy_pass          http://localhost:3000/;
      proxy_set_header    Host              $host;
      proxy_set_header    X-Real-IP         $remote_addr;
      proxy_set_header    X-Forwarded-for   $proxy_add_x_forwarded_for;
      proxy_set_header    X-Forwarded-Proto "https";
  }
```

## 메트릭 쿼리 만들기

LogQL을 사용하여 로그에서 메트릭을 만드는 함수로 로그 쿼리를 감쌀 수 있습니다.

메트릭 쿼리에 대한 자세한 내용은 [Loki 메트릭 쿼리 문서](https://grafana.com/docs/loki/latest/logql/metric_queries/)를 참고하세요.

### 메트릭 쿼리 예제

메트릭 쿼리는 로그 쿼리와 `[5m]` 같은 선택적 범위에 `rate`나 `count_over_time` 같은 범위 집계를 적용합니다. 그런 다음 결과를 `sum`이나 `topk` 같은 집계 연산자로 감싸 시리즈를 그룹화하거나 순위를 매길 수 있습니다.

`payments` 앱 전체의 초당 오류 줄 비율을 셉니다.

```logql
sum(rate({app="payments"} |= `error` [5m]))
```

요청 비율을 상태 코드별로 나눕니다.

```logql
sum by (status) (rate({app="nginx"} | logfmt [5m]))
```

지난 1시간 동안 발생한 타임아웃의 수를 셉니다.

```logql
count_over_time({app="payments"} |= `timeout` [1h])
```

라우트별 요청 기간의 95번째 백분위수를 계산합니다. 이 예제는 `logfmt` 로그를 파싱하고 숫자 `duration` 필드를 언래핑합니다.

```logql
quantile_over_time(0.95, {app="payments"} | logfmt | unwrap duration [5m]) by (route)
```

**사용 사례: 로그가 가장 많은 엔드포인트 찾기.** 지난 1시간 동안의 로그 양을 기준으로 상위 10개 요청 경로의 순위를 매깁니다.

```logql
topk(10, sum by (path) (count_over_time({app="nginx"} | logfmt [1h])))
```

## 쿼리 분할

큰 쿼리의 응답성을 유지하기 위해 Grafana는 긴 시간 범위를 다루는 Loki 쿼리를 더 작은 하위 쿼리 여러 개로 자동 분할합니다. Grafana는 하위 쿼리를 실행하고 결과를 병합하며, 쿼리가 점진적으로 진행되므로 부분 결과가 도착하는 대로 볼 수 있습니다. 쿼리 분할은 로그 쿼리와 메트릭 쿼리에 모두 적용되며 설정이 필요하지 않습니다.

## 구조화된 메타데이터

Loki는 인덱싱된 레이블, 파싱된 필드, 구조화된 메타데이터의 세 가지 레이블 유형을 저장합니다. 쿼리 편집기와 로그 세부 정보는 세 유형 모두를 필터링하고 [파생 필드](../configure/index.md#derived-fields)에서 사용할 수 있는 레이블로 취급합니다. 자세한 내용은 [Loki 구조화된 메타데이터 문서](https://grafana.com/docs/loki/latest/get-started/labels/structured-metadata/)를 참고하세요.

## 어노테이션 적용하기

Loki 로그 쿼리를 대시보드 어노테이션의 소스로 사용할 수 있습니다. 자세한 내용은 [Loki 어노테이션](../annotations/index.md)을 참고하세요.
