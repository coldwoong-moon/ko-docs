<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-active-notifications/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 활성 알림 보기

Active notifications 페이지에는 알림을 활발히 트리거하고 있는 경보(또는 경보 인스턴스) 그룹이 나열됩니다.

기본적으로 Grafana 경보는 [비슷한 경보를 단일 알림으로 그룹화](../fundamentals/notifications/group-alert-notifications.md)합니다.

이 보기에서는 다음을 할 수 있습니다.

- 경보 그룹과 해당 알림의 상태를 찾습니다.
- 특정 기준과 일치하는 경보 인스턴스를 필터링합니다.

Active notifications 보기는 알림 정책 설정에 따라 알림이 어떻게 그룹화되는지 디버그하고 확인하는 데 유용합니다.

이미 전송된 알림을 검토하려면 [알림 이력 보기](view-notification-history.md)를 참고하세요.

## 경보 그룹과 알림 상태 보기

경보 그룹을 보려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Alert activity**를 클릭합니다.
1. **Active notifications** 탭을 선택하여 알림을 발생시키는 그룹의 목록을 봅니다.

    [그림: Grafana 경보의 Active notifications 보기](https://grafana.com/media/docs/alerting/active-notifications-view2.png)

    기본적으로 경보 그룹은 알림 정책의 그룹화에 따라 묶입니다.

    각 그룹에는 레이블 집합, 수신 지점, 경보 인스턴스(또는 경보) 수가 표시됩니다.

    그런 다음 그룹을 클릭하여 해당 경보 인스턴스에 접근합니다. 레이블 집합으로 경보 인스턴스를 찾고 알림 상태를 볼 수 있습니다.

### 알림 상태

경보 인스턴스의 알림 상태는 다음 중 하나일 수 있습니다.

- **Unprocessed**: 경보를 받았지만 알림이 아직 처리되지 않았습니다.
- **Suppressed**: 경보가 사일런스되었습니다.
- **Active**: 경보 알림이 처리되었습니다. 경보는 여전히 발생 중이며 계속 관리됩니다.

### 경보 필터링하기

레이블, 상태 또는 Alertmanager로 필터링할 수 있습니다.

- **레이블별**: **Search**에 기존 레이블을 입력하여 해당 레이블과 일치하는 경보를 봅니다. 예를 들면 `environment=production,region=~US|EU,severity!=warning`입니다.

- **상태별**: **States**에서 Active, Suppressed 또는 Unprocessed 상태 중에서 선택하여 선택한 상태와 일치하는 경보를 봅니다. 다른 모든 경보는 숨겨집니다.

- **Alertmanager별**: **Alertmanager** 드롭다운에서 [외부 Alertmanager](../set-up/configure-alertmanager/index.md)를 선택하여 해당 Alertmanager의 경보 그룹만 봅니다. 기본적으로 `Grafana` Alertmanager가 선택됩니다.

### 사용자 지정 그룹

**Custom group by** 드롭다운에서 레이블 조합을 선택하여 기본값이 아닌 그룹화를 봅니다. 이는 [알림 정책의 그룹화 설정](../fundamentals/notifications/group-alert-notifications.md)을 검증하는 데 도움이 됩니다.

경보에 기본 정책의 그룹화나 사용자 지정 그룹화에 지정된 레이블이 없으면 해당 경보는 `No grouping`이라는 머리글이 있는 포괄 그룹에 추가됩니다.

## 알림 오류 보기

!!! note

    알림 오류는 [미리 설정된 Grafana Alertmanager](../set-up/configure-alertmanager/index.md)에서만 사용할 수 있습니다.

알림 오류는 알림이 전송되지 않았거나 수신되지 않은 이유에 대한 정보를 제공합니다.

알림 오류를 보려면 **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.

각 수신 지점에는 가장 최근 알림 전달의 상태에 대한 메시지가 표시됩니다.

수신 지점이 실패하고 있으면 빨간색 메시지가 알림 전달에 오류가 있음을 나타냅니다. 오류 메시지 위에 마우스를 올리면 알림 오류 세부 정보를 볼 수 있습니다.

수신 지점 전체의 과거 전달 시도를 검토하려면 [알림 이력 보기](view-notification-history.md)를 참고하세요.
