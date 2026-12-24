<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/alerting-rules/templates/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 어노테이션과 레이블을 템플릿으로 만들기

템플릿을 사용하여 경보 규칙 쿼리의 동적 데이터를 포함해 경보 및 알림 메시지를 사용자 지정할 수 있습니다.

Grafana 경보에서는 두 가지 방법으로 경보 메시지를 템플릿으로 만들 수 있습니다.

1. **어노테이션과 레이블을 템플릿으로 만들기**: 경보 규칙 정의에서 어노테이션과 레이블을 템플릿으로 만들어 쿼리 데이터의 추가 정보를 경보에 포함하고 쿼리 결과에 따라 의미 있는 세부 정보를 더할 수 있습니다.
1. **알림을 템플릿으로 만들기**: 알림을 템플릿으로 만들어 알림의 내용과 모양을 제어할 수 있습니다.

## 템플릿의 동작 방식

이 다이어그램에서 두 가지 템플릿 유형의 차이점을 볼 수 있습니다.

[그림: 템플릿의 동작 방식](https://grafana.com/media/docs/alerting/how-notification-templates-works.png)

이 다이어그램에 대한 더 자세한 설명은 [템플릿 소개](../../fundamentals/templates.md)를 참고하세요.

두 유형의 템플릿은 모두 Go 템플릿 시스템으로 작성됩니다. 하지만 알림 템플릿에 사용되는 변수와 함수는 어노테이션 및 레이블 템플릿에 사용되는 것과 다르다는 점을 이해하는 것이 중요합니다.

1. **어노테이션과 레이블을 템플릿으로 만들기**: 이 템플릿은 개별 경보 인스턴스에 추가 정보를 더합니다. [`$labels`](reference.md#labels)와 [`$values`](reference.md#values) 같은 템플릿 변수는 개별 경보 인스턴스의 경보 쿼리 데이터를 나타냅니다.
1. **알림을 템플릿으로 만들기**: 알림 템플릿은 경보 그룹의 알림 내용 형식을 지정합니다. [`.Alerts`](../../configure-notifications/template-notifications/reference.md#notification-data) 같은 변수에는 알림에 있는 모든 발생 중인 경보와 해결된 경보가 포함됩니다.

## 어노테이션을 템플릿으로 만들기 {#template-annotations}

[어노테이션](../../fundamentals/alert-rules/annotation-label.md#annotations)은 경보 인스턴스에 추가 정보를 더하며, 경보를 식별하고 대응자에게 문제 해결 방법을 안내하는 데 자주 사용됩니다.

어노테이션은 경보 규칙에 정의된 키-값 쌍입니다. 일반 텍스트나 경보가 발생할 때 평가되는 템플릿 코드를 포함할 수 있습니다.

Grafana에는 `description`, `summary`, `runbook_url` 같은 여러 선택적 어노테이션이 포함되어 있으며 경보 규칙에서 편집할 수 있습니다. 사용자 지정 어노테이션을 만들 수도 있습니다. 예를 들어 `location`이라는 새 어노테이션을 만들어 경보를 트리거한 시스템의 위치를 보고할 수 있습니다.

다음은 일반 텍스트를 사용하여 경보가 트리거된 이유를 설명하는 `summary` 어노테이션의 예입니다.

```
CPU usage has exceeded 80% for the last 5 minutes.
```

하지만 어노테이션에 동적 쿼리 값을 표시하려면 템플릿 코드를 사용해야 합니다. 일반적인 사용 사례는 다음과 같습니다.

- 경보를 트리거한 쿼리 값 표시하기.
- 환경, 인스턴스, 리전처럼 경보를 식별하는 레이블 정보 강조하기.
- 쿼리 값에 따라 구체적인 지침 제공하기.
- 쿼리 레이블에 따라 런북 링크 사용자 지정하기.
- 쿼리 레이블에 따라 연락처 정보 포함하기.

예를 들어 앞의 예를 템플릿으로 만들어 경보를 트리거한 특정 인스턴스와 CPU 값을 표시할 수 있습니다.

```
CPU usage for {{ $labels.instance }} has exceeded 80% ({{ $values.A.Value }}) for the last 5 minutes.
```

또는 `index` 함수를 사용하여 쿼리 값을 출력할 수 있습니다.

```
CPU usage for {{ index $labels "instance" }} has exceeded 80% ({{ index $values "A" }}) for the last 5 minutes.
```

어노테이션의 결과는 다음과 같습니다.

```
CPU usage for Instance 1 has exceeded 80% (81.2345) for the last 5 minutes.
```

### 어노테이션을 템플릿으로 만드는 방법

어노테이션을 템플릿으로 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alert rules**로 이동하여 경보 규칙을 만들거나 편집합니다.
1. **Configure notification message** 섹션까지 아래로 스크롤합니다.
1. 해당 어노테이션 필드(`summary`, `description`, `runbook_url`, `custom`)에 템플릿을 복사해 넣습니다.

### 어노테이션 템플릿 미리보기

경보 규칙을 만들거나 편집할 때 어노테이션을 템플릿으로 만들 수 있습니다.

[그림: 어노테이션 summary를 템플릿으로 만드는 경보 규칙](https://grafana.com/media/docs/alerting/alert-rule-using-annotation-template.png)

어노테이션 템플릿을 테스트하고 미리 보는 데 일반적으로 두 가지 방법을 사용합니다.

1. 경보를 트리거하고 경보 인스턴스의 모든 어노테이션이 표시되는 [Grafana UI에서 경보 인스턴스 상태를 봅니다](../../monitor-status/view-alert-state.md).
1. 모든 어노테이션을 표시하는 알림 템플릿을 사용한 다음 경보 인스턴스를 사용하여 [알림 템플릿을 미리 봅니다](../../configure-notifications/template-notifications/manage-notification-templates.md#preview-notification-templates).

## 레이블을 템플릿으로 만들기 {#template-labels}

경보 인스턴스의 [레이블](../../fundamentals/alert-rules/annotation-label.md) 집합은 다른 모든 경보 인스턴스 사이에서 해당 경보를 고유하게 식별하는 데 사용됩니다.

레이블은 경보가 알림을 위해 라우팅되고 관리되는 방식을 결정하므로 레이블 설계는 경보 시스템의 효과를 좌우하는 핵심입니다.

레이블은 Kubernetes Prometheus 쿼리의 `pod` 레이블처럼 경보 규칙 쿼리에서 반환될 수 있습니다. 경보 규칙에서 추가 레이블을 정의하여 경보 처리를 위한 추가 정보를 제공할 수도 있습니다.

어노테이션과 마찬가지로 레이블은 일반 텍스트나 경보가 발생할 때 평가되는 템플릿 코드를 포함할 수 있는 키-값 쌍입니다.

쿼리가 반환한 레이블이 충분하지 않을 때 레이블을 템플릿으로 만듭니다. 예를 들면 다음과 같습니다.

- 쿼리 값에 기반한 새 레이블은 일부 경보를 다르게 그룹화하여 알림이 전송되는 방식을 바꿀 수 있습니다.
- 쿼리 값에 기반한 새 레이블을 알림 정책에서 사용하여 알림 수신 지점을 변경할 수 있습니다.

다음은 쿼리 값에 따라 `severity` 레이블을 템플릿으로 만드는 예입니다.

```go
{{ if (gt $values.A.Value 90.0) -}}
critical
{{ else if (gt $values.A.Value 80.0) -}}
high
{{ else if (gt $values.A.Value 60.0) -}}
medium
{{ else -}}
low
{{- end }}
```

이 예제에서 `severity` 레이블의 값은 쿼리 값에 따라 결정되며 가능한 옵션은 `critical`, `high`, `medium`, `low`입니다. 그런 다음 `severity` 레이블을 사용하여 알림을 변경할 수 있습니다. 예를 들어 `critical` 경보를 즉시 보내거나 `low` 경보를 추가 검토를 위해 특정 팀으로 라우팅할 수 있습니다.

> **참고:** 경보 인스턴스는 레이블 집합으로 고유하게 식별됩니다.
>
> - 레이블에 쿼리 값을 표시하지 마세요. 서로 다른 레이블 집합마다 하나씩 수많은 경보 인스턴스가 만들어질 수 있습니다. 대신 쿼리 값에는 어노테이션을 사용하세요.
> - 템플릿으로 만든 레이블의 값이 변경되면 다른 경보 인스턴스에 매핑되며 이전 인스턴스는 **오래된(stale)** 것으로 간주됩니다. 자세한 내용은 모두 이 [동적 레이블을 사용하는 예제](../../examples/dynamic-labels.md)에서 알아보세요.

### 레이블을 템플릿으로 만드는 방법

레이블을 템플릿으로 만들려면 다음 단계를 완료하세요.

1. **Alerts & IRM** -> **Alert rules**로 이동하여 경보 규칙을 만들거나 편집합니다.
1. **Configure labels and notifications** 섹션까지 아래로 스크롤합니다.
1. **+ Add labels**를 클릭합니다.
1. 레이블을 식별하는 **key**를 입력합니다.
1. **value** 필드에 템플릿을 복사해 넣습니다.

### 레이블 템플릿 미리보기

경보 규칙을 만들거나 편집할 때 레이블 값을 템플릿으로 만들 수 있습니다.

레이블 값을 미리 보려면 `Use notification policy`를 선택한 다음 `Preview routing`을 클릭합니다.

[그림: 라우팅 미리보기에 레이블 값이 표시됨](https://grafana.com/media/docs/alerting/alert-instance-routing-preview.png)

## 추가 정보

경보 규칙을 템플릿으로 만드는 방법에 대한 자세한 내용은 다음을 참고하세요.

- [어노테이션 및 레이블 템플릿 레퍼런스](reference.md)
- [어노테이션 및 레이블 예제](examples.md)

!!! tip

    템플릿의 실용적인 예제는 [템플릿 시작하기 튜토리얼](https://grafana.com/tutorials/alerting-get-started-pt4/)을 참고하세요.
