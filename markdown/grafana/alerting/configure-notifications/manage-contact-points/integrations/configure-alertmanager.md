<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/configure-alertmanager/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Alertmanager 수신 지점 설정하기

수신 지점에서 Alertmanager 통합을 사용하여 특정 경보를 다른 Alertmanager로 보냅니다.

인프라에서 실행 중인 기존 Alertmanager가 있으면 수신 지점을 사용하여 Grafana 경보를 해당 Alertmanager로 전달할 수 있습니다.

예를 들어 한 팀이 다른 경보 시스템의 알림을 관리하기 위해 자체 Alertmanager를 실행할 수 있습니다. 그 팀은 Grafana로 경보를 만들고 자기 팀의 경보만 기존 Alertmanager로 전달하도록 Alertmanager 수신 지점을 설정할 수 있습니다.

이렇게 구성하면 Alertmanager 설정이 중복되지 않아 유지 관리가 더 쉬워집니다.

!!! note

    모든 Grafana 관리형 경보를 Alertmanager로 보내려면 이를 데이터 소스로 추가하고 모든 경보를 받도록 활성화합니다. 이 구성에서는 여러 Alertmanager가 모든 경보를 받도록 설정할 수 있습니다.

    설정 방법은 [Alertmanager 설정하기](../index.md)를 참고하세요.

## 수신 지점용 Alertmanager 설정하기

Alertmanager 통합으로 수신 지점을 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
1. **+ Add contact point**를 클릭합니다.
1. 수신 지점의 이름을 입력합니다.
1. **Integration** 목록에서 **Alertmanager**를 선택합니다.
1. **URL** 필드에 Alertmanager의 URL을 입력합니다.
1. (선택 사항) [선택적 설정](#optional-settings)을 구성합니다.
1. **Save contact point**를 클릭합니다.

수신 지점을 테스트하고 알림을 활성화하는 방법을 포함하여 수신 지점에 대한 자세한 내용은 [수신 지점 설정하기](../index.md)를 참고하세요.

## Alertmanager 설정

| 옵션 | 설명 |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| URL | Alertmanager URL입니다. 이 필드는 Grafana Cloud에서 수정할 수 없도록 [보호](../index.md)됩니다. |

#### 선택적 설정

| 옵션 | 설명 |
| ------------------- | --------------------------------------- |
| Basic Auth User | HTTP 기본 인증의 사용자 이름입니다. |
| Basic Auth Password | HTTP 기본 인증의 비밀번호입니다. |

#### 선택적 알림 설정

| 옵션 | 설명 |
| ------------------------ | ------------------------------------------------------------------- |
| Disable resolved message | 경보가 해결될 때 알림을 보내지 않으려면 이 옵션을 활성화합니다. |
