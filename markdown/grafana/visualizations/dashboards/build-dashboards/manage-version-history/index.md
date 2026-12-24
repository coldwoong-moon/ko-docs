<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/build-dashboards/manage-version-history/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드 버전 이력 관리하기

대시보드 버전을 저장할 때마다 해당 버전의 사본이 저장되므로 대시보드의 이전 버전이 사라지지 않습니다. 대시보드 설정의 **Versions** 탭에서 대시보드 버전 목록을 볼 수 있습니다.

[그림: 대시보드 버전 목록](https://grafana.com/media/docs/grafana/dashboards/screenshot-dashboard-version-list-11.2.png)

대시보드 버전 이력 기능을 사용하면 대시보드를 비교하고 이전에 저장된 대시보드 버전을 복원할 수 있습니다. Grafana는 기본적으로 20개의 버전을 저장합니다. 이 제한을 변경하려면 [`[dashboards] versions_to_keep`](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#dashboards) 설정을 지정합니다.

## 두 대시보드 버전 비교하기

두 대시보드 버전을 비교하려면 다음 단계를 따르세요.

1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. 도구 모음에서 **Dashboard options** 아이콘을 클릭합니다.
1. 사이드바에서 **View all settings**를 클릭합니다.
1. **Versions** 탭으로 이동합니다.
1. 비교하려는 두 대시보드 버전을 선택합니다.
1. **Compare versions**를 클릭하여 두 버전 사이의 차이를 봅니다.
1. 버전 간 차이에 대한 텍스트 설명을 검토합니다.
1. (선택 사항) 페이지의 **View JSON diff** 섹션을 펼쳐 대시보드를 나타내는 원시 JSON의 차이를 봅니다.
1. 버전 비교를 마치면 **Back to dashboard**를 클릭합니다.
1. 대시보드 모드 드롭다운 목록에서 **Viewing**을 선택합니다.

버전을 비교할 때 선택한 버전 중 하나가 최신 버전이면 이전 버전을 복원하는 버튼도 표시되므로 비교 뷰에서 버전을 복원할 수 있습니다.

[그림: 대시보드 버전 차이](https://grafana.com/media/docs/grafana/dashboards/screenshot-dashboard-compare-versions-restore-11.2.png)

## 이전 대시보드 버전 복원하기

이전에 저장된 대시보드 버전으로 복원하려면 다음 단계를 따르세요.

1. 대시보드 모드 드롭다운 목록에서 **Editing**을 선택합니다.
1. **Dashboard options** 아이콘을 클릭합니다.
1. 사이드바에서 **View all settings**를 클릭합니다.
1. **Versions** 탭으로 이동합니다.
1. 버전 옆의 **Restore** 버튼을 클릭합니다.

버전을 복원하면 대시보드가 즉시 저장되고 편집 모드가 종료됩니다.

이전 버전을 복원하면 이전 버전과 똑같은 데이터를 포함하지만 버전 번호가 다른 새 대시보드 버전이 만들어집니다. 이는 대시보드 설정의 **Versions** 탭에 있는 **Notes column**에 표시됩니다. 이는 단지 이전 대시보드 버전이 변경의 영향을 받지 않도록 하기 위한 것입니다.
