<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/create-template-dashboards/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 템플릿과 제안에서 대시보드 만들기

새 대시보드를 더 빠르게 시작하려면 미리 만들어진 템플릿이나 제안된 대시보드를 사용할 수 있습니다.
조직을 위한 사용자 지정 대시보드 템플릿을 만들 수도 있습니다.

## 대시보드 템플릿

!!! note

    대시보드 템플릿은 현재 공개 미리 보기 상태입니다.
    Grafana Labs는 제한된 지원을 제공하며, 기능이 정식 출시되기 전에 호환되지 않는 변경이 발생할 수 있습니다.
    사용해 보려면 `dashboardTemplates` 기능 토글을 활성화합니다.

Grafana는 데이터의 시각화를 빠르게 설정하는 데 사용할 수 있는 다양한 미리 만들어진 대시보드 템플릿을 제공합니다.
이러한 대시보드는 샘플 데이터를 사용하며, 이를 자신의 데이터로 바꿀 수 있어 모니터링과 분석을 더 쉽게 시작할 수 있습니다.

템플릿은 엔지니어링이나 비즈니스 질문에 일관되게 답할 수 있도록 설계된 표준화된 대시보드 레이아웃을 제공합니다.
예를 들어 DORA 템플릿을 사용하면 조직 내 모든 팀이 널리 채택된 업계 프레임워크를 사용하여 전달 성과를 측정할 수 있습니다.

