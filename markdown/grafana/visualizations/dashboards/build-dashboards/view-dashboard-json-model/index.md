<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/view-dashboard-json-model/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드 JSON 모델

Grafana 대시보드는 메타데이터, 패널, 변수, 설정을 저장하는 JSON 객체로 표현됩니다.

## 다양한 대시보드 스키마 모델

현재 세 가지 대시보드 JSON 스키마 모델이 있습니다.

- [V2 Resource](#v2-resource-model): 현재 스키마로, 고급 레이아웃과 조건부 렌더링 같은 새 기능을 지원합니다. 대시보드 구성 요소를 선언하는 Kubernetes 규칙에 따라 모든 대시보드 요소를 Kubernetes kind로 모델링합니다.
- [V1 Resource](#v1-resource-model): Classic 대시보드 스키마를 Kubernetes 스타일 리소스 형식으로 만든 것입니다. `spec` 프로퍼티에 스키마의 Classic 모델이 포함됩니다. Grafana v12.2.0과 v13.0.0 사이에서 API 통신의 기본 형식이었으며, 대시보드를 내보내고, 가져오고, 공유하는 데 사용되어 왔습니다.
- [Classic](#classic-model): Grafana v12.2.0 이전에 기본값이던 비 Kubernetes 리소스입니다. [grafana.com/dashboards](https://grafana.com/grafana/dashboards/)의 Grafana 대시보드 모음에서 대시보드를 내보내고, 가져오고, 공유하는 데 널리 사용되어 왔습니다. 이 모델로 만든 대시보드는 이 모델이나 V2를 사용하여 내보낼 수 있습니다.

!!! note

    [코드형 관측 가능성](https://grafana.com/docs/grafana/latest/as-code/)은 두 버전의 JSON 모델 모두에서 동작하지만 버전 2와 완전히 호환됩니다.

## JSON 모델에 접근하고 업데이트하기 {#view-json}

대시보드의 JSON 표현에 접근하려면 다음과 같이 합니다.

1. 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. 도구 모음에서 **Dashboard options** 아이콘을 클릭합니다.
1. 사이드바에서 **View all settings**를 클릭합니다.
1. **JSON Model** 탭으로 이동합니다.
1. JSON 업데이트를 마치면 탭 아래쪽의 **Save changes**를 클릭합니다.
1. **Back**을 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

## V2 Resource 모델

자세한 V2 Resource 모델 스키마는 [Swagger 문서](https://play.grafana.org/swagger?api=dashboard.grafana.app-v2beta1)를 참고하세요.
Grafana Cloud 인스턴스에서도 https://grafana.com/launch/swagger 를 통해 Swagger 스키마 문서에 접근할 수 있습니다.

## V1 Resource 모델

V1 Resource 스키마 모델은 [Classic JSON 모델](#classic-model) 스키마를 Kubernetes 스타일 리소스 형식으로 만듭니다.
스키마의 `spec` 프로퍼티에는 스키마의 Classic 스타일 모델이 포함됩니다.

자세한 V1 Resource 모델 스키마는 [Swagger 문서](https://play.grafana.org/swagger?api=dashboard.grafana.app-v1)를 참고하세요.
Grafana Cloud 인스턴스에서도 https://grafana.com/launch/swagger 를 통해 Swagger 스키마 문서에 접근할 수 있습니다.

다음 코드 조각은 V1 Resource 모델에 포함된 필드를 보여 줍니다.

```json
{
  "apiVersion": "dashboard.grafana.app/v1",
  "kind": "Dashboard",
  "metadata": {
    "name": "isnt5ss",
    "namespace": "stacks-521104",
    "uid": "92674c0e-0360-4bb4-99ab-fb150581376d",
    "resourceVersion": "1764705030717045",
    "generation": 1,
    "creationTimestamp": "2025-12-02T19:50:30Z",
    "labels": {
      "grafana.app/deprecatedInternalID": "1329"
    },
    "annotations": {
      "grafana.app/createdBy": "user:u000000002",
      "grafana.app/folder": "",
      "grafana.app/saved-from-ui": "Grafana Cloud (instant)"
    }
  },
  "spec": {
    "annotations": {
      "list": [
        {
          "builtIn": 1,
          "datasource": {
            "type": "grafana",
            "uid": "-- Grafana --"
          },
          "enable": true,
          "hide": true,
          "iconColor": "rgba(0, 211, 255, 1)",
          "name": "Annotations & Alerts",
          "type": "dashboard"
        }
      ]
    },
    "editable": true,
    "fiscalYearStartMonth": 0,
    "graphTooltip": 0,
    "id": 1329,
    "links": [],
    "panels": [],
    "preload": false,
    "schemaVersion": 42,
    "tags": [],
    "templating": {
      "list": []
    },
    "time": {
      "from": "now-6h",
      "to": "now"
    },
    "timepicker": {},
    "timezone": "Africa/Abidjan",
    "title": "Graphite suggestions",
    "uid": "isnt5ss",
    "version": 1,
    "weekStart": ""
  },
  "status": {}
}
```

## Classic 모델

자체 관리형 Grafana에서 새 대시보드를 만들면 새 대시보드 JSON 객체가 다음 필드로 초기화되었습니다.

!!! note

    다음 JSON에서 id는 null로 표시되며, 이는 대시보드가 저장될 때까지 할당되는 기본값입니다.
    대시보드가 저장되면 `id` 필드에 정수 값이 할당됩니다.

```json
{
  "id": null,
  "uid": "cLV5GDCkz",
  "title": "New dashboard",
  "tags": [],
  "timezone": "browser",
  "editable": true,
  "graphTooltip": 1,
  "panels": [],
  "time": {
    "from": "now-6h",
    "to": "now"
  },
  "timepicker": {
    "refresh_intervals": []
  },
  "templating": {
    "list": []
  },
  "annotations": {
    "list": []
  },
  "refresh": "5s",
  "schemaVersion": 17,
  "version": 0,
  "links": []
}
```

대시보드 JSON의 각 필드와 그 용도는 다음과 같습니다.

| 이름 | 용도 |
| ----------------- | ------------------------------------------------------------------------------------------ |
| **id** | 대시보드의 고유한 숫자 식별자. (데이터베이스가 생성) |
| **uid** | 누구나 생성할 수 있는 고유한 대시보드 식별자. 문자열(8-40) |
| **title** | 대시보드의 현재 제목 |
| **tags** | 대시보드와 연결된 태그, 문자열 배열 |
| **style** | 대시보드의 테마, 즉 `dark` 또는 `light` |
| **timezone** | 대시보드의 시간대, 즉 `utc` 또는 `browser` |
| **editable** | 대시보드를 편집할 수 있는지 여부 |
| **graphTooltip** | 0은 공유 십자선이나 툴팁 없음(기본값), 1은 공유 십자선, 2는 공유 십자선과 공유 툴팁 모두 |
| **time** | 대시보드의 시간 범위, 즉 최근 6시간, 최근 7일 등 |
| **timepicker** | timepicker 메타데이터. 자세한 내용은 [timepicker 절](#timepicker) 참고 |
| **templating** | 템플릿 메타데이터. 자세한 내용은 [templating 절](#templating) 참고 |
| **annotations** | 어노테이션 메타데이터. 추가하는 방법은 [어노테이션](../annotate-visualizations/index.md) 참고 |
| **refresh** | 자동 새로 고침 간격 |
| **schemaVersion** | JSON 스키마의 버전(정수), Grafana 업데이트로 해당 스키마가 변경될 때마다 증가 |
| **version** | 대시보드의 버전(정수), 대시보드가 업데이트될 때마다 증가 |
| **panels** | 패널 배열. 자세한 내용은 아래 참고. |

### Panels

패널은 대시보드의 구성 요소입니다. 패널은 데이터 소스 쿼리, 그래프 유형, 별칭 등으로 구성됩니다. 패널 JSON은 각각 다른 패널을 나타내는 JSON 객체의 배열로 구성됩니다. 대부분의 필드는 모든 패널에 공통이지만 일부 필드는 패널 유형에 따라 다릅니다. 다음은 텍스트 패널의 패널 JSON 예제입니다.

```json
"panels": [
  {
    "type": "text",
    "title": "Panel Title",
    "gridPos": {
      "x": 0,
      "y": 0,
      "w": 12,
      "h": 9
    },
    "id": 4,
    "mode": "markdown",
    "content": "# title"
  }
```

### 패널 크기와 위치

gridPos 프로퍼티는 패널의 크기와 위치를 그리드 좌표로 설명합니다.

- `w` 1-24 (대시보드의 너비는 24개의 열로 나뉨)
- `h` 그리드 높이 단위이며 각 단위는 30픽셀을 나타냅니다.
- `x` x 위치이며 `w`와 같은 단위입니다.
- `y` y 위치이며 `h`와 같은 단위입니다.

그리드에는 음의 중력이 있어 패널 위에 빈 공간이 있으면 패널을 위로 이동합니다.

### timepicker

```json
"timepicker": {
    "collapse": false,
    "enable": true,
    "notice": false,
    "now": true,
    "hidden": false,
    "nowDelay": "",
    "quick_ranges": [
      {
        "display": "Last 6 hours",
        "from": "now-6h",
        "to": "now"
      },
      {
        "display": "Last 7 days",
        "from": "now-7d",
        "to": "now"
      }
    ],
    "refresh_intervals": [
      "5s",
      "10s",
      "30s",
      "1m",
      "5m",
      "15m",
      "30m",
      "1h",
      "2h",
      "1d"
    ],
    "status": "Stable",
    "type": "timepicker"
  }
```

필드의 용도는 다음과 같습니다.

| 이름 | 용도 |
| --------------------- | --------------------------------------------------------- |
| **collapse** | timepicker가 접혀 있는지 여부 |
| **enable** | timepicker가 활성화되어 있는지 여부 |
| **notice**            |                                                           |
| **now**               |                                                           |
| **hidden** | timepicker가 숨겨져 있는지 여부 |
| **nowDelay** | 시간 지연을 입력하여 now 시간을 재정의합니다. 데이터 집계의 알려진 지연을 감안하여 null 값을 피하려면 이 옵션을 사용합니다. |
| **quick_ranges** | 사용자 지정 빠른 범위 |
| **refresh_intervals** | 새로 고침 선택기 드롭다운에서 사용할 수 있는 간격 옵션 |
| **status**            |                                                           |
| **type**              |                                                           |

### templating

`templating` 필드에는 저장된 값과 일부 다른 메타데이터를 가진 템플릿 변수의 배열이 포함됩니다. 예를 들면 다음과 같습니다.

```json
 "templating": {
    "enable": true,
    "list": [
      {
        "allFormat": "wildcard",
        "current": {
          "tags": [],
          "text": "prod",
          "value": "prod"
        },
        "datasource": null,
        "includeAll": true,
        "name": "env",
        "options": [
          {
            "selected": false,
            "text": "All",
            "value": "*"
          },
          {
            "selected": false,
            "text": "stage",
            "value": "stage"
          },
          {
            "selected": false,
            "text": "test",
            "value": "test"
          }
        ],
        "query": "tag_values(cpu.utilization.average,env)",
        "refresh": false,
        "type": "query"
      },
      {
        "allFormat": "wildcard",
        "current": {
          "text": "apache",
          "value": "apache"
        },
        "datasource": null,
        "includeAll": false,
        "multi": false,
        "multiFormat": "glob",
        "name": "app",
        "options": [
          {
            "selected": true,
            "text": "tomcat",
            "value": "tomcat"
          },
          {
            "selected": false,
            "text": "cassandra",
            "value": "cassandra"
          }
        ],
        "query": "tag_values(cpu.utilization.average,app)",
        "refresh": false,
        "regex": "",
        "type": "query"
      }
    ]
  }
```

templating 절에서 위에 언급된 필드의 용도는 다음과 같습니다.

| 이름 | 용도 |
| --------------- | ------------------------------------------------------------------------------------------------------- |
| **enable** | 템플릿 기능이 활성화되어 있는지 여부 |
| **list** | 각각 하나의 템플릿 변수를 나타내는 객체의 배열 |
| **allFormat** | 데이터 소스에서 모든 값을 가져올 때 사용할 형식. 예: `wildcard`, `glob`, `regex`, `pipe` 등 |
| **current** | 대시보드에서 현재 선택된 변수 텍스트/값을 표시 |
| **data source** | 변수의 데이터 소스를 표시 |
| **includeAll** | 모든 값 옵션을 사용할 수 있는지 여부 |
| **multi** | 변수 값 목록에서 여러 값을 선택할 수 있는지 여부 |
| **multiFormat** | 데이터 소스에서 시계열을 가져올 때 사용할 형식 |
| **name** | 변수의 이름 |
| **options** | 대시보드에서 선택할 수 있는 변수 텍스트/값 쌍의 배열 |
| **query** | 변수의 값을 가져오는 데 사용하는 데이터 소스 쿼리 |
| **refresh** | 변수를 새로 고치는 시점을 설정 |
| **regex** | 시리즈 이름이나 메트릭 노드 세그먼트의 일부를 추출 |
| **type** | 변수의 유형, 즉 `custom`, `query` 또는 `interval` |
