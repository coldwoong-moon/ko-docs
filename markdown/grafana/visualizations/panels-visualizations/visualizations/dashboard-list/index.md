<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/dashboard-list/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드 목록

대시보드 목록을 사용하면 다른 대시보드로 가는 동적 링크를 표시할 수 있습니다. 별표 표시한 대시보드, 최근에 본 대시보드, 검색 쿼리, 대시보드 태그를 사용하도록 목록을 설정할 수 있습니다.

[그림: 대시보드 목록 시각화](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-dashboard-list-v11.6.png)

대시보드가 로드될 때마다 이 패널은 대시보드 목록을 쿼리하여 항상 최신 결과를 제공합니다.

설명이 있는 대시보드는 대시보드 링크 옆에 정보 아이콘이 표시됩니다. 설명을 보려면 아이콘 위로 마우스를 가져갑니다.

대시보드 목록 시각화를 사용하여 추적하려는 중요한 대시보드의 목록을 표시할 수 있습니다.

## 대시보드 목록 시각화 설정하기

[대시보드](../../../dashboards/build-dashboards/create-dashboard/index.md)를 만든 후 대시보드 목록 시각화를 설정하는 방법은 다음 동영상을 참고하세요.

[동영상](https://www.youtube.com/watch?v=MserjWGWsh8)

[Grafana Play: 대시보드 목록 시각화](https://play.grafana.org/d/fdlojrg7daebka/)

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

### Dashboard list options

대시보드 목록 시각화를 조정하려면 다음 옵션을 사용합니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Include current time range | 현재 대시보드의 시간 범위를 대시보드 목록 링크에 전파합니다. 링크를 클릭하면 표시된 시간 범위가 이미 설정된 상태로 연결된 대시보드가 열립니다. |
| Include current template variable values | 쿼리 매개변수로 사용 중인 템플릿 변수를 대시보드 목록 링크에 포함합니다. 링크를 클릭하면 연결된 대시보드에서 일치하는 템플릿이 링크의 값으로 설정됩니다. 더 알아보려면 [대시보드 URL 변수](../../../dashboards/build-dashboards/create-dashboard-url-variables/index.md)를 참고하세요. |
| Starred | 별표 표시한 대시보드를 알파벳순으로 표시합니다. |
| Recently viewed | 최근에 본 대시보드를 본 순서대로 표시하며, 가장 최근에 본 대시보드가 먼저 나옵니다. |
| Search | 검색에서 반환된 대시보드를 표시합니다. 결과에는 **Query**, **Folder**, **Tags** 필터가 사용됩니다. **Query**가 비어 있으면 모든 대시보드 이름과 일치합니다. **Query**와 **Tags**에는 변수 보간이 지원됩니다. 예: `$my_var` 또는 `${my_var}`. |
| Show headings | 활성화된 섹션의 제목이 표시됩니다. 섹션은 다음과 같습니다.<ul><li>**Starred dashboards**</li><li>**Recently viewed dashboards**</li><li>**Search**</li> |
| Show folder names | 대시보드가 있는 폴더의 이름을 표시합니다. |
| Max items | 섹션마다 나열할 최대 항목 수를 설정합니다. "10"을 입력하고 **Starred**와 **Recently viewed** 대시보드를 활성화하면 패널은 각 섹션에 10개씩 총 20개까지 대시보드를 표시합니다. |
| [Query](#query) | 대시보드 이름으로 검색합니다. 이 옵션은 **Search** 스위치가 켜져 있을 때만 적용됩니다. |
| [Folder](#folder) | 선택한 폴더의 대시보드만 대시보드 목록에 표시됩니다. 이 옵션은 **Search** 스위치가 켜져 있을 때만 적용됩니다. |
| [Tags](#tags) | 태그로 검색합니다. 이 옵션은 **Search** 스위치가 켜져 있을 때만 적용됩니다. |

#### Query

이 필드를 사용하여 대시보드 이름으로 검색합니다. 쿼리 용어는 대소문자를 구분하지 않으며 부분 값도 허용됩니다.
예를 들어 "Indoor Temps"와 "Outdoor temp"라는 대시보드가 있을 때 "temp"라는 단어를 입력하면 두 결과가 모두 반환됩니다.
이 옵션은 **Search** 스위치가 켜져 있을 때만 적용됩니다.

#### Folder

선택한 폴더의 대시보드만 검색 결과에 포함되어 대시보드 목록에 표시됩니다.
모든 대시보드를 검색 결과에 포함하려면 최상위 **Dashboards** 폴더를 선택합니다.
이 옵션은 **Search** 스위치가 켜져 있을 때만 적용됩니다.

#### Tags

검색에 사용할 태그를 입력합니다. 태그는 입력하는 동안 나타나지 않으며 대소문자를 구분합니다.
여러 태그를 지정하면 대시보드가 모든 태그와 일치해야 합니다.

여러 태그, 쿼리 문자열, 폴더가 있으면 대시보드 목록은 *모든* 조건과 일치하는 대시보드를 표시합니다.

이 옵션은 **Search** 스위치가 켜져 있을 때만 적용됩니다.
