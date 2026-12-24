<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/search-dashboards/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드와 폴더 검색하기

이름으로 대시보드와 대시보드 폴더를 검색할 수 있습니다.

대시보드를 검색할 때 패널 제목으로도 검색할 수 있습니다. 이름으로 검색하든 패널 제목으로 검색하든, 시스템은 대시보드의 내용을 볼 권한이 없더라도 Grafana 인스턴스에서 사용할 수 있는 모든 대시보드를 반환합니다.

## 이름으로 검색하기

검색창에 대시보드나 폴더 이름의 일부를 입력하기 시작합니다. 검색은 입력하는 동안 실시간으로 부분 문자열 일치 결과를 반환합니다.

검색의 특징은 다음과 같습니다.

- 실시간입니다.
- 대소문자를 구분하지 *않습니다*.
- 저장된 대시보드 및 폴더*와* 파일 기반 대시보드 및 폴더 모두에서 작동합니다.

!!! note

    키보드의 화살표 키를 사용하여 결과를 탐색하고 `Enter`를 눌러 선택한 대시보드나 폴더를 열 수 있습니다.

다음 그림은 아래 내용을 보여 줍니다.

**Dashboards** 페이지에서 대시보드 이름으로 검색하기.

[그림: search-for-dashboard.png](https://grafana.com/media/docs/grafana/dashboards/search-for-dashboard.png)

**Dashboards** 페이지에서 폴더 이름으로 검색하기.

[그림: search-folder.png](https://grafana.com/media/docs/grafana/dashboards/search-folder.png)

폴더 안에서 대시보드 이름으로 검색하기.

[그림: search-in-folder.png](https://grafana.com/media/docs/grafana/dashboards/search-in-folder.png)

!!! note

    폴더 안에서 검색하면 하위 폴더는 반환되는 결과에 포함되지 않습니다. 이름으로 하위 폴더를 검색하려면 **Dashboards** 페이지(또는 루트 수준)에 있어야 합니다.

## 패널 제목을 사용하여 대시보드 검색하기

대시보드에 나타나는 패널의 제목으로 대시보드를 검색할 수 있습니다.
패널의 제목이 검색어와 일치하면 해당 대시보드가 검색 결과에 나타납니다.

이 기능은 Grafana Cloud에서 기본적으로 사용할 수 있으며, Grafana OSS v9.1 이상에서는 `panelTitleSearch` 기능 토글을 활성화하여 이 기능에 접근합니다.
패널 제목 검색을 활성화하는 방법에 대한 자세한 내용은 [panelTitleSearch 기능 토글 활성화하기](#enable-the-paneltitlesearch-feature-toggle)를 참고하세요.

다음 그림은 패널 제목을 사용하여 검색했을 때의 검색 결과를 보여 줍니다.

[그림: search-by-panel-title.png](https://grafana.com/static/img/docs/v91/dashboard-features/search-by-panel-title.png)

### panelTitleSearch 기능 토글 활성화하기

`panelTitleSearch` 기능 토글을 활성화하려면 다음 단계를 완료합니다.

**시작하기 전에:**

- RBAC이 있는 Grafana Enterprise를 실행 중이라면 [서비스 계정](https://grafana.com/docs/grafana/latest/administration/service-accounts/)을 활성화합니다.

**panelTitleSearch 기능 토글을 활성화하려면 다음을 수행합니다.**

1. Grafana [설정 파일](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#configuration-file-location)을 엽니다.

1. [feature_toggles](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#feature_toggles) 섹션을 찾습니다.

1. `feature_toggles` 섹션에 다음 매개변수를 추가합니다.

    ```
    [feature_toggles]
    # enable features, separated by spaces
    enable = panelTitleSearch
    ```

1. 변경 사항을 저장하고 Grafana 서버를 다시 시작합니다.

## 태그로 대시보드 검색 결과 필터링하기

태그는 특히 대시보드의 수가 늘어날 때 대시보드를 정리하는 좋은 방법입니다. 대시보드 `Settings`에서 태그를 추가하고 관리할 수 있습니다.

여러 태그를 선택하면 Grafana는 선택한 모든 태그가 포함된 대시보드를 표시합니다.

태그로 대시보드 검색 결과를 필터링하려면 다음 단계 중 하나를 완료합니다.

- 태그로 대시보드 검색 결과를 필터링하려면 검색 결과의 오른쪽 열에 나타나는 태그를 클릭합니다.

    추가 태그를 클릭하여 계속 필터링할 수 있습니다.

- 사용할 수 있는 모든 태그의 목록을 보려면 **Filter by tags** 드롭다운 메뉴를 클릭하고 태그를 선택합니다.

    모든 태그가 표시되며, 태그를 선택하면 대시보드 검색이 즉시 필터링됩니다.

!!! note

    키보드만 사용하는 경우 `tab` 키를 눌러 **Filter by tag** 드롭다운 메뉴로 이동하고, 아래쪽 화살표 키 `▼`를 눌러 메뉴를 활성화하여 태그를 찾은 다음 `Enter`를 눌러 태그를 선택합니다.
