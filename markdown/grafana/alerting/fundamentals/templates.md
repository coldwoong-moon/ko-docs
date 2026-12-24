<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/fundamentals/templates/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 템플릿

템플릿을 사용하여 경보 알림 메시지를 사용자 지정하고, 형식을 지정하고, 재사용합니다. 메트릭 값, 레이블, 기타 컨텍스트 정보 같은 동적 콘텐츠를 포함하여 더 유연하고 유익한 경보 알림 메시지를 만드세요.

Grafana에는 경보 알림 메시지를 템플릿으로 만드는 다양한 옵션이 있습니다.

1. [경보 규칙 어노테이션](#template-annotations)
    - 어노테이션은 알림 메시지를 위해 경보 인스턴스에 `summary`와 `description` 같은 추가 정보를 더합니다.
    - 서버 이름이나 임계값 쿼리 값처럼 경보에 의미 있는 쿼리 값을 표시하려면 어노테이션을 템플릿으로 만듭니다.

1. [경보 규칙 레이블](#template-labels)
    - 레이블은 경보 인스턴스를 다른 모든 경보 인스턴스와 구분하는 데 사용됩니다.
    - 쿼리 값에 따라 레이블을 추가하거나 쿼리의 레이블이 불완전하거나 충분히 설명적이지 않은 경우 레이블을 템플릿으로 만듭니다.
    - 수많은 경보 인스턴스가 만들어질 수 있으므로 레이블에 쿼리 값을 표시하지 마세요. 대신 어노테이션을 사용하세요.

1. [알림 템플릿](#template-notifications)
    - 알림 템플릿은 알림 제목과 설명의 일관된 메시지를 위해 수신 지점에서 사용됩니다.
    - 알림의 모양과 정보를 사용자 지정하려면 알림을 템플릿으로 만듭니다.
    - 경보 인스턴스에 추가 정보를 더하는 데 알림 템플릿을 사용하지 마세요. 대신 어노테이션을 사용하세요.

!!! tip

    템플릿의 실용적인 예제는 [템플릿 시작하기 튜토리얼](https://grafana.com/tutorials/alerting-get-started-pt4/)을 참고하세요.

이 다이어그램은 레이블 쿼리와 경보 요약 및 알림의 템플릿 처리부터 최종 경보 알림 메시지까지 전체 템플릿 과정을 보여 줍니다.

[그림: 템플릿의 동작 방식](https://grafana.com/media/docs/alerting/how-notification-templates-works.png)

이 다이어그램의 내용은 다음과 같습니다.

1. 경보 규칙 쿼리가 `instance`와 `job` 레이블의 값과 함께 `12345`를 반환합니다.
1. 이 쿼리 결과가 경보 규칙 조건을 위반하여 경보 인스턴스가 발생합니다.
1. 경보 인스턴스는 경보 규칙 요약에 사용된 템플릿으로 정의된 어노테이션 요약을 생성합니다. 이 경우 `instance` 레이블의 값인 `server1`을 표시합니다.
1. Alertmanager는 최종 어노테이션 요약을 포함한 발생 중인 경보 인스턴스를 받아 경보를 처리할 수신 지점을 결정합니다.
1. Alertmanager는 수신 지점의 알림 템플릿을 사용하여 메시지의 형식을 지정한 다음 설정된 대상(이메일 주소)으로 알림을 보냅니다.

## 어노테이션을 템플릿으로 만들기 {#template-annotations}

[어노테이션](alert-rules/annotation-label.md#annotations)은 경보 인스턴스에 추가 정보를 더하기 위해 경보 규칙에서 정의할 수 있습니다.

경보 규칙을 만들 때 Grafana는 경보를 식별하고 대응하는 데 도움이 되는 `description`, `summary`, `runbook_url` 같은 여러 선택적 어노테이션을 제안합니다. 사용자 지정 어노테이션을 만들 수도 있습니다.

어노테이션은 키-값 쌍이며, 값에는 텍스트와 경보가 발생할 때 평가되는 템플릿 코드의 조합이 포함될 수 있습니다.

어노테이션에는 일반 텍스트가 포함될 수 있지만, 경보와 관련된 쿼리 값을 표시해야 하는 경우 어노테이션을 템플릿으로 만들어야 합니다. 예를 들면 다음과 같습니다.

- 경보를 트리거하는 쿼리 값을 표시합니다.
- 경보를 식별하는, 쿼리가 반환한 레이블을 포함합니다.
- 쿼리 값에 따라 어노테이션 메시지의 형식을 지정합니다.

다음은 경보가 어디에서 왜 트리거되었는지 설명하는 어노테이션을 템플릿으로 만드는 예입니다. 이 경우 CPU 사용량이 임계값을 초과하면 경보가 트리거되며 `summary` 어노테이션이 관련 세부 정보를 제공합니다.

```
CPU usage for {{ $labels.instance }} has exceeded 80% ({{ $values.A.Value }}) for the last 5 minutes.
```

이 템플릿의 결과는 다음과 같습니다.

```
CPU usage for Instance 1 has exceeded 80% (81.2345) for the last 5 minutes.
```

경보에 대응하는 데 의미 있는 정보를 제공하는 어노테이션을 구현하세요. 어노테이션은 Grafana 경보 세부 정보 보기에 표시되며 기본적으로 알림에 포함됩니다.

어노테이션을 템플릿으로 만드는 방법에 대한 자세한 내용은 [어노테이션과 레이블을 템플릿으로 만들기](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/templates/)를 참고하세요.

## 레이블을 템플릿으로 만들기 {#template-labels}

레이블 집합은 경보 인스턴스를 고유하게 식별하므로 [레이블](alert-rules/annotation-label.md#labels)은 한 경보 인스턴스를 다른 모든 경보 인스턴스와 구분하는 데 사용됩니다. 알림 정책과 사일런스는 레이블을 사용하여 경보 인스턴스를 처리합니다.

쿼리 결과에 따라 레이블을 템플릿으로 만들 수도 있습니다. 이는 쿼리에서 얻은 레이블이 충분히 상세하지 않은 경우에 도움이 됩니다. 예를 들면 다음과 같습니다.

- 경보가 식별되고 서로 다른 경보 그룹으로 그룹화되는 방식을 변경하기 위해 새 레이블을 추가합니다.
- 경보 처리 방식을 관리하기 위해 알림 정책이나 사일런스가 사용하는 새 레이블을 추가합니다.

다음은 쿼리 레이블의 값에 따라 새 `env` 레이블을 템플릿으로 만드는 예입니다.

```go
{{- if eq $labels.instance "prod-server-1" -}}
production
{{- else if eq $labels.instance "staging-server-1" -}}
staging
{{- else -}}
development
{{- end -}}
```

레이블을 템플릿으로 만드는 방법에 대한 자세한 내용은 [어노테이션과 레이블을 템플릿으로 만들기](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/templates/)를 참고하세요.

## 알림을 템플릿으로 만들기 {#template-notifications}

[알림 템플릿](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/template-notifications/)을 사용하면 이메일 제목이나 Slack 메시지 본문 같은 알림의 내용을 사용자 지정할 수 있습니다.

알림 템플릿은 다음과 같은 점에서 어노테이션과 레이블을 템플릿으로 만드는 것과 다릅니다.

- 알림 템플릿은 경보 규칙이 아니라 **수신 지점**에 지정됩니다.
- 지정하지 않으면 수신 지점은 관련 경보 정보가 포함된 기본 템플릿을 사용합니다.
- 같은 템플릿을 여러 수신 지점에서 공유할 수 있어 유지 관리가 쉽고 일관성을 보장합니다.
- 알림 템플릿은 개별 경보에 추가 정보를 더하는 데 사용해서는 안 됩니다. 그러한 목적에는 어노테이션을 사용하세요.
- 어노테이션/레이블 템플릿과 알림 템플릿은 같은 템플릿 언어를 사용하지만 사용할 수 있는 변수와 함수가 다릅니다. 자세한 내용은 [알림 템플릿 레퍼런스](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/template-notifications/reference/)와 [어노테이션/레이블 템플릿 레퍼런스](https://grafana.com/docs/grafana/latest/alerting/alerting-rules/templates/)를 참고하세요.

다음은 알림 그룹의 발생 중인 모든 경보와 해결된 모든 경보를 요약하는 알림 템플릿의 예입니다.

```go
{{ define "alerts.message" -}}
  {{ if .Alerts.Firing -}}
    {{ len .Alerts.Firing }} firing alert(s)
    {{ template "alerts.summarize" .Alerts.Firing }}
  {{- end }}
  {{- if .Alerts.Resolved -}}
    {{ len .Alerts.Resolved }} resolved alert(s)
    {{ template "alerts.summarize" .Alerts.Resolved }}
  {{- end }}
{{- end }}

{{ define "alerts.summarize" -}}
  {{ range . -}}
  - {{ index .Annotations "summary" }}
  {{ end }}
{{ end }}
```

수신 지점으로 보내는 알림 메시지는 다음과 같습니다.

```
1 firing alert(s)
- The database server db1 has exceeded 75% of available disk space. Disk space used is 76%, please resize the disk size within the next 24 hours.

1 resolved alert(s)
- The web server web1 has been responding to 5% of HTTP requests with 5xx errors for the last 5 minutes.
```

자세한 내용은 [알림을 템플릿으로 만들기](https://grafana.com/docs/grafana/latest/alerting/configure-notifications/template-notifications/)를 참고하세요.
