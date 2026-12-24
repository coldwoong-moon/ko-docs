<!-- 원문: https://grafana.com/docs/grafana/latest/datasources/pyroscope/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 프로파일 데이터 쿼리하기

오픈 소스 Grafana Profiles Drilldown 앱이나 내장 Pyroscope 데이터 소스 쿼리 편집기를 사용하여 프로파일 데이터를 쿼리할 수 있습니다.

- Profiles Drilldown은 조사를 돕는 정형화된 워크플로로 프로파일링 데이터를 검사하는 쿼리 없는 경험을 제공합니다.
- 데이터 소스 쿼리 편집기는 데이터 탐색을 완전히 제어할 수 있게 하며, 숙련된 사용자에게 권장됩니다.

또한 Grafana 대시보드에 플레임 그래프 패널을 포함할 수 있습니다.
자세한 내용은 [플레임 그래프 패널](../../../visualizations/panels-visualizations/visualizations/flame-graph/index.md) 문서를 참고하세요.

## Profiles Drilldown

[Grafana Profiles Drilldown](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/profiles/)은 오픈 소스 연속 프로파일링 플랫폼인 Pyroscope와 원활하게 통합되도록 설계된 네이티브 Grafana 애플리케이션으로, 프로파일링 데이터를 찾아보고 분석하기 위한 매끄러운 쿼리 없는 경험을 제공합니다.

Grafana Cloud나 자체 Grafana 인스턴스에서 Profiles Drilldown을 사용할 수 있습니다.
자세한 내용은 [Profiles Drilldown에 접근하거나 설치하기](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/profiles/access/)를 참고하세요.

