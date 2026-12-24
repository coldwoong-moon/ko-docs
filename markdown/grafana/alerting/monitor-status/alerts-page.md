<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/monitor-status/alerts-page/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 개요 페이지

!!! note

    Alerts 페이지는 현재 [공개 미리 보기](https://grafana.com/docs/release-life-cycle/) 단계입니다.

# 경보 뷰

Grafana 경보는 발생 중이거나 대기 중인 Grafana 관리형 경보의 통합 스냅샷을 간소화된 뷰로 제공합니다. 복잡한 배포 환경을 운영하는 사용자는 발생 중이거나 대기 중인 많은 양의 경보 가운데 중대한 인시던트를 모니터링하고 우선순위를 정하기가 어려울 수 있습니다. Alert 페이지에서는 최근 경보 기록을 빠르게 탐색하고 정렬하여 어떤 경보에 검토나 조치가 필요한지 확인할 수 있습니다.

경보 페이지에서 발생 중이거나 대기 중인 경보를 보려면 **Alerts & IRM** > **Alerting** > **Alert activity**로 이동하세요.

[그림: Alert 뷰에서 발생 중이거나 대기 중인 경보를 필터링합니다.](https://grafana.com/media/docs/alerting/alerts-page.png)

## 작동 방식

Alerts 페이지에는 Grafana 관리형 경보 규칙의 경보만 표시됩니다. Grafana는 `GRAFANA_ALERTS`라는 메트릭을 사용하며, 이 메트릭은 클라우드 사용자에게 프로비저닝되는 기본 Mimir 데이터 소스에 기록됩니다.

!!! note

    OSS 사용자는 이를 수동으로 설정해야 합니다. OSS에서 경보 상태 기록을 설정하려면 <a href="https://grafana.com/docs/grafana/latest/alerting/set-up/configure-alert-state-history/#configure-loki-and-prometheus-for-alert-state">경보 상태를 위해 Loki와 Prometheus 설정하기</a> 문서를 참고하세요.

## 필요한 권한

Alerts 페이지에서 경보를 보려면 다음 두 권한이 모두 필요합니다.

- **`alert.rules:read`**: 경보 규칙이 들어 있는 폴더에서 경보 규칙을 읽습니다.
- **`datasources:query`**: 경보 상태 기록을 저장하는 데이터 소스를 쿼리합니다. Grafana Cloud에서는 `GRAFANA_ALERTS` 메트릭을 저장하는 프로비저닝된 Prometheus 데이터 소스입니다.

이 페이지는 경보 상태 기록 데이터 소스를 직접 쿼리하므로, 해당 데이터 소스에 대한 `datasources:query` 권한이 없으면 어떤 경보도 표시할 수 없습니다. 경보 규칙을 읽을 수 있고 **Alert rules** 페이지에서 볼 수 있는 경우에도 마찬가지입니다.

경보 권한에 대한 자세한 내용은 [역할 기반 접근 제어 설정하기](../set-up/configure-rbac/index.md)를 참고하세요. Grafana 인스턴스에서 어떤 데이터 소스가 경보 상태 기록을 저장하는지 알아보려면 [경보 상태 기록 설정하기](../set-up/configure-alert-state-history/index.md)를 참고하세요.

## Alerts 페이지에서 경보 필터링하기

이 페이지에는 발생 중이거나 대기 중인 경보 규칙과 인스턴스의 수가 표시됩니다. 필터를 사용하여 경보를 그룹화하고 레이블로 특정 경보를 찾을 수 있습니다.

레이블로 경보를 그룹화하려면 **Group by** 필드를 클릭하고 드롭다운 메뉴에서 레이블을 선택합니다. 경보 그룹화에 여러 레이블을 선택할 수 있습니다.

특정 레이블 값으로 필터링하려면 **Filters** 필드를 클릭하고 필터링할 레이블을 선택한 다음, 사용하려는 레이블 값에 대한 표현식을 이어서 지정합니다. 검색에 여러 레이블 값을 입력할 수 있습니다.

시간 선택기에서 시간 범위를 선택하여 결과를 더 조정할 수도 있습니다. **time range** 필드를 클릭하고 절대 시간 범위를 입력하거나 빠른 범위 목록에서 기간을 선택하여 표시 결과에 새 시간 범위를 적용합니다.
