<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/graphite/template-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Graphite 템플릿 변수

메트릭 쿼리에 서버, 애플리케이션, 센서 이름 같은 세부 정보를 하드코딩하는 대신 변수를 사용할 수 있습니다.
Grafana는 이러한 변수를 대시보드 상단의 드롭다운 선택 상자에 나열하여 대시보드에 표시되는 데이터를 변경할 수 있게 돕습니다.
Grafana는 이러한 변수를 템플릿 변수라고 합니다.

템플릿과 템플릿 변수에 대한 소개는 [템플릿](../../../visualizations/dashboards/variables/index.md) 및 [변수 추가 및 관리하기](../../../visualizations/dashboards/variables/add-template-variables.md) 문서를 참고하세요.

## 쿼리 변수 사용하기

Graphite는 **Query** 변수를 채웁니다. Graphite를 쿼리하는 대시보드에서 **Custom**, **Interval**, **Text box** 같은 다른 변수 유형도 계속 사용할 수 있습니다. 이러한 유형은 Graphite에 쿼리를 보내지 않습니다.

Graphite 쿼리 변수를 만들려면 **Select query type** 드롭다운에서 쿼리 유형을 선택하고 **Query** 필드에 쿼리를 입력합니다. Grafana는 Graphite 변수에 대해 세 가지 쿼리 유형을 지원합니다.

| 쿼리 유형 | 설명 | 예 |
| --------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| **Default Query** | metric-find 쿼리를 실행하고 메트릭 노드를 반환합니다. `tags()`나 `tag_values()`를 사용하면 태그 키와 값을 반환합니다. | `tag_values(apps.*.requests.count, app)` |
| **Value Query** | render 엔드포인트를 통해 쿼리를 실행하고 결과 시리즈의 숫자 값을 반환합니다. | `groupByNode(apps.*.requests.count, 1, 'sum')` |
| **Metric Name Query** | render 엔드포인트를 통해 쿼리를 실행하고 결과의 시리즈 이름을 반환합니다. | `highestAverage(apps.*.requests.count, 5)` |

### 변수 구문 선택하기

Graphite 데이터 소스는 **Query** 필드에서 사용할 수 있는 두 가지 변수 구문을 지원합니다.

