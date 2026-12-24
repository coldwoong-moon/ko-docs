<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/panels-visualizations/visualizations/text/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 텍스트

텍스트 시각화를 사용하면 대시보드에 텍스트나 HTML을 포함할 수 있습니다.
맥락 정보와 설명을 추가하거나 복잡한 HTML을 포함하는 데 사용할 수 있습니다.

예를 들어 대시보드에 중요한 링크를 표시하려는 경우 텍스트 시각화를 사용하여 이러한 링크를 추가할 수 있습니다.

[그림: 중요한 링크를 보여 주는 텍스트 패널](https://grafana.com/media/docs/grafana/panels-visualizations/screenshot-text-visualization-v11.6.png)

[Grafana Play: 텍스트 패널](https://play.grafana.org/d/adl33bxy1ih34b/)

다음이 필요한 경우 텍스트 시각화를 사용합니다.

- 중요한 링크나 유용한 주석을 추가합니다.
- 여러 패널을 해석하거나, 설정을 구성하거나, 표시된 데이터에 따라 특정 작업을 수행하는 방법에 대한 지침이나 안내를 제공합니다.
- 대시보드에 영향을 줄 수 있는 예정된 유지 관리나 다운타임을 알립니다.

## 설정 옵션

다음 절에서는 이 시각화의 패널 편집기 창에서 사용할 수 있는 설정 옵션을 설명합니다. 이러한 옵션은 가능한 한 Grafana에 나타나는 순서대로 나열되어 있습니다.

### Panel options

패널 편집기 창의 **Panel options** 섹션에서 패널 제목, 설명, 표시/숨기기 규칙 같은 옵션을 설정합니다.
더 알아보려면 [패널 옵션 설정하기](../../configure-panel-options/index.md)를 참고하세요.

| 옵션 | 설명 |
| ---------------------- | ------------------------------------------------------------------------------------- |
| Title | 이 필드에 입력한 텍스트는 패널 편집기와 대시보드에서 패널 위쪽에 나타납니다. [직접 정의한 변수](../../../dashboards/variables/index.md)나 [내장 변수](../../../dashboards/variables/built-in-variables.md)를 사용할 수 있습니다. |
| Description | 패널의 용도 같은 중요한 정보를 사용자와 공유하기 위해 패널에 설명을 추가합니다. 이 필드에 입력한 텍스트는 패널의 왼쪽 위 모서리에 있는 툴팁에 나타납니다. 반대로 **Use as subtitle** 스위치를 켜면 설명이 패널 제목 바로 아래에 표시됩니다. [정의한 변수](../../../dashboards/variables/index.md)나 대시보드 범위의 [내장 변수](../../../dashboards/variables/built-in-variables.md)(예: `$__from`, `$__to`, `$__dashboard`, `$__org`, `$__user`)를 사용할 수 있습니다. 쿼리 범위의 전역 변수(예: `$__interval`, `$__interval_ms`)는 이 필드에서 사용할 수 없습니다. |
| Transparent background | 이 스위치를 켜고 꺼서 패널의 배경색을 대시보드와 같게 할지 제어합니다. |
| Panel links | [패널에 링크](../../../dashboards/build-dashboards/manage-dashboard-links/index.md#panel-links)를 추가하여 다른 대시보드, 패널, 외부 웹사이트로 가는 바로 가기를 만듭니다. 패널 제목 옆의 아이콘을 클릭하여 패널 링크에 접근합니다. |
| Auto fit | 자동 그리드 레이아웃에서 패널 크기를 내용에 맞출지 행 높이를 유지할지 설정합니다. 레이아웃 설정을 따르려면 **Default**를, 재정의하려면 **On** 또는 **Off**를 선택합니다. 자세한 내용은 [Auto fit](#auto-fit)을 참고하세요. (공개 프리뷰) |
| Repeat options | 선택한 변수의 각 값에 대해 패널을 반복할지 여부를 설정합니다. |
| Show/hide rules | 다양한 규칙에 따라 패널을 표시하거나 숨길지 여부를 설정합니다. |

#### Auto fit

!!! note

    Auto fit은 현재 [공개 미리 보기](https://grafana.com/docs/release-life-cycle/) 상태입니다. 기능 토글: `grafana.dashboardsAutoHeightPanels`

자동 그리드 레이아웃을 사용하는 대시보드에서는 이 시각화가 있는 패널의 크기를 고정된 행 높이가 아니라 내용에 맞출 수 있습니다.
각 패널은 레이아웃에 설정된 **Min height**와 **Max height** 범위 안에서 커지거나 작아집니다.
내용이 최대 높이보다 크면 패널은 더 이상 커지지 않고 내용이 스크롤됩니다.

개별 패널의 레이아웃 설정을 재정의하려면 패널을 선택하고 사이드바의 **Auto fit** 섹션에서 다음 옵션 중 하나를 선택합니다.

- **Default:** 패널이 레이아웃 설정을 따릅니다.
- **On:** 레이아웃의 **Auto fit**이 꺼져 있어도 패널이 내용에 맞춰집니다.
- **Off:** 레이아웃의 **Auto fit**이 켜져 있어도 패널이 행 높이를 유지합니다.

자세한 내용은 [패널을 내용에 자동으로 맞추기](../../../dashboards/build-dashboards/create-dashboard/index.md#auto-fit-panels-to-content)를 참고하세요.

### Text options

텍스트 시각화를 조정하려면 다음 옵션을 사용합니다.

| 옵션 | 설명 |
| ------ | ----------- |
| Mode | 포함된 콘텐츠가 표시되는 방식을 결정합니다. 다음 중에서 선택합니다.<ul><li>**Markdown** - 콘텐츠를 [마크다운](https://en.wikipedia.org/wiki/Markdown)으로 서식 지정합니다.</li><li>**HTML** - 콘텐츠를 [새니타이즈된](https://github.com/grafana/grafana/blob/main/packages/grafana-data/src/text/sanitize.ts) HTML로 렌더링합니다. 출력을 더 직접적으로 제어해야 하면 HTML을 직접 입력할 수 있게 해 주는 [disable_sanitize_html](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#disable_sanitize_html) 플래그를 설정할 수 있습니다.</li><li>**Code** - 읽기 전용 코드 편집기 안에 콘텐츠를 렌더링합니다. 콘텐츠의 [변수](../../../dashboards/variables/variable-syntax.md)는 확장되어 표시됩니다.</li></ul><p>iframe과 다른 웹사이트를 포함할 수 있게 하려면 배포 방식에 따라 Grafana `config.ini`나 환경 변수에서 `allow_embedding = true`를 설정해야 합니다.</p> |
| Content | 표시할 텍스트를 입력합니다. 콘텐츠는 **Mode**에 따라 Markdown, HTML, 코드를 지원합니다. 대시보드 변수는 콘텐츠에서 보간됩니다. |
| Language | 텍스트 모드로 **Code**를 선택한 경우 포함된 텍스트에 구문 강조를 적용할 적절한 언어를 선택합니다. JSON, YAML, XML, TypeScript, SQL, Go, Markdown, HTML, Plain text 중에서 선택합니다. 기본값은 Plain text입니다. |
| Show line numbers | 텍스트 모드로 **Code**를 선택한 경우 패널 미리 보기에 줄 번호를 표시합니다. |
| Show mini map | 텍스트 모드로 **Code**를 선택한 경우 패널 미리 보기에 포함된 텍스트의 작은 개요를 표시합니다. |
