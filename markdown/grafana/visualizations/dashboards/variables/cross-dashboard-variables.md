<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/variables/cross-dashboard-variables/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드 간 변수

변수를 만든 대시보드에만 해당하는 변수와 달리, 여러 대시보드에서 사용할 *대시보드 간 변수*를 만들 수 있습니다.
이러한 변수는 조직 전체에서 일관된 이름을 유지하는 데 도움이 되고 새 대시보드를 추가할 때마다 같은 변수를 다시 만들 필요를 없애 줍니다.

대시보드 간 변수의 범위는 두 가지 방법으로 지정할 수 있습니다.

- **전역**: 조직의 모든 대시보드에서 사용할 수 있습니다.
- **폴더별**: 변수와 같은 폴더에 있는 대시보드에서만 사용할 수 있습니다.

**Dashboards > Variables** 페이지는 대시보드 간 변수를 나열하며, 어떤 변수가 전역으로 또는 폴더별로 사용할 수 있는지 보여 줍니다.
다음 이미지에는 "Core metrics"와 "Grafana Cloud" 폴더에 있는 변수와 어떤 폴더에도 없는 여러 변수가 있으며, 폴더에 없는 변수가 전역 변수입니다.

[그림: 대시보드 간 변수 페이지](https://grafana.com/media/docs/grafana/dashboards/screenshot-cross-dash-variables-v13.3.png)

대시보드에 대시보드 간 변수를 추가할 때는 대시보드와 같은 범위를 공유하는 변수만 선택할 수 있습니다.

예를 들어 앞의 이미지에는 "Core metrics" 폴더에 두 개의 변수가 있습니다.
다음 이미지는 "Core metrics" 폴더에 있는 대시보드를 보여 줍니다.
따라서 이 대시보드에서는 "Core metrics" 폴더의 변수와 모든 전역 변수를 사용할 수 있습니다.

[그림: 대시보드 사이드바에서 사용할 수 있는 대시보드 간 변수](https://grafana.com/media/docs/grafana/dashboards/screenshot-cross-dash-variables-sidebar-v13.3.2.png)

다른 폴더의 변수는 해당 대시보드에서 사용할 수 없습니다.

## 대시보드 간 변수 만들기

대시보드 간 변수를 만들려면 다음 단계를 따르세요.

1. **Dashboards > Variables**로 이동합니다.
1. **+ New variable**을 클릭합니다.
1. 다음 일반 변수 프로퍼티를 설정합니다.

    | 옵션 | 설명 |
    | ------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
    | Folder | 변수의 사용 가능 범위를 설정합니다. 조직의 모든 대시보드에서 변수를 사용할 수 있게 하려면 **Dashboards**를 선택합니다. |
    | Variable type | 변수 유형을 선택합니다. |
    | Name | 변수의 이름을 입력합니다. |
    | Label | (선택 사항) 변수 드롭다운 목록의 표시 이름을 입력합니다. 비워 두면 변수 이름이 사용됩니다. |
    | Description | <p>(선택 사항) 변수에 대한 설명을 입력합니다. 설명을 추가하면 대시보드의 변수 이름 옆에 정보 아이콘이 나타납니다. 아이콘 위에 커서를 올리면 설명이 표시됩니다.</p><p>설명은 링크를 지원합니다. `[link text](https://example.com)`처럼 Markdown 스타일 링크를 사용하거나 `https://example.com`처럼 URL을 그대로 붙여 넣을 수 있습니다. `http`와 `https` URL만 클릭할 수 있는 링크로 렌더링되며, 다른 프로토콜은 일반 텍스트로 표시됩니다.</p> |
    | Display | 변수가 표시되는 위치를 선택합니다.<ul><li>**Above dashboard**: 변수 드롭다운 목록이 변수의 **Name** 또는 **Label** 값과 함께 대시보드 위에 표시됩니다. 기본값입니다.</li><li>**Above dashboard, label hidden**: 변수 드롭다운 목록이 대시보드 위에 표시되지만 변수 이름은 표시되지 않습니다.</li><li>**Controls menu**: 변수가 대시보드 위가 아니라 대시보드 제어 메뉴에 표시됩니다. 대시보드 제어 메뉴는 대시보드 도구 모음에 버튼으로 나타납니다.</li><li>**Hidden**: 대시보드에 변수 드롭다운 목록이 표시되지 않습니다.</li></ul> |

1. 다음 링크 중 하나를 클릭하여 선택한 변수 유형을 추가하는 단계를 완료합니다.
    - [Query](add-template-variables.md#add-a-query-variable)
    - [Custom](add-template-variables.md#add-a-custom-variable)
    - [Textbox](add-template-variables.md#add-a-text-box-variable)
    - [Constant](add-template-variables.md#add-a-constant-variable)
    - [Data source](add-template-variables.md#add-a-data-source-variable)
    - [Interval](add-template-variables.md#add-an-interval-variable)
    - [Switch](add-template-variables.md#add-a-switch-variable)

대시보드 간 변수를 코드로 프로비저닝하려면 [Terraform을 사용하여 대시보드 간 변수 프로비저닝하기](https://grafana.com/docs/grafana/latest/as-code/terraform/grafana-resources/terraform-cross-dashboard-variables/)를 참고하세요.

## 대시보드에 대시보드 간 변수 추가하기

만드는 대시보드에 추가할 대시보드 간 변수를 선택할 수 있습니다.
대시보드와 같은 범위를 공유하는 변수만 선택할 수 있습니다.

대시보드에 대시보드 간 변수를 추가하려면 다음 단계를 따르세요.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. 사이드바에서 **Add new element** 아이콘을 클릭하고 **Variable**을 선택합니다.

    대시보드 위쪽의 **Add**(더하기 기호) 아이콘을 클릭하고 **Variable**을 선택할 수도 있습니다.

1. **Global or folder variable** 변수 유형을 선택합니다.
1. 대시보드에 추가하려는 변수를 선택합니다.

    [그림: 선택되어 대시보드 위에 추가된 대시보드 간 변수](https://grafana.com/media/docs/grafana/dashboards/screenshot-cross-dash-variable-selected-v13.3.2.png)

    사용할 수 있는 모든 전역 변수를 추가하려면 **All global**을, 사용할 수 있는 모든 폴더 변수를 추가하려면 **All folder**를 선택합니다.

1. 필요에 따라 변수 값을 업데이트합니다.
1. **Save**를 클릭합니다.
1. 변경 사항에 대한 설명을 선택적으로 입력하고 **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

대시보드에 대시보드 간 변수를 추가한 후에는 대시보드 사이드바를 통해 설정을 보거나 제거할 수 있습니다.
변수를 편집하려면 **Dashboards > Variables**로 이동합니다.

## 공유 변수를 찾아 승격하기

!!! note

    공유 변수를 전역 변수로 승격하는 기능은 현재 공개 미리 보기 상태입니다. Grafana Labs는 제한된 지원을 제공하며, 기능이 정식 출시되기 전에 호환되지 않는 변경이 발생할 수 있습니다.

    이 기능을 사용하려면 Grafana 설정 파일에서 `grafana.dashboardVariablesMigration` 기능 토글을 활성화하거나 지원팀에 문의하세요.

    이 기능은 [Grafana Enterprise](../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.

이미 대시보드가 많으면 같은 변수가 각 대시보드에 별도로 정의되어 있는 경우가 많습니다.
공유 변수 도구는 대시보드를 스캔하고, 둘 이상의 대시보드에 똑같이 정의된 변수를 찾고, 이를 대시보드 간 변수로 승격하도록 추천합니다.
변수를 승격하면 도구는 대시보드 간 변수를 만들고 선택한 대시보드가 자체 사본 대신 이 변수를 참조하도록 업데이트합니다.

이 도구는 초기 마이그레이션 이후에도 유용합니다.
조직의 사용자가 새 대시보드를 만들거나 대시보드 간에 변수를 복사하면 도구를 다시 실행하여 새로운 중복을 찾을 수 있습니다.

이 도구를 실행하려면 Admin 역할이 있어야 합니다.

### 도구가 변수를 그룹화하는 방식

이 도구는 대시보드 변수가 비슷할 때가 아니라 정확히 일치할 때만 그룹화합니다.
변수가 그룹화되려면 이름과 정의가 같아야 합니다.
쿼리 변수의 경우 함께 정의된 정적 옵션을 포함하여 쿼리가 동일해야 합니다.

이 도구는 가장 많은 대시보드에서 사용되는 변수처럼 영향이 가장 큰 변수 그룹 50개를 나열합니다.

일치하는 대시보드 간 변수가 이미 있으면 도구는 중복을 만들지 않습니다.
대신 나머지 대시보드가 기존 변수를 참조하도록 업데이트하며, 그룹의 모든 대시보드가 이 변수를 참조할 때까지 그룹은 부분적으로 승격된 것으로 표시됩니다.

기본적으로 이 도구는 다음 대시보드를 수정하지 않습니다.

- **읽기 전용 대시보드:** 대시보드 설정에서 **Editable** 설정이 **Read-only**로 지정된 대시보드.
- **프로비저닝된 대시보드:** 프로비저닝으로 관리되는 대시보드.

### 공유 변수 승격하기

공유 변수를 찾아 승격하려면 다음 단계를 따르세요.

1. **Dashboards > Variables**로 이동합니다.
1. **Find shared variables**를 클릭합니다.

    도구가 조직의 모든 대시보드를 스캔하고 승격할 변수 목록을 생성합니다. 대시보드가 많은 인스턴스에서는 스캔에 몇 분이 걸릴 수 있습니다.

1. **Shared variables** 페이지에서 승격할 변수를 선택합니다.
1. 추천된 그룹을 검토합니다.
1. 승격하려는 그룹에 대해 대시보드 간 변수를 만들 위치를 선택합니다.
    - **전역**: 조직의 모든 대시보드에서 사용할 수 있습니다. **For all dashboards**를 클릭합니다.
    - **폴더 안**: 해당 폴더의 대시보드에서만 사용할 수 있습니다. 폴더의 이름을 클릭합니다.
1. 업데이트하려는 대시보드를 선택합니다.
1. **Promote and update dashboards**를 클릭합니다.

    버튼 레이블에는 업데이트되는 대시보드 수가 포함됩니다.

1. 확인 대화 상자에서 **Promote**를 클릭합니다.
1. (선택 사항) 도구를 다시 실행하려면 **Rescan**을 클릭합니다.

### 승격 후 대시보드 되돌리기

변수를 승격하면 업데이트된 각 대시보드의 새 버전이 저장됩니다.
승격 후 대시보드가 예상대로 동작하지 않으면 대시보드 버전 이력에서 이전 버전을 복원하세요.
자세한 내용은 [대시보드 버전 이력 관리하기](../build-dashboards/manage-version-history/index.md)를 참고하세요.