[Image: 변수 구문 예제](https://grafana.com/static/img/docs/v2/templated_variable_parameter.png)

Grafana는 쿼리에서 변수를 참조하는 두 가지 방법을 허용합니다.

| **구문** | **예** |
| ------------ | ---------------------------------------- |
| `$varname` | `apps.frontend.$server.requests.count` |
| `${varname}` | `apps.frontend.${server}.requests.count` |

- **단축 구문(`$varname`)**은 단독 경로 세그먼트에 편리하지만, 변수가 다른 문자와 붙어 있으면 작동하지 않습니다(예: `cpu$coreLoad`).
- **전체 구문(`${varname}`)**은 더 유연하며 단어 안에 포함되는 경우를 비롯하여 문자열의 어느 부분에서나 작동합니다.

Graphite 메트릭 경로의 구조에 가장 적합한 형식을 선택하세요.

## 태그 변수 사용하기

Grafana는 Graphite에 대해 태그 기반 변수를 지원하므로, 메트릭 시리즈의 태그 키와 값을 기반으로 드롭다운을 동적으로 채울 수 있습니다. 이렇게 하려면 변수 쿼리에서 Graphite 함수 `tags()`와 `tag_values()`를 사용합니다.

| 쿼리 | 설명 |
| -------------------------------------- | ------------------------------------------------------------------------------------------ |
| `tags()` | Graphite 데이터베이스에 있는 모든 태그 키의 목록을 반환합니다. |
| `tags(server=~backend*)` | 제공된 필터 표현식과 일치하는 시리즈의 태그 키만 반환합니다. |
| `tag_values(server)` | 지정한 태그 키의 모든 값을 반환합니다. |
| `tag_values(server, server=~backend*)` | 주어진 키의 태그 값을 일치하는 시리즈에 나타나는 값으로만 필터링하여 반환합니다. |

여러 필터 표현식을 사용할 수 있으며, 이러한 표현식에는 다른 Grafana 변수를 포함할 수 있습니다. 예를 들면 다음과 같습니다.

```text
tag_values(server, server=~backend*, app=~${apps:regex})
```

이 쿼리는 `server` 태그가 `backend*`와 일치하고 `app` 태그가 다른 변수 `${apps}`의 정규식으로 필터링된 값과 일치하는 시리즈에서 모든 server 태그 값을 반환합니다.

자세한 내용은 [태그용 자동 완성 API에 대한 Graphite 문서](http://graphite.readthedocs.io/en/latest/tags.html#auto-complete-support)를 참고하세요.

**정규식 형식과 등호 물결표 연산자 `=~` 사용하기:**

```text
server=~${servers:regex}
```

이 쿼리는 Grafana에 `servers` 변수의 선택한 값을 정규식으로 형식화하도록 지시합니다(예: 서버 두 개를 선택한 경우 `(server1|server2)`).

자세한 내용은 [고급 변수 형식 옵션](../../../visualizations/dashboards/variables/variable-syntax.md#advanced-variable-format-options)을 참고하세요.

### 여러 표현식으로 필터링하기

태그 쿼리에서 다중 값 변수를 사용할 때는 변수 이름에 `${var:regex}`를 추가하여 정규식 형식을 적용합니다.

```text
tag_values(server, app=~${apps:regex})
```

이 쿼리는 app 태그가 정규식으로 형식화된 `${apps}`의 선택한 값과 일치하는 시리즈만 반환합니다. `=~`는 정규식 연산자입니다.

태그가 아닌 쿼리는 다중 값 변수에 기본 `glob` 형식을 사용합니다.

## 기타 쿼리 변수 사용하기

쿼리를 작성할 때 **Default Query** 유형을 사용하여 동적 메트릭 값을 가져옵니다.

예를 들어 `prod.servers.*` 쿼리는 와일드카드 위치(`*`)에 있는 모든 값으로 변수를 채웁니다.

결과에는 쿼리 경로의 마지막 수준에서 발견된 값만 포함된다는 점에 유의하세요.

쿼리와 일치하는 전체 메트릭 경로를 반환하려면 `expand()` 함수를 사용합니다.

```text
expand(*.servers.*)
```

### 확장된 메트릭 검색 결과와 확장되지 않은 메트릭 검색 결과 비교하기

Grafana에서 Graphite 메트릭을 쿼리할 때 **확장된** 쿼리와 **확장되지 않은** 쿼리 중에서 선택할 수 있습니다.

- **확장된 쿼리**(`expand()` 함수 사용)는 쿼리와 일치하는 **전체 메트릭 경로**를 반환합니다.
- **확장되지 않은 쿼리**는 일치하는 각 메트릭 경로의 **마지막 세그먼트**만 반환하므로, 메트릭 이름의 더 깊은 부분을 기반으로 추출하거나 필터링하는 데 제한이 있습니다.

확장된 쿼리는 정규식을 사용하여 메트릭 경로의 특정 부분을 일치시키거나 추출할 때 특히 유용합니다.

Graphite 데이터베이스에 다음 메트릭이 있다고 가정합니다.

- `prod.servers.001.cpu`
- `prod.servers.002.cpu`
- `test.servers.001.cpu`

다음 표는 확장된 쿼리와 확장되지 않은 쿼리의 차이를 보여 줍니다.

| **확장되지 않은 쿼리** | **결과** | **확장된 쿼리** | **확장된 결과** |
| ---------------------- | -------------- | ------------------------- | ---------------------------------------------------------------------- |
| `*` | `prod`, `test` | `expand(*)` | `prod`, `test` |
| `*.servers` | `servers` | `expand(*.servers)` | `prod.servers`, `test.servers` |
| `test.servers` | `servers` | `expand(test.servers)` | `test.servers` |
| `*.servers.*` | `001`, `002` | `expand(*.servers.*)` | `prod.servers.001`, `prod.servers.002`, `test.servers.001` |
| `test.servers.*` | `001` | `expand(test.servers.*)` | `test.servers.001` |
| `*.servers.*.cpu` | `cpu` | `expand(*.servers.*.cpu)` | `prod.servers.001.cpu`, `prod.servers.002.cpu`, `test.servers.001.cpu` |

!!! note

    확장되지 않은 쿼리는 확장된 쿼리처럼 작동하지만 일치하는 각 메트릭의 마지막 세그먼트만 반환합니다.

Grafana는 쿼리에서 다른 변수를 참조할 수 있는 **중첩 변수**도 지원합니다.

예를 들면 다음과 같습니다.

```text
apps.$app.servers.*
```

이 쿼리는 `$app` 변수의 선택한 값을 사용하여 메트릭 경로를 동적으로 필터링합니다. `$app` 변수에는 하나 이상의 애플리케이션 이름이 포함되며, `servers.*`는 주어진 애플리케이션의 모든 서버와 일치합니다.

### `__searchFilter`로 쿼리 변수 결과 필터링하기

Grafana는 사용자가 변수 드롭다운에 입력하는 내용을 기준으로 쿼리 결과를 동적으로 필터링하는 데 사용할 수 있는 `__searchFilter` 변수를 제공합니다.
드롭다운이 비어 있으면 `__searchFilter`의 기본값은 `*`이며, 이는 가능한 모든 값을 반환한다는 의미입니다. 문자열을 입력하면 Grafana는 `__searchFilter`를 해당 입력으로 바꿉니다.

사용자가 드롭다운 선택 상자에 입력하는 동안 `server`를 검색할 수 있도록 쿼리 필드의 일부로 `__searchFilter`를 사용하려면 다음과 같이 합니다.

쿼리는 다음과 같습니다.

```text
apps.$app.servers.$__searchFilter
```

TagValues는 다음과 같습니다.

```text
tag_values(server, server=~${__searchFilter:regex})
```