[그림: 대시보드 템플릿 선택](https://grafana.com/media/docs/grafana/dashboards/screenshot-dashboard-templates-v13.4.png)

사용자 지정 대시보드 템플릿을 만들어 조직의 사용자에게 새 대시보드를 위한 일관된 출발점을 제공할 수도 있습니다.

### 템플릿에서 대시보드 만들기

다음 방법으로 템플릿에서 대시보드를 시작할 수 있습니다.

- **빈 대시보드**: Grafana Cloud에서 Grafana Assistant 프롬프트에 템플릿을 첨부하면 Assistant가 템플릿을 데이터 소스에 맞게 조정합니다. [빈 대시보드 페이지에서 시작하기](#start-from-an-empty-dashboard)를 참고하세요.
- **템플릿 대화 상자**: 샘플 데이터가 있는 템플릿을 연 다음 패널을 직접 업데이트합니다. [템플릿 대화 상자에서 시작하기](#start-from-the-template-dialog-box)를 참고하세요.

#### 빈 대시보드에서 시작하기

Grafana Cloud에서는 새 대시보드 페이지가 Grafana Assistant 프롬프트와 함께 열리며 여기에 템플릿을 첨부할 수 있습니다.
프롬프트를 보내면 템플릿이 새 대시보드로 열리고 Assistant가 이를 데이터 소스에 맞게 조정합니다. 이는 [Customize with Assistant](#customize-templates-and-suggested-dashboards-with-grafana-assistant)를 클릭할 때와 같은 방식입니다.

템플릿 목록에는 조직의 사용자 지정 템플릿이 먼저 표시되고 그다음에 Grafana가 프로비저닝한 템플릿이 표시됩니다.

빈 대시보드에서 템플릿으로 대시보드를 시작하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. **New**를 클릭하고 **New dashboard**를 선택합니다.
1. 템플릿 목록이 아직 열려 있지 않으면 프롬프트에서 **Start from a template**을 클릭하여 엽니다.
1. 템플릿을 찾으려면 다음 중 하나 또는 둘 다를 수행합니다.
    - 검색 창에 템플릿 이름을 입력합니다.
    - **Sort** 드롭다운 목록을 클릭하고 **Alphabetically (A–Z)** 또는 **Alphabetically (Z–A)**를 선택합니다. 사용자 지정 템플릿이 Grafana가 프로비저닝한 템플릿보다 먼저 나열됩니다.

1. (선택 사항) 템플릿을 사용하기 전에 확인하려면 템플릿 위에 커서를 올리고 섬네일 오른쪽 위 모서리의 **Preview** 아이콘을 클릭합니다.

    미리 보기가 새 브라우저 탭에서 열립니다.

1. 사용하려는 템플릿을 클릭합니다.

    Grafana가 템플릿을 프롬프트에 첨부합니다.
    첨부를 해제하려면 템플릿을 다시 클릭합니다.

1. 프롬프트 필드에 사용할 데이터 소스나 추가할 패널 등 원하는 변경 사항을 설명합니다.

    프롬프트를 비워 두면 Assistant가 템플릿을 데이터 소스에 맞게 조정하고 필요에 따라 쿼리를 조정합니다.

1. 프롬프트를 보냅니다.

    템플릿이 새 대시보드로 열리고 Assistant가 Assistant 사이드바에서 조정하기 시작합니다.

1. Assistant가 작업을 마치면 대시보드를 검토하고 필요한 다른 편집을 합니다.
1. Grafana가 프로비저닝한 템플릿을 사용했다면 모든 변경을 마친 후 배너 패널의 오른쪽 위 모서리에 커서를 올려 패널 편집 메뉴를 엽니다. 그런 다음 **Remove**를 클릭하여 패널을 제거합니다.

    [그림: 샘플 데이터 배너 패널 제거](https://grafana.com/media/docs/grafana/dashboards/screenshot-remove-banner-v13.3.png)

1. 오른쪽 위 모서리의 **Save**를 클릭합니다.
1. (선택 사항) 대시보드의 새 제목을 입력합니다.
1. (선택 사항) 대시보드의 폴더를 선택합니다.
1. **Save**를 클릭합니다.

#### 템플릿 대화 상자에서 시작하기

템플릿 대화 상자를 사용하여 템플릿에서 대시보드를 만들려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. **New**를 클릭하고 드롭다운 메뉴에서 **Use template**을 선택합니다.

    **Start a dashboard from a template** 대화 상자가 열립니다.

1. 다음 중 하나를 수행합니다.
    - **Custom** 탭에 그대로 있으면서 조직의 누군가가 만든 템플릿을 선택합니다.
    - **Grafana-provisioned** 탭을 클릭하여 Grafana에 포함된 템플릿을 선택합니다.

1. 사용하려는 템플릿 위에 커서를 올리고 **View template**을 클릭합니다.

1. 각 패널의 데이터 소스를 업데이트하여 자신의 데이터를 추가하고 필요한 쿼리를 설정합니다.

    Grafana Cloud에서는 [Grafana Assistant를 사용하여 템플릿을 맞춤 설정](#customize-templates-and-suggested-dashboards-with-grafana-assistant)하는 옵션도 있습니다.

1. 데이터를 가장 효과적으로 표시하도록 대시보드에 다른 편집을 합니다.
1. Grafana가 프로비저닝한 템플릿을 사용했다면 모든 변경을 마친 후 배너 패널의 오른쪽 위 모서리에 커서를 올려 패널 편집 메뉴를 엽니다. 그런 다음 **Remove**를 클릭하여 패널을 제거합니다.

    [그림: 샘플 데이터 배너 패널 제거](https://grafana.com/media/docs/grafana/dashboards/screenshot-remove-banner-v13.4.png)

1. **Save**를 클릭합니다.
1. (선택 사항) 대시보드의 새 제목을 입력합니다.
1. (선택 사항) 대시보드의 폴더를 선택합니다.
1. **Save**를 클릭합니다.

### 사용자 지정 대시보드 템플릿 만들기

!!! note

    사용자 지정 대시보드 템플릿은 현재 공개 미리 보기 상태입니다.
    Grafana Labs는 제한된 지원을 제공하며, 기능이 정식 출시되기 전에 호환되지 않는 변경이 발생할 수 있습니다.
    사용해 보려면 `dashboardTemplates`와 `grafana.customDashboardTemplates` 기능 토글을 활성화합니다.

    사용자 지정 대시보드 템플릿은 Grafana Cloud와 Enterprise에서만 사용할 수 있습니다.

사용자 지정 대시보드 템플릿은 본인과 팀에 새 대시보드를 위한 일관된 출발점을 제공합니다.
이를 사용하여 조직이 선호하는 레이아웃, 패널, 설정을 적용할 수 있습니다.

사용자 지정 대시보드 템플릿을 만들려면 다음 단계를 따르세요.

1. 템플릿으로 사용하려는 대시보드를 만들거나 해당 대시보드로 이동합니다.
1. 대시보드가 만족스러우면 **Save > Save as template**을 클릭합니다.
1. 템플릿의 고유한 제목을 입력합니다.

    이 이름은 대시보드 제목과 별개입니다.

1. (선택 사항) 템플릿의 설명을 입력하고 태그를 설정합니다.

    이는 대시보드 설명 및 태그와 별개입니다.

1. **Save**를 클릭합니다.

이제 **Start a dashboard from a template** 대화 상자의 **Custom** 탭에서 템플릿을 사용할 수 있습니다.
이 대화 상자는 누군가 대시보드를 만들기 위해 **Use template** 옵션을 선택할 때 열리는 대화 상자입니다.
Grafana Cloud에서는 [빈 대시보드 페이지](#start-from-an-empty-dashboard)의 템플릿 목록 맨 앞에도 템플릿이 나타납니다.

사용자 지정 대시보드 템플릿을 [편집](#edit-custom-dashboard-templates)하거나 [삭제](#delete-custom-dashboard-templates)하는 방법은 다음 절을 참고하세요.

### 사용자 지정 대시보드 템플릿 관리하기

사용자 지정 대시보드 템플릿을 만든 후에는 언제든지 편집하거나 삭제할 수 있습니다.
제목, 설명, 태그를 업데이트할 수도 있습니다.
다음 절에서는 그 방법을 설명합니다.

#### 사용자 지정 대시보드 템플릿 편집하기

사용자 지정 대시보드 템플릿을 변경하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. **New**를 클릭하고 드롭다운 메뉴에서 **Use template**을 선택합니다.

    **Start a dashboard from a template** 대화 상자가 열립니다.

1. 관리하려는 템플릿의 오른쪽 위 모서리에서 작업 메뉴를 클릭합니다.
1. **Edit**를 클릭합니다.

    대시보드 템플릿이 편집 모드로 열리고 템플릿임을 나타내는 배너가 표시됩니다.
    편집하지 않고 템플릿을 사용하려는 경우 배너의 링크를 클릭합니다.

1. 필요에 따라 대시보드를 업데이트합니다.
1. **Save**를 클릭합니다.
1. (선택 사항) **Message** 필드에 변경 사항에 대한 설명을 입력합니다.
1. **Save**를 클릭합니다.
1. 대시보드 모드 선택기를 클릭하고 **Viewing**을 선택합니다.

이제 템플릿을 여는 사용자는 업데이트된 콘텐츠를 보게 됩니다.

#### 템플릿 메타데이터 편집하기

사용자 지정 대시보드 템플릿은 제목, 설명, 태그 메타데이터를 가질 수 있습니다.
템플릿 제목은 반드시 있어야 하지만 템플릿 설명이나 태그는 설정하지 않아도 됩니다.
대시보드 **Settings** 페이지의 **Template** 탭에서 이를 보거나 업데이트할 수 있습니다.

이 메타데이터는 기반 대시보드의 제목, 설명, 태그와 별개입니다.
기반 대시보드의 메타데이터는 대시보드 설정의 **General** 탭에서 찾을 수 있습니다.

템플릿 메타데이터를 업데이트하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. **New**를 클릭하고 드롭다운 메뉴에서 **Use template**을 선택합니다.

    **Start a dashboard from a template** 대화 상자가 열립니다.

1. 관리하려는 템플릿의 오른쪽 위 모서리에서 작업 메뉴를 클릭합니다.
1. **Edit**를 클릭합니다.

    대시보드 템플릿이 편집 모드로 열리고 템플릿임을 나타내는 배너가 표시됩니다.

1. 도구 모음에서 **Dashboard options** 아이콘을 클릭하여 사이드바를 엽니다.
1. 사이드바에서 **View all settings**를 클릭합니다.
1. **Template** 탭에서 필요에 따라 템플릿 제목, 설명, 태그를 업데이트합니다.
1. **Save**를 클릭합니다.

!!! tip

    다음 지침의 4~6단계를 사용하여 **Template** 탭에서 템플릿을 삭제할 수도 있습니다.

#### 사용자 지정 대시보드 템플릿 삭제하기

사용자 지정 대시보드 템플릿을 삭제하려면 다음 단계를 따르세요.

1. 기본 메뉴에서 **Dashboards**를 클릭합니다.
1. **New**를 클릭하고 드롭다운 메뉴에서 **Use template**을 선택합니다.

    **Start a dashboard from a template** 대화 상자가 열립니다.

1. 관리하려는 템플릿의 오른쪽 위 모서리에서 작업 메뉴를 클릭합니다.
1. **Delete**를 클릭합니다.
1. 제공된 필드에 "Delete"를 입력합니다.
1. **Delete**를 클릭합니다.

이 작업은 영구적이며 삭제된 템플릿은 복구할 수 없습니다.

## 제안된 대시보드

!!! note

    제안된 대시보드는 현재 공개 미리 보기 상태입니다.
    Grafana Labs는 제한된 지원을 제공하며, 기능이 정식 출시되기 전에 호환되지 않는 변경이 발생할 수 있습니다.
    사용해 보려면 `suggestedDashboards` 기능 토글을 활성화합니다.

제안된 대시보드는 데이터 소스를 설정했지만 데이터를 가장 효과적으로 시각화하는 방법을 잘 모를 때 유용할 수 있습니다.
제안에서 대시보드를 만드는 과정은 **Data sources** 기능에서 시작하므로 제안은 데이터 소스 유형(예: Prometheus, Loki, Elasticsearch)에 맞춰져 있습니다.

제안되는 대시보드는 데이터 소스 플러그인이 제공하거나(프로비저닝됨) Grafana 커뮤니티에서 제공하며, 이를 나타내는 레이블이 표시됩니다.

[그림: 제안된 대시보드 대화 상자](https://grafana.com/media/docs/grafana/dashboards/screenshot-suggested-dashboards-v13.0.png)

Prometheus 데이터 소스의 경우 Grafana는 데이터 소스의 메트릭을 제안된 대시보드의 메트릭과 비교하여 대시보드를 유용하게 만들기 위해 얼마나 업데이트해야 하는지 평가합니다. 이 분석을 사용하여 Grafana는 대시보드에 호환성 점수를 부여합니다.

[그림: 제안된 대시보드 대화 상자](https://grafana.com/media/docs/grafana/dashboards/screenshot-compatibility-scores-v13.0.png)

**Build a dashboard** 드롭다운 목록을 클릭하고 **From suggestions**를 선택하여 데이터 소스의 제안된 대시보드에 접근합니다.

[그림: From suggestions가 선택된 Build a dashboard 드롭다운 목록](https://grafana.com/media/docs/grafana/dashboards/screenshot-build-dashboard-dropdown-v13.0.png)

**From suggestions** 옵션은 데이터 소스에 사용할 수 있는 제안된 대시보드가 있는 경우에만 활성화됩니다.
사용할 수 있는 제안이 없으면 Grafana가 경고를 표시하고 옵션을 선택할 수 없습니다.

### 제안에서 대시보드 만들기

제안에서 대시보드를 만들려면 다음 단계를 따르세요.

1. **Connections > Data sources**로 이동합니다.
1. 대시보드를 만들려는 데이터 소스의 행으로 이동합니다.
1. **Build a dashboard** 드롭다운 목록을 클릭하고 **From suggestions**를 선택합니다.

    제안된 대시보드가 있는 대화 상자가 열립니다.

1. 사용하려는 제안 위에 커서를 올리고 **View dashboard**를 클릭합니다.

    Grafana Cloud에서는 [Grafana Assistant를 사용하여 제안된 대시보드를 맞춤 설정](#customize-templates-and-suggested-dashboards-with-grafana-assistant)하는 옵션도 있습니다.

1. (선택 사항) 다음 중 하나 이상을 수행합니다.
    - 제안된 대시보드가 여섯 개보다 많으면 대화 상자 아래쪽의 페이지 번호나 화살표 버튼을 사용하여 제안 페이지 사이를 이동합니다.
    - 특정 대시보드를 찾으려면 검색 창에 대시보드 이름을 입력합니다.
    - 제안된 대시보드를 본 후 요구에 맞지 않으면 돌아가서 다른 제안을 선택하거나 배너의 옵션 중 하나를 클릭하여 새 대시보드를 시작합니다.

    [그림: 제안된 대시보드 배너](https://grafana.com/media/docs/grafana/dashboards/screenshot-suggested-dashboards-banner-v13.0.png)

1. 나머지 대시보드 설정을 완료합니다.
1. **Save**를 클릭합니다.
1. (선택 사항) 대시보드의 새 제목을 입력합니다.
1. (선택 사항) 대시보드의 폴더를 선택합니다.
1. **Save**를 클릭합니다.

## Grafana Assistant로 템플릿과 제안된 대시보드 맞춤 설정하기

Grafana Cloud에서는 Grafana Assistant를 사용하여 대시보드 템플릿이나 제안된 대시보드를 맞춤 설정할 수 있습니다.

이 옵션을 사용하려면 사용하려는 템플릿이나 제안 위에 커서를 올리고 **Customize with Assistant**를 클릭합니다.

[그림: 템플릿이나 제안에서 대시보드를 만드는 것을 돕는 Grafana Assistant](https://grafana.com/media/docs/grafana/dashboards/screenshot-customize-w-asst-buttons-v13.0.png)

이 옵션을 선택하면 미리 설정된 프롬프트가 Assistant 채팅에 입력되어 과정이 시작됩니다.

[그림: 템플릿에서 대시보드를 만드는 것을 돕는 Grafana Assistant](https://grafana.com/media/docs/grafana/dashboards/screenshot-dash-template-w-asst-v13.3.2.png)

*Grafana Assistant가 맞춤 설정하는 대시보드 템플릿*

[그림: 제안에서 대시보드를 만드는 것을 돕는 Grafana Assistant](https://grafana.com/media/docs/grafana/dashboards/screenshot-suggested-dash-w-asst-v13.3.2.png)

*Grafana Assistant가 맞춤 설정하는 제안된 대시보드*

새 대시보드 페이지의 Assistant 프롬프트에 템플릿을 첨부하고 원하는 변경 사항을 선택적으로 설명할 수도 있습니다.
자세한 내용은 [빈 대시보드에서 시작하기](#start-from-an-empty-dashboard)를 참고하세요.

Grafana Assistant는 템플릿이나 제안된 대시보드를 분석하고, 사용할 수 있는 데이터 소스를 확인하고, 환경에 맞춘 대시보드를 만들도록 안내합니다.
이를 통해 메트릭과 패널을 수동으로 매핑하지 않고도 템플릿이나 제안에서 동작하는 관련성 있는 대시보드를 만들 수 있습니다.

Grafana Assistant는 일부 데이터 소스만 쿼리할 수 있으므로 다른 데이터 소스에 대해 Assistant로 맞춤 설정하면 결과가 좋지 않을 수 있습니다.
지원되는 데이터 소스의 최신 목록은 [Assistant 문서](https://grafana.com/docs/grafana-cloud/machine-learning/assistant/guides/querying/)를 참고하세요.
