<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/explore/query-editor/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Explore의 쿼리 편집기

쿼리 편집기는 데이터 소스의 쿼리를 구성하는 인터페이스입니다.
각 데이터 소스의 쿼리 편집기는 고유한 기능을 활용하는 쿼리를 작성하는 데 도움이 되는 맞춤형 사용자 인터페이스를 제공합니다.

쿼리 언어 간의 차이 때문에 각 데이터 소스의 쿼리 편집기는 모양과 기능이 다릅니다.
데이터 소스에 따라 쿼리 편집기가 자동 완성 기능, 메트릭 이름, 변수 제안 또는 시각적 쿼리 작성 인터페이스를 제공할 수 있습니다.

[그림: Explore의 Prometheus 쿼리 편집기](https://grafana.com/media/docs/grafana/dashboards/screenshot-explore-query-editor-v13.2.png)

특정 데이터 소스의 고유한 쿼리 편집기 기능에 대한 자세한 내용은 해당 문서를 참고하세요.

- Grafana에 포함된 데이터 소스는 각 핵심 데이터 소스의 문서로 연결되는 [내장 핵심 데이터 소스](../../datasources/index.md#built-in-core-data-sources)를 참고하세요.
- 플러그인으로 설치된 데이터 소스는 플러그인의 문서를 참고하세요.
    - Grafana [플러그인 카탈로그](https://grafana.com/grafana/plugins/)의 데이터 소스 플러그인은 카탈로그 목록에 문서를 연결하거나 포함합니다.
        플러그인 카탈로그에 대한 자세한 내용은 [플러그인 관리](https://grafana.com/docs/grafana/latest/administration/plugin-management/)를 참고하세요.
    - Grafana Enterprise 데이터 소스 플러그인 문서 링크는 [Enterprise 플러그인 색인](https://grafana.com/docs/plugins/)을 참고하세요.

## 쿼리 구문

각 데이터 소스는 서로 다른 쿼리 언어를 사용하여 데이터를 요청합니다.
특정 데이터 소스의 고유한 쿼리 언어에 대한 자세한 내용은 해당 문서를 참고하세요.

**PostgreSQL 예제:**

```
SELECT hostname FROM host WHERE region IN($region)
```

**PromQL 예제:**

```
query_result(max_over_time(<metric>[${__range_s}s]) != <state>)
```

## 특수 데이터 소스

Grafana에는 **Grafana**, **Mixed**, **Dashboard**라는 세 가지 특수 데이터 소스도 포함되어 있습니다.
자세한 내용은 [데이터 소스](../../datasources/index.md)를 참고하세요

## 저장된 쿼리

!!! note

    저장된 쿼리는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다.

만든 쿼리를 저장하여 본인과 조직의 다른 사람이 재사용하게 할 수 있습니다.
이를 통해 조직 전체의 사용자가 직접 쿼리를 만들거나 쿼리 언어를 알 필요 없이 Explore에서 인사이트를 찾을 수 있습니다.
또한 여러 사용자가 같은 데이터 소스에 대해 같은 쿼리를 여러 번 만드는 일을 피할 수 있습니다.

저장된 쿼리는 다음에서 지원됩니다.

- [대시보드](../dashboards/build-dashboards/create-dashboard/index.md#create-a-dashboard)
- [Explore](get-started-with-explore.md#explore-elements)
- [어노테이션](../dashboards/build-dashboards/annotate-visualizations/index.md#add-annotation-queries)

저장된 쿼리에 대해 더 알아보세요.

- [저장된 쿼리 대화 상자](#saved-queries-dialog-box)
- [역할, 권한, RBAC](#roles-permissions-and-rbac)
- [쿼리를 저장하는 방법](#save-a-query)
- [저장된 쿼리의 변수](#variables-in-saved-queries)
- [저장된 쿼리를 코드로 관리하기](#manage-saved-queries-as-code)
- [알려진 제한 사항](#known-limitations)

### 저장된 쿼리 대화 상자

**Saved queries** 대화 상자에서는 조직의 모든 저장된 쿼리에 접근할 수 있습니다.

[그림: 저장된 쿼리 목록](https://grafana.com/media/docs/grafana/dashboards/screenshot-saved-queries-v13.0.png)

저장된 쿼리에 접근하는 방법은 세 가지입니다.

- `Ctrl + K` 또는 `Cmd + K`를 눌러 명령 팔레트를 열고 "Saved queries"를 검색한 다음 **Open saved queries** 작업을 선택합니다. **Shared queries** 대화 상자가 열리면 쿼리를 선택한 다음 **Open in Explore**를 클릭할 수 있습니다.
- 쿼리 편집기에서 **Saved queries > Replace query**를 클릭합니다.
- 쿼리 편집기 하단에서 **Add from saved queries**를 클릭합니다.

[그림: 저장된 쿼리에 접근하기](https://grafana.com/media/docs/grafana/dashboards/screenshot-add-saved-reuse-query-v13.2.png)

**Add from saved queries**를 클릭하면 쿼리가 추가되고, **Replace query**를 클릭하면 설정된 쿼리가 업데이트됩니다.

**Saved queries** 대화 상자에서 다음을 할 수 있습니다.

- 데이터 소스 이름, 쿼리 내용, 제목 또는 설명으로 쿼리를 검색합니다.
- 쿼리를 알파벳순이나 만든 날짜순으로 정렬합니다.
- 데이터 소스 이름, 작성자 이름, 태그로 필터링합니다. 태그 필터는 `OR` 연산자를 사용하고 나머지는 `AND` 연산자를 사용합니다. **Remember filters** 스위치를 사용하면 세션이 바뀌어도 필터 선택이 로컬 저장소에 유지됩니다.
- 쿼리에 별표를 표시하여 **Starred queries** 필터 뷰에 나타나게 합니다.
- 저장된 쿼리를 복제하거나 삭제합니다.
- 쿼리 제목, 설명 또는 태그를 편집합니다.
- 쿼리의 본문을 업데이트하려면 대화 상자 하단에서 **Edit**를 클릭합니다.

**Starred queries** 필터 뷰에서도 같은 검색, 필터, 정렬 옵션을 모두 적용할 수 있습니다.

!!! tip

    Loki, Mimir, Tempo 또는 Pyroscope 데이터 소스를 사용하는 쿼리를 선택하면 **Saved queries** 대화 상자에 **Drilldown** 버튼이 표시됩니다.
    버튼을 클릭하면 쿼리의 맥락을 유지하면서 관련 Drilldown 앱이 열립니다.
    이러한 앱에 대한 자세한 내용은 [Drilldown 문서](https://grafana.com/docs/grafana/latest/visualizations/simplified-exploration/)에서 알아보세요.

### 역할, 권한, RBAC

저장된 쿼리는 역할 기반 접근 제어를 지원합니다.
기본적으로 저장된 쿼리에는 두 가지 RBAC 역할이 있습니다.

- **Writer**: 모든 저장된 쿼리를 만들고, 업데이트하고, 삭제합니다.
- **Reader**: 저장된 쿼리를 재사용합니다.

Grafana v12.4에서 RBAC 지원이 추가되기 전에 저장된 쿼리를 사용했다면 Grafana 사용자 역할은 다음과 같이 매핑됩니다.

- Admin > Writer
- Editor > Writer
- Viewer > Reader

### 쿼리 저장하기

만든 쿼리를 저장하려면 다음과 같이 합니다.

1. 쿼리 편집기에서 **Saved queries** 드롭다운 메뉴를 열고 **Save query** 옵션을 클릭합니다.

    [그림: 쿼리 저장](https://grafana.com/media/docs/grafana/dashboards/screenshot-save-query-v13.2.png)

1. **Saved queries** 대화 상자에서 나중에 찾기 쉬운 쿼리 제목을 입력합니다.
1. (선택 사항) 설명과 관련 태그를 입력합니다.
1. **Save**를 클릭합니다.

### 저장된 쿼리의 변수

저장된 쿼리에 변수가 포함되어 있으면 변수를 사용자 지정 값에 매핑하여 쿼리를 수정하지 않고 쿼리의 변수를 대체할 수 있습니다.
변수 이름이나 사용할 수 있는 값이 대시보드마다 다른 환경에서 유용합니다.

[그림: 변수가 대체된 저장된 쿼리](https://grafana.com/media/docs/grafana/dashboards/screenshot-saved-query-variable-v13.2.png)

Grafana는 쿼리를 대시보드에 삽입하기 전에 선택 사항을 쿼리에 적용합니다.
하지만 대체는 쿼리를 재사용할 때만 적용되며 원래 저장된 쿼리는 변경되지 않습니다.

### 저장된 쿼리를 코드로 관리하기

Grafana Terraform 프로바이더로 저장된 쿼리를 코드로 관리할 수 있으며, 이를 통해 쿼리 라이브러리의 버전을 관리하고 여러 인스턴스에서 일관되게 유지할 수 있습니다.
자세한 내용은 [Terraform을 사용하여 저장된 쿼리 관리하기](https://grafana.com/docs/grafana/latest/as-code/terraform/grafana-resources/manage-saved-queries/)를 참고하세요.

### 알려진 제한 사항

- 쿼리를 저장할 때 유효성 검사를 수행하지 않으므로 잘못된 쿼리가 저장될 수 있습니다. 저장하기 전에 쿼리가 제대로 동작하는지 확인해야 합니다.
- 최대 1000개의 쿼리를 저장할 수 있습니다.
- Explore에 여러 쿼리가 열려 있고 **Saved queries** 대화 상자의 **Edit in Explore** 기능으로 그중 하나를 편집하면, 편집된 쿼리가 Explore에 열려 있는 쿼리를 바꿉니다.

## 쿼리 추가하기

쿼리를 추가하려면 다음 단계를 따르세요.

1. 기본값이 아닌 데이터 소스를 사용하려면 도구 모음에서 데이터 소스 드롭다운 메뉴를 클릭하고 선택합니다.

    여러 데이터 소스를 사용하려면 이 단계에서 **Mixed** 데이터 소스를 선택합니다. 쿼리 편집기에 보조 데이터 소스 선택기가 표시됩니다.

1. 쿼리를 만들려면 다음 중 하나를 수행합니다.
    - 데이터 소스의 쿼리 언어로 쿼리를 작성하거나 구성합니다.
    - **Replace**를 클릭하여 저장된 쿼리를 재사용합니다.

    !!! note

        [저장된 쿼리](#saved-queries)는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다.

1. (선택 사항) 재사용하기 위해 [쿼리를 저장](#save-a-query)하려면 편집기 창에서 **Save**를 클릭합니다.
1. (선택 사항) 필요에 따라 쿼리를 더 추가하려면 쿼리 편집기 하단에서 **Add query** 또는 **Add from saved queries**를 클릭합니다.
1. 도구 모음에서 **Run query** 아이콘을 클릭합니다.

Grafana가 데이터 소스를 쿼리합니다.
데이터 소스가 그래프와 테이블 데이터를 지원하면 Explore는 결과를 **Graph**에 표시합니다.

## 쿼리 관리하기

다음 표는 각 쿼리에 대해 수행할 수 있는 작업을 설명합니다.

| 아이콘 | 설명 |
| ------- | -------------------------------------------- |
| [그림: 쿼리 바꾸기 아이콘](https://grafana.com/media/docs/grafana/panels-visualizations/replace-query-icon-v13.1.png) | [저장된 쿼리](#saved-queries) 옵션입니다. 드롭다운 목록을 열고 **Save query** 또는 **Replace query** 중에서 선택합니다(Enterprise와 Cloud 전용). |
| [그림: 도움말 아이콘](https://grafana.com/static/img/docs/queries/query-editor-help-7-4.png) | 쿼리 편집기 도움말을 토글합니다. 데이터 소스에서 지원하는 경우 이 아이콘을 클릭하면 쿼리 편집기 사용 방법에 대한 정보가 표시되거나 일반적인 쿼리에 빠르게 접근할 수 있습니다. 이 옵션에 접근하려면 **More query actions** 메뉴를 클릭합니다. |
| [그림: 기록된 쿼리 만들기 아이콘](https://grafana.com/media/docs/grafana/panels-visualizations/create-recorded-query-icon.png) | [기록된 쿼리](https://grafana.com/docs/grafana/latest/administration/recorded-queries/)를 만듭니다. 정해진 간격으로 데이터 포인트의 스냅숏을 만들어 시간에 따른 추세를 볼 수 있습니다(Enterprise와 Cloud 전용). |
| [그림: 복제 아이콘](https://grafana.com/static/img/docs/queries/duplicate-query-icon-7-0.png) | 쿼리를 복사합니다. 비슷한 복잡한 쿼리를 여러 개 다루면서 다양한 변형을 실험하거나 약간만 수정하려는 경우 쿼리 복제가 유용합니다. 이 옵션에 접근하려면 **More query actions** 메뉴를 클릭합니다. |
| [그림: 숨기기 아이콘](https://grafana.com/static/img/docs/queries/hide-query-icon-7-0.png) | 쿼리를 숨깁니다. Grafana는 숨긴 쿼리를 데이터 소스에 보내지 않습니다. |
| [그림: 제거 아이콘](https://grafana.com/static/img/docs/queries/remove-query-icon-7-0.png) | 쿼리를 제거합니다. 쿼리를 제거하면 영구적으로 삭제되지만, 이전에 저장된 패널 버전으로 되돌려 삭제된 쿼리를 복구할 수 있는 경우도 있습니다. |