[Image: Profiles Drilldown 홈 화면](https://grafana.com/media/docs/explore-profiles/explore-profiles-homescreen-v0.1.17.png)

### 사용 사례

프로파일링 데이터를 보고, 분석하고, 비교하는 여러 가지 모드가 있습니다.

주요 사용 사례는 다음과 같습니다.

- 사전 대응: 애플리케이션의 비용 절감, 지연 시간 문제 해결, 메모리 사용량 최적화
- 사후 대응: 줄 수준의 정확도로 인시던트 해결, 진행 중인 지연 시간/메모리 문제 디버깅

Profiles Drilldown은 사전 대응과 사후 대응 사용 사례를 특별히 지원하는 직관적인 인터페이스를 제공합니다.
모든 서비스와 그 작동 상태를 전체적으로 볼 수 있을 뿐만 아니라, 더 집중적인 근본 원인 분석을 위해 드릴다운할 수도 있습니다.

Profiles Drilldown은 프로파일을 분석하고 로그, 메트릭, 추적 같은 다른 전통적인 신호로는 얻을 수 없는 인사이트를 얻을 수 있는 편리한 플랫폼을 제공합니다.

[동영상](https://www.youtube.com/watch?v=x9aPw_CbIQc)

[Grafana Play: Grafana Play 사이트](https://play.grafana.org/a/grafana-pyroscope-app/profiles-explorer)

## Pyroscope 쿼리 편집기

Pyroscope 데이터 소스 쿼리 편집기에서는 프로파일 유형 선택기, 레이블 선택기, 접을 수 있는 옵션을 사용할 수 있습니다.

Profiles Drilldown과 마찬가지로 쿼리 편집기도 데이터를 시각화하는 플레임 그래프를 제공합니다.

[Image: 쿼리 편집기](https://grafana.com/media/docs/pyroscope/query-editor/query-editor.png)

쿼리 편집기에 접근하려면 다음을 수행합니다.

1. Grafana 또는 Grafana Cloud에 로그인합니다.
1. Pyroscope 데이터 소스를 선택합니다.
1. 메뉴에서 **Explore**를 선택합니다.

1. 드롭다운 메뉴에서 프로파일 유형을 선택합니다.

    [Image: 프로파일 선택기](https://grafana.com/media/docs/pyroscope/query-editor/select-profile.png)

1. 레이블 선택기 입력란을 사용하여 레이블로 필터링합니다. Pyroscope는 레이블을 필터링하는 데 Prometheus와 비슷한 구문을 사용합니다.
    사용 가능한 연산자와 구문은 [레이블 선택기 구문](#label-selector-syntax)을 참고하세요.

    레이블로 필터링하지 않고 모든 프로파일을 쿼리하기 위해 레이블 선택기를 비워 둘 수 있지만, 쿼리가 유효하려면 프로파일 유형이나 앱을 선택해야 합니다.

    쿼리가 실행될 때 프로파일 유형이나 앱이 선택되어 있지 않으면 Grafana는 데이터를 표시하지 않습니다.

    [Image: 레이블 선택기](https://grafana.com/media/docs/pyroscope/query-editor/labels-selector.png)

1. **Options** 섹션을 펼쳐 사용 가능한 쿼리 옵션을 봅니다.
    [Image: Options 섹션](https://grafana.com/media/docs/pyroscope/query-editor/options-section.png)

### 레이블 선택기 구문

레이블 선택기는 Prometheus와 비슷한 구문을 사용합니다. 하나 이상의 레이블 매처를 쉼표로 구분하여 중괄호로 감쌉니다. 각 매처는 레이블 이름, 연산자, 큰따옴표로 묶은 값을 결합합니다.

레이블 선택기는 다음 연산자를 지원합니다.

| 연산자 | 설명 |
| -------- | ------------------------------------------------------- |
| `=` | 값과 정확히 일치하는 레이블을 선택합니다. |
| `!=` | 값과 일치하지 않는 레이블을 선택합니다. |
| `=~` | 정규식과 일치하는 레이블을 선택합니다. |
| `!~` | 정규식과 일치하지 않는 레이블을 선택합니다. |

다음 예제는 일반적인 레이블 선택기를 보여 줍니다.

```
{service_name="my-service"}
{service_name="my-service", namespace="production"}
{service_name=~"cart.*"}
{service_name="checkout", namespace!="staging"}
```

레이블로 필터링하지 않고 선택한 프로파일 유형의 모든 프로파일을 쿼리하려면 레이블 선택기를 비워 두거나 `{}`로 설정합니다.

### 쿼리 옵션

**Options** 섹션은 다음 설정을 제공합니다.

| 옵션 | 설명 |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Query Type** | 쿼리가 반환하는 데이터 유형을 설정합니다. 플레임 그래프 데이터는 **Profile**, 시계열 데이터는 **Metric**, 둘 다는 **Both**입니다. **Both**는 Explore에서만 선택할 수 있습니다. 대시보드의 패널은 하나의 시각화만 허용합니다. |
| **Group by** | 하나 이상의 레이블로 메트릭 데이터를 그룹화합니다. **Group by** 레이블이 없으면 메트릭 데이터는 모든 레이블에 걸쳐 단일 시계열로 집계됩니다. **Group by**는 메트릭 데이터에만 적용되며 프로파일 결과를 변경하지 않습니다. |
| **Limit** | **Group by**가 설정된 경우 반환되는 최대 시계열 수를 설정합니다. 반환되는 시리즈는 항상 해당 기간의 총 집계 데이터 값을 기준으로 내림차순으로 정렬됩니다. 프로파일 쿼리에는 적용되지 않습니다. |
| **Span ID** | 프로파일을 검색할 스팬 ID를 설정하여 특정 트레이스 스팬과 연결된 프로파일을 볼 수 있게 합니다. 이 옵션은 트레이스에서 프로파일로 기능을 지원합니다(예: `64f170a95f537095`). |
| **Max Nodes** | 플레임 그래프에 렌더링되는 최대 노드 수를 설정합니다. 값이 낮을수록 작은 노드를 집계하여 큰 프로파일의 성능이 개선됩니다. 필드의 자리 표시자에는 기본값인 `16384`가 표시됩니다. |
| **Annotations** | 시계열 결과에 샘플링 및 스로틀링 이벤트 같은 프로파일링 어노테이션을 포함합니다. 이러한 어노테이션을 사용하여 Pyroscope가 서비스의 수집을 줄이거나 제한한 시점을 식별합니다. |

프로파일 데이터를 반환할 쿼리 유형을 선택합니다. 데이터는 [플레임 그래프](../../../visualizations/panels-visualizations/visualizations/flame-graph/index.md)로 표시되거나, 메트릭 데이터가 그래프로 시각화되거나, 둘 다로 표시됩니다.

**Group by**를 사용하면 지정한 레이블로 메트릭 데이터를 그룹화할 수 있습니다.
여러 레이블을 사용하여 그룹화할 수 있습니다.

**Group by**와 함께 **Limit** 입력란에 양수를 설정하여 데이터 소스가 반환하는 최대 시계열 수를 제한할 수 있습니다.

#### 이그젬플러

**Options** 섹션의 **Exemplars** 토글은 개별 프로파일 샘플을 메트릭 그래프의 포인트에 연결하므로, 시계열의 급증 지점에서 이를 생성한 특정 프로파일로 바로 이동할 수 있습니다.

#### 히트맵

`profilesHeatmap` 기능이 활성화되면 **Options** 섹션에 **Heatmap** 토글이 나타납니다.
히트맵은 시간에 따른 프로파일 샘플의 분포를 시각화하여 많은 프로파일에 걸친 패턴과 이상값을 찾는 데 도움을 줍니다.

**Heatmap**을 활성화한 경우 **Heatmap Type** 옵션을 사용하여 샘플이 집계되는 방식을 선택합니다.

- **Individual**: 개별 프로파일 샘플을 표시합니다.
- **Span**: 트레이스에서 프로파일로 기능과 함께 사용할 수 있도록 스팬 지속 시간별로 샘플을 집계합니다.

!!! note

    `profilesHeatmap` 기능은 실험적입니다. 실험적 기능은 변경될 수 있으며 향후 릴리스에서 제거될 수 있습니다. `profilesHeatmap` 기능 토글을 사용하여 활성화합니다.

#### UTF-8 레이블 이름

`pyroscopeUTF8LabelNames` 기능이 활성화되면 레이블 선택기가 UTF-8 레이블 이름을 지원합니다.
점 같은 문자가 포함된 레이블 이름은 큰따옴표로 묶습니다(예: `{"k8s.namespace"="production"}`).

`pyroscopeUTF8LabelNames` 기능은 공개 미리 보기 상태이며 기본적으로 활성화되어 있습니다.

### 쿼리 예제

다음 예제는 쿼리 편집기에서 쿼리를 작성하는 일반적인 방법을 보여 줍니다. 각 예제에는 선택할 프로파일 유형과 입력할 레이블 선택기가 나와 있습니다.

**서비스의 높은 CPU 사용량 조사하기:**

`process_cpu:cpu:nanoseconds:cpu:nanoseconds` 프로파일 유형을 선택하고 영향을 받은 서비스로 필터링합니다.

```
{service_name="checkout"}
```

Explore에서 **Query Type**을 **Both**로 설정하여 CPU 사용량 시계열과 함께 CPU 플레임 그래프를 봅니다.

**환경 간 메모리 할당 비교하기:**

`memory:alloc_space:bytes:space:bytes` 프로파일 유형을 선택하고, **Query Type**을 **Metric**으로 설정하고, **Group by**를 `namespace`로 설정합니다.

```
{service_name="cart"}
```

메트릭 그래프에는 네임스페이스마다 별도의 시계열이 표시되므로 `production`과 `staging` 같은 환경 간의 할당 동작을 비교할 수 있습니다.

**고루틴 증가 분석하기:**

`goroutine:goroutine:count:goroutine:count` 프로파일 유형을 선택하여 고루틴 수와 고루틴이 생성되는 위치를 검사합니다.

```
{service_name=~"api.*"}
```

**특정 트레이스 스팬의 프로파일 보기:**

프로파일 유형을 선택하고, **Query Type**을 **Profile**로 설정하고, **Span ID** 필드에 스팬 ID를 입력합니다(예: `64f170a95f537095`). 그러면 플레임 그래프에 해당 스팬과 연결된 프로파일 데이터만 표시됩니다. 이 예제는 [트레이스에서 프로파일로](../configure-traces-to-profiles/index.md) 기능을 지원합니다.

### 프로파일 쿼리 결과

프로파일은 플레임 그래프로 시각화할 수 있습니다.
이 시각화와 기능에 대해 알아보려면 [플레임 그래프 문서](../../../visualizations/panels-visualizations/visualizations/flame-graph/index.md)를 참고하세요.

[Image: 플레임 그래프](https://grafana.com/media/docs/pyroscope/query-editor/flame-graph.png)

Pyroscope는 선택한 시간 범위에 걸쳐 집계된 프로파일을 반환합니다.
플레임 그래프의 절댓값은 시간 범위가 커질수록 커지지만 상대적인 값은 의미를 유지합니다.
시간 범위를 확대하면 단일 스크레이프 간격 수준까지 더 세밀한 프로파일을 얻을 수 있습니다.

### 메트릭 쿼리 결과

메트릭 결과는 선택한 프로파일 유형의 시간에 따른 집계 합계 값을 나타냅니다.

[Image: 메트릭 그래프](https://grafana.com/media/docs/pyroscope/query-editor/metric-graph.png)

이를 통해 스크레이프한 프로파일 값의 급증을 빠르게 확인하고 특정 시간 범위로 확대할 수 있습니다.

## 다음 단계

- [템플릿 변수 사용하기](../template-variables/index.md)
- [Pyroscope 데이터 소스 문제 해결하기](../troubleshooting/index.md)
