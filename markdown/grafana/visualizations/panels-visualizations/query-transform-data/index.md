<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/query-transform-data/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터 쿼리 및 변환하기

Grafana는 여러 유형의 [데이터 소스](../../../datasources/index.md)를 지원합니다.
데이터 소스 쿼리는 Grafana가 변환하고 시각화할 수 있는 데이터를 반환합니다.
각 데이터 소스는 고유한 쿼리 언어를 사용하며, 데이터 소스 플러그인은 각각 *쿼리 편집기*라는 쿼리 작성 사용자 인터페이스를 구현합니다.

## 쿼리 정보

Grafana 패널은 시각화할 데이터를 가져오는 쿼리를 사용하여 데이터 소스와 통신합니다.
쿼리는 데이터 소스가 사용하는 쿼리 언어로 작성된 질문입니다.

패널의 데이터 소스 옵션에서 쿼리 빈도와 데이터 수집 제한을 설정할 수 있습니다.
Grafana는 패널당 최대 26개의 쿼리를 지원합니다.

!!! note

    데이터 소스의 쿼리 언어에 **반드시** 익숙해야 합니다.
    자세한 내용은 [데이터 소스](../../../datasources/index.md)를 참고하세요.

### 쿼리 편집기

각 데이터 소스의 쿼리 편집기는 고유한 기능을 활용하는 쿼리를 작성하는 데 도움이 되는 맞춤형 사용자 인터페이스를 제공합니다.

쿼리 언어 간의 차이 때문에 각 데이터 소스의 쿼리 편집기는 모양과 기능이 다릅니다.
데이터 소스에 따라 쿼리 편집기가 자동 완성 기능, 메트릭 이름, 변수 제안 또는 시각적 쿼리 작성 인터페이스를 제공할 수 있습니다.

[그림: Prometheus 쿼리 편집기](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-query-editor-v13.1.png)

특정 데이터 소스의 고유한 쿼리 편집기 기능에 대한 자세한 내용은 해당 문서를 참고하세요.

