<!-- 원문: https://grafana.com/docs/grafana/latest/visualizations/simplified-exploration/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Drilldown

Grafana Drilldown 앱은 직관적이고 쿼리가 필요 없는 상호 작용을 통해 데이터를 손쉽게 탐색할 수 있도록 설계되었습니다.

Grafana 데이터베이스에 맞춰 특별히 제작되어 빠르고 정확한 인사이트를 제공하는 이 전문 도구로 텔레메트리 신호를 쉽게 탐색할 수 있습니다.

!!! note

    Grafana Explore 앱이 Grafana Drilldown 앱으로 변경되었습니다.
    예를 들어 Explore Logs는 이제 Logs Drilldown입니다.
    자세히 알아보려면 [Grafana Drilldown 앱: 이전에 Explore 앱으로 알려진, 개선된 쿼리 없는 경험](https://grafana.com/blog/2025/02/20/grafana-drilldown-apps-the-improved-queryless-experience-formerly-known-as-the-explore-apps/)을 읽어 보세요.

자세히 알아보려면 다음을 읽어 보세요.

- [여러 줄 쿼리에서 노코드 조사까지: Grafana 사용자가 있는 곳에서 만나기](https://grafana.com/blog/2024/10/22/from-multi-line-queries-to-no-code-investigations-meeting-grafana-users-where-they-are/)
- [메트릭, 로그, 트레이스, 프로파일을 탐색하는 쿼리 없는 경험: Grafana용 Drilldown 앱 제품군 소개](https://grafana.com/blog/2024/09/24/queryless-metrics-logs-traces-profiles/).

[동영상](https://www.youtube.com/watch?v=MSHeWWsHaIA)

- [Grafana Metrics Drilldown](https://grafana.com/docs/grafana/latest/visualizations/simplified-exploration/metrics/): 메트릭을 가져오기 위해 PromQL 쿼리를 작성할 필요 없이 몇 번의 클릭으로 관련 메트릭을 빠르게 찾습니다.
- [Grafana Logs Drilldown](https://grafana.com/docs/grafana/latest/visualizations/simplified-exploration/logs/): LogQL 쿼리를 작성할 필요 없이 로그 볼륨을 시각화하여 이상이나 시간에 따른 큰 변화를 쉽게 감지합니다.
- [Grafana Traces Drilldown](../panels-visualizations/visualizations/traces/index.md): 트레이스에서 도출한 비율, 오류, 지속 시간(Rate, Errors, Duration, RED) 메트릭을 사용하여 복잡한 분산 시스템의 오류와 지연 시간 문제를 조사하고 이해합니다.
- [Grafana Profiles Drilldown](https://grafana.com/docs/grafana/latest/visualizations/simplified-exploration/profiles/): 상위 수준의 서비스 성능을 보고 분석하며, 최적화가 필요한 문제 프로세스를 식별하고, 문제를 진단하여 근본 원인을 파악합니다.
