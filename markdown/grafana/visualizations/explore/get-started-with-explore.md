<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/explore/get-started-with-explore/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Explore 시작하기

Explore는 Grafana에서 데이터를 쿼리, 분석, 집계하는 관문입니다. 시각화를 만들고 데이터를 분석하기 위한 쿼리나 쿼리 집합이 제대로 동작할 때까지 시각적으로 탐색하고 반복할 수 있습니다. 데이터 소스가 그래프와 테이블 데이터를 지원하면 Explore가 결과를 두 형식으로 모두 표시할 수 있으므로 대시보드를 만들 필요가 없습니다. 이를 통해 빠르고 상세한 실시간 데이터 분석이 쉬워집니다.

Explore로 다음을 할 수 있습니다.

- 대시보드에 통합할 시각화 만들기.
- 혼합 데이터 소스를 사용하여 쿼리 만들기.
- 단일 인터페이스에서 여러 쿼리 만들기.
- 다양한 데이터 소스에 걸쳐 데이터의 형태 이해하기.
- 실시간 데이터 탐색과 분석 수행하기.

주요 기능은 다음과 같습니다.

- 쿼리를 만들고 반복하기 위한, 특정 데이터 소스에 기반한 쿼리 편집기.
- 쿼리를 추적하고 유지하기 위한 [쿼리 기록](query-management.md).
- 쿼리 성능 문제 해결을 돕는 [쿼리 검사기](explore-inspector.md).

Explore 사용을 시작하려면 다음 동영상을 시청하세요.

