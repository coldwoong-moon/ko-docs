<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/create-recording-rules/create-grafana-managed-recording-rules/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana 관리형 기록 규칙 만들기

[기록 규칙](index.md)을 사용하면 자주 사용되거나 계산 비용이 많이 드는 쿼리를 주기적으로 미리 계산하여 결과를 새 시계열 메트릭으로 저장할 수 있습니다.

그러면 경보 규칙과 대시보드가 기록 규칙에서 나온 새 메트릭을 쿼리할 수 있습니다. 이는 실시간 데이터를 쿼리하는 것보다 빠르며 시스템 부하를 줄이는 데 도움이 될 수 있습니다.

Grafana에는 기록 규칙 결과를 저장하는 내장 시계열 데이터베이스가 없습니다. 기록 규칙이 생성한 시리즈를 저장하려면 자체 Prometheus 호환 데이터베이스를 준비해야 합니다.

Grafana 관리형 기록 규칙은 Prometheus와 비슷한 같은 의미 체계를 제공하지만 [경보에서 지원하는 데이터 소스](../create-grafana-managed-rule.md#supported-data-sources)를 쿼리할 수 있습니다. 또한 기록 규칙을 사용하여 다른 데이터 소스의 데이터를 Prometheus로 가져오고 매핑할 수 있습니다.

Grafana Cloud에서 기록 규칙은 [Private Data Source Connect](https://grafana.com/docs/grafana-cloud/connect-externally-hosted/private-data-source-connect/)(PDC)로 설정된 Prometheus 호환 데이터 소스에 쓰는 것을 지원합니다. 이를 통해 Grafana Cloud의 인바운드 트래픽에 네트워크를 개방하지 않고도 사설 네트워크의 Prometheus나 Mimir 인스턴스에 기록 규칙 결과를 쓸 수 있습니다.

!!! note

    Grafana 관리형 기록 규칙은 Grafana Cloud에서 기본적으로 활성화되어 있습니다.

    Grafana OSS와 Enterprise에서는 [시작하기 전에](#before-you-begin)의 방법을 따라 활성화해야 합니다.

Grafana 관리형 기록 규칙을 설정하려면 다음 단계를 완료하세요.

## 시작하기 전에

이 절은 Grafana OSS와 Grafana Enterprise에만 적용됩니다.

규칙이 쓰기 대상 데이터 소스를 명시적으로 지정하지 않으면(예: Grafana 12.1 이전에 만들어진 경우) Grafana는 설정에 지정된 `default_datasource_uid`로 대체합니다.

```
[recording_rules]
default_datasource_uid = my-uid
```

!!! note

    Grafana Cloud: 기록 규칙을 만들 때 **Target data source**를 비워 두면 Grafana는 기본적으로 `grafanacloud-prom`이라는 관리형 Prometheus 데이터 소스에 결과를 씁니다. 이는 대시보드에서 사용하는 기본 데이터 소스와 다를 수 있습니다. 다른 백엔드에 쓰려면 대상 데이터 소스를 명시적으로 선택합니다. 자체 관리형 Grafana에서는 설정의 `[recording_rules]` 섹션에서 `default_datasource_uid`로 기본 대체값을 설정할 수 있습니다.

이전에 `url`과 `basic_auth_*` 설정 옵션을 사용하여 기록 규칙을 설정했다면 이러한 옵션은 더 이상 지원되지 않습니다. 다음 중 하나를 수행해야 합니다.

- 대상 데이터 소스를 가리키도록 설정 파일의 `[recording_rules]` 섹션에서 `default_datasource_uid`를 설정합니다.
- 또는 Grafana 12.1로 업그레이드하기 전에 `grafanaManagedRecordingRulesDatasources` 기능 플래그를 활성화하고 대상 데이터 소스를 포함하도록 각 기록 규칙을 개별적으로 업데이트합니다.

## 새 기록 규칙 추가하기

새 Grafana 관리형 기록 규칙을 만들려면 다음과 같이 합니다.

1. **Alerts & IRM** -> **Alerting** ->
    **Alert rules**를 클릭합니다.
1. Alert rules 페이지 상단에서 **More** -> **New Grafana recording rule**을 클릭합니다.

1. 기록 규칙과 메트릭을 식별할 이름을 입력합니다.

    메트릭 이름은 Prometheus 메트릭 이름이어야 하며 공백이 없어야 합니다. 자세한 내용은 [Prometheus 메트릭 이름](https://prometheus.io/docs/concepts/data_model/#metric-names-and-labels)을 참고하세요.

## 기록 규칙 정의하기

측정하려는 데이터를 가져오는 쿼리를 정의하고 기록 규칙 출력을 설정합니다.

1. 데이터 소스를 선택합니다.
1. **Options** 드롭다운에서 시간 범위를 지정합니다.

    !!! note

        Grafana 경보는 `now-24hr: now`처럼 고정된 상대 시간 범위만 지원합니다.

        `2021-12-02 00:00:00 to 2021-12-05 23:59:592` 같은 절대 시간 범위나 `now/d to: now` 같은 반상대 시간 범위는 지원하지 않습니다.

1. 쿼리를 추가합니다.

    여러 쿼리를 추가하려면 **Add query**를 클릭합니다.

1. 하나 이상의 [표현식](../../fundamentals/alert-rules/queries-conditions.md#expression-queries)을 추가합니다.

    a. 각 표현식에 대해 단일 기록 규칙을 만들려면 **Classic condition**을 선택하거나, **Math**, **Reduce**, **Resample** 옵션 중에서 선택합니다.

    Prometheus를 사용하는 경우 인스턴트 벡터와 내장 함수를 사용할 수 있으므로 추가 표현식을 더할 필요가 없습니다.

    b. **Preview**를 클릭하여 표현식이 성공하는지 확인합니다.

1. 규칙 출력으로 설정하려는 쿼리나 표현식에서 **Set as recording rule output**을 클릭합니다.

## 평가 동작 설정하기

기록 규칙 평가를 사용하여 기록 규칙을 평가하는 빈도를 결정합니다.

이를 위해서는 기록 규칙이 사용 사례에 가장 적합한 간격의 올바른 평가 그룹에 있는지 확인해야 합니다.

1. 폴더를 선택하거나 **+ New folder**를 클릭합니다.
1. 평가 그룹을 선택하거나 **+ New evaluation group**을 클릭합니다.

    새 평가 그룹을 만드는 경우 그룹의 간격을 지정합니다.

    같은 그룹 안의 모든 규칙은 같은 시간 간격에 걸쳐 동시에 평가됩니다. 그룹의 모든 기록 규칙은 같은 평가 시간을 사용하므로 같은 그룹의 모든 쿼리는 항상 서로 맞춰집니다.

    다른 기록 규칙이나 경보 규칙이 이 규칙의 결과에 의존하면 API나 Terraform을 통해 명시적인 평가 순서를 정의할 수 있습니다. 방법은 [규칙 시퀀스 설정하기](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/rule-sequences/)를 참고하세요.

1. 기록 규칙을 만들기 전이나 후에 필요한 경우 **Pause evaluation**을 사용할 수 있습니다.

### 고급 설정

[min_interval](https://grafana.com/docs/grafana/latest/setup-grafana/configure-grafana/#min_interval)은 규칙 평가 사이에 적용할 최소 간격을 설정합니다. 기본값은 스케줄러 간격과 같은 10s입니다. 규칙이 이 값보다 작거나 스케줄러 간격(10s)의 배수가 아니면 조정됩니다. 값이 클수록 시간이 지남에 따라 예약되는 평가가 적어지므로 리소스 관리에 도움이 될 수 있습니다.

이 설정은 각 개별 규칙 빈도보다 우선합니다. 규칙 빈도가 이 값보다 낮으면 이 값이 적용됩니다.

이 설정은 Grafana 관리형 경보 규칙과 기록 규칙 모두에 적용됩니다.

## 레이블 추가하기

선택적으로 드롭다운에서 기존 키-값 쌍을 선택하거나 새 키나 값을 입력하여 결과 메트릭에 사용자 지정 레이블을 추가할 수 있습니다.

## 대시보드나 경보 규칙에서 새 메트릭 쿼리하기

규칙을 저장하려면 **Save rule** 또는 **Save rule and exit**를 클릭합니다.

저장하면 새 기록 메트릭을 대시보드와 경보 규칙에서 사용할 수 있습니다.
