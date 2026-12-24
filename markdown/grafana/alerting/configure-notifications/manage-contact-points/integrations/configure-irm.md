<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/configure-notifications/manage-contact-points/integrations/configure-irm/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보용 Grafana IRM 설정하기

Grafana OSS와 Grafana Enterprise에서는 webhook 수신 지점을 사용하여 [Grafana IRM](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/)으로 경보를 보낼 수 있습니다. 그러면 Grafana IRM이 팀의 워크플로에 맞는 에스컬레이션 체인에 따라 경보를 라우팅할 수 있습니다.

경보 알림의 흐름은 다음과 같습니다.

<sup>\*</sup> **Grafana OSS/Enterprise**(webhook 경보 전송)->**Grafana Cloud IRM**([에스컬레이션 체인](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/configure/escalation-routing/escalation-chains/)을 통한 라우팅)

!!! note

    Grafana Cloud IRM의 Free Forever 요금제에는 월별 IRM 활성 사용자 3명이 포함됩니다.

    이 안내는 Grafana OSS와 Grafana Enterprise에만 적용됩니다. Grafana Cloud 경보용 IRM을 설정하려면 [Grafana Cloud 문서](https://grafana.com/docs/grafana-cloud/alerting-and-irm/alerting/configure-notifications/manage-contact-points/integrations/configure-irm)를 참고하세요.

## Grafana IRM에서 통합 설정하기

먼저 Grafana 경보에서 경보를 받을 수 있도록 IRM에서 통합을 활성화합니다. 새 통합을 만들거나 IRM의 기존 **Alertmanager** 또는 **Webhook** 통합을 사용할 수 있습니다.

통합을 만들려면 [IRM에서 OnCall 통합 설정하기](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/configure/integrations/configure-integrations/)에 설명된 것과 동일한 단계를 따르세요.

1. **Alerts & IRM** -> **IRM** -> **Integrations**로 이동합니다.
1. **+ New integration**을 클릭합니다.
1. 목록에서 **Alertmanager** 또는 **Webhook** 통합을 선택합니다.
    - **Alertmanager** 통합: Grafana와 Prometheus 경보를 처리하기 위해 미리 구성된 IRM 템플릿이 포함됩니다.

    - **Webhook** 통합: 일반적인 경보 처리를 위해 기본 IRM 템플릿을 사용합니다.

1. 제목과 설명을 입력하고 팀에 할당한 다음 **Create Integration**을 클릭합니다.
1. 통합 세부 정보 페이지에서 다음 섹션에서 사용할 **HTTP Endpoint** URL을 복사합니다.

## Grafana 경보에서 webhook 수신 지점 설정하기

다음으로 Grafana IRM으로 경보 알림을 보내도록 Grafana 경보에서 수신 지점을 설정합니다.

**Grafana OSS**와 **Grafana Enterprise**에서는 이전 단계에서 복사한 HTTP 엔드포인트 URL을 사용하여 **Webhook** 수신 지점을 만들어야 합니다.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
1. **+ Add contact point**를 클릭합니다.
1. 수신 지점의 이름을 입력합니다.
1. **Integration** 목록에서 **Webhook**을 선택합니다.
1. **URL** 필드에 IRM 통합의 HTTP 엔드포인트 URL을 입력합니다.
1. **Save contact point**를 클릭합니다.

Grafana 경보에서 수신 지점을, Grafana IRM에서 통합을 설정한 후에는 Alerting과 IRM 간 통합 테스트를 시작할 수 있습니다.

[그림: Grafana IRM의 테스트 경보 그룹 예제](https://grafana.com/media/docs/alerting/test-alert-group-on-irm.png)

자세한 내용은 다음을 참고하세요.

- **[수신 지점 설정하기](../index.md)**: Alerting에서 통합을 테스트하고 알림을 활성화하는 방법을 알아봅니다.
- **[Webhook 수신 지점](webhook-notifier.md)**: Alerting의 webhook 페이로드 형식과 추가 설정을 알아봅니다.
- **[IRM 경보 템플릿 설정하기](https://grafana.com/docs/grafana-cloud/alerting-and-irm/irm/configure/escalation-routing/alert-templates/)**: IRM에서 들어오는 webhook 메시지를 처리하는 방법을 알아봅니다.

## Grafana IRM에서 하트비트 모니터링 활성화하기(선택 사항)

IRM 통합에서 하트비트를 활성화하면 Grafana 경보 구성에 대한 모니터링 역할을 합니다. 다운타임이나 잘못된 설정으로 인해 Grafana 경보가 경보 전송을 중지하면 Grafana IRM이 새 경보 그룹을 만들어 알려 줍니다.

하트비트 모니터링을 설정하려면 IRM에서 하트비트를 활성화하고 하트비트 엔드포인트로 경보를 계속 보내는 경보 규칙을 만들어야 합니다.

#### IRM 통합의 하트비트 활성화하기

1. **IRM**에서 앞서 설정한 IRM 통합을 선택합니다.
1. 오른쪽 위의 ⋮(점 세 개)를 클릭한 다음 **Heartbeat Settings**를 선택합니다.
1. **Endpoint** URL을 복사합니다. 이 URL은 Grafana 경보의 새 수신 지점에서 사용합니다.
1. **하트비트 간격**을 설정합니다. 이 기간이 지나도록 하트비트를 받지 못하면 Grafana IRM이 새 경보 그룹을 시작합니다.

#### Grafana 경보에서 또 다른 Webhook 수신 지점 만들기

이전과 동일한 단계에 따라 Grafana 경보에서 webhook 수신 지점을 만듭니다.

1. **Alerts & IRM** -> **Alerting** -> **Notification configuration**으로 이동한 다음 **Contact points** 탭을 선택합니다.
1. **+ Add contact point**를 클릭합니다.
1. 수신 지점의 이름을 입력합니다.
1. **Integration** 목록에서 **Webhook**을 선택합니다.
1. **URL** 필드에 하트비트의 엔드포인트 URL을 입력합니다.
1. **Save contact point**를 클릭합니다.

이제 **Test** 버튼을 클릭하여 하트비트 엔드포인트로 경보를 보낼 수 있습니다. **IRM**의 **Integrations** 페이지에 있는 **Heartbeat** 열에서 하트비트 상태를 확인하세요.

[그림: Grafana IRM Integrations 페이지의 하트비트 상태 열](https://grafana.com/media/docs/alerting/view-heartbeat-status-on-irm.png)

#### Grafana 경보에서 경보 규칙 만들기

다음 설정으로 [Grafana 관리형 경보 규칙](../../../alerting-rules/create-grafana-managed-rule.md)을 만듭니다.

- **항상 발생**: 계속해서 발생하는 쿼리와 경보 조건을 사용합니다. 예를 들어 Prometheus 데이터 소스를 선택하고 쿼리를 `vector(1) > 0`으로 설정합니다.
- **하트비트 간격**보다 짧은 [대기 기간](../../../fundamentals/alert-rule-evaluation/index.md#pending-period)을 설정합니다.
- 경보를 전달하기 위해 하트비트용으로 만든 **webhook 수신 지점**을 선택합니다.
- **하트비트 간격**이 지나기 전에 경보가 전달되도록 경보 규칙이나 알림 정책에서 [타이밍 옵션](../../../fundamentals/notifications/group-alert-notifications.md#timing-options)을 조정합니다.
    - **Group wait**: `0s`
    - **Group interval**: `1s`
    - **Repeat interval**: **하트비트 간격**보다 짧게.

경보 규칙을 만들면 하트비트 역할을 하여 Grafana 경보가 실행 중이고 Grafana IRM으로 경보를 보내고 있는지 확인합니다.
