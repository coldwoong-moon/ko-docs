<!-- 원문: https://docs.github.com/en/actions/how-tos/administer/view-metrics | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions 메트릭 보기

메트릭을 보면서 조직이나 리포지토리에서 GitHub Actions를 사용하는 위치와 그 성능을 모니터링할 수 있습니다.

!!! info "Info"

    **이 기능을 사용할 수 있는 사람**

    조직 소유자와 "View organization Actions metrics" 권한이 있는 사용자는 조직 수준 메트릭을 볼 수 있습니다.

    기본 리포지토리 역할이 있는 사용자는 리포지토리 수준 메트릭을 볼 수 있습니다.

## 조직의 GitHub Actions 메트릭 보기

!!! note "Note"

    고유한 작업을 식별하는 방식의 차이로 인해 **Workflows** 탭의 작업 수와 **Jobs** 탭의 수가 일치하지 않을 수 있습니다. 이는 계산된 총 시간(분)에는 영향을 주지 않습니다.

1. GitHub의 오른쪽 위 모서리에서 프로필 사진을 클릭한 다음 **Organizations**를 클릭합니다.
1. 조직의 이름을 클릭합니다.
1. 조직 이름 아래에서 **Insights**를 클릭합니다.

    ![조직의 가로 탐색 모음 스크린샷. 그래프 아이콘과 "Insights"라는 레이블이 있는 탭이 진한 주황색 윤곽선으로 표시되어 있습니다.](../../../../github-actions/img/help/organizations/org-nav-insights-tab.png.webp)

1. "Insights" 탐색 메뉴에서 **Actions Usage Metrics** 또는 **Actions Performance Metrics**를 클릭합니다.
1. 선택적으로 사용량 메트릭을 볼 기간을 선택하려면 페이지 오른쪽 위의 **Period** 드롭다운 메뉴에서 옵션을 선택합니다. 자세한 내용은 [GitHub Actions 메트릭 보기](#understanding-github-actions-metrics-aggregation)를 참고하세요.
1. 보려는 메트릭이 포함된 탭을 클릭합니다. 자세한 내용은 [GitHub Actions 메트릭 소개](../../concepts/metrics.md)를 참고하세요.
1. 선택적으로 탭에 표시되는 데이터를 필터링하려면 필터를 만듭니다.

    1. **Filter** 버튼을 클릭합니다.
    1. **Add a filter**를 클릭합니다.
    1. 결과를 필터링할 메트릭을 선택합니다.
    1. 선택한 메트릭에 따라 "Qualifier", "Operator", "Value" 열에 정보를 입력합니다.
    1. 선택적으로 다른 필터를 추가하려면 **Add a filter**를 클릭합니다.
    1. **Apply**를 클릭합니다.

1. 선택적으로 사용량 메트릭을 CSV 파일로 다운로드하려면 ![보고서 다운로드](../../../../github-actions/img/octicon-download.svg){width="16"}를 클릭합니다.

## 리포지토리의 GitHub Actions 메트릭 보기

!!! note "Note"

    고유한 작업을 식별하는 방식의 차이로 인해 **Workflows** 탭의 작업 수와 **Jobs** 탭의 수가 일치하지 않을 수 있습니다. 이는 계산된 총 시간(분)에는 영향을 주지 않습니다.

1. GitHub에서 리포지토리의 기본 페이지로 이동합니다.
1. 리포지토리 이름 아래에서 **Insights** 탭을 클릭합니다.
1. "Insights" 탐색 메뉴에서 **Actions Usage Metrics** 또는 **Actions Performance Metrics**를 클릭합니다.
1. 선택적으로 사용량 메트릭을 볼 기간을 선택하려면 페이지 오른쪽 위의 **Period** 드롭다운 메뉴에서 옵션을 선택합니다. 자세한 내용은 [GitHub Actions 메트릭 보기](#understanding-github-actions-metrics-aggregation)를 참고하세요.
1. 보려는 메트릭이 포함된 탭을 클릭합니다. 자세한 내용은 [GitHub Actions 메트릭 소개](../../concepts/metrics.md)를 참고하세요.
1. 선택적으로 탭에 표시되는 데이터를 필터링하려면 필터를 만듭니다.

    1. **Filter** 버튼을 클릭합니다.
    1. **Add a filter**를 클릭합니다.
    1. 결과를 필터링할 메트릭을 선택합니다.
    1. 선택한 메트릭에 따라 "Qualifier", "Operator", "Value" 열에 정보를 입력합니다.
    1. 선택적으로 다른 필터를 추가하려면 **Add a filter**를 클릭합니다.
    1. **Apply**를 클릭합니다.

1. 선택적으로 사용량 메트릭을 CSV 파일로 다운로드하려면 ![보고서 다운로드](../../../../github-actions/img/octicon-download.svg){width="16"}를 클릭합니다.

## GitHub Actions 메트릭 집계 이해하기

기간 선택 기능을 사용하면 다음 표에 자세히 설명된 사전 정의된 기간의 GitHub Actions 메트릭을 볼 수 있습니다. 이러한 메트릭에서는 건너뛴 실행과 0분을 사용한 실행이 제외됩니다. 데이터는 협정 세계시(UTC) 날짜를 사용해 표시됩니다.

| 기간 | 설명 |
|------------------------|------------------------------------------------------------------------------|
| Current week (Mon-Sun) | 월요일부터 페이지를 보는 당일까지의 데이터입니다. |
| Current month | 이번 달 1일부터 페이지를 보는 당일까지의 데이터입니다. |
| Last month | 지난달 첫날부터 마지막 날까지의 데이터입니다. |
| Last 30 days | 페이지를 보는 시점까지 지난 30일간의 데이터입니다. |
| Last 90 days | 페이지를 보는 시점까지 지난 90일간의 데이터입니다. |
| Last year | 지난 12개월간 집계된 데이터입니다. |
| Custom | 사용자 지정 날짜 범위의 데이터입니다. 범위는 시작일과 종료일을 포함해 최대 100일일 수 있으며 최대 1년 전까지 거슬러 올라갈 수 있습니다. |
