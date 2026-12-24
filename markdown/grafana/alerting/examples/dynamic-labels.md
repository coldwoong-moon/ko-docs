<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/examples/dynamic-labels/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 인스턴스의 동적 레이블 예제

레이블은 경보 구성을 확장하는 데 필수적입니다. 레이블은 경보 라우팅에 사용할 수 있는 `severity`, `team`, `category`, `environment` 같은 메타데이터를 정의합니다.

`severity="critical"` 같은 레이블은 경보 규칙 설정에서 정적으로 설정하거나 현재 여유 디스크 공간 같은 쿼리 값에 따라 동적으로 설정할 수 있습니다. 동적 레이블은 **런타임에 레이블 값을 조정**하므로 같은 경보 규칙을 여러 시나리오에서 재사용할 수 있습니다.

이 예제에서는 쿼리 값에 따라 동적 레이블을 정의하는 방법과 사용할 때 염두에 두어야 할 주요 동작을 보여 줍니다.

먼저 Grafana 경보가 [레이블](../fundamentals/alert-rules/annotation-label.md#labels)을 취급하는 방식을 이해하는 것이 중요합니다.

## 경보 인스턴스는 레이블로 정의됨

각 경보 규칙은 고유한 레이블 조합마다 별도의 경보 인스턴스를 만듭니다.

이를 [다차원 경보](multi-dimensional-alerts.md)라고 합니다. 하나의 규칙에 많은 인스턴스가 있으며 **고유한 레이블 집합마다 하나씩** 있습니다.

예를 들어 호스트별 CPU 사용량을 쿼리하는 규칙은 여러 시계열(또는 차원)을 반환할 수 있습니다.

- `{alertname="ServerHighCPU", instance="prod-server-1" }`
- `{alertname="ServerHighCPU", instance="prod-server-2" }`
- `{alertname="ServerHighCPU", instance="prod-server-3" }`

각 고유한 레이블 조합은 자체 평가 상태와 잠재적 알림을 가진 별개의 경보 인스턴스를 정의합니다.

경보 인스턴스의 전체 레이블 집합에는 다음이 포함될 수 있습니다.

- 쿼리 결과의 레이블(예: `instance`)
- 자동 생성된 레이블(예: `alertname`)
- 규칙 설정의 사용자 정의 레이블

## 사용자 정의 레이블

앞에서 보았듯이 경보 인스턴스에는 `instance`나 `job` 같은 쿼리 결과의 레이블이 자동으로 포함됩니다. 컨텍스트를 더 추가하거나 경보 라우팅을 제어하려면 경보 규칙 설정에서 *사용자 정의 레이블*을 정의할 수 있습니다.

[그림: 경보 규칙 설정의 레이블 편집 UI.](https://grafana.com/media/docs/alerting/example-dynamic-labels-edit-labels-v3.png)

사용자 정의 레이블은 다음 중 하나일 수 있습니다.

- **고정 레이블**: 모든 경보 인스턴스에서 같은 값을 가집니다. 팀 소유권 같은 공통 메타데이터를 포함하는 데 자주 사용됩니다.

- **템플릿 레이블**: 평가 시점의 쿼리 결과에 따라 값을 계산합니다.

## 템플릿 레이블

템플릿 레이블은 쿼리 결과에 따라 값을 동적으로 평가합니다. 따라서 레이블 값이 경보 인스턴스마다 다를 수 있습니다.

템플릿 레이블을 사용하여 경보에 추가 컨텍스트를 넣으세요. 구문과 사용 사례에 대해 알아보려면 [어노테이션과 레이블을 템플릿으로 만들기](../alerting-rules/templates/index.md)를 참고하세요.

다음 중 하나를 생성하는 템플릿 레이블을 정의할 수 있습니다.

- 경보 인스턴스별 고정 값.
- 마지막 쿼리 결과에 따라 바뀌는 경보 인스턴스별 동적 값.

### 경보 인스턴스별 고정 값

알려진 레이블 값을 사용하여 기존 레이블에 없는 추가 메타데이터로 경보를 보강할 수 있습니다. 예를 들어 `instance` 레이블을 배포 환경을 나타내는 `env` 레이블에 매핑할 수 있습니다.

```go
{{- if eq $labels.instance "prod-server-1" -}}production
{{- else if eq $labels.instance "stag-server-1" -}}staging
{{- else -}}development
{{- end -}}
```

그러면 다음과 같은 경보 인스턴스가 생성됩니다.

- `{alertname="ServerHighCPU", instance="prod-server-1", env="production"}`
- `{alertname="ServerHighCPU", instance="stag-server-1", env="staging"}`

이 예제에서 `env` 레이블은 각 경보 인스턴스에 고정되며 수명 주기 동안 바뀌지 않습니다.

### 경보 인스턴스별 동적 값

값이 쿼리의 숫자 결과에 따라 달라지는 레이블을 정의하여 미리 정의된 옵션 집합에 매핑할 수 있습니다. 이는 단일 경보 규칙 안에서 `severity` 수준을 나타내는 데 유용합니다.

다음과 같이 세 개의 별도 규칙을 정의하는 대신,

- _CPU ≥ 90_ → `severity=critical`
- _CPU ≥ 80_ → `severity=warning`
- _CPU ≥ 70_ → `severity=minor`

단일 규칙을 정의하고 템플릿을 사용하여 `severity`를 동적으로 할당할 수 있습니다.

```go
{{/* $values.B.Value refers to the numeric result from query B */}}
{{- if gt $values.B.Value 90.0 -}}critical
{{- else if gt $values.B.Value 80.0 -}}warning
{{- else if gt $values.B.Value 70.0 -}}minor
{{- else -}}none
{{- end -}}
```

이 패턴을 사용하면 단일 규칙으로 여러 경보 시나리오를 표현하면서도 `severity` 레이블 값에 따라 라우팅할 수 있습니다.

## 예제 개요

앞의 severity 템플릿에서 경보 조건을 `$B > 70`으로 설정하여 `severity=none`일 때 발생하지 않게 한 다음 `severity` 레이블을 사용하여 서로 다른 경보 인스턴스를 서로 다른 수신 지점으로 라우팅할 수 있습니다.

예를 들어 다음 하위 정책을 사용하여 `alertname="ServerHighCPU"`와 일치하는 [알림 정책](../fundamentals/notifications/notification-policies.md)을 설정합니다.

- `severity=critical` → 인시던트 대응 및 관리 솔루션(IRM)으로 에스컬레이션합니다.
- `severity=warning` → 팀의 Slack 채널로 보냅니다.
- `severity=minor` → 긴급하지 않은 대기열이나 로그 전용 대시보드로 보냅니다.

결과로 나타나는 경보 흐름은 다음과 같을 수 있습니다.

| 시간 | $B 쿼리 | 경보 인스턴스 | 라우팅 대상 |
| :--- | :------- | :------------------------------------------------- | :------------------- |
| t1 | 65 | `{alertname="ServerHighCPU", severity="none"}` | `Not firing` |
| t2 | 75 | `{alertname="ServerHighCPU", severity="minor"}` | 긴급하지 않은 대기열 |
| t3 | 85 | `{alertname="ServerHighCPU", severity="warning"}` | 팀 Slack 채널 |
| t4 | 95 | `{alertname="ServerHighCPU", severity="critical"}` | IRM 에스컬레이션 체인 |

이 경보 구성을 사용하면 다음을 할 수 있습니다.

- 여러 심각도 수준에 단일 규칙을 사용합니다.
- 레이블 값을 사용하여 경보를 동적으로 라우팅합니다.
- 경보 규칙 유지 관리를 단순화하고 중복을 피합니다.

하지만 레이블 값이 바뀌면 동적 레이블이 예상치 못한 동작을 일으킬 수 있습니다. 다음 절에서 이를 설명합니다.

## 주의: 레이블 변경은 별개의 경보 인스턴스에 영향을 줌

기억하세요. **경보 인스턴스는 레이블로 정의됩니다**.

평가 사이에 동적 레이블이 바뀌면 이 새 값은 별도의 경보 인스턴스에 영향을 줍니다.

`severity`가 `minor`에서 `warning`으로 바뀌면 다음과 같은 일이 발생합니다.

1. `severity="minor"`인 인스턴스가 사라짐 → 누락된 시계열이 됩니다.
1. `severity="warning"`인 새 인스턴스가 나타남 → 처음부터 시작합니다.
1. 데이터 없이 두 번 평가된 뒤 `minor` 인스턴스가 **해결되고 제거됩니다**.

다음은 순서의 예입니다.

| 시간 | 쿼리 값 | 인스턴스 `severity="none"` | 인스턴스 `severity="minor"` | 인스턴스 `severity="warning"` |
| :--- | :---------- | :------------------------- | :-------------------------- | :---------------------------- |
| t0 | | | | |
| t1 | 75 | | 🔴 📩 | |
| t2 | 85 | | ⚠️ MissingSeries | 🔴 📩 |
| t3 | 85 | | ⚠️ MissingSeries | 🔴 |
| t4 | 50 | 🟢 | 📩 해결되고 제거됨 | ⚠️ MissingSeries |
| t5 | 50 | 🟢 | | ⚠️ MissingSeries |
| t6 | 50 | 🟢 | | 📩 해결되고 제거됨 |

이 동작에 대한 자세한 내용은 [오래된 경보 인스턴스](../fundamentals/alert-rule-evaluation/stale-alert-instances.md)에서 알아보세요.

이 예제에서 `minor` 경보와 `warning` 경보는 같은 근본 문제를 나타낼 가능성이 높지만 Grafana는 이들을 별개의 경보 인스턴스로 취급합니다. 그 결과 이 시나리오에서는 인스턴스마다 하나씩 두 개의 발생 알림과 두 개의 해결 알림이 생성됩니다.

동적 레이블 값이 자주 바뀌는 경우 이 동작을 염두에 두는 것이 중요합니다.

짧은 간격으로 여러 알림이 발생하고 해결되어 **노이즈가 많고 혼란스러운 알림**으로 이어질 수 있습니다.

## TestData로 사용해 보기

[TestData 데이터 소스](../../datasources/testdata/index.md)를 사용하여 노이즈가 많은 센서를 모니터링하는 것 같은 불안정한 신호를 시뮬레이션해 이 시나리오를 재현할 수 있습니다.

이 설정은 레이블 플래핑을 재현하고 동적 레이블 값이 경보 인스턴스 동작에 어떤 영향을 주는지 보여 줍니다.

1. **Connections** 메뉴를 통해 **TestData** 데이터 소스를 추가합니다.
1. 경보 규칙을 만듭니다.

    **Alerting** → **Alert rules**로 이동하여 **New alert rule**을 클릭합니다.

1. 노이즈가 많은 신호를 반환하는 쿼리(`$A`)를 시뮬레이션합니다.

    데이터 소스로 **TestData**를 선택하고 시나리오를 설정합니다.

    - Scenario: Random Walk
    - Series count: 1
    - Start value: 51
    - Min: 50, Max: 100
    - Spread: 100(연속된 데이터 포인트 사이에 큰 변화가 생기게 함)

1. 표현식을 추가합니다.
    - Type: Reduce
    - Input: A
    - Function: Last(가장 최근 값을 얻기 위함)
    - Name: B

1. 경보 조건을 정의합니다.

    `$B >= 50` 같은 임계값을 사용합니다(항상 발생함).

1. **Edit Labels**를 클릭하여 동적 레이블을 추가합니다.

    새 레이블 `severity`를 만들고 값을 다음과 같이 설정합니다.

    ```go
    {{/* $values.B.Value refers to the numeric result from query B */}}
    {{- if gt $values.B.Value 90.0 -}}P1
    {{- else if gt $values.B.Value 80.0 -}}P2
    {{- else if gt $values.B.Value 70.0 -}}P3
    {{- else if gt $values.B.Value 60.0 -}}P4
    {{- else if gt $values.B.Value 50.0 -}}P5
    {{- else -}}none
    {{- end -}}
    ```

1. 평가 동작을 설정합니다.

    이력에서 레이블 플래핑과 경보 인스턴스 전환을 빠르게 관찰하려면 짧은 평가 간격(예: `10s`)을 설정합니다.

1. 경보 라우팅을 미리 보고 레이블 템플릿을 확인합니다.

    **Configure notifications**에서 **Advanced options**를 켭니다.  
    **Preview routing**을 클릭하고 `severity` 레이블의 값을 확인합니다.

    [그림: 라우팅을 여러 번 미리 보아 시간이 지남에 따라 레이블 값이 어떻게 바뀌는지 확인합니다.](https://grafana.com/media/docs/alerting/example-dynamic-labels-preview-label.png)

1. 경보 상태 변경을 관찰합니다.

    **Save rule and exit**를 클릭하고 [경보 이력 보기](../monitor-status/view-alert-state-history.md)를 열어 `severity`의 변화가 서로 다른 경보 인스턴스의 상태에 어떤 영향을 주는지 확인합니다.

    [그림: 레이블 값이 변동함에 따라 시간이 지나면서 여러 전환을 볼 수 있습니다.](https://grafana.com/media/docs/alerting/example-dynamic-labels-alert-history-page.png)

    !!! tip

        이 **[경보 예제를 Grafana Play에서](https://play.grafana.org/alerting/grafana/dynamic-label/view?tech=docs&pg=alerting-examples&plcmt=callout-tip&cta=alert-dynamic-labels)** 살펴볼 수 있습니다.

        예제를 열어 경보 평가 결과, 생성된 경보 인스턴스, 경보 기록 타임라인, 경보 규칙 세부 정보를 확인하세요.

## 고려 사항

동적 레이블을 사용하면 단일 경보 규칙을 여러 에스컬레이션 시나리오에서 재사용할 수 있지만 복잡성도 생깁니다. 레이블 값이 노이즈가 많은 메트릭에 의존하고 자주 바뀌면 경보 인스턴스 플래핑과 과도한 알림으로 이어질 수 있습니다.

이러한 경보는 신뢰성을 유지하기 위해 조정이 필요한 경우가 많으며 지속적으로 검토하는 것이 좋습니다. 이 패턴을 최대한 활용하려면 다음을 고려하세요.

- **안정성을 위해 평가 설정과 쿼리 조정하기**

    [평가 간격과 대기 기간](../fundamentals/alert-rule-evaluation/index.md)을 늘려 상태 변경의 빈도를 줄입니다. 또한 플래핑을 줄이기 위해 `avg_over_time` 같은 함수로 메트릭을 평활화하는 것을 고려하세요.

- **더 넓은 임계값 구간 사용하기**

    작은 값 변화로 인해 레이블이 전환되지 않도록 레이블 템플릿 로직에 더 넓은 범위를 정의합니다.

- **해결 알림 비활성화하기**

    레이블이 자주 바뀌고 경보가 빠르게 해결되는 경우 수신 지점에서 해결 알림을 비활성화하여 알림 수를 줄일 수 있습니다.

- **Missing series evaluations 설정 비활성화하기**

    [Missing series evaluations 설정](../fundamentals/alert-rule-evaluation/stale-alert-instances.md)(기본값: 2)은 인스턴스를 해결하기 전에 데이터가 없는 간격을 몇 번 허용할지 정의합니다. 경보 문제 해결을 복잡하게 만들 수 있으므로 사용 사례에 필요하지 않으면 비활성화하는 것을 고려하세요.

- **관련 경보 간에 컨텍스트 유지하기**

    조사하는 동안 관련 경보를 연관시키는 데 도움이 되는 충분한 정보가 경보 메타데이터에 포함되도록 합니다.

- **더 간단한 경우 별도의 경보 규칙과 정적 레이블 사용하기**

    경우에 따라 정적 레이블이 있는 별도의 규칙을 정의하는 것이 복잡한 동적 규칙 하나보다 관리하기 쉬울 수 있습니다. 또한 각 특정 사례에 맞게 경보 쿼리를 사용자 지정할 수 있습니다.

## 더 알아보기

이 예제와 관련된 추가 리소스 목록은 다음과 같습니다.

- [다차원 경보 예제](multi-dimensional-alerts.md): Grafana가 고유한 레이블 집합마다 별도의 경보 인스턴스를 만드는 방법을 살펴봅니다.
- [레이블](../fundamentals/alert-rules/annotation-label.md#labels): 다양한 레이블 유형과 레이블이 경보 인스턴스를 정의하는 방법을 알아봅니다.
- [경보 규칙에서 레이블을 템플릿으로 만들기](../alerting-rules/templates/index.md): 템플릿을 사용하여 쿼리 결과에 따라 레이블 값을 동적으로 설정합니다.
- [오래된 경보 인스턴스](../fundamentals/alert-rule-evaluation/stale-alert-instances.md): Grafana가 오래된 경보 인스턴스를 해결하고 제거하는 방법을 이해합니다.
- [누락된 데이터 처리하기](../guides/missing-data.md): Grafana가 누락된 시계열과 `NoData`를 구분하는 방법을 알아봅니다.
- [알림 정책과 라우팅](../fundamentals/notifications/notification-policies.md): `severity`나 `team` 같은 레이블 값에 따라 경보를 라우팅하도록 여러 알림 정책을 만듭니다.
- [Grafana Play의 동적 레이블 예제](https://play.grafana.org/alerting/grafana/dynamic-label/view?tech=docs&pg=alerting-examples&plcmt=learn-more&cta=alert-dynamic-labels): Grafana Play에서 이 예제를 보고 동적 레이블을 사용한 경보 인스턴스와 상태 전환을 살펴봅니다.
