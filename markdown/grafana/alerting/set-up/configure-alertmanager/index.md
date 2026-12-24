<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/set-up/configure-alertmanager/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Alertmanager 설정하기

!!! caution

    미리 프로비저닝된 Loki 및 Prometheus 데이터 소스 관리형 경보는 Grafana Cloud에서 사용 중단되었으며 새 스택에서 만들 수 없습니다.
    새 Grafana Cloud 스택은 기본적으로 Grafana 관리형 경보(GMA)를 사용합니다. 데이터 소스 관리형 경보(DMA)는 새 스택에 프로비저닝되지 않습니다. 기존 스택은 영향을 받지 않습니다.

    이는 Grafana Labs가 관리하는 기본 Loki 및 Prometheus Grafana Cloud 데이터 소스와 Cloud Alertmanager에 적용되며, 이들은 사용할 수 없고 Grafana가 해당 데이터 소스를 프로비저닝하지도 않습니다. 자체 Mimir, Loki 또는 Alertmanager 데이터 소스를 추가하면 데이터 소스 관리형 경보를 계속 사용할 수 있습니다.

    Cloud 사용자는 가져오기 도구를 사용하여 DMA 규칙을 GMA 규칙으로 가져올 수 있습니다. 방법에 대한 정보는 [데이터 소스 관리형 경보를 Grafana 관리형 경보로 가져오기 문서](../../alerting-rules/alerting-migration.md)를 참고하세요.

!!! note

    Grafana Cloud의 독립형 Alertmanager UI(예: `https://alertmanager-<REGION>.grafana.net/alertmanager/`)는 사용 중단되어 더 이상 사용할 수 없습니다.

    사일런스, 알림 정책, 수신 지점, 음소거 시간을 포함한 모든 Alertmanager 기능은 이제 Grafana Alerting UI에서 사용할 수 있습니다. `Choose Alertmanager` 드롭다운을 사용하여 관리할 Alertmanager를 선택하세요. 사일런스를 관리하려면 **Alerts & IRM** > **Alerting** > **Silences**로 이동하세요.

# Alertmanager 설정하기

Grafana 경보는 Prometheus 경보 시스템의 아키텍처를 기반으로 합니다. Grafana는 발생한 경보와 해결된 경보를 [알림 처리](../../fundamentals/notifications/index.md)를 담당하는 Alertmanager로 보냅니다. 이 아키텍처는 경보 규칙 평가와 알림 처리를 분리하여 확장성을 향상합니다.

