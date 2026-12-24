<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/fundamentals/alert-rules/annotation-label/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 레이블과 어노테이션

레이블과 어노테이션은 키/값 쌍을 사용하여 경보에 대한 추가 정보를 더합니다.

- [레이블](#labels)은 경보를 다른 모든 경보와 구분하고 관리 방법을 결정하는 데 사용됩니다.
- [어노테이션](#annotations)은 경보 대응 담당자가 잠재적인 문제를 이해하고 해결하는 데 도움이 되는 추가 세부 정보를 제공합니다.

## 레이블

**레이블**은 [경보 인스턴스](../index.md#alert-instances)의 고유 식별자입니다. 검색, 사일런스, 알림 라우팅에 사용할 수 있습니다.

레이블의 예로는 `server=server1`이나 `team=backend`가 있습니다. 각 경보 규칙에는 레이블이 둘 이상 있을 수 있으며 경보 규칙의 전체 레이블 집합을 레이블 집합이라고 합니다. 이 레이블 집합이 경보를 식별합니다.

예를 들어 한 경보 인스턴스의 레이블 집합은 `{alertname="High CPU usage",server="server1"}`이고 다른 경보 인스턴스의 레이블 집합은 `{alertname="High CPU usage",server="server2"}`일 수 있습니다. `alertname` 레이블은 같지만 `server` 레이블이 다르므로 이들은 별도의 두 경보 인스턴스입니다.

[그림: 경보 인스턴스의 예와 경보 인스턴스에 사용된 레이블을 보여 주는 이미지](https://grafana.com/static/img/docs/alerting/unified/multi-dimensional-alert.png)

레이블은 경보의 기본 구성 요소입니다.

- 경보의 전체 레이블 집합은 경보 인스턴스를 고유하게 식별합니다.
- 경보 UI는 해당 규칙을 평가하는 동안 생성된 모든 경보 인스턴스의 레이블을 표시합니다.
- [알림 정책](../notifications/notification-policies.md)과 [사일런스](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/create-silence/)는 레이블을 사용하여 경보 인스턴스를 일치시키고 수신 지점으로 라우팅하거나 알림을 중지합니다.
- 수신 지점은 레이블의 정보를 알림 메시지에 포함할 수 있습니다.

### 레이블 유형

경보의 레이블 집합에는 세 가지 유형의 레이블이 포함될 수 있습니다.

**사용자가 설정한 레이블**

생성된 경보 인스턴스를 식별하고 경보를 관리하기 위해 경보 규칙에서 직접 설정하는 레이블입니다. 사용 사례에 따라 일반적인 사용자 지정 레이블로는 `severity`, `priority`, `team`, `service`가 있습니다.

또한 [템플릿](../templates.md)을 사용하여 레이블 값을 사용자 지정하고 쿼리 데이터에서 동적 값을 생성할 수 있습니다.

**쿼리 레이블**

쿼리 레이블은 데이터 소스 쿼리가 반환하는 레이블입니다.

[그림: 쿼리에서 레이블을 반환하는 경보 규칙 쿼리](https://grafana.com/media/docs/alerting/query-labels-and-values.png)

쿼리 레이블은 같은 경보 규칙에서 여러 경보 인스턴스를 생성할 수 있어 서로 다른 데이터의 경보를 구분하는 데 도움이 됩니다. 이 예제에서 `instance` 레이블은 각 서버의 경보 인스턴스를 생성합니다.

**예약된 레이블**

예약된 레이블은 Grafana가 자동으로 추가합니다.

- `alertname`: 경보 규칙의 이름입니다.
- `grafana_folder`: 경보가 포함된 폴더의 제목입니다.

`grafana_` 접두사가 붙은 레이블은 Grafana가 특별한 용도로 예약합니다. [`unified_alerting.reserved_labels`](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#unified_alertingreserved_labels) 옵션을 통해 예약된 레이블을 비활성화할 수 있습니다.

!!! note

    두 경보 규칙은 레이블이 같은 경보 인스턴스를 생성할 수 없습니다. 두 경보 규칙의 레이블이 `foo=bar,bar=baz`와 `foo=bar,bar=baz`처럼 같으면 생성된 경보 인스턴스 중 하나가 버려집니다.

    경보의 레이블 집합에 이름이 같은 레이블이 둘 이상 없도록 하세요.

    - 설정된 레이블의 이름이 데이터 소스 쿼리 레이블과 같으면 데이터 소스 레이블을 대체합니다.
    - 설정된 레이블의 이름이 예약된 레이블과 같으면 생략됩니다.

??? note "레이블 키 형식"

    Grafana에는 유니코드 레이블 키와 값을 모두 지원하는 내장 Alertmanager가 있습니다. 외부 Prometheus Alertmanager를 사용하는 경우 레이블 키는 해당 [데이터 모델](https://prometheus.io/docs/concepts/data_model/#metric-names-and-labels)과 호환되어야 합니다.
    즉 레이블 키에는 *ASCII 문자*, *숫자*, *밑줄*만 포함되어야 합니다.
    레이블 키는 정규 표현식 `[a-zA-Z_][a-zA-Z0-9_]*`와도 일치해야 합니다.
    유효하지 않은 문자는 다음 규칙에 따라 외부 Alertmanager로 전송되기 전에 Grafana 경보 엔진이 제거하거나 대체합니다.

    - 공백은 제거됩니다.
    - ASCII 문자는 `_`로 대체됩니다.
    - 다른 모든 문자는 소문자 16진수 표현으로 대체됩니다.
        첫 번째 문자이면 앞에 `_`가 붙습니다.

    예: 레이블 키/값 쌍 `Alert! 🔔="🔥"`는 `Alert_0x1f514="🔥"`가 됩니다.

    여러 레이블 키가 같은 값으로 정리되면 중복 항목에는 원래 레이블의 짧은 해시가 접미사로 추가됩니다.

## 어노테이션

어노테이션은 경보 인스턴스에 추가 정보를 더하여 대응 담당자가 잠재적인 문제를 식별하고 해결하는 데 도움을 줍니다.

최초 대응 담당자가 경보 구성에 대한 깊은 지식 없이도 조사할 수 있도록 명확하고 그 자체로 이해되는 어노테이션을 만드세요.

어노테이션은 Grafana에 표시되며 기본적으로 알림에 포함됩니다. Grafana는 편집할 수 있는 여러 선택적 어노테이션을 제공합니다.

- `summary`: 경보가 무엇을 왜 감지했는지에 대한 짧은 요약입니다.
- `description`: 무슨 일이 발생했고 경보가 무엇을 하는지에 대한 자세한 설명입니다.
- `runbook_url`: 잠재적인 인시던트를 관리하는 운영자를 안내하는 런북 페이지입니다.
- `__dashboardUid__`와 `__panelId__`: 경보 조사를 쉽게 하기 위해 [경보를 대시보드와 패널에 연결](../../alerting-rules/link-alert-rules-to-panels.md)합니다.

레이블과 달리 어노테이션은 [알림 정책](../notifications/notification-policies.md)이나 [사일런스](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/create-silence/)에 영향을 주지 않습니다. 예를 들어 `team=backend`가 어노테이션에만 있으면 `team=backend`와 일치하는 하위 정책은 경보를 받지 않으며, 대신 [기본 알림 정책](../notifications/notification-policies.md)이 처리합니다.

`summary` 같은 어노테이션을 편집하여 경보가 트리거된 이유를 설명할 수 있습니다.

```
CPU usage has exceeded 80% for the last 5 minutes.
```

`description` 어노테이션을 편집하여 더 많은 컨텍스트와 대응 방법을 제공합니다.

```
The web server's CPU has exceeded 80% for more than 5 minutes.

This indicates that the system is under heavy load and may result in an outage.

Consider scaling the server's resources and investigating bottlenecks.
```

레이블과 마찬가지로 어노테이션은 [템플릿](../templates.md)을 사용하여 쿼리의 동적 데이터를 포함할 수 있습니다.
