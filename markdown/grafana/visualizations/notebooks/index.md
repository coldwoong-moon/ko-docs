<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/notebooks/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 노트북

!!! note

    노트북은 현재 [공개 미리 보기](https://grafana.com/docs/release-life-cycle/) 상태입니다. 기능 토글: `dashboard.notebooks`

노트북은 Grafana의 단일 문서에 메모, 쿼리, 시각화를 결합합니다.
문제를 조사하고, 찾은 내용을 설명하고, 근거 데이터를 팀과 공유하는 방법을 제공합니다.
노트북을 직접 시작하거나 [Grafana Assistant로 만들](#create-notebooks-from-grafana-assistant-workspace) 수 있습니다.

텍스트 블록은 메모와 맥락을 담으며, 패널과 쿼리는 수동으로 추가하거나 [Dashboards, Explore, Logs Drilldown에서](#add-panels-from-dashboards-explore-and-logs-drilldown) 추가할 수 있습니다.
쿼리와 시각화를 포함한 모든 블록을 직접 편집할 수 있으며, 조사가 진행됨에 따라 블록의 순서를 바꾸거나 제거할 수 있습니다.

노트북은 문제 해결, 조사 인계, 인시던트 사후 검토를 용이하게 합니다.

[그림: 과도한 시리즈에 대한 조사가 담긴 노트북](https://grafana.com/media/docs/grafana/dashboards/screenshot-notebook-v13.3.png)

## 노트북 관리하기

**Notebooks** 페이지에는 조직의 모든 노트북과 함께 각 노트북에 대한 다음 세부 정보가 나열됩니다.

- 제목
- 작성자 사용자 이름
- 태그
- 생성 날짜
- 마지막 업데이트 날짜

[그림: Notebooks 페이지](https://grafana.com/media/docs/grafana/dashboards/screenshot-notebooks-list-page-v13.3.png)

노트북 제목으로 페이지를 검색하고, 태그나 직접 작성한 노트북으로 필터링할 수 있습니다.

각 노트북 행에는 **Edit** 버튼과 다음 작업에 접근할 수 있는 메뉴가 있습니다.

- 공유 가능한 링크 복사하기
- 원시 Markdown을 복사하여 내보내기
- .md 파일을 다운로드하여 내보내기
- 호환되는 이미지 렌더러를 사용할 수 있는 경우 PDF로 내보내기
- 삭제하기

노트북 안의 도구 모음에서도 이러한 모든 옵션에 접근할 수 있습니다.

[그림: 작업 메뉴가 열려 있는 노트북의 도구 모음](https://grafana.com/media/docs/grafana/dashboards/screenshot-notebook-toolbar-v13.3.png)

!!! note

    노트북 링크를 공유해도 노트북이나 해당 데이터 소스에 대한 접근 권한이 부여되지는 않습니다.
    받는 사람에게 노트북을 보고 패널에서 사용하는 데이터 소스를 쿼리할 권한이 있어야 합니다.

노트북을 원시 Markdown이나 .md 파일로 내보내면 패널은 시각화가 아니라 다음과 같이 JSON 코드 블록으로 렌더링됩니다.

```json
[
  {
    "refId": "A",
    "datasource": "grafanacloud-usage",
    "type": "prometheus",
    "query": {
      "expr": "grafanacloud_org_metrics_billable_series"
    }
  }
]
```

PDF로 내보내면 렌더링된 시각화가 유지됩니다.

## 노트북 추가하기

기본적으로 뷰어는 노트북을 읽을 수 있습니다. 편집자와 관리자는 노트북을 만들고, 편집하고, 삭제할 수 있습니다.

**Notebooks** 페이지에서 노트북을 만들려면 다음 단계를 따릅니다.

1. **+ New notebook**을 클릭합니다.

    Grafana의 모든 페이지 상단에 있는 드롭다운 메뉴에서 **New notebook**을 클릭하거나 명령 팔레트에서 **New notebook**을 검색하여 노트북을 만들 수도 있습니다.

1. (선택 사항) 노트북 제목을 설명적이고 검색하기 쉬운 제목으로 업데이트합니다.
1. (선택 사항) 노트북의 주제를 더 명확히 정의하는 태그를 추가합니다.
1. 입력을 시작하여 텍스트 블록을 만들거나 블록 아래의 다음 버튼 중 하나를 클릭합니다.
    - **Heading**: H1 제목을 추가합니다.
    - **Paragraph**: Markdown으로 서식을 지정할 수 있는 텍스트 블록을 추가합니다.
    - **Code**: 코드 블록을 추가합니다. Go, SQL, 일반 텍스트 같은 언어를 선택합니다.
    - **Visualization**: 아래에 쿼리 편집기가 있는 빈 시각화를 추가합니다. 노트북에서 시각화를 설정하는 방법에 대한 자세한 내용은 이 페이지의 [시각화 블록](#visualization-blocks) 섹션을 참고하세요. 대신 저장된 쿼리에서 시작하려면 [저장된 쿼리에서 시각화 추가하기](#add-a-visualization-from-a-saved-query)를 참고하세요.

    슬래시(`/`)를 입력하여 선택할 수 있는 블록 유형 목록을 열 수도 있습니다.

1. 필요한 만큼 블록을 추가합니다.

    새 블록은 자동으로 이전 블록 뒤에 추가됩니다. 이전 블록 위에 블록을 추가하려면 블록의 왼쪽 상단에 있는 더하기 아이콘을 클릭합니다.

    [그림: 현재 블록 위에 노트북 블록 추가하기](https://grafana.com/media/docs/grafana/dashboards/screenshot-notebook-add-block-above-v13.3.png)

1. 필요에 따라 다음을 수행합니다.
    - 각 블록 왼쪽의 끌어서 놓기 핸들을 사용하여 순서를 변경합니다.
    - 오른쪽 상단의 **Block actions** 메뉴를 클릭하여 복제 또는 삭제 옵션에 접근합니다.

    [그림: 작업 메뉴가 열려 있는 노트북 블록](https://grafana.com/media/docs/grafana/dashboards/screenshot-notebook-block-actions-v13.3.png)

1. 노트북 도구 모음에서 필요에 따라 다음 작업을 수행합니다.
    - 노트북 상단의 실행 취소 및 다시 실행 아이콘을 클릭하여 변경 사항을 되돌리거나 다시 적용합니다.
    - 노트북의 시간 범위를 변경합니다.
    - 노트북의 새로 고침 빈도를 변경합니다.

    [그림: 노트북 도구 모음](https://grafana.com/media/docs/grafana/dashboards/screenshot-notebook-toolbar-simple-v13.3.png)

1. 변경을 마치면 도구 모음에서 **View**를 클릭하여 편집 모드를 종료합니다.

노트북은 변경 사항을 자동으로 저장합니다.
자세한 내용은 이 페이지의 [저장 상태](#save-status) 섹션을 참고하세요.

### 저장 상태

노트북은 [실행 취소 및 다시 실행](#undo-and-redo-changes)으로 변경한 내용을 포함하여 편집 내용을 자동으로 저장합니다.
저장 상태는 노트북 상단의 실행 취소 및 다시 실행 아이콘 옆에 표시됩니다.
가능한 저장 상태는 다음과 같습니다.

- Unsaved changes(저장되지 않은 변경 사항)
- Saving…(저장 중)
- Saved(저장됨)
- Save failed(저장 실패)

저장에 실패하면 오류를 확인하고, 페이지를 떠나기 전에 사용 가능한 경우 **Retry**를 사용합니다.

## 노트북 편집하기

노트북을 편집하려면 다음 단계를 따릅니다.

1. **Notebooks**로 이동합니다.
1. 업데이트할 노트북의 행에서 **Edit**를 클릭합니다.
1. 필요한 내용을 변경합니다.
1. 노트북 업데이트를 마치면 **View**를 클릭하여 편집 모드를 종료합니다.

노트북은 변경 사항을 자동으로 저장합니다.

### 체크리스트 추가하기

텍스트 블록에서 체크리스트를 사용하여 단계나 후속 작업을 추적합니다.
노트북을 편집하는 동안 줄 시작 부분에 `[]`를 입력하고 스페이스를 누르면 체크박스가 만들어집니다.
기존 텍스트를 선택하고 서식 도구 모음에서 **Checklist**를 클릭할 수도 있습니다.

체크박스를 클릭하여 항목을 완료 또는 미완료로 표시합니다.
Enter를 누르면 같은 체크리스트에 체크되지 않은 항목이 추가됩니다.
빈 항목에서 Enter를 누르면 체크리스트를 벗어납니다.

체크리스트는 `- [ ] Review the logs`와 `- [x] Confirm the time range` 같은 Markdown 작업 구문도 지원합니다.
체크 상태는 자동으로 저장되며 Markdown 내보내기에 유지됩니다.
보기 모드에서 체크박스는 읽기 전용입니다.

### 변경 실행 취소 및 다시 실행하기

변경 사항을 실행 취소하거나 다시 실행하여 노트북을 편집할 수도 있습니다.
실행 취소 및 다시 실행 아이콘은 노트북 상단의 도구 모음에 있습니다.
두 버튼 중 하나 위에 커서를 올리면 되돌리거나 다시 적용할 변경 사항이 툴팁에 표시됩니다.

실행 취소나 다시 실행으로 삭제된 노트북을 복원할 수는 없습니다.

## 시각화 블록

시각화 블록은 노트북 안에 쿼리 결과를 표시합니다.
블록의 제목과 쿼리를 편집하거나, 추천된 시각화를 선택하거나, 패널에 자체 시간 범위를 지정할 수 있습니다.

편집 모드에서 시각화 위에 커서를 올리면 컨트롤이 표시됩니다.

[그림: 패널 제목, 시각화 컨트롤, 잠긴 시간 범위, 차트 아래 쿼리 컨트롤이 있는 편집 모드의 노트북](https://grafana.com/media/docs/grafana/dashboards/screenshot-notebook-viz-block-v13.3.png)

시각화 블록에는 다음 컨트롤이 있습니다.

| 컨트롤 | 설명 |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Add title** 또는 **Edit panel title** | **Add title**을 클릭하여 패널 제목을 추가하거나 편집 아이콘을 클릭하여 제목을 업데이트합니다. Enter를 눌러 저장합니다. |
| **Lock panel time range** | 노트북 시간 범위와 독립적으로 패널의 시간 범위를 설정합니다. 잠긴 범위는 패널 위에 표시되며 보기 모드에서도 계속 보입니다. 자세한 내용은 이 페이지의 [패널 시간 범위](#panel-time-range) 섹션을 참고하세요. |
| **Edit query** | 클릭하면 시각화 아래에 쿼리 편집기가 열립니다. 쿼리 행이 접혀 있으면 펼칩니다. 더 이상 표시되지 않게 하려면 **Hide query editor**를 클릭합니다. |
| **Change visualization** | 클릭하면 추천된 시각화 유형 목록이 표시됩니다. 추천은 쿼리를 실행한 후에만 제공됩니다. |
| **Open in Explore** | 클릭하면 새 브라우저 탭의 Explore에서 패널의 쿼리와 시간 범위가 열립니다. 이 옵션은 Explore를 지원하는 패널의 경우 보기 모드에서도 사용할 수 있습니다. Explore에서 변경한 내용은 노트북에 업데이트되지 않습니다. |

노트북에 있는 연결된 라이브러리 패널에서는 제목, 쿼리, 시각화를 편집할 수 없습니다.

### 저장된 쿼리에서 시각화 추가하기

쿼리를 직접 작성하는 대신 [저장된 쿼리](../panels-visualizations/query-transform-data/index.md#saved-queries)에서 시각화 블록을 만들 수 있습니다.
Grafana는 블록에 쿼리를 추가하고 쿼리 결과를 기반으로 시각화 유형을 추천합니다.

!!! note

    저장된 쿼리는 Grafana Enterprise와 Grafana Cloud에서만 사용할 수 있습니다.
    **New from Saved Queries** 옵션은 저장된 쿼리를 읽을 권한이 있는 경우에만 표시됩니다.

저장된 쿼리에서 시각화를 추가하려면 다음 단계를 따릅니다.

1. **Notebooks**로 이동합니다.
1. 시각화를 추가할 노트북을 엽니다.
1. 모드 선택기 드롭다운에서 **Editing**을 클릭합니다.
1. 다음 중 하나를 수행합니다.
    - 빈 텍스트 블록을 바꾸려면 `/`를 입력하고 **Visualization** 위에 마우스를 올린 다음 **New from Saved Queries**를 선택합니다.
    - 다른 블록 위에 시각화를 추가하려면 블록의 왼쪽 상단에 있는 더하기 아이콘을 클릭하고 **Visualization** 위에 마우스를 올린 다음 **New from Saved Queries**를 선택합니다.
    - 노트북 끝에 추가하려면 **Visualization** 드롭다운을 클릭하고 **New from Saved Queries**를 선택합니다.

1. [**Saved queries** 대화 상자](../panels-visualizations/query-transform-data/index.md#saved-queries-dialog-box)에서 사용할 쿼리를 선택합니다.

    쿼리를 선택하지 않고 **Saved queries** 대화 상자를 닫으면 Grafana는 블록을 추가하지 않습니다.

1. **Select query**를 클릭합니다.
1. (선택 사항) 패널 제목을 업데이트합니다.

    블록은 저장된 쿼리 제목을 패널 제목으로 사용하지만 이를 업데이트할 수 있습니다.

1. (선택 사항) 다른 시각화 유형을 선택하려면 패널 헤더 위에 마우스를 올리고 **Change visualization**을 클릭합니다.

    Grafana는 노트북의 시간 범위에 대한 쿼리 결과를 기반으로 시각화 유형을 선택합니다.

### 패널 시간 범위

패널에 별도의 범위를 설정하지 않으면 패널은 노트북의 시간 범위를 사용합니다.
노트북의 시간 범위를 변경할 때 패널의 범위를 독립적으로 유지하려면 패널 시간 잠금을 사용합니다.
잠긴 범위는 패널 위에 표시되며 보기 모드에서도 계속 보입니다.

**Last 30 minutes** 같은 상대 범위는 현재 시간을 기준으로 계속 상대적으로 유지됩니다.
특정 조사 구간을 보존하려면 절대 시작 및 종료 시간을 사용합니다.
시간 범위를 잠가도 쿼리 결과의 스냅샷이 저장되지는 않습니다.

패널 시간 범위를 변경하려면 편집 모드로 돌아가서 잠긴 범위를 클릭합니다.
패널이 다시 노트북의 시간 범위를 따르게 하려면 **Remove time lock**을 클릭합니다.

[그림: 패널 시간 선택기와 시간 잠금을 제거하는 옵션](https://grafana.com/media/docs/grafana/dashboards/screenshot-notebook-panel-time-lock-v13.3.png)

## Dashboards, Explore, Logs Drilldown에서 패널 추가하기

대시보드 패널, Explore 쿼리, Grafana Logs Drilldown 패널을 다시 만들지 않고 노트북으로 가져올 수 있습니다.
이를 통해 조사하면서 여러 소스에서 근거를 수집한 다음 노트북에서 그 주변에 메모를 추가할 수 있습니다.

노트북에 추가된 패널을 업데이트해도 원본 대시보드의 패널, Explore의 쿼리, Logs Drilldown의 패널은 변경되지 않습니다.
원본 대시보드 패널을 변경해도 노트북은 업데이트되지 않습니다.
패널이 라이브러리 패널이면 사본은 라이브러리 패널에 연결되지 않은 일반 패널이므로, 이후 라이브러리 패널을 변경해도 노트북은 업데이트되지 않습니다.

노트북에 패널을 추가하려면 노트북을 편집하거나 만들 권한이 필요합니다.
그러나 편집 모드에 있거나 대시보드를 편집할 권한이 있을 필요는 없습니다.

### 대시보드에서 패널 추가하기

대시보드의 패널을 노트북에 추가하려면 다음 단계를 따릅니다.

1. 추가할 패널이 있는 대시보드로 이동합니다.
1. 패널 위에 커서를 올리고 오른쪽 상단에 나타나는 패널 메뉴 아이콘을 클릭합니다.
1. **Add to notebook**을 선택합니다.
1. **Add panel to notebook** 대화 상자에서 [노트북에 패널 추가 옵션](#add-panel-to-notebook-options)에 설명된 옵션을 설정합니다.
1. **Add to notebook**을 클릭합니다.

노트북은 쿼리, 시각화, 제목을 포함한 패널의 사본을 받습니다.
Grafana는 노트북 끝에 패널을 추가합니다.

### Explore에서 쿼리 추가하기

Explore의 쿼리와 시각화를 노트북에 추가하려면 다음 단계를 따릅니다.

1. Explore에서 쿼리를 작성하고 실행합니다.
1. Explore 도구 모음에서 **Add**를 클릭하고 **Add to notebook**을 선택합니다.
1. **Add panel to notebook** 대화 상자에서 [노트북에 패널 추가 옵션](#add-panel-to-notebook-options)에 설명된 옵션을 설정합니다.
1. **Add to notebook**을 클릭합니다.

노트북은 Explore 창의 쿼리와 쿼리 결과를 기반으로 한 시각화가 포함된 패널을 받습니다.
Grafana는 노트북 끝에 패널을 추가합니다.

### Logs Drilldown에서 패널 추가하기

로그 볼륨, 로그, 테이블, 레이블 또는 필드 분석 패널 같은 [Grafana Logs Drilldown](https://grafana.com/docs/grafana/latest/explore/simplified-exploration/logs/)의 패널을 추가할 수 있습니다.

Logs Drilldown의 패널을 노트북에 추가하려면 다음 단계를 따릅니다.

1. Logs Drilldown에서 추가할 패널로 이동합니다.
1. 패널 위에 커서를 올리고 오른쪽 상단에 나타나는 패널 메뉴 아이콘을 클릭합니다.
1. **Add to Notebook**을 선택합니다.
1. **Add to Notebook** 대화 상자에서 [노트북에 패널 추가 옵션](#add-panel-to-notebook-options)에 설명된 옵션을 설정합니다.
1. **Add to notebook**을 클릭합니다.

노트북은 패널의 LogQL 쿼리, 시각화, 제목이 포함된 패널을 받습니다.
Grafana는 노트북 끝에 패널을 추가합니다.

### 노트북에 패널 추가 옵션

Logs Drilldown에서 **Add to Notebook**이라고 하는 **Add panel to notebook** 대화 상자에는 다음 옵션이 있습니다.

| 옵션 | 설명 |
| --------------------------------------- | ----------- |
| Target notebook | 패널용 노트북을 만들려면 **New notebook**을, 이미 있는 노트북에 패널을 추가하려면 **Existing notebook**을 선택합니다. 노트북을 만들 권한만 있거나 편집할 권한만 있으면 대화 상자에 사용 가능한 옵션만 표시됩니다. |
| Notebook name | 새 노트북을 만들 때 사용할 수 있습니다. 노트북의 고유한 이름을 입력합니다. |
| Search by title | 기존 노트북에 패널을 추가할 때 사용할 수 있습니다. 노트북 제목의 전체 또는 일부를 입력하여 노트북을 찾습니다. 그런 다음 목록에서 선택합니다. |
| Filter by tags | 기존 노트북에 패널을 추가할 때 사용할 수 있습니다. 태그로 목록을 필터링하거나, 목록을 정렬하거나, **Created by me**를 선택하여 결과를 좁힙니다. 그런 다음 목록에서 노트북을 선택합니다. |
| Text above the panel (optional) | 패널 앞에 텍스트 블록으로 노트북에 추가할 텍스트를 입력합니다. 패널을 추가한 이유를 설명하는 데 사용합니다. |
| Lock time range | 패널을 추가할 때 대시보드, Explore, Logs Drilldown에 표시된 시간 범위로 패널을 유지하려면 선택합니다. 패널이 노트북 시간 범위를 따르게 하려면 선택을 해제합니다. 그래프를 확대한 후처럼 소스가 절대 시간 범위를 사용하면 이 옵션이 기본적으로 선택됩니다. 자세한 내용은 이 페이지의 [패널 시간 범위](#panel-time-range) 섹션을 참고하세요. |
Convert to an absolute time range | 소스가 **Last 1 hour** 같은 상대 시간 범위를 사용할 때 표시됩니다. 이 옵션은 **Lock time range**를 선택하면 활성화됩니다. 선택하면 패널을 추가할 때 상대 범위가 포함하는 정확한 시작 및 종료 시간으로 패널이 잠기므로 해당 조사 구간을 계속 표시합니다.

## Grafana Assistant Workspace에서 노트북 만들기

Grafana Assistant Workspace에서 조사 결과를 노트북으로 만들어 계속 편집하고 팀과 공유할 수 있습니다.

Workspace에서 조사하는 동안 캔버스는 작업을 질문, 패널, 조사 결과의 모음으로 한데 모읍니다.
Assistant는 **Investigation** 모드에서 자율적으로 또는 채팅을 통해 캔버스를 구축합니다.

작업하면서 **Add to notebook** 아이콘을 클릭하여 Assistant 대화에서 텍스트나 시각화 같은 메시지 내용을 노트북에 추가할 수 있습니다.
전체 캔버스에서 노트북을 만들려면 Assistant에게 만들어 달라고 요청하거나 **Create notebook**을 클릭합니다.

[그림: 노트북을 만드는 옵션이 있는 캔버스](https://grafana.com/media/docs/grafana/dashboards/screenshot-workspace-notebook-v13.3.png)

## 노트북과 인시던트

인시던트를 선언하기 전에 조사를 시작했더라도 노트북은 인시던트 대응에 맥락을 제공할 수 있습니다.
[Grafana IRM](https://grafana.com/docs/grafana-cloud/observe-and-act/respond-to-incidents/)을 사용하면 노트북을 기존 인시던트에 첨부하거나 노트북을 기반으로 인시던트를 선언할 수 있습니다.

두 작업 모두 노트북 내용의 사본이나 데이터의 스냅샷이 아니라 노트북에 대한 링크를 인시던트 컨텍스트로 추가합니다.
링크를 여는 사용자에게는 노트북을 보고 해당 데이터 소스를 쿼리할 권한이 필요합니다.

!!! note

    노트북과 인시던트를 연결하려면 인스턴스에 Grafana IRM이 활성화되어 있고 노트북 통합을 사용할 수 있어야 하며, 두 기능 모두에 대한 적절한 권한이 있어야 합니다.
    통합을 사용할 수 없으면 노트북 메뉴에 **IRM** 옵션이 포함되지 않습니다.

### 인시던트에 노트북 첨부하기

기존 인시던트에 노트북을 첨부하려면 다음 단계를 따릅니다.

1. **Notebooks**로 이동합니다.
1. 첨부할 노트북을 엽니다.
1. 도구 모음에서 **More actions** 메뉴를 클릭합니다.
1. **IRM > Attach to incident**를 선택합니다.
1. 열리는 대화 상자에서 노트북을 첨부할 인시던트를 선택합니다.
1. (선택 사항) 맥락을 제공하도록 캡션을 업데이트합니다. 기본적으로 캡션은 노트북 제목입니다.
1. **Attach**를 클릭합니다.

노트북 링크가 인시던트의 컨텍스트에 추가됩니다.

### 노트북에서 인시던트 선언하기

노트북에서 인시던트를 선언하려면 다음 단계를 따릅니다.

1. **Notebooks**로 이동합니다.
1. 사용할 노트북을 엽니다.
1. 도구 모음에서 **More actions** 메뉴를 클릭합니다.
1. **IRM > Declare incident**를 선택합니다.
1. 열리는 대화 상자에서 인시던트 제목을 검토하고 필요하면 업데이트합니다. 기본적으로 노트북 제목입니다.
1. 조직에서 요구하는 필드를 작성합니다.
1. **Declare incident**를 클릭합니다.

    그러면 **IRM > Incidents**에서 방금 만든 인시던트가 열립니다.

1. 인시던트에 필요한 다른 맥락을 추가합니다.

노트북 링크가 인시던트의 컨텍스트에 추가됩니다.

인시던트를 선언하면 대응자에게 알리는 것처럼 설정된 인시던트 대응 작업이 트리거될 수 있습니다.
인시던트 필드와 대응 워크플로에 대한 자세한 내용은 [Grafana IRM에서 인시던트 선언하기](https://grafana.com/docs/grafana-cloud/observe-and-act/respond-to-incidents/manage-incidents/declare-incident/)를 참고하세요.
