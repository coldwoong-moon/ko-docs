<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/link-alert-rules-to-panels/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 규칙을 만들고 패널에 연결하기

Grafana에서는 경보 규칙을 대시보드 패널에 연결할 수 있습니다. 이는 다음에 도움이 됩니다.

- 경보 대응 담당자에게 어디를 조사하고 어떤 데이터를 살펴볼지 알리기.
- 대시보드에서 직접 경보 상태 시각화하기.
- 알림 메시지에 패널의 스크린샷 포함하기.

경보 규칙은 [`__dashboardUid__`와 `__panelId__` 어노테이션](../fundamentals/alert-rules/annotation-label.md#annotations)을 설정하여 패널에 연결합니다. 두 어노테이션은 함께 설정해야 합니다.

## 경보 규칙을 패널에 연결하기

경보 규칙을 설정할 때 이 [동영상](https://youtu.be/ClLp-iSoaSY?si=qKWnvSVaQuvYcuw9&t=170)에 표시된 대로 대시보드와 패널 어노테이션을 설정할 수 있습니다.

1. 경보 규칙을 설정합니다.
1. **Configure notification message** 섹션에서 **Link dashboard and panel**을 클릭합니다.
1. 기존 대시보드를 선택한 다음 선택한 대시보드에서 패널을 선택합니다.
1. 경보 규칙 설정을 완료하고 **Save rule**을 클릭하여 경보 규칙을 시작합니다.

그러면 [패널에서 경보 상태를 볼](https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-state/#view-alert-state-on-panels) 수 있습니다.

기본적으로 알림 메시지에는 대시보드 패널에 대한 링크가 포함됩니다. 또한 [알림에 패널 스크린샷 표시를 활성화](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/template-notifications/images-in-notifications/)할 수 있습니다.

[그림: 경보 상태와 상태 변화를 표시하는 패널](https://grafana.com/media/docs/alerting/panel-displays-alert-state.png)

## 패널에서 경보 규칙 만들기

경보 만들기를 간소화하려면 패널에서 직접 경보 규칙을 만들 수 있습니다.

1. **Dashboards** 섹션에서 대시보드로 이동합니다.
1. 패널의 오른쪽 위 모서리에 커서를 올리고 패널 메뉴 아이콘을 클릭합니다.
1. 드롭다운 메뉴에서 **More...** > **New alert rule**을 선택합니다.
1. 그러면 **Edit rule** 양식이 열리고 일부 값이 미리 채워집니다.
    - 어노테이션을 해당 대시보드와 패널로 설정합니다.
    - 패널 쿼리를 사용하여 경보 규칙 쿼리를 설정합니다.
1. 경보 규칙 설정을 완료하고 **Save rule**을 클릭하여 경보 규칙을 시작합니다.

그러면 [패널에서 경보 상태를 볼](https://grafana.com/docs/grafana/latest/alerting/monitor-status/view-alert-state/#view-alert-state-on-panels) 수 있습니다.

기본적으로 알림 메시지에는 대시보드 패널에 대한 링크가 포함됩니다. 또한 [알림에 패널 스크린샷 표시를 활성화](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/template-notifications/images-in-notifications/)할 수 있습니다.

!!! note

    패널과 경보 규칙 쿼리의 변경 사항은 동기화되지 않습니다. 쿼리를 변경하면 패널과 경보 규칙 모두에서 업데이트해야 합니다.

## 패널에서 연결된 경보 규칙에 접근하기

이 옵션은 [시계열 패널](../../visualizations/panels-visualizations/visualizations/time-series/index.md)에서만 사용할 수 있습니다. 시계열 패널과 연결된 경보 규칙에 접근하려면 다음 단계를 완료하세요.

1. 패널의 오른쪽 위 모서리에 커서를 올리고 패널 메뉴 아이콘을 클릭합니다.
1. **Edit**를 클릭합니다.
1. **Alert** 탭을 클릭하여 기존 경보 규칙을 보거나 새 규칙을 만듭니다.

!!! tip

    실용적인 예제는 [시작하기: 경보를 시각화에 연결하기 튜토리얼](https://grafana.com/tutorials/alerting-get-started-pt6/)을 참고하세요.
