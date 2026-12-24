<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/create-dashboard/dashboard-controls/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드 제어

사이드바의 **Dashboard controls** 섹션에서 대시보드를 떠나지 않고 변수, 어노테이션 쿼리, 대시보드 링크, 그리고 데이터를 필터링하고 그룹화하는 제어를 추가할 수 있습니다.

[그림: Dashboard options 사이드바 뷰의 대시보드 제어](https://grafana.com/media/docs/grafana/dashboards/screenshot-dashboard-controls-v13.1.png)

## 필터와 그룹화 제어 추가하기

!!! note

    **Filter and Group by** 기능은 **Ad hoc filters** 변수의 이름을 바꾸고 Prometheus와 Loki 데이터 소스를 위한 그룹화를 추가하여 확장한 것입니다.
    하지만 대시보드 스키마에서는 여전히 `variables` 스키마 프로퍼티 아래에서 `"kind": "AdhocVariable"`로 표시됩니다.

필터와 그룹화 제어를 추가하려면 다음 단계를 따르세요.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Filter and Group by**를 클릭합니다.
1. 필터의 **Name**을 입력합니다.
1. (선택 사항) **Label** 필드에 필터 드롭다운 목록의 표시 이름을 입력합니다.

    표시 이름을 입력하지 않으면 드롭다운 목록 레이블은 필터 이름이 됩니다.

1. (선택 사항) **Description** 필드에 필터에 대한 설명을 입력합니다. 설명은 대시보드의 필터 이름 옆에 정보 아이콘 툴팁으로 나타납니다.

    설명은 링크를 지원합니다. Markdown 스타일 링크(`[link text](https://example.com)`)를 사용하거나 URL을 그대로 붙여 넣을 수 있습니다(`https://example.com`). `http`와 `https` URL만 클릭할 수 있는 링크로 렌더링되며, 다른 프로토콜은 일반 텍스트로 표시됩니다.

1. **Display** 옵션을 선택합니다.
    - **Above dashboard**: 필터 드롭다운 목록이 필터의 **Name** 또는 **Label** 값과 함께 대시보드 위에 표시됩니다. 기본값입니다.
    - **Above dashboard, label hidden**: 필터 드롭다운 목록이 대시보드 위에 표시되지만 필터 이름은 표시되지 않습니다.
    - **Controls menu**: 필터가 대시보드 위가 아니라 대시보드 제어 메뉴에 표시됩니다. 대시보드 제어 메뉴는 대시보드 도구 모음에 버튼으로 나타납니다.
    - **Hidden**: 대시보드에 필터 드롭다운 목록이 표시되지 않습니다.

1. 사이드바의 **Filter options** 섹션에서 다음 옵션을 설정합니다.

    | 옵션 | 설명 |
    | ------------------------- | --------------------------- |
    | Data source | 드롭다운 목록에서 대상 데이터 소스를 선택합니다. **Open advanced data source picker**를 클릭하여 데이터 소스 추가(관리자만 가능)를 포함한 더 많은 옵션을 볼 수도 있습니다. 데이터 소스에 대한 자세한 내용은 [데이터 소스 추가하기](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/data-sources/)를 참고하세요. |
    | Default filters | 기본 키/값 쌍을 설정합니다. 선택 사항입니다. 대시보드 필터 제어에서 기본값은 정보 아이콘으로 표시됩니다. |
    | Enable group by | 이 옵션은 Prometheus 또는 Loki 데이터 소스를 선택한 경우에만 나타납니다. 스위치를 켜면 데이터 그룹화가 활성화됩니다. |
    | Default group by | 대시보드의 기본 키를 설정합니다. 선택 사항입니다. 대시보드 필터 제어에서 기본값은 정보 아이콘으로 표시됩니다. |
    | Use static key dimensions | 필터 차원을 쉼표로 구분된 값(CSV)으로 제공하려면 스위치를 켠 다음 제공된 공간에 값을 입력합니다. 선택 사항입니다. |
    | Allow custom values | 스위치를 켜면 대시보드 사용자가 필터 및 그룹화 목록에 사용자 지정 값을 추가할 수 있습니다. 선택 사항입니다. |

1. **Save**를 클릭합니다.
1. 대시보드 변경에 대한 설명을 선택적으로 입력한 다음 **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

**Filter and Group by** 옵션에 대한 더 자세한 내용은 [Filter and group by 제어 문서](../filter-group-by/index.md) 전체를 참고하세요.

## 변수 추가하기

변수를 추가하려면 다음 단계를 따르세요.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. 사이드바에서 더하기 기호 **Add new element** 아이콘을 클릭하고 **Variable**을 선택합니다.

    대시보드 위쪽의 **Add variable** 더하기 기호 아이콘을 클릭할 수도 있습니다.

1. 목록에서 변수 유형을 선택합니다.

    사이드바에서 **Change type**을 클릭하여 변수 유형을 업데이트할 수 있습니다.

1. 변수의 **Name**을 입력합니다.
1. (선택 사항) **Label** 필드에 변수 드롭다운 목록의 표시 이름을 입력합니다.

    비워 두면 Grafana는 변수 이름을 사용합니다.

1. (선택 사항) **Description** 필드에 변수에 대한 설명을 입력합니다. 설명은 대시보드의 변수 이름 옆에 정보 아이콘 툴팁으로 나타납니다.

    설명은 링크를 지원합니다. `[link text](https://example.com)`처럼 Markdown 스타일 링크를 사용하거나 `https://example.com`처럼 URL을 그대로 붙여 넣을 수 있습니다. `http`와 `https` URL만 클릭할 수 있는 링크로 렌더링되며, 다른 프로토콜은 일반 텍스트로 표시됩니다.

1. **Display** 옵션을 선택합니다.
    - **Above dashboard** - 변수 드롭다운 목록이 변수의 **Name** 또는 **Label** 값과 함께 대시보드 위에 표시됩니다. 기본값입니다.
    - **Above dashboard, label hidden** - 변수 드롭다운 목록이 대시보드 위에 표시되지만 변수 이름은 표시되지 않습니다.
    - **Controls menu** - 변수가 대시보드 위가 아니라 대시보드 제어 메뉴에 표시됩니다. 대시보드 제어 메뉴는 대시보드 도구 모음에 버튼으로 나타납니다.
    - **Hidden** - 대시보드에 변수 드롭다운 목록이 표시되지 않습니다.

1. 변수 설정을 완료합니다. 더 자세한 설정 정보는 다음 링크 중 하나를 클릭하여 선택한 변수 유형을 추가하는 단계를 완료하세요.

- [Query](../../variables/add-template-variables.md#add-a-query-variable)
- [Custom](../../variables/add-template-variables.md#add-a-custom-variable)
- [Textbox](../../variables/add-template-variables.md#add-a-text-box-variable)
- [Constant](../../variables/add-template-variables.md#add-a-constant-variable)
- [Data source](../../variables/add-template-variables.md#add-a-data-source-variable)
- [Interval](../../variables/add-template-variables.md#add-an-interval-variable)
- [Switch](../../variables/add-template-variables.md#add-a-switch-variable)

1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

변수에 대한 더 자세한 내용은 [변수 문서](../../variables/add-template-variables.md) 전체를 참고하세요.

## 어노테이션 쿼리 추가하기

어노테이션 쿼리를 추가하려면 다음 단계를 따르세요.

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

어노테이션에 대한 더 자세한 내용은 [어노테이션 문서](../annotate-visualizations/index.md) 전체를 참고하세요.

## 링크 추가하기

대시보드 링크에 대한 더 자세한 내용은 [대시보드 링크 문서](../manage-dashboard-links/index.md) 전체를 참고하세요.

### 대시보드로 연결되는 링크 추가하기

현재 대시보드 위쪽에 다른 대시보드로 연결되는 링크를 추가하려면 다음 단계를 따르세요.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Link**를 클릭합니다.

기본 링크 유형은 **Dashboards**입니다.

1. **With tags** 드롭다운 목록에 태그를 입력하여 연결되는 대시보드를 입력한 태그가 있는 대시보드로만 제한합니다.

    태그를 추가하지 않으면 Grafana는 다른 모든 대시보드로 연결되는 링크를 포함합니다.

1. 링크 옵션을 설정합니다.
    - **Show as dropdown** - 많은 대시보드로 연결하는 경우 이 옵션을 선택하고 드롭다운에 선택적으로 제목을 추가하는 것이 좋습니다. 그러지 않으면 Grafana는 대시보드 위쪽에 대시보드 링크를 나란히 표시합니다.
    - **Include current time range** - 링크에 대시보드 시간 범위를 포함하려면 이 옵션을 선택합니다. 사용자가 링크를 클릭하면 연결된 대시보드가 표시된 시간 범위가 이미 설정된 상태로 열립니다. **예:** https://play.grafana.org/d/000000010/annotations?orgId=1&from=now-3h&to=now
    - **Include current template variable values** - 현재 쿼리 매개변수로 사용 중인 템플릿 변수를 링크에 포함하려면 이 옵션을 선택합니다. 사용자가 링크를 클릭하면 연결된 대시보드에서 일치하는 템플릿이 링크의 값으로 설정됩니다. 자세한 내용은 [대시보드 URL 변수](../create-dashboard-url-variables/index.md)를 참고하세요.
    - **Open link in new tab** - 대시보드 링크를 새 탭이나 창에서 열려면 이 옵션을 선택합니다.
    - **Show in controls menu** - 링크를 대시보드 위쪽이 아니라 대시보드 제어 메뉴에 표시하려면 이 옵션을 선택합니다. 대시보드 제어 메뉴는 대시보드 도구 모음에 버튼으로 나타납니다.

1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

### 대시보드에 URL 링크 추가하기

현재 대시보드 위쪽에 URL로 연결되는 링크를 추가합니다.
대시보드, 패널, 외부 사이트를 포함하여 사용 가능한 모든 URL로 연결할 수 있습니다.
시간 범위를 제어하여 사용자가 Grafana에서 올바른 데이터로 확대된 화면을 보게 할 수도 있습니다.

대시보드에 URL 링크를 추가하려면 다음 단계를 따르세요.

1. 업데이트하려는 대시보드로 이동합니다.
1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Add new element** 아이콘(파란색 더하기 기호)을 클릭합니다.
1. **Link**를 클릭합니다.

1. **Type** 드롭다운 목록에서 **Link**를 선택합니다.
1. **URL** 필드에 연결하려는 URL을 입력합니다.

    대상에 따라 필드 값을 포함하고 싶을 수 있습니다. **예:** https://github.com/grafana/grafana/issues/new?title=Dashboard%3A%20HTTP%20Requests

1. **Tooltip** 필드에 사용자가 링크 위에 마우스를 올렸을 때 표시할 툴팁을 입력합니다.
1. **Icon** 드롭다운에서 링크와 함께 표시할 아이콘을 선택합니다.
1. 링크 옵션을 설정합니다. 기본적으로 URL 링크에는 다음 옵션이 활성화되어 있습니다.
    - **Include current time range** - 링크에 대시보드 시간 범위를 포함하려면 이 옵션을 선택합니다. 사용자가 링크를 클릭하면 연결된 대시보드가 표시된 시간 범위가 이미 설정된 상태로 열립니다. **예:** https://play.grafana.org/d/000000010/annotations?orgId=1&from=now-3h&to=now
    - **Include current template variable values** - 현재 쿼리 매개변수로 사용 중인 템플릿 변수를 링크에 포함하려면 이 옵션을 선택합니다. 사용자가 링크를 클릭하면 연결된 대시보드에서 일치하는 템플릿이 링크의 값으로 설정됩니다.
    - **Open link in new tab** - 대시보드 링크를 새 탭이나 창에서 열려면 이 옵션을 선택합니다.
    - **Show in controls menu** - 링크를 대시보드 위쪽이 아니라 대시보드 제어 메뉴에 표시하려면 이 옵션을 선택합니다. 대시보드 제어 메뉴는 대시보드 헤더에 버튼으로 나타납니다.

1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

## 대시보드 제어 관리하기

대시보드 제어를 추가한 후에는 대시보드 옵션에서 관리할 수 있습니다.
이 뷰에서 사이드바에는 필터, 변수, 어노테이션, 링크를 위한 접을 수 있는 섹션이 포함되며, 대시보드에서는 보이지 않는 숨긴 제어도 포함됩니다.

[그림: Dashboard options 사이드바 뷰의 대시보드 제어](https://grafana.com/media/docs/grafana/dashboards/screenshot-dashboard-controls-mgmt-v13.1.png)

대시보드 제어를 관리하려면 다음 단계를 따르세요.

1. 사이드바에서 **Dashboard options** 아이콘을 클릭합니다.
1. 사이드바에서 해당하는 접을 수 있는 섹션을 펼칩니다.
1. 다음 중 하나 이상을 수행합니다.
    - **편집**: 제어의 **Edit** 아이콘을 클릭하여 사이드바에서 열고 업데이트합니다.
    - **순서 변경**: 제어를 끌어서 놓아 순서를 변경합니다.
    - **표시 변경**: 하위 섹션 **Above dashboard**, **Controls menu**, **Hidden** 사이에서 제어를 끌어서 놓아 제어 표시 옵션을 업데이트합니다. 링크는 숨길 수 없습니다.

    !!! tip

        설정에서 제어 관리로 돌아가려면 **Dashboard options** 아이콘을 클릭합니다.

1. 필요에 따라 다른 변경을 합니다.
1. **Save**를 클릭합니다.
1. (선택 사항) 변경한 내용에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.
