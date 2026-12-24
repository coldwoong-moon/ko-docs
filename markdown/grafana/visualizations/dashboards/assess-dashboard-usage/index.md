<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/dashboards/assess-dashboard-usage/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 대시보드 사용량 평가하기

사용량 인사이트를 사용하면 Grafana 인스턴스가 어떻게 사용되는지 더 잘 이해할 수 있습니다.

!!! note

    [Grafana Enterprise](../../../introduction/grafana-enterprise.md)와 [Grafana Cloud](https://grafana.com/docs/grafana-cloud/)에서 사용할 수 있습니다.
    Grafana Cloud 인사이트 로그에는 자체 대시보드가 있는 추가 필드가 포함됩니다.
    자세한 내용은 [Grafana Cloud 문서](https://grafana.com/docs/grafana-cloud/account-management/usage-insights/)를 읽어 보세요.

사용량 인사이트 기능은 여러 집계 데이터를 수집하여 데이터베이스에 저장합니다.

- 대시보드 조회수(집계 및 사용자별)
- 데이터 소스 오류
- 데이터 소스 쿼리

집계된 데이터는 다음 여러 기능에 접근할 수 있게 해 줍니다.

- [대시보드 및 데이터 소스 인사이트](#dashboard-and-data-source-insights)
- [접속 상태 표시기](#presence-indicator)
- [인사이트 데이터를 사용하여 대시보드 정렬하기](#sort-dashboards-by-using-insights-data)
- [대시보드에서 사용량 인사이트 데이터 시각화하기](#visualize-usage-insights-data)

이 기능은 Loki로 내보낼 수 있는 상세 로그도 생성합니다. [사용량 인사이트 로그 내보내기](https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/export-logs/)를 참고하세요.

## 대시보드 및 데이터 소스 인사이트

모든 대시보드와 데이터 소스의 사용 정보에 접근할 수 있습니다.

### 대시보드 인사이트

대시보드 사용 정보를 보려면 도구 모음에서 대시보드 인사이트 아이콘을 클릭합니다.

[그림: 대시보드 인사이트 아이콘](https://grafana.com/media/docs/grafana/dashboards/screenshot-dashboard-insights-v12.4.png)

대시보드 인사이트는 다음 정보를 보여 줍니다.

- **Stats:** 지난 30일간의 일일 쿼리 수와 오류 수입니다.
- **Users & activity:** 지난 30일간의 일일 조회수, 대시보드의 최근 활동과 최근 사용자(최대 20명)입니다.

[그림: Stats 탭](https://grafana.com/static/img/docs/enterprise/dashboard_insights_stats.png)[그림: Users and activity 탭](https://grafana.com/static/img/docs/enterprise/dashboard_insights_users.png)

[대시보드 공유](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#public_dashboards)가 활성화되어 있으면 분석에 **Shared dashboards** 탭도 표시됩니다.

### 데이터 소스 인사이트

데이터 소스 인사이트는 지난 30일 동안 데이터 소스가 어떻게 사용되었는지에 대한 다음과 같은 정보를 제공합니다.

- 일일 쿼리 수
- 일일 오류 수
- 일일 쿼리 로드 시간(ms 단위 평균)

데이터 소스 인사이트를 찾으려면 다음을 수행합니다.

1. 메인 탐색 메뉴에서 **Connections**를 클릭합니다.
1. Your connections에서 **Data sources**를 클릭합니다.
1. 데이터 소스를 클릭합니다.
1. **Insights** 탭을 클릭합니다.

[그림: 데이터 소스의 Insights 탭](https://grafana.com/media/docs/grafana/dashboards/screenshot-data-source-insights-9.5.png)

## 접속 상태 표시기

로그인하여 대시보드를 보고 있을 때 최근 대시보드와 상호작용한 사용자의 아바타를 표시하는 접속 상태 표시기를 통해 같은 대시보드를 보고 있는 사람을 알 수 있습니다. 기본 시간 범위는 10분입니다. 사용자의 이름을 보려면 사용자의 아바타 위로 마우스를 가져갑니다. 아바타는 사용자의 이메일을 기반으로 [Gravatar](https://gravatar.com)에서 가져옵니다.

대시보드의 활성 사용자가 접속 상태 표시기에 들어갈 수 있는 수보다 많으면 **+X** 아이콘을 클릭합니다. 그러면 최근 사용자 활동에 대한 더 자세한 정보가 있는 [대시보드 인사이트](#dashboard-and-data-source-insights)가 열립니다.

[그림: 접속 상태 표시기 아이콘](https://grafana.com/static/img/docs/enterprise/presence_indicators.png)

*최근*을 지난 10분이 아닌 다른 값으로 변경하려면 [설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/) 파일을 편집합니다.

```ini
[analytics.views]

# Set age for recent active users to 10 minutes
recent_users_age = 10m
```

접속 상태 표시기를 비활성화하려면 [설정](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/) 파일을 다음과 같이 편집합니다.

```ini
[analytics.views]


# Disables the presence indicator
recent_users_age = 0
```

그러면 대시보드에 아바타가 표시되지 않으므로 최근 사용자 활동도 표시되지 않습니다.

## 인사이트 데이터를 사용하여 대시보드 정렬하기

검색 보기에서 인사이트 데이터를 사용하여 가장 많이 사용되는 대시보드, 고장 난 대시보드, 사용되지 않는 대시보드를 찾을 수 있습니다.

다음을 기준으로 대시보드를 정렬할 수 있습니다.

- 총 오류 수
- 30일간 오류 수(많은 순 및 적은 순)
- 총 조회수
- 30일간 조회수(많은 순 및 적은 순)

Grafana는 이러한 정렬 옵션의 기반이 되는 데이터를 하루에 한 번, 전날이 끝나는 시점까지 집계합니다.
오늘의 활동은 아직 포함되지 않으므로 이 숫자는 활동이 발생할 때마다 업데이트되는 [대시보드 인사이트](#dashboard-insights)의 조회수보다 낮을 수 있습니다.

**Views total**과 **Errors total**은 집계 값입니다.
Grafana는 대시보드의 데이터를 처음 집계하는 시점부터 세기 시작합니다. 첫 번째 집계는 30일 전까지 거슬러 올라가므로 그보다 오래된 활동은 포함되지 않습니다.

현재에 더 가까운 활동을 보려면 **Views 30 days**나 **Errors 30 days**를 사용하거나, 특정 대시보드에서 [대시보드 인사이트](#dashboard-insights)를 열어 오늘의 조회수를 확인합니다.
모든 대시보드의 당일 세부 정보를 얻으려면 [사용량 인사이트 로그를 내보내고](https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/export-logs/) [내보낸 로그를 시각화](#visualize-usage-insights-data)합니다.

[그림: 대시보드 정렬 옵션 목록 열기](https://grafana.com/media/docs/grafana/dashboards/screenshot-dashboard-sort-9.5.png)

## 사용량 인사이트 데이터 시각화하기

[사용량 인사이트 로그를 내보내도록](https://grafana.com/docs/grafana/latest/setup-grafana/configure-security/export-logs/) 설치를 설정했다면 이 데이터를 활용하는 데 도움이 되는 대시보드가 두 개 있습니다.

1. [Usage Insights overview](https://grafana.com/grafana/dashboards/13785)는 사용자 활동을 최상위 관점에서 보여 줍니다.
1. [Data source details](https://grafana.com/grafana/dashboards/13786) 대시보드는 데이터 소스의 활동과 상태를 보여 줍니다.

앞의 링크를 클릭하여 해당 대시보드 JSON을 다운로드한 다음 Grafana 설치로 가져올 수 있습니다.
