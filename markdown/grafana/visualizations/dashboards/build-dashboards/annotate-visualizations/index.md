<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/annotate-visualizations/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 시각화에 어노테이션 달기

어노테이션은 시각화의 지점을 풍부한 이벤트로 표시하는 방법을 제공합니다. 어노테이션은 모든 그래프 패널에서 세로선과 아이콘으로 시각화됩니다. 어노테이션 위에 커서를 올리면 이벤트 설명과 이벤트 태그를 볼 수 있습니다. 텍스트 필드에는 더 자세한 정보가 있는 다른 시스템으로 연결되는 링크를 포함할 수 있습니다.

[그림: 어노테이션 컨텍스트 메뉴가 열린, 어노테이션이 달린 시각화](https://grafana.com/static/img/docs/v46/annotations.png)

어노테이션이 실제로 동작하는 모습을 보려면 Grafana Play의 다음 데모 대시보드를 살펴보세요.

[Grafana Play: 어노테이션](https://play.grafana.org/d/000000010/)

세 가지 방법으로 시각화에 어노테이션을 달 수 있습니다.

- 패널에서 직접 [내장 어노테이션 쿼리](#built-in-query) 사용
- HTTP API 사용
- 어노테이션 쿼리 설정

처음 두 경우에는 새 어노테이션을 만들고, 마지막 경우에는 데이터 소스의 기존 어노테이션을 쿼리합니다. 내장 어노테이션 쿼리도 이를 지원합니다.

이 페이지에서는 첫 번째와 세 번째 옵션을 설명합니다. HTTP API 사용에 대한 내용은 [어노테이션 API](https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/annotations/)를 참고하세요.

어노테이션은 다음 시각화 유형에서 지원됩니다.

- 시계열
- 상태 타임라인
- 캔들스틱

## 패널에서 어노테이션 만들기

Grafana는 모든 대시보드에 있는 [내장 어노테이션 쿼리](#built-in-query)를 사용하여 패널에서 직접 어노테이션 이벤트를 추가하는 기능을 제공합니다. 이 방법으로 만든 어노테이션은 Grafana에 저장됩니다.

패널에서 직접 어노테이션을 추가하려면 다음 조건이 필요합니다.

- 대시보드가 이미 저장되어 있어야 합니다.
- 내장 쿼리가 활성화되어 있어야 합니다. [내장 쿼리](#built-in-query)에서 더 알아보세요.

어노테이션 만들기에 대한 빠른 튜토리얼은 다음 동영상을 참고하세요.

[동영상](https://www.youtube.com/watch?v=N5iOlyYyK6Q)

### 어노테이션 추가하기

어노테이션을 추가하려면 다음 단계를 완료하세요.

1. 대시보드를 방금 저장했다면 페이지를 새로 고칩니다.
1. 패널에서 데이터 포인트를 클릭하여 툴팁을 엽니다.
1. 툴팁에서 **Add annotation**을 클릭합니다.
    [그림: 어노테이션 추가 컨텍스트 메뉴](https://grafana.com/static/img/docs/time-series-panel/time-series-annotations-context-menu.png)
1. 어노테이션 설명과 태그를 추가합니다(선택 사항).
1. **Save**를 클릭합니다.

또는 Ctrl/Cmd를 누르고 패널의 아무 곳이나 클릭하면 **Add annotation** 툴팁이 나타나 어노테이션을 추가할 수 있습니다.

### 영역 어노테이션 추가하기

1. 대시보드를 방금 저장했다면 페이지를 새로 고칩니다.
1. Ctrl/Cmd를 누르고 패널에서 클릭하여 끌어 **Add annotation** 대화 상자를 엽니다.
    [그림: 어노테이션 추가 대화 상자](https://grafana.com/static/img/docs/time-series-panel/time-series-annotations-add-region-annotation.gif)
1. 어노테이션 설명과 태그를 추가합니다(선택 사항).
1. **Save**를 클릭합니다

### 어노테이션 편집하기

1. 패널 아래쪽의 어노테이션 표시기 위에 커서를 올려 툴팁을 엽니다.
1. 연필 아이콘을 클릭하여 어노테이션 대화 상자를 엽니다.
1. 설명과 태그를 수정합니다.
1. **Save**를 클릭합니다.

### 어노테이션 삭제하기

1. 패널 아래쪽의 어노테이션 표시기 위에 커서를 올려 툴팁을 엽니다.
1. 휴지통 아이콘을 클릭하여 어노테이션 대화 상자를 엽니다.

## 어노테이션 쿼리

내장 데이터 어노테이션 데이터 소스를 포함한 모든 데이터 소스를 사용하여 어노테이션을 가져오는 새 쿼리를 추가할 수 있습니다. 어노테이션 쿼리는 대시보드 전체의 그래프에서 이벤트 마커로 시각화할 수 있는 이벤트를 반환합니다.

빠른 튜토리얼은 아래 동영상을 확인하세요.

[동영상](https://www.youtube.com/watch?v=2istdJpPj2Y)

### 어노테이션 쿼리 추가하기

대시보드에 어노테이션 쿼리를 추가하려면 다음 단계를 따르세요.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Annotation query**를 클릭합니다.
1. 어노테이션 쿼리의 이름을 입력합니다.

    이 이름은 이 쿼리의 어노테이션 이벤트 표시를 활성화하거나 비활성화하는 토글에 지정됩니다.

1. 어노테이션 쿼리를 바로 사용하지 않으려면 **Enabled** 확인란을 선택 해제합니다.
1. 어노테이션 이벤트 마커의 색을 선택합니다.
1. **Show annotation controls in** 드롭다운 목록에서 다음 옵션 중 하나를 선택하여 어노테이션이 표시되는 위치를 제어합니다.
    - **Above dashboard** - 어노테이션 토글이 대시보드 위에 표시됩니다. 기본값입니다.
    - **Controls menu** - 어노테이션 토글이 대시보드 위가 아니라 대시보드 제어 메뉴에 표시됩니다. 대시보드 제어 메뉴는 대시보드 도구 모음에 버튼으로 나타납니다.
    - **Hidden** - 어노테이션 토글이 대시보드에 표시되지 않습니다.

1. **Show in** 드롭다운 목록에서 다음 옵션 중 하나를 선택하여 어노테이션이 표시되는 패널을 제어합니다.
    - **All panels** - 어노테이션을 지원하는 모든 패널에 어노테이션이 표시됩니다.
    - **Selected panels** - 선택한 모든 패널에 어노테이션이 표시됩니다.
    - **All panels except** - 선택한 패널을 제외한 모든 패널에 어노테이션이 표시됩니다.

    [그림: 어노테이션 필터링](https://grafana.com/media/docs/grafana/dashboards/screenshot-annotation-filtering-10-v2.png)

1. 쿼리를 추가하려면 다음 중 하나를 수행합니다.
    - **Open query editor**를 클릭하여 **Annotation Query** 대화 상자를 열고, **Data source** 드롭다운 목록에서 옵션을 선택하고, 쿼리를 작성하거나 구성합니다. 어노테이션 쿼리 옵션은 데이터 소스마다 다릅니다. 특정 데이터 소스의 어노테이션에 대한 내용은 해당 [데이터 소스](../../../../datasources/index.md) 주제를 참고하세요. 다음 단계로 진행합니다.
    - **Use saved query**를 클릭하여 **Saved queries** 서랍을 엽니다. 재사용할 [저장된 쿼리](../../../panels-visualizations/query-transform-data/index.md#saved-queries)를 고르고 **Select query**를 클릭한 다음 13단계로 진행합니다.

    !!! note

        [저장된 쿼리](../../../panels-visualizations/query-transform-data/index.md#saved-queries)는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다.

1. (선택 사항) **Test annotation query**를 클릭하여 쿼리가 제대로 동작하는지 확인합니다.
1. 쿼리 설정을 마치면 **Close**를 클릭합니다.
1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

### 행과 탭에 어노테이션 쿼리 추가하기

대시보드가 패널을 행이나 탭으로 그룹화하는 경우 전체 대시보드 대신 행이나 탭에 어노테이션 쿼리를 추가할 수 있습니다.
어노테이션 쿼리는 해당 그룹의 패널에만 적용되며 그룹의 구역 수준 변수를 사용할 수 있습니다.
어노테이션 토글은 행이나 탭의 위쪽, 구역 수준 변수 다음에 표시됩니다.

행이나 탭에 어노테이션 쿼리를 추가하려면 쿼리를 추가하기 전에 행이나 탭을 선택합니다.
전체 방법은 [구역 수준 어노테이션](../create-dashboard/dashboard-groupings.md#section-level-annotations)을 참고하세요.

### 저장된 쿼리

!!! note

    저장된 쿼리는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다.

본인과 조직의 다른 사람이 저장한 쿼리를 어노테이션에서 재사용할 수 있습니다.
이를 통해 조직 전체의 사용자가 직접 쿼리를 만들거나 쿼리 언어를 알 필요 없이 어노테이션을 만들 수 있습니다.
또한 여러 사용자가 같은 데이터 소스에 대해 같은 쿼리를 여러 번 만드는 일을 피할 수 있습니다.

저장된 쿼리는 다음에서 지원됩니다.

- [대시보드](../create-dashboard/index.md#create-a-dashboard)
- [Explore](../../../explore/query-editor.md)
- [어노테이션](#add-annotation-queries)

저장된 쿼리에 대해 더 알아보세요.

- [저장된 쿼리 대화 상자](#saved-queries-dialog-box)
- [역할, 권한, RBAC](#roles-permissions-and-rbac)
- [저장된 쿼리의 변수](#variables-in-saved-queries)
- [저장된 쿼리를 코드로 관리하기](#manage-saved-queries-as-code)
- [알려진 제한 사항](#known-limitations)

#### 저장된 쿼리 대화 상자

**Saved queries** 대화 상자에서는 조직의 모든 저장된 쿼리에 접근할 수 있습니다.

[그림: 저장된 쿼리 목록](https://grafana.com/media/docs/grafana/dashboards/screenshot-saved-queries-v13.0.png)

저장된 쿼리에 접근하려면 어노테이션 설정에서 **Use saved query**를 클릭합니다.

[그림: 저장된 쿼리에 접근하기](https://grafana.com/media/docs/grafana/dashboards/screenshot-annotation-saved-query-v13.2.png)

!!! note

    저장된 쿼리를 검토하려면 `Ctrl + K` 또는 `Cmd + K`를 눌러 명령 팔레트를 열고 "Saved queries"를 검색합니다.
    이 뷰에서 쿼리를 선택하여 Explore에서 열 수도 있습니다.

**Saved queries** 대화 상자에서 다음을 할 수 있습니다.

- 데이터 소스 이름, 쿼리 내용, 제목 또는 설명으로 쿼리를 검색합니다.
- 쿼리를 알파벳순이나 만든 날짜순으로 정렬합니다.
- 데이터 소스 이름, 작성자 이름, 태그로 필터링합니다. 태그 필터는 `OR` 연산자를 사용하고 나머지는 `AND` 연산자를 사용합니다. **Remember filters** 스위치를 사용하면 세션이 바뀌어도 필터 선택이 로컬 저장소에 유지됩니다.
- 쿼리에 별표를 표시하여 **Starred queries** 필터 뷰에 나타나게 합니다.
- 저장된 쿼리를 복제하거나 삭제합니다.
- 쿼리 제목, 설명 또는 태그를 편집합니다.

**Starred queries** 필터 뷰에서도 같은 검색, 필터, 정렬 옵션을 모두 적용할 수 있습니다.

!!! tip

    Loki, Mimir, Tempo 또는 Pyroscope 데이터 소스를 사용하는 쿼리를 선택하면 **Saved queries** 대화 상자에 **Drilldown** 버튼이 표시됩니다.
    버튼을 클릭하면 쿼리의 맥락을 유지하면서 관련 Drilldown 앱이 열립니다.
    이러한 앱에 대한 자세한 내용은 [Drilldown 문서](https://grafana.com/docs/grafana/latest/visualizations/simplified-exploration/)에서 알아보세요.

#### 역할, 권한, RBAC

저장된 쿼리는 역할 기반 접근 제어를 지원합니다.
기본적으로 저장된 쿼리에는 두 가지 RBAC 역할이 있습니다.

- **Writer**: 모든 저장된 쿼리를 만들고, 업데이트하고, 삭제합니다.
- **Reader**: 저장된 쿼리를 재사용합니다.

Grafana v12.4에서 RBAC 지원이 추가되기 전에 저장된 쿼리를 사용했다면 Grafana 사용자 역할은 다음과 같이 매핑됩니다.

- Admin > Writer
- Editor > Writer
- Viewer > Reader

#### 저장된 쿼리의 변수

저장된 쿼리에 변수가 포함되어 있으면 쿼리를 수정하지 않고 쿼리의 변수를 대체할 수 있습니다.
변수 이름이나 사용할 수 있는 값이 대시보드마다 다른 환경에서 유용합니다.

원래 변수를 다음 중 하나에 매핑할 수 있습니다.

- 대시보드의 변수
- 입력한 사용자 지정 값

[그림: 변수가 대체된 저장된 쿼리](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-saved-query-variable-v13.0.png)

Grafana는 쿼리를 대시보드에 삽입하기 전에 선택 사항을 쿼리에 적용합니다.
하지만 대체는 쿼리를 재사용할 때만 적용되며 원래 저장된 쿼리는 변경되지 않습니다.

#### 저장된 쿼리를 코드로 관리하기

Grafana Terraform 프로바이더로 저장된 쿼리를 코드로 관리할 수 있으며, 이를 통해 쿼리 라이브러리의 버전을 관리하고 여러 인스턴스에서 일관되게 유지할 수 있습니다.
자세한 내용은 [Terraform을 사용하여 저장된 쿼리 관리하기](https://grafana.com/docs/grafana/latest/as-code/terraform/grafana-resources/manage-saved-queries/)를 참고하세요.

#### 알려진 제한 사항

- 쿼리를 저장할 때 유효성 검사를 수행하지 않으므로 잘못된 쿼리가 저장될 수 있습니다. 저장하기 전에 쿼리가 제대로 동작하는지 확인해야 합니다.
- 최대 1000개의 쿼리를 저장할 수 있습니다.

## 내장 쿼리

어노테이션을 추가한 후에도 어노테이션은 계속 표시됩니다. 이는 모든 대시보드에 있는 내장 어노테이션 쿼리 때문입니다. 이 어노테이션 쿼리는 현재 대시보드에서 비롯되어 Grafana에 저장된 모든 어노테이션 이벤트를 가져와 만들어진 패널에 표시합니다. 여기에는 경보 상태 이력 어노테이션도 포함됩니다.

기본적으로 내장 어노테이션 쿼리는 `-- Grafana --` 특수 데이터 소스를 사용하며, 수동 어노테이션은 이 데이터 소스를 사용할 때만 지원됩니다. 내장 어노테이션 쿼리에서 다른 데이터 소스를 사용할 수 있지만, 그러면 해당 데이터 소스의 쿼리 편집기를 사용하여 자동 어노테이션만 만들 수 있습니다.

대시보드에 직접 어노테이션을 추가하려면 이 쿼리가 활성화되어 있어야 합니다.

내장 쿼리가 활성화되어 있는지 확인하려면 다음 단계를 따르세요.

1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. 도구 모음에서 **Dashboard options** 아이콘을 클릭합니다.
1. 사이드바에서 **Annotations** 섹션을 펼칩니다.
1. 어노테이션의 **Hidden** 섹션을 펼칩니다.
1. **Annotations & Alerts (Built-in)**를 선택합니다.
1. **Enabled** 확인란이 선택되어 있는지 확인합니다.

    어노테이션을 가져와 그리지 않으려면 확인란을 선택 해제합니다.

1. **Save**를 클릭합니다.
1. 변경 사항에 대한 설명을 선택적으로 입력하고 **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

**Save As** 기능을 사용하여 대시보드를 복사하면 새 대시보드 ID가 부여되므로 원본 대시보드에서 만든 어노테이션은 사본에서 더 이상 보이지 않습니다. 새 **Annotation Query**를 추가하고 태그로 필터링하면 여전히 표시할 수 있습니다. 하지만 이는 원본 대시보드의 어노테이션에 필터링할 태그가 있는 경우에만 동작합니다.

다음은 내장 어노테이션 쿼리에만 해당하는 몇 가지 쿼리 옵션입니다.

### 태그로 쿼리 필터링하기

*Filter by*를 `Tags`로 설정하여 `-- Grafana --` 데이터 소스를 사용하는 내장 어노테이션 쿼리에서 어노테이션을 가져오는 새 쿼리를 만들 수 있습니다.

Grafana는 기존 태그의 자동 완성도 지원하며, 태그를 하나 이상 제공해야 합니다.

예를 들어 `outages`라는 이름의 어노테이션 쿼리를 만들고 `outage` 태그를 지정합니다. 이 쿼리는 `outage` 태그가 있는 모든 어노테이션(모든 대시보드에서 또는 API를 통해 만든 것)을 표시합니다. 어노테이션 쿼리에 여러 태그가 정의되어 있으면 Grafana는 모든 태그와 일치하는 어노테이션만 표시합니다. 이 동작을 수정하려면 `Match any`를 활성화합니다. 그러면 Grafana는 제공한 태그 중 하나라도 포함하는 어노테이션을 표시합니다.

!!! warning

    태그 기반 어노테이션 쿼리를 사용하는 외부 공유 대시보드에서 **Display annotations**를 활성화하면 해당 쿼리는 조직의 *모든 대시보드*에서 일치하는 어노테이션을 반환합니다. 즉 외부에 공유되지 않은 대시보드의 어노테이션도 공유 대시보드에 접근할 수 있는 모든 사람에게 보입니다. 이는 의도된 동작입니다. 공유 대시보드에서 이 옵션을 활성화하기 전에 어떤 어노테이션이 태그와 일치할 수 있는지 검토하세요.

[그림: 어노테이션 쿼리 옵션](https://grafana.com/media/docs/grafana/dashboards/screenshot-annotations-typeahead-support-10.0.png)

태그 쿼리에 템플릿 변수를 사용할 수도 있습니다. 즉 여러 서비스의 통계를 보여 주는 대시보드와 어떤 서비스를 표시할지 결정하는 템플릿 변수가 있으면, 어노테이션 쿼리에 같은 템플릿 변수를 사용하여 해당 서비스의 어노테이션만 표시할 수 있습니다.

[그림: 템플릿 변수 쿼리 태그가 있는 어노테이션 쿼리 옵션](https://grafana.com/media/docs/grafana/dashboards/screenshot-annotation-tag-filter-variable-10.0.png)

### 시간 영역 추가하기

어노테이션을 추가하거나 편집할 때 **Query type**을 **Time regions**로 설정하여 반복되는 시간 영역을 정의할 수 있습니다. 그런 다음 **From**과 **To** 섹션을 원하는 요일과 시간으로 정의합니다. 시간대를 변경하는 옵션도 있으며, 기본적으로 대시보드의 시간대로 설정됩니다.

[그림: 업무 시간으로 설정된 시간 영역 옵션](https://grafana.com/media/docs/grafana/dashboards/screenshot-annotation-timeregions-10-v2.png)

위 설정은 시계열 패널에서 다음과 같은 결과를 만듭니다.

[그림: 업무 시간 시간 영역이 있는 시계열 시각화](https://grafana.com/media/docs/grafana/screenshot-grafana-10-0-timeseries-time-regions.png)

**Advanced** 스위치를 켜고 [Cron 구문](https://en.wikipedia.org/wiki/Cron)을 사용하면 더 세밀한 시간 영역 제어를 설정할 수 있습니다. 다음 예제는 월요일부터 금요일까지 오전 9:00의 시간 영역을 설정합니다.

[그림: cron 구문을 사용한 시간 영역 쿼리](https://grafana.com/media/docs/grafana/dashboards/screenshot-annotations-cron-option-v11.6.png)
