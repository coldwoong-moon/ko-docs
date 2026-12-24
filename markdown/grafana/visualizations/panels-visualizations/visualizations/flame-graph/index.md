<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/flame-graph/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 플레임 그래프

플레임 그래프를 사용하면 [프로파일링](https://grafana.com/docs/pyroscope/latest/introduction/what-is-profiling/) 데이터를 시각화할 수 있습니다. 이 시각화를 사용하면 [프로파일](https://grafana.com/docs/pyroscope/latest/view-and-analyze-profile-data/profiling-types/)을 [플레임 그래프](#flame-graph-mode), [상위 테이블](#top-table-mode), [호출 트리](#call-tree-mode)로 표현할 수 있으며, 개별적으로 또는 한 번에 두 개를 나란히 표시할 수 있습니다.

예를 들어 프로그램의 어느 부분이 CPU 시간, 메모리, I/O 작업 같은 리소스를 가장 많이 소비하는지 이해하려는 경우 플레임 그래프를 사용하여 잠재적인 성능 문제가 있는 위치를 시각화하고 분석할 수 있습니다.

[그림: 플레임 그래프와 상위 테이블 모드가 모두 있는 시스템 프로파일의 플레임 그래프 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-flamegraph-dark-v12.0.png)

다음이 필요한 경우 플레임 그래프 시각화를 사용할 수 있습니다.

- 성능 병목을 식별하여 코드 최적화가 필요한 위치를 찾습니다.
- 성능 저하의 근본 원인을 진단합니다.
- 분산 시스템이나 마이크로서비스 아키텍처를 포함한 복잡한 시스템의 동작을 분석합니다.

Grafana Pyroscope가 플레임 그래프를 시각화하는 방식에 대해 더 알아보려면 [플레임 그래프: 성능 데이터 시각화하기](https://grafana.com/docs/pyroscope/latest/view-and-analyze-profile-data/flamegraphs/)를 참고하세요.

## 플레임 그래프 시각화 설정하기

[대시보드](../../../dashboards/build-dashboards/create-dashboard/index.md)를 만든 후 플레임 그래프 시각화를 설정하는 방법은 다음 동영상을 참고하세요.

[동영상](https://www.youtube.com/watch?v=VEvK0JkPlOY)

[Grafana Play: 플레임 그래프](https://play.grafana.org/d/cdl34qv4zzg8wa/)

## 지원되는 데이터 형식

플레임 그래프를 렌더링하려면 데이터 프레임 데이터를 *중첩 집합 모델*을 사용하여 형식화해야 합니다.

중첩 집합 모델은 플레임 그래프의 각 항목이 정수 값인 중첩 수준, 메타데이터, 데이터 프레임에서의 순서로 인코딩되도록 합니다. 즉, 항목의 순서가 중요하며 정확해야 합니다. 순서는 플레임 그래프에 있는 항목의 깊이 우선 순회이며, 이를 통해 자식 배열처럼 데이터 프레임에 가변 길이 값을 넣지 않고도 그래프를 재구성할 수 있습니다.

필수 필드는 다음과 같습니다.

| 필드 이름 | 유형 | 설명 |
| ---------- | -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| level | number | 항목의 중첩 수준으로, 이 항목과 플레임 그래프의 최상위 항목 사이에 있는 항목의 수를 나타냅니다. |
| value | number | 항목의 절댓값 또는 누적 값입니다. 그래프에서 항목의 너비로 변환됩니다. |
| label | string 또는 enum | 특정 항목에 표시할 레이블입니다. |
| self | number | 자체 값으로, 보통 항목의 누적 값에서 직계 자식의 누적 값 합계를 뺀 값입니다. |

차이(diff) 프로파일에는 선택적인 `valueRight`와 `selfRight` 필드도 포함될 수 있습니다. 이 필드가 있으면 툴팁과 상위 테이블에 기준 값, 비교 값, 차이 값이 표시됩니다.

### 예제

다음 테이블은 플레임 그래프 시각화에 필요한 데이터 유형과 형식의 예입니다.

| level | value | self | label |
| ----- | -------- | ------ | ----------------------------------------- |
| 0 | 16.5 Bil | 16.5 K | total |
| 1 | 4.10 Bil | 4.10 k | test/pkg/agent.(\*Target).start.func1 |
| 2 | 4.10 Bil | 4.10 K | test/pkg/agent.(\*Target).start.func1 |
| 3 | 3.67 Bil | 3.67 K | test/pkg/distributor.(\*Distributor).Push |
| 4 | 1.13 Bil | 1.13 K | compress/gzip.(\*Writer).Write |
| 5 | 1.06 Bil | 1.06 K | compress/flat.(\*compressor).write |

## 플레임 그래프 모드

플레임 그래프는 프로파일링 데이터의 계층적 특성을 활용합니다. 데이터를 압축하여 CPU 시간, 할당된 객체, 메모리를 측정할 때의 공간 같은 시스템 리소스를 어느 코드 경로가 가장 많이 소비하는지 쉽게 볼 수 있는 형식으로 만듭니다. 플레임 그래프의 각 블록은 스택의 함수 호출을 나타내고 너비는 값을 나타냅니다.

회색으로 표시된 구간은 상대적으로 작은 값을 나타내는 함수 집합이며 성능상의 이유로 한 구간으로 함께 접혀 있습니다.

[그림: 플레임 그래프 모드인 시스템 프로파일의 플레임 그래프 시각화](https://grafana.com/static/img/docs/flame-graph-panel/flame-graph-mode-dark.png)

특정 함수 위로 마우스를 가져가면 함수의 값, 전체 값에 대한 백분율, 해당 함수가 있는 샘플 수 같은 추가 데이터를 보여 주는 툴팁을 볼 수 있습니다.

[그림: 호버 툴팁이 있는 플레임 그래프 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-flamegraph-tooltip-v11.6.png)

### 메뉴 작업

함수를 클릭하면 추가 작업이 있는 드롭다운 메뉴를 표시할 수 있습니다.

- [Focus block](#focus-block)
- [Copy function name](#copy-function-name)
- [Sandwich view](#sandwich-view)
- [Grouping](#grouping)

[그림: 드롭다운 작업이 있는 플레임 그래프 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-flamegraph-menu-v12.0.png)

#### Focus block

**Focus block**을 클릭하면 블록, 즉 함수가 플레임 그래프 너비의 100%로 설정되고, 모든 자식 함수는 부모 함수의 너비에 상대적으로 업데이트된 너비로 표시됩니다. 이렇게 하면 플레임 그래프의 더 작은 부분을 자세히 살펴보기가 더 쉬워집니다.

[그림: Focus block 작업을 선택한 플레임 그래프 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-flamegraph-focus-v11.6.png)

#### Copy function name

**Copy function name**을 클릭하면 블록이 나타내는 함수의 전체 이름이 복사됩니다.

#### Sandwich view

샌드위치 보기를 사용하면 클릭한 함수의 맥락을 볼 수 있습니다. 함수의 모든 호출자는 위쪽에, 모든 피호출자는 아래쪽에 표시됩니다. 이 보기는 함수의 집계된 맥락을 보여 주므로, 함수가 플레임 그래프의 여러 위치에 있으면 모든 맥락이 샌드위치 보기에 집계되어 표시됩니다.

[그림: Sandwich view를 선택한 플레임 그래프 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-flamegraph-sandwich-v11.6.png)

#### Grouping

메뉴의 **Grouping** 섹션에서 다음 옵션을 사용하면 함수 그룹을 펼치고 접을 수 있습니다.

- **Expand group** - 클릭한 그룹화된 함수를 펼칩니다. 플레임 그래프에서 자동으로 그룹화된 함수를 클릭하면 표시됩니다.
- **Expand all groups** - 플레임 그래프에서 그룹화된 모든 함수를 펼칩니다. 그래프를 클릭하면 항상 표시됩니다.
- **Collapse group** - 클릭한 펼쳐진 함수를 접습니다. 플레임 그래프에서 직접 펼친 함수를 클릭하면 표시됩니다.
- **Collapse all groups** - 플레임 그래프에서 펼쳐진 모든 함수를 접습니다. 그래프를 클릭할 때 펼쳐진 함수가 있으면 표시됩니다.

### 상태 표시줄

상태 표시줄은 플레임 그래프에 대한 메타데이터와, 그래프의 어느 부분에 초점이 맞춰져 있는지 또는 어떤 함수가 샌드위치 보기에 표시되는지처럼 현재 적용된 수정 사항을 보여 줍니다. 해당 수정 사항을 제거하려면 상태 표시줄 알약 모양의 **X**를 클릭합니다.

[그림: 플레임 그래프 시각화의 상태 표시줄](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-flamegraph-status-v11.6.png)

## 상위 테이블 모드

상위 테이블은 프로파일의 함수를 테이블 형식으로 보여 줍니다. 테이블에는 **Symbol**, **Self**, **Total**의 세 열이 있습니다. 테이블은 기본적으로 자체 시간순으로 정렬되지만 열 헤더를 클릭하여 총 시간이나 심볼 이름으로 다시 정렬할 수 있습니다. 함수가 프로파일의 여러 위치에 나타나면 각 행은 해당 함수의 집계된 값을 나타냅니다.

[그림: 테이블 보기](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-flamegraph-toptable-v12.0.png)

각 행의 가장 왼쪽에는 작업 버튼도 있습니다. 첫 번째 버튼은 함수 이름을 검색하고 두 번째 버튼은 함수의 샌드위치 보기를 표시합니다.

## 호출 트리 모드

호출 트리는 프로파일의 호출 계층 구조를 펼칠 수 있는 트리로 보여 줍니다. 각 행은 함수를 나타내며 **Self**와 **Total** 값이 있습니다. **Self**는 함수 자체에서 소비된 리소스이고, **Total**은 함수와 함수가 호출하는 모든 것에서 소비된 리소스입니다.

[그림: 도구 모음과, 플레임 그래프 옆의 호출 트리 보기를 보여 주는 플레임 그래프 시각화](https://grafana.com/media/docs/pyroscope/screenshot-flamegraph-call-tree.png)

트리를 탐색하려면 행의 펼치기 아이콘을 클릭하여 자식 함수를 표시하고, 다시 클릭하여 접습니다. 가지를 펼치면 부모 함수에서 그 함수가 호출하는 함수까지 단일 호출 경로를 따라갈 수 있습니다.

플레임 그래프의 블록 너비나 상위 테이블의 집계된 행을 훑어보는 대신 호출 계층 구조를 한 번에 한 경로씩 직접 읽고 싶을 때 호출 트리를 사용합니다. 호출 계층 구조에서 함수에 도달하는 과정을 추적하려는 경우 [샌드위치 보기](#sandwich-view)의 호출자 쪽을 대신하기에 좋습니다.

## 도구 모음

다음 테이블은 도구 모음의 기능을 나열합니다.

| 옵션 | 설명 |
| ------ | ----------- |
| [Search](#search) | 검색 필드를 사용하여 특정 이름의 함수를 찾습니다. 검색과 일치하는 플레임 그래프의 모든 함수는 색이 유지되고 나머지 함수는 회색으로 나타납니다. |
| Reset | 초점 블록이나 샌드위치 보기에서 플레임 그래프를 원래 상태로 되돌립니다. 초기화 아이콘은 플레임 그래프가 이 두 상태 중 하나일 때만 표시됩니다. |
| [Change color scheme](#change-color-scheme) | 같은 패키지의 함수를 시각적으로 묶기 위해 **By value**와 **By package name** 사이를 전환합니다. |
| Grouping | 모든 그룹을 펼치거나 접어 함수의 모든 인스턴스를 표시하거나 함수를 그룹화하여 표시합니다. |
| Text align | 함수 이름이 블록에 들어가지 않을 때 더 중요한 부분을 표시할 수 있도록 텍스트를 왼쪽이나 오른쪽으로 정렬합니다. |
| Visualization picker | **Single** 보기와 **Split** 보기 사이를 전환합니다. **Single** 보기에서는 하나의 창에 **Top table**, **Flame graph**, **Call tree** 중 하나가 표시됩니다. **Split** 보기에서는 두 창이 나란히 나타나며, 각 창에 **Top table**, **Flame graph**, **Call tree**를 독립적으로 표시할 수 있습니다. |

### Search

검색 필드를 사용하여 특정 이름의 함수를 찾을 수 있습니다. 검색과 일치하는 플레임 그래프의 모든 함수는 색이 유지되고 나머지 함수는 회색으로 표시됩니다.

[그림: 플레임 그래프 시각화에서 함수 이름 검색하기](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-flamegraph-search-v12.0.png)

### Change color scheme

같은 패키지의 함수를 시각적으로 묶기 위해 **By value**와 **By package name** 사이를 전환할 수 있습니다.

[그림: 다른 색 구성표](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-flamegraph-color-v11.6.png)

## 설정 옵션

다음 절에서는 이 시각화의 패널 편집기 창에서 사용할 수 있는 설정 옵션을 설명합니다. 이러한 옵션은 가능한 한 Grafana에 나타나는 순서대로 나열되어 있습니다.

### Panel options

패널 편집기 창의 **Panel options** 섹션에서 패널 제목, 설명, 표시/숨기기 규칙 같은 옵션을 설정합니다.
더 알아보려면 [패널 옵션 설정하기](../../configure-panel-options/index.md)를 참고하세요.

| 옵션 | 설명 |
| ---------------------- | ------------------------------------------------------------------------------------- |
| Title | 이 필드에 입력한 텍스트는 패널 편집기와 대시보드에서 패널 상단에 나타납니다. [정의한 변수](../../../dashboards/variables/index.md)나 [내장 변수](../../../dashboards/variables/built-in-variables.md)를 사용할 수 있습니다. |
| Description | 패널의 용도 같은 중요한 정보를 사용자와 공유하기 위해 패널에 설명을 추가합니다. 이 필드에 입력한 텍스트는 패널의 왼쪽 위 모서리에 있는 툴팁에 나타납니다. 반대로 **Use as subtitle** 스위치를 켜면 설명이 패널 제목 바로 아래에 표시됩니다. [정의한 변수](../../../dashboards/variables/index.md)나 대시보드 범위의 [내장 변수](../../../dashboards/variables/built-in-variables.md)(예: `$__from`, `$__to`, `$__dashboard`, `$__org`, `$__user`)를 사용할 수 있습니다. 쿼리 범위의 전역 변수(예: `$__interval`, `$__interval_ms`)는 이 필드에서 사용할 수 없습니다. |
| Transparent background | 이 스위치를 켜고 꺼서 패널의 배경색을 대시보드와 같게 할지 여부를 제어합니다. |
| Panel links | 다른 대시보드, 패널, 외부 웹사이트로 가는 바로 가기를 만들려면 [패널에 링크](../../../dashboards/build-dashboards/manage-dashboard-links/index.md#panel-links)를 추가합니다. 패널 제목 옆의 아이콘을 클릭하여 패널 링크에 접근합니다. |
| Repeat options | 선택한 변수의 각 값에 대해 패널을 반복할지 여부를 설정합니다. |
| Show/hide rules | 다양한 규칙에 따라 패널을 표시하거나 숨길지 여부를 설정합니다. |

### Standard options

패널 편집기 창의 **Standard options**를 사용하면 시각화에서 필드 데이터가 표시되는 방식을 변경할 수 있습니다. 표준 옵션을 설정하면 변경 사항이 모든 필드나 시리즈에 적용됩니다. 필드 표시를 더 세밀하게 제어하려면 [필드 재정의 설정하기](../../configure-overrides/index.md)를 참고하세요.

다음 표준 옵션을 맞춤 설정할 수 있습니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Unit | 이 옵션을 사용하면 필드가 사용할 단위를 선택할 수 있습니다. 단위 옵션과 사용자 지정 단위 만들기에 대한 자세한 내용은 [단위 설정 문서](../../configure-standard-options/index.md#unit)를 참고하세요. |
| Decimals | Grafana가 렌더링된 값에 포함하는 소수 자릿수를 지정합니다. |

### Field overrides

재정의를 사용하면 특정 필드나 시리즈의 시각화 설정을 맞춤 설정할 수 있습니다. 재정의 규칙을 추가하면 특정 필드 집합을 대상으로 하며 해당 필드가 표시되는 방식에 대한 여러 옵션을 정의할 수 있습니다.

다음 재정의 옵션 중에서 선택합니다.

| 옵션 | 설명 |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Fields with name | 사용할 수 있는 모든 필드의 목록에서 필드를 선택합니다. |
| Field with name matching regex | 정규 표현식으로 재정의할 필드를 지정합니다. |
| Fields with type | 문자열, 숫자, 시간 같은 유형으로 필드를 선택합니다. |
| Fields returned by query | A, B, C 같은 특정 쿼리가 반환한 모든 필드를 선택합니다. |
| Fields with values | **Min**, **Max**, **Count**, **Total** 같은 정의된 리듀서 조건이 반환한 모든 필드를 선택합니다. |

더 알아보려면 [필드 재정의 설정하기](../../configure-overrides/index.md)를 참고하세요.

## 자주 묻는 질문

### 플레임 그래프에서 무엇을 알 수 있나요?

플레임 그래프는 애플리케이션이 실행 중에 시간을 쓰거나 리소스를 소비하는 방식을 이해하는 데 도움이 됩니다.
호출 계층 구조와 각 함수의 상대적 비용을 시각화하여 애플리케이션의 어느 부분이 전체 리소스 사용량에 가장 크게 기여하는지 식별하고 함수들이 서로 어떻게 관련되는지 탐색할 수 있습니다.

### 플레임 그래프는 어떻게 읽나요?

플레임 그래프는 프로파일링 중에 수집된 함수 호출의 계층 구조를 나타냅니다.
각 블록은 함수를 나타내고, 그래프에서의 위치는 호출 스택에서 함수가 나타나는 위치를 보여 줍니다.
블록의 너비는 해당 함수에서 소비된 시간이나 리소스의 양을 나타내므로, 더 넓은 블록은 성능 병목을 식별하기 위한 좋은 출발점입니다.
함수를 클릭하여 호출 계층 구조를 살펴보거나, Sandwich view를 사용하여 호출자와 피호출자를 살펴보거나, Call tree로 전환하여 호출 계층 구조를 한 번에 한 경로씩 펼치거나, Top table로 전환하여 집계된 프로파일링 데이터를 테이블 형식으로 볼 수 있습니다.

### 플레임 그래프는 성능 병목을 식별하는 데 어떻게 도움이 되나요?

플레임 그래프는 호출 스택에서 각 함수의 상대적 비용을 보여 주어 성능 병목을 더 쉽게 발견할 수 있게 합니다.
더 넓은 블록은 더 많은 시간이나 리소스를 소비하는 함수를 나타내므로, 비용이 큰 함수를 빠르게 식별한 다음 호출자와 피호출자를 자세히 살펴보며 최적화 노력이 가장 큰 효과를 낼 위치를 파악할 수 있습니다.