[그림: 경보 생성기와 Alertmanager 아키텍처 다이어그램](https://grafana.com/media/docs/alerting/alerting-alertmanager-architecture.png)

Grafana에는 알림을 처리하는 내장 **Grafana Alertmanager**가 포함되어 있습니다. 이 가이드에서는 다음 방법을 보여 줍니다.

- Grafana에서 다양한 [유형의 Alertmanager](#types-of-alertmanagers-in-grafana) 사용하기
- [다른 Alertmanager를 추가](#add-an-alertmanager)하고 [모든 Grafana 관리형 경보를 받도록 활성화](#enable-an-alertmanager-to-receive-grafana-managed-alerts)하기
- [Alertmanager를 수신 지점으로](https://grafana.com/docs/grafana/latest/alerting/set-up/configure-alertmanager/</>) 사용하여 특정 경보 라우팅하기

## Alertmanager 리소스

각 Alertmanager는 다음과 같은 자체 경보 리소스를 독립적으로 관리한다는 점에 유의하세요.

- 수신 지점과 알림 템플릿
- 알림 정책과 음소거 시간
- 사일런스
- 활성 알림

이러한 페이지에서 `Choose Alertmanager` 드롭다운을 사용하여 Alertmanager를 전환하고 해당 리소스를 보거나 관리하세요.

[그림: 알림 정책 UI에서 Alertmanager를 선택하는 스크린샷](https://grafana.com/media/docs/alerting/alerting-choose-alertmanager.png)

## Grafana의 Alertmanager 유형

Grafana는 다양한 Alertmanager를 사용하여 경보 알림을 처리하도록 설정할 수 있습니다.

- **Grafana Alertmanager**: Grafana에는 [Prometheus Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/)를 확장한 내장 Alertmanager가 포함되어 있습니다. 이것이 기본 Alertmanager이며 사용자 인터페이스에서는 "Grafana"라고 표시됩니다. Grafana 관리형 경보만 처리할 수 있습니다.

- **기타 Alertmanager**: Grafana 경보는 [Prometheus Alertmanager](https://prometheus.io/docs/alerting/latest/alertmanager/) 같은 다른 Alertmanager로 경보를 보내는 것도 지원합니다.

Grafana 경보는 여러 Alertmanager를 조합하여 사용하는 것을 지원하며, [다른 Alertmanager가 Grafana 관리형 경보를 받도록 활성화](#enable-an-alertmanager-to-receive-grafana-managed-alerts)할 수 있습니다. 어떤 방식을 사용할지는 대개 경보 구성과 경보가 생성되는 위치에 따라 달라집니다.

예를 들어 Prometheus 경보를 처리하기 위해 온프레미스나 클라우드 인프라에서 이미 Alertmanager를 실행하고 있다면, 통합된 알림 처리를 위해 Grafana 관리형 경보를 동일한 Alertmanager로 전달할 수 있습니다.

## Alertmanager 추가하기

Alertmanager는 Grafana 주 탐색 메뉴의 Grafana Configuration을 사용하여 데이터 소스로 설정해야 합니다. Alertmanager를 추가하려면 다음 단계를 완료하세요.

1. 왼쪽 메뉴에서 **Connections**를 클릭합니다.
1. Your connections에서 **Data sources**를 클릭합니다.
1. 검색창에 `Alertmanager`를 입력합니다.
1. **Alertmanager**를 클릭합니다.

    데이터 소스의 **Settings** 탭이 표시됩니다.

1. 데이터 소스의 기본 설정 옵션을 지정합니다.

    | 이름 | 설명 |
    | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
    | **Name** | 데이터 소스를 가리키는 데 사용할 이름을 설정합니다. |
    | **Default** | 새 패널과 쿼리에 이 데이터 소스가 미리 선택되는지 설정합니다. |
    | **Alertmanager Implementation** | Alertmanager 구현입니다. **Mimir**, **Cortex,** **Prometheus**가 지원됩니다. |
    | **Receive Grafana Alerts** | 활성화하면 Alertmanager가 Grafana 관리형 경보를 받을 수 있습니다. **중요:** Grafana 경보 설정 페이지에서 해당 Alertmanager의 경보 수신이 활성화된 경우에만 작동합니다. |
    | **HTTP URL** | `https://alertmanager.example.org:9093` 같은 Alertmanager 인스턴스의 HTTP 프로토콜, IP, 포트를 설정합니다. |
    | **Access** | **Server** 접근 모드만 작동합니다. |

프로비저닝 안내는 [Alertmanager 데이터 소스 문서](../../../datasources/alertmanager/index.md)를 참고하세요.

Alertmanager를 추가한 후에는 Grafana Alerting UI를 사용하여 Grafana 안에서 알림 정책, 수신 지점, 사일런스, 기타 경보 리소스를 관리할 수 있습니다.

!!! note

    Prometheus를 사용하는 경우 Grafana Alerting UI에서 사일런스를 관리할 수 있습니다. 그러나 Prometheus Alertmanager HTTP API가 수신 지점, 알림 정책, 템플릿 같은 다른 Alertmanager 리소스의 업데이트를 지원하지 않으므로 이러한 리소스는 읽기 전용입니다.

여러 Alertmanager를 사용하는 경우 `Choose Alertmanager` 드롭다운을 사용하여 Alertmanager를 전환하세요.

## Alertmanager가 Grafana 관리형 경보를 받도록 활성화하기

Data Source Settings에서 **Receive Grafana Alerts**를 활성화한 후 Alerting Settings 페이지에서도 Alertmanager를 설정해야 합니다. Grafana는 생성된 모든 Grafana 관리형 경보를 받도록 하나 또는 여러 Alertmanager를 활성화하는 것을 지원합니다.

1. 왼쪽 메뉴에서 **Alerts & IRM**을 클릭한 다음 **Alerting**을 클릭합니다.
1. **Settings**를 클릭하여 설정된 Alertmanager 목록을 봅니다.
1. 선택한 Alertmanager의 **Enable/Disable** 버튼을 클릭하여 Grafana 관리형 경보 수신을 켜거나 끕니다. 활성화되면 Alertmanager에 `Receiving Grafana-managed alerts`가 표시됩니다.

[그림: Grafana Alerting Settings 페이지](https://grafana.com/media/docs/alerting/grafana-alerting-settings.png)

모든 Grafana 관리형 경보는 `Receiving Grafana-managed alerts`로 표시된 Alertmanager로 전달됩니다.

!!! note

    Grafana 경보는 Amazon Managed Service for Prometheus의 AlertManager로 Grafana 관리형 경보를 전달하는 것을 지원하지 않습니다. 자세한 내용은 [이 GitHub 이슈](https://github.com/grafana/grafana/issues/64064)를 참고하세요.

## 특정 경보를 받기 위해 Alertmanager를 수신 지점으로 사용하기

앞의 안내는 **모든** Grafana 관리형 경보를 Alertmanager로 보내도록 활성화합니다.

**특정** 경보를 Alertmanager로 보내려면 Alertmanager를 수신 지점으로 설정하세요. 그런 다음 이 수신 지점을 알림 정책이나 개별 경보 규칙에 할당할 수 있습니다.

자세한 안내는 다음을 참고하세요.

- [Alertmanager 수신 지점](../../configure-notifications/manage-contact-points/integrations/configure-alertmanager.md)
- [Grafana 관리형 경보 규칙 설정하기](../../alerting-rules/create-grafana-managed-rule.md#configure-notifications)
- [알림 정책 설정하기](../../configure-notifications/create-notification-policy.md)

## Alertmanager 설정 관리하기

Settings 페이지에서 Alertmanager 설정을 관리할 수도 있습니다.

- 내장 Alertmanager의 버전 스냅샷을 관리합니다. 이를 통해 관리자는 Alertmanager 설정의 의도하지 않은 변경이나 실수를 롤백할 수 있습니다.
- 과거 스냅샷을 최신 설정과 비교하여 어떤 변경이 이루어졌는지 확인합니다.

### 설정 기록 제한

Grafana는 내장 Grafana Alertmanager에 대해 현재 버전을 포함하여 조직별로 최근 100개의 설정 버전까지 저장합니다. Alertmanager 설정이 변경될 때마다 Grafana는 새 버전을 저장하고, 제한을 초과하면 가장 오래된 버전을 영구적으로 삭제합니다.

작동하는 설정을 잃지 않으려면 다음과 같이 하세요.

- **설정 백업하기**: 변경을 자동화하거나 대규모 업데이트를 실행하기 전에 Alertmanager 설정을 Grafana 외부로 [내보내고 저장](../provision-alerting-resources/export-alerting-resources/index.md)합니다.
- **영향이 적은 환경에서 변경 테스트하기**: 자동화와 설정 실험을 프로덕션에 적용하기 전에 개발 또는 스테이징 Grafana 인스턴스에서 실행합니다.
- **자동화된 변경의 빈도 제한하기**: 잦은 자동 업데이트는 사용할 수 있는 설정 기록을 소비합니다. 한 번의 실수가 복구 가능한 모든 버전을 덮어쓰지 않도록 가능하면 변경 사항을 묶어서 처리합니다.
