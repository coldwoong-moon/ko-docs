<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-state-history/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 상태 기록 보기

Grafana 관리형 경보 규칙에서 생성된 모든 경보 이벤트의 기록을 하나의 중앙 집중식 페이지에서 봅니다. 이를 통해 시간에 따른 경보의 패턴을 확인하고, 추세를 관찰하고, 예측하고, 너무 자주 발생하는 경보를 디버깅할 수도 있습니다.

일정 기간 동안 경보 인스턴스의 상태가 바뀔 때마다 경보 이벤트가 표시됩니다. 사일런스나 음소거 시간의 설정 여부와 관계없이 모든 경보 이벤트가 표시되므로, 알림을 받지 않더라도 완전한 데이터 기록을 볼 수 있습니다.

!!! note

    Grafana OSS와 Grafana Enterprise 사용자가 **History 페이지**와 **State history 뷰**를 보려면 [Loki에 경보 상태 기록을 설정](../set-up/configure-alert-state-history/index.md)해야 합니다.

## History 페이지에서 보기

History 페이지에는 모든 Grafana 관리형 경보 규칙의 기록과 상태 변화가 표시됩니다. 레이블과 경보 상태로 필터링할 수 있습니다.

**History** 페이지에는 [알림 기록](view-notification-history.md)을 위한 **Notifications** 탭도 있습니다.

사용자는 접근 권한이 있는 경보 규칙의 기록만 볼 수 있습니다(RBAC).

History 페이지에 접근하려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **History**로 이동합니다.

    [그림: Grafana 경보의 History 페이지](https://grafana.com/media/docs/alerting/alert-history-page.png)

    Alert Events 차트에는 특정 기간의 경보 활동이 표시됩니다. 각 경보 이벤트는 특정 시점에 상태가 바뀐 경보 인스턴스를 나타냅니다. 데이터의 기록은 일정 기간에 걸쳐 표시됩니다.

2. 레이블을 입력하거나 이벤트 목록에 있는 인스턴스의 레이블을 클릭하여 레이블로 필터링합니다.
3. 드롭다운에서 상태를 선택하거나 이벤트 목록의 상태를 클릭하여 현재 상태와 이전 상태로 필터링합니다.
    차트를 드래그하여 확대하거나 시간 선택기를 사용합니다.

    !!! note

        경보 5000개 제한을 초과하면 차트에서 데이터가 누락되어 보일 수 있습니다. 전체 결과를 보려면 기간을 좁히세요.

4. 차트 아래에는 이벤트 목록이 있습니다. 각 이벤트는 경보 인스턴스의 상태 변화를 나타냅니다. 행을 펼치면 경보 인스턴스의 전환 횟수, 상태 그래프, 전환 시의 값을 볼 수 있습니다.
5. 경보 규칙 이름을 클릭하여 Alert Rule 뷰의 History 탭으로 이동합니다.

    [그림: Grafana 경보의 Alert History 탭](https://grafana.com/media/docs/alerting/alerting-alert-history-tab.png)

## Grafana Assistant를 사용하여 경보 상태 기록 분석하기

!!! note

    이 기능은 Grafana Assistant가 활성화된 Grafana Cloud에서 사용할 수 있습니다.

**Analyze with Assistant** 버튼은 경보 패턴을 이해하고 문제를 해결하는 데 도움이 되도록 경보 기록에 대한 AI 기반 분석을 제공합니다. History 페이지 이벤트 목록의 오른쪽 위 모서리에 있는 이 버튼은 Grafana Assistant를 사용하여 현재 뷰에 표시된 이벤트를 분석합니다.

AI Triage 버튼을 클릭하면 Grafana Assistant가 다음을 분석합니다.

- 선택한 시간 범위의 경보 상태 전환
- 경보 인스턴스의 패턴과 빈도
- 발생 중인 경보의 공통 레이블과 특성
- 경보 동작의 시간적 패턴

AI 어시스턴트는 다음과 같은 도움을 줄 수 있습니다.

- 경보 폭주의 근본 원인 식별
- 경보 발생 동작의 패턴 감지
- 여러 경보 인스턴스 사이의 상관관계 이해
- 경보 설정 개선을 위한 제안 받기

Analyze with Assistant 기능을 사용하려면 다음과 같이 합니다.

1. 위에서 설명한 대로 History 페이지로 이동합니다.
2. 레이블, 상태 또는 시간 범위로 이벤트를 필터링하여 분석하려는 경보에 집중합니다.
3. 이벤트 목록의 오른쪽 위 모서리에 있는 **Analyze with Assistant** 버튼을 클릭합니다.
4. AI가 생성한 분석과 권장 사항을 검토합니다.

AI 분석은 현재 표시된 이벤트를 기반으로 하므로, 뷰를 특정 경보나 기간으로 필터링하면 더 집중된 인사이트를 얻을 수 있습니다.

## State history 뷰에서 보기

State history 뷰를 사용하여 개별 경보 인스턴스가 시간에 따라 어떻게 동작하는지 파악합니다.

상태 변화가 언제 발생했는지, 이전 상태와 현재 상태가 무엇인지, 같은 시간에 상태가 바뀐 다른 경보 인스턴스가 있는지, 변화를 트리거한 쿼리 값이 무엇이었는지에 대한 정보를 봅니다.

State history 뷰에 접근하려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alerting** -> **Alert rules**로 이동합니다.
1. 경보 규칙을 클릭합니다.
1. **Show state history**를 선택합니다.

    [그림: Grafana 경보의 State history 뷰](https://grafana.com/media/docs/alerting/alerting-state-history-view.png)

    위쪽의 타임라인 뷰에는 지난 한 시간 동안의 변화 타임라인이 표시되므로 경보 인스턴스가 시간에 따라 어떻게 동작하는지 추적할 수 있습니다.

    아래쪽 부분에는 경보 인스턴스, 이전 상태와 현재 상태, 표현식 각 부분의 값, 고유한 레이블 집합이 표시됩니다.

    공통 레이블은 여러 경보 인스턴스를 더 쉽게 식별할 수 있도록 위쪽에 표시됩니다.

1. 타임라인 뷰에서 시간 위에 커서를 올리면 그 시점에 발생한 모든 변화가 자동으로 표시됩니다.

    이러한 변화는 페이지 아래쪽의 타임스탬프 뷰에 실시간으로 표시됩니다. 타임스탬프 뷰는 그 시점에 상태가 바뀐 모든 경보 인스턴스의 목록입니다. 시각화에는 기본적으로 인스턴스 12개만 표시됩니다.

    각 인스턴스에 표시되는 값은 평가된 표현식의 각 부분에 대한 값입니다.

1. 레이블을 클릭하여 결과를 필터링하고 범위를 좁힙니다.

## 경보 기록 탐색하고 쿼리하기

[Grafana Explore](../../visualizations/explore/index.md)를 사용하여 경보 기록을 저장하는 데이터 소스를 쿼리할 수도 있습니다.

이러한 데이터 소스를 쿼리하는 방법에 대한 자세한 내용은 [경보 메타 모니터링](../set-up/meta-monitoring.md)을 참고하세요.