[동영상](https://www.youtube.com/watch?v=1q3YzX2DDM4)

샘플 데이터로 Explore를 사용해 보려면 Grafana Play에서 엽니다.

[Grafana Play: Explore](https://play.grafana.org/explore)

## 시작하기 전에

Explore에 접근하려면 `editor` 또는 `administrator` 기본 역할이나 `data sources explore` 역할이 있어야 합니다. 각 역할이 접근할 수 있는 항목에 대한 자세한 내용은 [역할과 권한](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/)을 참고하세요.

역할 기반 권한으로 Explore를 관리하는 방법을 이해하려면 Grafana Enterprise의 [역할 기반 접근 제어(RBAC)](https://grafana.com/docs/grafana/latest/administration/roles-and-permissions/access-control/)를 참고하세요.

## Explore 요소

Explore는 도구 모음, 개요, 쿼리 편집기, 여러 쿼리를 추가하는 기능, 쿼리 기록, 쿼리 검사기로 구성됩니다.

### 콘텐츠 개요

콘텐츠 개요는 Explore에서 만드는 쿼리와 시각화를 추적하는 측면 탐색 막대입니다.
개요는 쿼리와 시각화 사이를 빠르게 이동하는 데 도움이 됩니다.
분할 보기에서도 동작하며 창마다 별도의 개요가 생성됩니다.

콘텐츠 개요를 열려면 Explore 화면의 왼쪽 위 모서리에서 Outline 버튼을 클릭합니다.

그런 다음 콘텐츠 개요에서 패널 아이콘을 클릭하여 해당 패널로 이동할 수 있습니다.

### 도구 모음

도구 모음은 자주 사용하는 도구와 설정에 빠르게 접근할 수 있게 합니다.

- **Data source picker** - 드롭다운 메뉴에서 데이터 소스를 선택하거나 절대 시간을 사용합니다.
- **Split** - 클릭하여 시각화를 나란히 비교합니다. 자세한 내용은 [분할 및 비교](#split-and-compare)를 참고하세요.
- **Add** - 클릭하여 탐색 내용을 대시보드나 노트북에 추가합니다. 이를 사용하여 인시던트 선언, 예측 만들기, 이상값 감지, 조사 실행도 할 수 있습니다. 탐색 내용을 노트북에 추가하는 방법에 대한 자세한 내용은 [Explore에서 쿼리 추가하기](https://grafana.com/docs/grafana/latest/visualizations/notebooks/#add-a-query-from-explore)를 참고하세요.
- **Time picker** - 시간 선택기에서 시간 범위를 선택합니다. 절대 시간 범위를 입력할 수도 있습니다. 자세한 내용은 [시간 선택기](#time-picker)를 참고하세요.
- **Run query** - 클릭하여 쿼리를 실행합니다.

#### 시간 선택기 {#time-picker}

시간 선택기를 사용하여 쿼리의 시간 범위를 선택합니다. 기본값은 **last hour**입니다. 드롭다운에서 다른 옵션을 선택하거나 절대 시간 범위를 사용할 수 있습니다. 쿼리와 연결된 시간대를 변경하거나 회계 연도를 사용할 수도 있습니다.

1. 시간대를 변경하거나 회계 연도를 적용하려면 **Change time settings**를 클릭합니다.

절대 및 상대 시간 범위에 대한 자세한 내용은 [대시보드 시간 범위 설정하기](../dashboards/use-dashboards/index.md#set-dashboard-time-range)를 참고하세요. [URL을 사용하여 시간 범위를 제어](../dashboards/use-dashboards/index.md#control-the-time-range-using-a-url)할 수도 있습니다.

#### 분할 및 비교 {#split-and-compare}

분할 보기를 사용하면 단일 페이지에서 시각화를 나란히 쉽게 비교하거나 관련 데이터를 동시에 볼 수 있습니다.

분할 보기를 열려면 다음과 같이 합니다.

1. 분할 버튼을 클릭하여 현재 쿼리를 복제하고 페이지를 나란히 있는 두 쿼리로 분할합니다.
1. 필요한 만큼 자주 쿼리를 실행하고 다시 실행합니다.

새 쿼리에 다른 데이터 소스나 다른 메트릭과 레이블 필터를 선택할 수 있으므로, 서로 다른 두 서버에서 같은 쿼리를 비교하거나 스테이징 환경을 프로덕션 환경과 비교할 수 있습니다.

[그림: Explore 화면 분할 스크린샷](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-explore-split-10.1.png)

시간 선택기에 붙어 있는 시간 동기화 버튼 중 하나를 클릭하여 두 패널의 시간 선택기를 연결할 수도 있습니다. 연결하면 한 패널의 시간을 변경할 때 다른 패널이 자동으로 업데이트되어 시작과 종료 시간이 동기화됩니다. 이를 통해 분할된 두 패널이 같은 시간 간격의 데이터를 표시합니다.

분할 보기를 종료하려면 **Close**를 클릭합니다.

### 쿼리 편집기

쿼리 편집기는 데이터 소스의 쿼리를 구성하는 인터페이스입니다.
각 데이터 소스의 쿼리 편집기는 고유한 기능을 활용하는 쿼리를 작성하는 데 도움이 되는 맞춤형 사용자 인터페이스를 제공합니다.
여러 데이터 소스에서 쿼리를 실행하려면 데이터 소스 선택기에서 **Mixed**를 선택해야 합니다.
**Mixed**를 선택하면 추가하는 새 쿼리마다 다른 데이터 소스를 선택할 수 있습니다.

저장된 쿼리 기능을 사용하여 이전에 만든 쿼리를 재사용할 수도 있습니다.

쿼리 편집기에 대한 자세한 정보는 [Explore의 쿼리 편집기](query-editor.md)를 참고하세요.

### 쿼리 기록

쿼리 기록에는 Explore에서 만든 쿼리의 목록이 포함됩니다.
기록의 쿼리를 저장된 쿼리에 추가할 수도 있습니다.
쿼리 기록을 다루는 방법에 대한 자세한 정보는 [쿼리 기록](query-management.md#query-history)을 참고하세요.

### 쿼리 검사기

쿼리 검사기는 쿼리에 대한 상세한 통계를 제공합니다.
검사기는 쿼리를 "검사"하는 일종의 디버깅 도구 역할을 합니다.
**Stats**에서 쿼리 통계를, **Query**에서 요청 응답 시간을, **{} JSON**에서 데이터 프레임 세부 정보를, **Data**에서 데이터의 형태를 제공합니다.
추가 정보는 [Explore의 쿼리 검사기](explore-inspector.md)를 참고하세요.

## Explore 접근하기

Explore에 접근하려면 다음과 같이 합니다.

1. 왼쪽 메뉴에서 **Explore**를 클릭합니다.

    대시보드 패널의 기존 쿼리로 시작하려면 오른쪽 위의 패널 메뉴에서 Explore 옵션을 선택합니다. 그러면 패널의 쿼리가 있는 Explore 페이지가 열려 대시보드 밖에서 쿼리를 조정하거나 반복할 수 있습니다.

    [그림: Explore 옵션이 있는 패널 메뉴](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-panel-menu-10.1.png)

1. 왼쪽 위의 드롭다운에서 데이터 소스를 선택합니다.

1. 특정 데이터 소스에 제공되는 쿼리 편집기를 사용하여 쿼리를 작성하기 시작합니다. 각 쿼리 편집기는 데이터 소스의 고유한 요소에 따라 다릅니다.

일부 쿼리 편집기는 미리 작성된 기본 쿼리의 목록을 제공하는 **Kick start your query** 옵션을 제공합니다. 다양한 쿼리 편집기를 사용하는 방법은 [쿼리 편집기 사용하기](../../datasources/index.md#use-query-editors)를 참고하세요. Grafana에서 데이터 소스를 쿼리하는 방법에 대한 일반 정보는 [데이터 쿼리 및 변환하기](../panels-visualizations/query-transform-data/index.md)를 참고하세요.

특정 데이터 소스에 따라 일부 쿼리 편집기에서는 쿼리에 추가할 레이블을 선택할 수 있습니다. 레이블은 데이터의 정보를 나타내는 키/값 쌍으로 구성된 필드입니다. 일부 데이터 소스에서는 필드를 선택할 수 있습니다.

1. 쿼리를 실행하려면 오른쪽 위에서 **Run query**를 클릭합니다.

## Explore URL 공유하기

Explore를 사용할 때 쿼리를 변경하면 브라우저 주소 표시줄의 URL이 업데이트됩니다. 이 URL을 공유하거나 북마크할 수 있습니다.

!!! note

    Explore는 긴 URL을 생성할 수 있으며, 메시징이나 화상 회의 애플리케이션 같은 일부 도구는 고정된 메시지 길이 때문에 이를 자를 수 있습니다. 이러한 경우 Explore는 경고를 표시하고 기본 상태를 로드합니다.
    이러한 애플리케이션에서 Explore 링크를 공유할 때 문제가 발생하면 단축 링크를 생성할 수 있습니다. 자세한 내용은 [단축 링크 공유하기](#share-shortened-link)를 참고하세요.

### 외부 도구에서 Explore URL 생성하기

Explore URL은 구조가 정의되어 있으므로 외부 도구에서 URL을 만들어 Grafana에서 열 수 있습니다. URL 구조는 다음과 같습니다.

```
http://<grafana_url>/explore?panes=<panes>&schemaVersion=<schema_version>&orgId=<org_id>
```

각 항목의 의미는 다음과 같습니다.

- `org_id`는 조직 ID입니다.
- `schema_version`은 스키마 버전입니다(최신 버전인 `1`로 설정해야 합니다).
- `panes`는 URL로 인코딩된 창의 JSON 객체이며, 각 키는 창 ID이고 각 값은 다음 스키마와 일치하는 객체입니다.

```
{
  datasource: string; // the pane's root datasource UID, or `-- Mixed --` for mixed datasources
  queries: {
    refId: string; // an alphanumeric identifier for this query, must be unique within the pane, i.e. "A", "B", "C", etc.
    datasource: {
      uid: string; // the query's datasource UID ie: "AD7864H6422"
      type: string; // the query's datasource type-id, i.e: "loki"
    }
    // ... any other datasource-specific query parameters
  }[]; // array of queries for this pane
  range: {
    from: string; // the start time, in milliseconds since epoch
    to: string; // the end time, in milliseconds since epoch
  }
}
```

!!! note

    `from`과 `to`는 [시간 단위와 상대 범위](../dashboards/use-dashboards/index.md#time-units-and-relative-ranges)에 정의된 상대 범위도 받습니다.

## 단축 링크 공유하기 {#share-shortened-link}

단축 링크 공유 기능을 사용하면 쿼리 매개변수가 있는 긴 URL 대신 `/goto/:uid` 형식의 더 짧고 간단한 URL을 만들 수 있습니다. 실행한 쿼리의 단축 링크를 만들려면 Explore 도구 모음에서 **Share** 옵션을 클릭합니다.

### 절대 시간으로 단축 링크 공유하기

!!! note

    Grafana 10.3 이상 버전에서 사용할 수 있습니다.

단축 링크에는 상대 시간(예: 두 시간 전부터 지금까지) 또는 절대 시간(예: 오전 8시부터 오전 10시까지)의 두 가지 옵션이 있습니다. 기본적으로 단축 링크를 공유하면 상대든 절대든 선택한 시간 범위가 복사됩니다.

절대 시간으로 짧은 링크를 만들려면 다음과 같이 합니다.

1. 단축 링크 공유 버튼 옆의 드롭다운 버튼을 클릭합니다.
1. **Time-Sync URL Links** 아래의 옵션 중 하나를 선택합니다.

이를 통해 링크를 받은 사람은 언제 열든 같은 데이터를 보게 됩니다. 선택한 시간 범위는 영향을 받지 않습니다.

## 다음 단계

이제 Explore에 익숙해졌으므로 다음을 할 수 있습니다.

- [대시보드 만들기](../dashboards/build-dashboards/index.md)
- 다양한 [시각화](../panels-visualizations/visualizations/index.md) 만들기
- [로그 다루기](logs-integration.md)
- [트레이스 다루기](trace-integration.md)
- [상관관계 만들고 사용하기](correlations-editor-in-explore.md)
