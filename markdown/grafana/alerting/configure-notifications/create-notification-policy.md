<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/create-notification-policy/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 알림 정책 설정하기

알림 정책은 경보가 수신 지점으로 라우팅되는 방식을 결정합니다.

정책은 트리 구조입니다. 각 정책에는 하나 이상의 하위 정책과 레이블 매처 집합이 있을 수 있습니다.

각 경보(또는 경보 인스턴스)는 기본 정책으로 평가된 다음 각 하위 정책으로 평가됩니다. 경보는 경보 레이블을 정책의 레이블 매처와 일치시켜 적절한 알림 정책으로 라우팅됩니다. 자세한 내용은 [알림 정책의 레이블 일치와 라우팅](../fundamentals/notifications/notification-policies.md)을 참고하세요.

[그림: 알림 정책 트리가 경보를 라우팅하는 방법을 보여 주는 다이어그램](https://grafana.com/media/docs/alerting/get-started-notification-policy-tree-combo.png)

경보 인스턴스가 알림 정책에 할당되면 알림 정책은 다음을 담당합니다.

- 알림 수를 최소화하도록 [비슷한 경보 그룹화하기](../fundamentals/notifications/group-alert-notifications.md#group-notifications).
- [타이밍 옵션](../fundamentals/notifications/group-alert-notifications.md#timing-options)을 사용하여 알림이 전송되는 시점 제어하기.
- 경보 알림을 받을 [수신 지점](manage-contact-points/index.md) 결정하기.

!!! note

    기본 알림 정책과 그 하위 정책은 [특정 Alertmanager](index.md#alertmanager-architecture)에 할당되며, 다른 Alertmanager의 수신 지점이나 음소거 시간을 사용할 수 없습니다.

## 기본 알림 정책 편집하기

이 정책의 수신 지점, 그룹화, 타이밍 옵션을 변경할 수 있습니다. 음소거 시간과 활성 시간 간격은 루트 정책에서 사용할 수 없습니다. 대신 [하위 정책](#add-a-child-policy)에 추가하세요.

1. 왼쪽 메뉴에서 **Alerts & IRM**을 클릭한 다음 **Alerting**을 클릭합니다.
1. **Notification configuration**을 클릭한 다음 **Notification policies** 탭을 선택합니다.
1. **Choose Alertmanager** 드롭다운에서 외부 Alertmanager를 선택합니다. 기본적으로 **Grafana Alertmanager**가 선택되어 있습니다.
1. Default policy 섹션에서 **...** -> **Edit**를 클릭합니다.
1. **Default contact point**에서 경보 규칙이 특정 정책과 일치하지 않을 때 알림을 보낼 [수신 지점](manage-contact-points/index.md)을 업데이트합니다.
1. **Group by**에서 경보를 그룹화할 레이블을 선택합니다. 여러 경보가 이 정책과 일치하면 선택한 레이블로 그룹화되고 그룹별로 알림이 전송됩니다. 이 옵션 사용에 대한 자세한 내용은 [알림 그룹화하기](../fundamentals/notifications/group-alert-notifications.md#group-notifications)를 참고하세요.
1. **Timing options**에서 알림이 전송되는 시점을 설정하는 [타이밍 옵션](../fundamentals/notifications/group-alert-notifications.md#timing-options)을 지정합니다.
    - **Group wait**: 새 경보 그룹에 대한 첫 번째 알림을 보내기 전에 기다리는 시간. 기본값은 30초입니다.
    - **Group interval**: 경보 그룹의 변경 사항에 대한 알림을 보내기 전에 기다리는 시간. 기본값은 5분입니다.
    - **Repeat interval**: 마지막 알림 이후 그룹이 변경되지 않은 경우 알림을 보내기 전에 기다리는 시간. 기본값은 4시간입니다.
1. **Save**를 클릭하여 변경 사항을 저장합니다.

## 하위 정책 추가하기

기본 정책이나 기존 하위 정책 아래에 하위 정책을 만들 수 있습니다.

정책을 배치할 위치를 선택하려면 **형제 정책 추가하기** 섹션을 참고하세요.

1. 왼쪽 메뉴에서 **Alerts & IRM**을 클릭한 다음 **Alerting**을 클릭합니다.
1. **Notification configuration**을 클릭한 다음 **Notification policies** 탭을 선택합니다.
1. **Choose Alertmanager** 드롭다운에서 Alertmanager를 선택합니다. 기본적으로 **Grafana Alertmanager**가 선택되어 있습니다.
1. 기본 정책이나 기존 하위 정책에서 **+New child policy**를 클릭합니다.
1. 하위 정책의 Matching labels 섹션에서 일치하는 레이블 규칙을 하나 이상 추가하여 상위 정책에서 특정 경우로 범위를 좁힙니다.

    예를 들어 기본 정책의 하위 정책이 `team=security` 경보를 처리하거나, 하위 정책이 상위 정책의 `severity=critical` 경보만 처리할 수 있습니다.

1. **Contact point** 드롭다운에서 알림을 보낼 [수신 지점](manage-contact-points/index.md)을 선택합니다. 비워 두면 상위 정책의 수신 지점이 [상속](../fundamentals/notifications/notification-policies.md#inheritance)됩니다.
1. 선택적으로 **Continue matching subsequent sibling nodes**를 활성화하면 경보가 현재 정책과 일치한 후에도 형제 정책과 계속 일치시킵니다. 활성화하면 여러 정책이 동일한 경보를 처리할 수 있습니다.
1. 선택적으로 **Override grouping**을 활성화하여 상위 정책과 다른 [그룹화](../fundamentals/notifications/group-alert-notifications.md#group-notifications)를 설정합니다. 비활성화하면 상위 정책의 그룹화가 [상속](../fundamentals/notifications/notification-policies.md#inheritance)됩니다.
1. 선택적으로 **Override general timings**를 활성화하여 상위 정책과 다른 [타이밍 옵션](../fundamentals/notifications/group-alert-notifications.md#timing-options)을 설정합니다. 비활성화하면 상위 정책의 타이밍 옵션이 [상속](../fundamentals/notifications/notification-policies.md#inheritance)됩니다.
1. 선택적으로 **Mute timings**와 **Active timings**에서 이 정책에 적용할 시간 간격을 선택합니다. 이 필드는 루트 정책에서 사용할 수 없습니다.
1. **Save policy**를 클릭하여 변경 사항을 저장합니다.

## 형제 정책 추가하기

1. 왼쪽 메뉴에서 **Alerts & IRM**을 클릭한 다음 **Alerting**을 클릭합니다.
1. **Notification configuration**을 클릭한 다음 **Notification policies** 탭을 선택합니다.
1. 형제 정책을 만들 하위 정책을 찾습니다.
1. **Add new policy** -> **New sibling above** 또는 **New sibling below**를 클릭합니다.

    어떤 정책이 경보를 먼저 받을지 결정하고 형제 정책과 하위 정책의 순서를 올바르게 설정하는 것이 중요합니다.

    정책은 위에서 아래로 평가됩니다. 일치하는 정책이 발견되면 시스템은 표시된 순서대로 하위 정책을 계속 평가합니다. 자세한 내용은 [알림 정책 라우팅](../fundamentals/notifications/notification-policies.md#routing)을 참고하세요.

1. [하위 정책 추가하기](#add-a-child-policy)의 5단계부터 안내를 따릅니다.

## 정책 검색하기

Grafana에서는 다음 항목으로 정책 트리 안을 검색할 수 있습니다.

- **레이블 매처**
- **수신 지점**

수신 지점으로 검색하려면 **Search by contact point** 드롭다운에서 수신 지점을 선택하면 됩니다. 해당 수신 지점을 사용하는 정책이 사용자 인터페이스에서 강조 표시됩니다.

레이블 매처로 검색하려면 **Search by matchers** 입력 필드에 유효한 매처를 입력하면 됩니다. 여러 매처는 쉼표(`,`)로 결합할 수 있습니다.

일치하는 모든 정책은 **정확히** 일치하는 정책이라는 점에 유의하세요. Grafana는 레이블 매처를 만들 때 정규 표현식을 지원하지만, 정책을 검색할 때는 정규 표현식이나 부분 일치를 지원하지 않습니다.

## 음소거 시간

음소거 시간은 반복되는 기간 동안 알림을 일시 중지합니다. 활성 시간 간격은 반복되는 기간에만 알림을 허용합니다.

이들은 루트 정책이 아니라 하위 알림 정책에만 할당할 수 있습니다. 상위 알림 정책에서 상속되지 않습니다. 안내는 [음소거 시간 설정하기](mute-timings.md)를 참고하세요.

## 여러 알림 정책 트리 관리하기

기본적으로 Grafana는 모든 경보 라우팅에 단일 알림 정책 트리를 사용합니다. 조직의 규모와 복잡성이 커지면 하나의 전역 트리를 관리하기가 어려워질 수 있습니다. 여러 알림 정책 트리를 사용하면 라우팅 로직을 독립적으로 관리되는 별도의 라우팅 트리로 나눌 수 있습니다.

각 알림 정책 트리에는 고유한 이름, 루트 정책, 하위 정책이 있으며 기본 정책 트리와 비슷하게 작동합니다. 추가 라우팅 트리를 만들어 팀, 서비스 또는 도메인별로 라우팅 로직을 구성할 수 있습니다.

Default Policy는 삭제할 수 없습니다. 그러나 정책을 재설정하여 지울 수는 있습니다.

프로비저닝 안내는 [Terraform으로 여러 알림 정책 트리 활성화하기](../set-up/provision-alerting-resources/terraform-provisioning/index.md#enable-multiple-notification-policy-trees)를 참고하세요.

## 예제

경보 설정의 예입니다.

- slack 알림을 위한 "default" 수신 지점을 만들고 기본 정책에 설정합니다.
- 기본 정책의 그룹화를 편집하여 `cluster`, `namespace`, `severity`로 경보를 그룹화하면 경보 규칙과 특정 Kubernetes 클러스터 및 네임스페이스마다 알림을 받습니다.
- 개발 클러스터에서 오는 경보에 대해 적절한 수신 지점이 있는 특정 라우트를 만듭니다.
- "critical" 심각도의 경보에 대해 pager duty 알림처럼 더 적극적으로 알리는 수신 지점 통합이 있는 특정 라우트를 만듭니다.
- 자체 온콜 순환을 처리하는 특정 팀을 위한 특정 라우트를 만듭니다.
