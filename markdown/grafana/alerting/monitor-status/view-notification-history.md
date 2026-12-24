<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-notification-history/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 알림 기록 보기

Grafana 경보가 Grafana 관리형 경보 규칙에 대해 보낸 알림을 한 페이지에서 봅니다. 전달 여부를 확인하고, 각 알림을 받은 수신 지점을 확인하고, 실패를 디버깅합니다.

Grafana는 경보 그룹에 대한 알림을 수신 지점으로 보내려고 시도할 때마다 알림 이벤트를 기록합니다. 발생 알림과 해결 알림이 모두 기록되므로, 경보가 이미 복구된 경우에도 완전한 전달 기록을 볼 수 있습니다.

알림 기록은 [활성 알림](view-active-notifications.md)과 다릅니다. 활성 알림은 현재 그룹화되어 전송을 기다리는 경보를 보여 줍니다. 알림 기록은 이미 전송된 알림을 보여 줍니다.

**History** 페이지에는 [경보 상태 기록](view-alert-state-history.md)을 위한 **Alert events** 탭도 있습니다.

!!! note

    Grafana OSS와 Grafana Enterprise 사용자는 알림 기록을 Loki에 저장해야 합니다. `[unified_alerting.notification_history]` 섹션에서 `enabled = true`를 설정하고 Loki 연결을 구성하세요. [시작하기 전에](#before-you-begin)를 참고하세요.

## 시작하기 전에

알림 기록은 Alertmanager 알림 로그를 Loki에 저장합니다. Grafana OSS와 Grafana Enterprise에서는 Grafana 설정 파일의 `[unified_alerting.notification_history]` 섹션에서 Loki 연결을 구성합니다.

```ini
[unified_alerting.notification_history]
# Enable the notification history functionality in Unified Alerting.
# Alertmanager notification logs will be stored in Loki.
enabled = true

# URL of the Loki instance.
loki_remote_url = http://localhost:3100

# Optional tenant ID to attach to requests sent to Loki.
loki_tenant_id =

# Optional basic authentication for requests sent to Loki.
loki_basic_auth_username =
loki_basic_auth_password =
```

`http://localhost:3100`을 Loki 인스턴스의 URL로 바꾸세요.

`[unified_alerting.notification_history.external_labels]` 섹션을 사용하면 모든 알림 기록 레코드에 추가 레이블을 붙일 수 있습니다.

Grafana Cloud에서는 알림 기록이 자동으로 관리됩니다.

## History 페이지에서 보기

**History** 페이지에는 모든 Grafana 관리형 경보 규칙에 대해 전송된 알림이 표시됩니다. 레이블, 상태, 수신 지점, 전달 결과로 필터링할 수 있습니다.

접근 권한이 있는 경보 규칙의 알림 기록만 볼 수 있습니다.

**History** 페이지에서 알림 기록을 보려면 다음 단계를 따르세요.

1. **Alerts & IRM** > **Alerting** > **History**를 클릭합니다.
1. **Notifications** 탭을 선택합니다.

    각 행은 수신 지점으로 전송된 알림을 나타냅니다. 목록에는 다음 열이 표시됩니다.

    - **Time**: 알림이 전송된 시간.
    - **Status**: 알림이 **Firing** 경보에 대한 것인지 **Resolved** 경보에 대한 것인지 여부.
    - **Group Labels**: 알림에 포함된 경보 그룹을 식별하는 레이블.
    - **Contact point**: 알림을 받은 수신 지점과 통합.

    실패한 알림에는 **Failed** 배지가 표시됩니다. 배지 위에 커서를 올리면 오류 세부 정보를 볼 수 있습니다.

1. 목록을 필터링하여 결과 범위를 좁힙니다.
    - **Labels**: 레이블을 입력하거나 목록에 있는 알림의 레이블을 클릭합니다.
    - **Status**: **Firing** 또는 **Resolved**로 필터링합니다.
    - **Delivery outcome**: 성공한 알림이나 실패한 알림만 표시합니다.
    - **Contact point**: 수신 지점으로 필터링합니다.
    - **Time range**: 시간 선택기로 시간 범위를 조정합니다.

1. 행을 펼치면 알림에 포함된 경보가 **Firing Alerts**와 **Resolved Alerts**로 그룹화되어 표시됩니다. 각 경보에는 레이블, 어노테이션, 요약, 설명이 표시되고 경보를 생성한 경보 규칙에 대한 링크가 있습니다.

## 단일 알림의 세부 정보 보기

알림 행에서 **View**를 선택하여 세부 정보 페이지를 엽니다.

세부 정보 페이지에는 사용된 수신 지점과 통합, 전달 결과, 반환된 오류, 포함된 발생 경보와 해결된 경보의 전체 목록 등 알림의 전체 컨텍스트가 표시됩니다.

## 경보 규칙의 알림 기록 보기

규칙을 벗어나지 않고 특정 경보 규칙에 대해 전송된 알림을 검토할 수 있습니다.

경보 규칙의 알림 기록을 보려면 다음 단계를 따르세요.

1. **Alerts & IRM** > **Alerting** > **Alert rules**를 클릭합니다.
1. 경보 규칙을 클릭합니다.
1. **Notifications** 탭을 선택합니다.

이 탭에는 **History** 페이지와 동일한 알림 목록이 해당 규칙에서 생성된 경보로 미리 필터링되어 표시됩니다.

## 알림 기록 탐색하고 쿼리하기

알림 기록은 Loki에 저장되므로 [Grafana Explore](../../visualizations/explore/index.md)를 통해 Loki에서 직접 쿼리할 수 있습니다. Explore를 사용하여 사용자 지정 대시보드를 만들거나 알림 전달을 자유롭게 조사할 수 있습니다.

## 다음 단계

- **History** 페이지의 **Alert events** 탭에서 경보 상태 변화를 검토하려면 [경보 상태 기록 보기](view-alert-state-history.md)를 참고하세요.
- 현재 그룹화되어 전송을 기다리는 경보를 살펴보려면 [활성 알림 보기](view-active-notifications.md)를 참고하세요.
- 알림이 전달되는 위치를 설정하려면 [수신 지점 관리하기](../configure-notifications/manage-contact-points/index.md)를 참고하세요.