- Grafana에 포함된 데이터 소스는 각 핵심 데이터 소스의 문서로 연결되는 [내장 핵심 데이터 소스](../../../datasources/index.md#built-in-core-data-sources)를 참고하세요.
- 플러그인으로 설치된 데이터 소스는 플러그인의 문서를 참고하세요.
    - Grafana [플러그인 카탈로그](https://grafana.com/grafana/plugins/)의 데이터 소스 플러그인은 카탈로그 목록에 문서를 연결하거나 포함합니다.
        플러그인 카탈로그에 대한 자세한 내용은 [플러그인 관리](https://grafana.com/docs/grafana/latest/administration/plugin-management/)를 참고하세요.
    - Grafana Enterprise 데이터 소스 플러그인 문서 링크는 [Enterprise 플러그인 색인](https://grafana.com/docs/plugins/)을 참고하세요.

### 쿼리 구문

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

### 특수 데이터 소스

Grafana에는 **Grafana**, **Mixed**, **Dashboard**라는 세 가지 특수 데이터 소스도 포함되어 있습니다.
자세한 내용은 [데이터 소스](../../../datasources/index.md)를 참고하세요

## 저장된 쿼리

!!! note

    저장된 쿼리는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다.

만든 쿼리를 저장하여 본인과 조직의 다른 사람이 재사용하게 할 수 있습니다.
이를 통해 조직 전체의 사용자가 직접 쿼리를 만들거나 쿼리 언어를 알 필요 없이 대시보드를 만들 수 있습니다.
또한 여러 사용자가 같은 데이터 소스에 대해 같은 쿼리를 여러 번 만드는 일을 피할 수 있습니다.

저장된 쿼리는 다음에서 지원됩니다.

- [대시보드](../../dashboards/build-dashboards/create-dashboard/index.md#create-a-dashboard)
- [Explore](../../explore/query-editor.md)
- [어노테이션](../../dashboards/build-dashboards/annotate-visualizations/index.md#add-annotation-queries)
- [노트북](https://grafana.com/docs/grafana/latest/visualizations/notebooks/)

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

저장된 쿼리에 접근하려면 다음과 같이 합니다.

- 쿼리 편집기 창에서 **Replace**를 클릭합니다.
- 쿼리 편집기 사이드바에서 파란색 더하기 기호를 클릭하고 **Add saved query**를 선택합니다.

[그림: 저장된 쿼리에 접근하기](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-add-save-reuse-query-v13.1.png)

**Add saved query**를 클릭하면 쿼리가 추가되고, **Replace**를 클릭하면 설정된 쿼리가 업데이트됩니다.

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

1. 쿼리 편집기에서 **Save**를 클릭합니다.

    [그림: 쿼리 저장](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-save-query-v13.1.png)

1. **Saved queries** 대화 상자에서 나중에 찾기 쉬운 쿼리 제목을 입력합니다.
1. (선택 사항) 설명과 관련 태그를 입력합니다.
1. **Save**를 클릭합니다.

### 저장된 쿼리의 변수

저장된 쿼리에 변수가 포함되어 있으면 쿼리를 수정하지 않고 쿼리의 변수를 대체할 수 있습니다.
변수 이름이나 사용할 수 있는 값이 대시보드마다 다른 환경에서 유용합니다.

원래 변수를 다음 중 하나에 매핑할 수 있습니다.

- 대시보드의 변수
- 입력한 사용자 지정 값

[그림: 변수가 대체된 저장된 쿼리](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-saved-query-variable-v13.0.png)

Grafana는 쿼리를 대시보드에 삽입하기 전에 선택 사항을 쿼리에 적용합니다.
하지만 대체는 쿼리를 재사용할 때만 적용되며 원래 저장된 쿼리는 변경되지 않습니다.

### 저장된 쿼리를 코드로 관리하기

Grafana Terraform 프로바이더로 저장된 쿼리를 코드로 관리할 수 있으며, 이를 통해 쿼리 라이브러리의 버전을 관리하고 여러 인스턴스에서 일관되게 유지할 수 있습니다.
자세한 내용은 [Terraform을 사용하여 저장된 쿼리 관리하기](https://grafana.com/docs/grafana/latest/as-code/terraform/grafana-resources/manage-saved-queries/)를 참고하세요.

### 알려진 제한 사항

- 쿼리를 저장할 때 유효성 검사를 수행하지 않으므로 잘못된 쿼리가 저장될 수 있습니다. 저장하기 전에 쿼리가 제대로 동작하는지 확인해야 합니다.
- 최대 1000개의 쿼리를 저장할 수 있습니다.

## 쿼리 편집기 탐색하기

패널의 쿼리 편집기에는 다음 요소가 있습니다.
숫자 위에 커서를 올리면 쿼리 편집기 요소에 대한 정보가 표시됩니다.

[그림: 주석이 달린 Grafana 패널 쿼리 편집기 이미지](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-query-editor-imagemap-v13.1.png)

1. **사이드바**

    사이드바에는 쿼리, 표현식, 변환이 오류, 숨김, 비활성화 같은 상태를 나타내는 시각적 표시기와 함께 색으로 구분된 카드로 표시되며, 바닥글에는 전체 항목 수가 표시됩니다.

1. **Data/Alerts 버튼**

    버튼을 클릭하여 데이터 파이프라인과 관련 경보 사이를 이동합니다. **Alerts**에는 경보 규칙 만들기를 시작하는 옵션이 있습니다.

1. **누적 뷰 아이콘**

    [누적 뷰](#navigate-the-query-editor)는 편집기 창에 모든 쿼리, 표현식, 변환을 단일 목록으로 표시합니다.

1. **다중 선택**

    사이드바 바닥글에서 **Select...**를 클릭하여 다중 선택 모드로 들어간 다음, 작업하려는 항목을 선택하여 대량 작업을 수행합니다. `Shift` 키를 누른 채 클릭하여 범위를 선택할 수도 있습니다. 선택한 항목이 모두 쿼리이면 모든 쿼리의 데이터 소스를 한 번에 변경할 수 있습니다.

1. **쿼리와 표현식**

    작성한 쿼리와 표현식의 목록입니다. 사이드바에서 카드를 클릭하면 해당 쿼리나 표현식이 오른쪽 편집기 창에 표시됩니다. 파란색 더하기 기호를 클릭하여 새 쿼리, 저장된 쿼리 또는 표현식을 추가합니다. 표현식에 대한 자세한 내용은 [표현식을 사용하여 데이터 조작하기](expression-queries/index.md)를 참고하세요.

1. **변환**

    추가한 모든 변환의 목록입니다. 새 변환을 추가하려면 파란색 더하기 기호를 클릭합니다.

1. **편집기 창**

1. **데이터 소스 선택기**

    쿼리할 데이터 소스를 선택합니다. 데이터 소스에 대한 자세한 내용은 [데이터 소스](../../../datasources/index.md)를 참고하세요.

1. **쿼리 이름 편집기**

    쿼리, 표현식, 변환을 만들고 설정하는 작업 공간입니다. 사이드바에서 선택한 항목을 표시하고, 설정을 편집하고, 사용할 수 있는 편집 모드 사이를 전환하고, 옵션을 설정하고, 쿼리를 실행하여 결과를 검사하는 제어를 제공합니다.

1. **Builder/Code 모드**

    일부 데이터 소스의 쿼리를 만들 때 버튼을 클릭하여 빌더와 코드 편집기 모드 사이를 전환합니다.

1. **쿼리 옵션**

    편집기 창의 바닥글에서 **Query options**를 클릭하여 최대 데이터 가져오기 매개변수와 쿼리 실행 시간 간격을 설정하는 옵션에 접근합니다.

1. **쿼리 검사기 버튼**

    편집기 창의 바닥글에서 **Inspect queries**를 클릭하여 쿼리를 보고 최적화할 수 있는 쿼리 검사기 패널을 엽니다.

Grafana는 쿼리, 표현식, 변환을 각각 자체 카드와 편집기 창이 있는 행으로 구성합니다.
쿼리와 표현식은 기본적으로 문자(A, B, C 등)로 식별됩니다.

목록에서 카드를 끌어서 놓아 요소의 순서를 다시 배열할 수도 있습니다.

카드 위에 커서를 올리면 카드 옆에 파란색 더하기 기호가 나타납니다.
이를 사용하여 해당 위치에 쿼리, 표현식 또는 변환을 추가할 수 있습니다.
카드 위에 커서를 올리면 특정 데이터 요소에 대한 복제, 숨기기, 삭제 작업도 표시됩니다.

[그림: 커서를 올렸을 때 사용할 수 있는 작업을 보여 주는 쿼리 카드.](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-query-editor-card-actions-v13.1.png)

쿼리, 표현식 또는 변환이 많은 파이프라인의 경우 사이드바를 전체 높이로 확장하여 모든 것을 한 번에 볼 수 있습니다.

[그림: 사이드바가 확장된 쿼리 편집기](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-query-editor-expanded-v13.1.png)

누적 뷰를 사용하여 편집기 창에서 모든 데이터 요소를 한 번에 볼 수도 있습니다.
이 뷰에서 카드를 클릭하면 해당 요소로 이동합니다.

[그림: 누적 뷰의 쿼리 편집기](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-query-editor-stacked-view-v13.1.png)

## 쿼리 추가하기

쿼리는 Grafana가 대시보드 패널에 시각화하는 데이터를 반환합니다.
패널을 만들면 Grafana가 기본 데이터 소스를 자동으로 선택합니다.

패널에 쿼리를 추가하려면 다음 단계를 따르세요.

1. 쿼리를 추가하려는 패널의 아무 부분에나 커서를 올리고 **Configure visualization**을 클릭합니다.

    쿼리 편집기 창에 첫 번째 쿼리 카드가 추가되고 선택된 상태로 패널이 편집 모드로 열립니다.

1. 편집기 창에서 **Data source** 드롭다운 메뉴를 클릭하고 데이터 소스를 선택합니다.

    새 대시보드를 만드는 경우 첫 번째 패널을 추가할 때 데이터 소스를 선택하라는 메시지가 표시됩니다.

1. **Query options**를 클릭하여 필요한 최대 데이터 포인트 수를 설정합니다.

    쿼리 옵션에 대한 자세한 내용은 [쿼리 옵션](#query-options)을 참고하세요.

1. 쿼리를 만들려면 다음 중 하나를 수행합니다.
    - 데이터 소스의 쿼리 언어로 쿼리를 작성하거나 구성합니다.
    - **Replace**를 클릭하여 저장된 쿼리를 재사용합니다.

    !!! note

        [저장된 쿼리](#saved-queries)는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다.

1. (선택 사항) 재사용하기 위해 [쿼리를 저장](#save-a-query)하려면 편집기 창에서 **Save**를 클릭합니다.
1. (선택 사항) 필요에 따라 쿼리를 더 추가하려면 사이드바에서 **Queries & Expressions** 옆의 파란색 더하기 기호를 클릭하고 **Add query** 또는 **Add saved query**를 선택합니다.

1. 편집기 창에서 **Run queries**를 클릭합니다.

Grafana가 데이터 소스를 쿼리하고 데이터를 시각화합니다.

## 쿼리 관리하기

다음 표는 각 쿼리에 대해 수행할 수 있는 작업을 설명합니다.

| 아이콘 | 설명 |
| ------- | -------------------------------------------- |
| [그림: 쿼리 바꾸기 아이콘](https://grafana.com/media/docs/grafana/panels-visualizations/replace-query-icon-v13.1.png) | 설정된 쿼리를 저장된 쿼리로 바꿉니다. 자세한 내용은 [저장된 쿼리](#saved-queries)를 참고하세요(Enterprise와 Cloud 전용). |
| [그림: 쿼리 저장 아이콘](https://grafana.com/media/docs/grafana/panels-visualizations/save-to-query-icon.png) | 쿼리를 저장합니다. 재사용할 수 있도록 쿼리를 저장합니다. **Replace**를 클릭하여 저장된 쿼리에 접근합니다. 자세한 내용은 [저장된 쿼리](#saved-queries)를 참고하세요(Enterprise와 Cloud 전용). |
| [그림: 기록된 쿼리 만들기 아이콘](https://grafana.com/media/docs/grafana/panels-visualizations/create-recorded-query-icon.png) | [기록된 쿼리](https://grafana.com/docs/grafana/latest/administration/recorded-queries/)를 만듭니다. 정해진 간격으로 데이터 포인트의 스냅숏을 만들어 시간에 따른 추세를 볼 수 있습니다(Enterprise와 Cloud 전용). |
| [그림: 숨기기 아이콘](https://grafana.com/static/img/docs/queries/hide-query-icon-7-0.png) | 쿼리를 숨깁니다. Grafana는 숨긴 쿼리를 데이터 소스에 보내지 않습니다. |
| [그림: 제거 아이콘](https://grafana.com/static/img/docs/queries/remove-query-icon-7-0.png) | 쿼리를 제거합니다. 쿼리를 제거하면 영구적으로 삭제되지만, 이전에 저장된 패널 버전으로 되돌려 삭제된 쿼리를 복구할 수 있는 경우도 있습니다. |
| [그림: 복제 아이콘](https://grafana.com/static/img/docs/queries/duplicate-query-icon-7-0.png) | 쿼리를 복사합니다. 비슷한 복잡한 쿼리를 여러 개 다루면서 다양한 변형을 실험하거나 약간만 수정하려는 경우 쿼리 복제가 유용합니다. 이 옵션에 접근하려면 **More query actions** 메뉴를 클릭합니다. |
| [그림: 도움말 아이콘](https://grafana.com/static/img/docs/queries/query-editor-help-7-4.png) | 쿼리 편집기 도움말을 토글합니다. 데이터 소스에서 지원하는 경우 이 아이콘을 클릭하면 쿼리 편집기 사용 방법에 대한 정보가 표시되거나 일반적인 쿼리에 빠르게 접근할 수 있습니다. 이 옵션에 접근하려면 **More query actions** 메뉴를 클릭합니다. |

## 쿼리 옵션

편집기 창의 바닥글에서 **Query options**를 클릭하여 선택한 데이터 소스의 설정을 봅니다.
여기서 변경한 내용은 이 패널에서 만든 쿼리에만 영향을 줍니다.

[그림: 데이터 소스 쿼리 옵션](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-query-options-v13.1.png)

Grafana가 설정한 기본값은 진한 회색 텍스트로 표시됩니다.
변경 사항은 흰색 텍스트로 표시됩니다.
필드를 기본 설정으로 되돌리려면 필드에서 흰색 텍스트를 삭제합니다.

### Max data points

데이터 소스가 지원하는 경우 반환되는 각 시리즈의 최대 데이터 포인트 수를 설정합니다.
쿼리가 최대 데이터 포인트 설정보다 많은 데이터 포인트를 반환하면 데이터 소스는 평균, 최대 또는 다른 함수로 집계하여 반환되는 포인트 수를 줄입니다.

포인트 수를 제한하여 쿼리 성능을 향상하거나 시각화된 선을 매끄럽게 할 수 있습니다.
기본값은 그래프의 너비(또는 픽셀 수)입니다. 그래프 패널에 표시할 공간이 있는 만큼만 데이터 포인트를 시각화할 수 있기 때문입니다.

기본값은 패널의 픽셀 너비에 따라 달라지므로 같은 대시보드도 화면의 패널 크기에 따라 데이터가 다르게 시각화될 수 있습니다.
패널 메뉴에서 **View**를 클릭하거나 `v`를 눌러 패널을 열면 패널이 창을 채우도록 확장됩니다.
이는 대시보드의 그리드 레이아웃을 변경하지 않지만 패널이 렌더링에 사용할 픽셀이 더 많아집니다.
픽셀이 많아지면 Grafana는 더 많은 데이터 포인트를 요청할 수 있어 해상도가 높아지고 포인트 사이의 단계 크기가 줄어듭니다.
따라서 같은 쿼리도 대시보드 그리드보다 보기 모드에서 더 상세한 시리즈를 반환할 수 있습니다.

두 뷰에서 일관된 시각적 표현을 얻으려면 **Max data points**를 고정된 값으로 설정합니다.
예를 들어 `100`으로 설정하면 Grafana는 패널의 픽셀 너비와 관계없이 100개 이하의 포인트를 요청합니다.
즉 패널이 대시보드 그리드에 있든 보기 모드에 있든 쿼리 해상도가 더 일관되게 유지됩니다.

!!! note

    **Max data points**의 기본값은 패널의 픽셀 너비이므로 패널의 크기를 조절하면 데이터 소스가 반환하는 포인트 수가 변경됩니다. 이는 시각적 해상도뿐만 아니라 변환, 리듀서 계산(통계, 게이지, 막대 게이지 같은 시각화의 **Calculation** 옵션), 표현식처럼 해당 데이터에서 계산되는 모든 값에 영향을 줍니다. 패널의 계산된 값이 크기에 따라 바뀌면 **Max data points**를 고정된 값으로 설정하거나 **Min interval**을 설정하여 해상도를 안정시키세요.

스트리밍 데이터에서 Grafana는 롤링 버퍼에 최대 데이터 포인트 값을 사용합니다.
스트리밍은 데이터의 연속적인 흐름이며, 버퍼링은 스트림을 청크로 나눕니다.
예를 들어 Loki는 라이브 테일링 모드에서 데이터를 스트리밍합니다.

### Min interval

자동으로 계산되는 간격의 최소 제한을 설정하며, 일반적으로 최소 스크레이프 간격입니다.
데이터 포인트가 15초마다 저장된다면 간격을 그보다 낮게 설정해도 이점이 없습니다.
더 굵은 단위로 잘 동작하는 쿼리를 가져오기 위해 스크레이프 간격보다 높은 최솟값으로 설정할 수도 있습니다.

!!! note

    **Min interval**은 Prometheus의 최소 단계에 해당합니다. Prometheus는 범위를 간격에 맞추므로 Prometheus 간격을 변경하면 쿼리 범위의 시작과 끝이 변경될 수 있습니다. 자세한 내용은 [Min step](../../../datasources/prometheus/query-editor/index.md#min-step)을 참고하세요.

### Interval

시간별로 데이터 포인트를 집계하거나 그룹화할 때 사용할 수 있는 시간 범위를 설정합니다.

Grafana는 템플릿 쿼리에서 변수로 사용할 수 있는 적절한 간격을 자동으로 계산합니다.
`$__interval` 변수는 `2m`이나 `1d` 같은 형식이 지정된 기간 문자열을 반환합니다. `$__interval_ms` 변수는 밀리초 단위의 간격을 반환합니다.

간격은 일반적으로 합계나 평균 같은 집계 함수에서 사용됩니다.
예를 들어 간격 변수를 사용하는 Prometheus 쿼리는 `rate(http_requests_total[$__interval])`입니다.

이 자동 간격은 그래프의 너비를 기준으로 계산됩니다.
사용자가 시각화를 축소하면 간격이 커져 더 굵은 단위로 집계됩니다.
마찬가지로 사용자가 확대하면 간격이 줄어 더 세밀한 단위로 집계됩니다.

자세한 내용은 [내장 변수](../../dashboards/variables/built-in-variables.md)를 참고하세요.

### Relative time

개별 패널의 상대 시간 범위를 재정의하여 대시보드의 오른쪽 위 모서리에 있는 대시보드 시간 선택기에서 선택한 것과 다르게 만듭니다.
이를 사용하여 같은 대시보드에 서로 다른 기간이나 날짜의 메트릭을 표시할 수 있습니다.

!!! note

    대시보드의 시간 범위가 절대 시간 범위이면 패널 시간 재정의는 효과가 없습니다.

| 예 | Relative time 필드 |
| ---------------- | ------------------- |
| 최근 5분 | `now-5m` |
| 오늘 지금까지 | `now/d` |
| 최근 5일 | `now-5d/d` |
| 이번 주 지금까지 | `now/w` |
| 최근 2년 | `now-2y/y` |

[Grafana Play: 시간 범위 재정의](https://play.grafana.org/d/000000041/)

### Time shift

시간 선택기를 기준으로 시작과 끝을 이동하여 개별 패널의 시간 범위를 재정의합니다.
예를 들어 패널의 시간 범위를 대시보드 시간 선택기보다 두 시간 앞으로 이동할 수 있습니다.

!!! note

    대시보드의 시간 범위가 절대 시간 범위이면 패널 시간 재정의는 효과가 없습니다.

| 예 | Time shift 필드 |
| -------------------- | ---------------- |
| 지난주 전체 | `1w/w` |
| 2주 전 한 주 전체 | `2w/w` |
| 지난달 전체 | `1M/M` |
| 올해 전체 | `1d/y` |
| 작년 전체 | `1y/y` |

!!! caution

    반올림 접미사 없이 `1M` 같은 월 오프셋만 사용하지 마세요.
    달마다 길이가 다르므로 단순한 `1M` 이동은 일관되지 않은 결과를 만들 수 있습니다.
    예를 들어 30일인 달에서 이동하면 종료 날짜가 예상치 않게 잘릴 수 있습니다.

    이동한 범위를 실제 달력의 월 경계에 맞추려면 대신 `1M/M`을 사용하세요.
    `/M` 접미사는 이동한 범위의 시작과 끝을 월의 시작으로 내림하여 현재 달의 길이와 관계없이 일관된 동작을 보장합니다.

### Cache timeout

이 옵션은 데이터 소스에서 사용할 수 있는 경우에만 표시됩니다.
시계열 저장소에 쿼리 캐시가 있으면 기본 캐시 타임아웃을 재정의합니다.
이 값은 초 단위의 숫자 값으로 지정합니다.
