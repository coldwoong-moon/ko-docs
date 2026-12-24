<!-- 원문: https://grafana.com/docs/grafana/latest/administration/plugin-management/customize-nav-bar/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 앱 플러그인 페이지의 탐색 위치 사용자 지정하기

기본적으로 Grafana 앱 플러그인과 해당 페이지는 탐색 메뉴의 "More apps" 섹션 아래에 나타납니다. 하지만 Grafana 관리자는 특정 페이지나 전체 앱 플러그인을 탐색 계층 구조의 더 관련성 높은 섹션으로 옮겨 사용자 경험을 개선하고 싶을 수 있습니다. 이 안내서에서는 Grafana 탐색 메뉴의 여러 부분에 걸쳐 앱 플러그인 페이지의 위치를 사용자 지정하는 방법을 보여 줍니다.

## 앱 및 페이지 탐색 위치 사용자 지정하기

앱 플러그인 페이지의 위치는 두 가지 방법으로 변경할 수 있습니다.

1. 전체 앱 플러그인(모든 페이지 포함)을 다른 섹션으로 이동합니다
2. 앱 플러그인의 특정 페이지를 다른 섹션으로 이동합니다

### 1. 전체 앱 플러그인을 다른 섹션으로 이동하기

전체 앱 플러그인을 다른 탐색 섹션으로 옮기려면 Grafana 설정 파일에서 `navigation.app_sections` 설정을 사용합니다.

```ini
[navigation.app_sections]
org-example-app = explore 100
```

이 설정은 다음을 수행합니다.

- ID가 `org-example-app`인 앱 플러그인을 이동합니다
- `explore` 섹션에 배치합니다
- 정렬 가중치 `100`을 할당합니다(해당 섹션 안에서의 위치를 결정함)

### 2. 개별 앱 페이지를 다른 섹션으로 이동하기

앱 플러그인의 특정 페이지를 다른 탐색 섹션으로 이동하려면 `navigation.app_standalone_pages` 설정을 사용합니다.

```ini
[navigation.app_standalone_pages]
/a/org-example-app/dashboard-page = dashboards 200
/a/org-example-app/monitoring-page = alerting 50
```

이 설정은 다음을 수행합니다.

- 경로가 `/a/org-example-app/dashboard-page`인 페이지를 정렬 가중치 `200`으로 `dashboards` 섹션으로 이동합니다
- 경로가 `/a/org-example-app/monitoring-page`인 페이지를 정렬 가중치 `50`으로 `alerting` 섹션으로 이동합니다

## 전체 예제

다음은 Grafana 설정에서 앱 위치와 개별 페이지 위치를 모두 설정하는 전체 예제입니다.

```ini
# Move the entire app to the Explore section
[navigation.app_sections]
org-example-app = explore 50

# Move specific pages to their own sections
[navigation.app_standalone_pages]
/a/org-example-app/metrics = dashboards 100
/a/org-example-app/logs = alerting 75
```

## 페이지 경로 찾기

개별 페이지를 이동하려면 경로를 알아야 합니다. 플러그인 페이지 경로를 확인하는 방법은 다음과 같습니다.

- 브라우저에서 페이지를 방문하고 주소 표시줄의 URL을 확인합니다.
- 앱 플러그인의 페이지 경로는 `/a/PLUGIN_ID/PAGE_PATH` 형식을 따릅니다

## 문제 해결

탐색 변경 사항이 나타나지 않으면 다음을 확인하세요.

1. 설정 구문이 올바른지 확인합니다
2. 변경 후 Grafana를 다시 시작했는지 확인합니다
3. 플러그인 ID와 페이지 경로가 플러그인에 정의된 것과 정확히 일치하는지 확인합니다
