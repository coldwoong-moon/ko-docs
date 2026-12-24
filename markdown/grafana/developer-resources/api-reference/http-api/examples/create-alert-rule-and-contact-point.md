<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/examples/create-alert-rule-and-contact-point/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 수신 지점과 경보 규칙 생성하기

이 튜토리얼은 `/apis` 엔드포인트를 사용하는 전체 Grafana Alerting 워크플로를 단계별로 살펴봅니다. 웹훅 수신 지점(`Receiver`)을 테스트하고 생성하고, 폴더(`Folder`)를 생성하고, 그 수신 지점으로 직접 라우팅되는 Grafana 관리형 경보 규칙(`AlertRule`)을 프로비저닝하고, 규칙을 일시 중지하거나 검사합니다.

모든 요청에는 `curl`용과 [`gcx`](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/)용 두 개의 탭이 있습니다. 둘 다 같은 HTTP API 요청을 보냅니다.

이 워크플로는 세 가지 `/apis` 그룹을 결합합니다.

- **[경보 알림 HTTP API](../alert-notifications.md)(`notifications.alerting.grafana.app/v1beta1`):** 수신 지점(`receivers`)을 테스트하고 관리합니다.
- **[폴더 HTTP API](../folder.md)(`folder.grafana.app/v1`):** 경보 규칙을 담을 폴더를 생성합니다.
- **[경보 규칙 HTTP API](../alert-rules.md)(`rules.alerting.grafana.app/v1beta1`):** 독립적인 경보 규칙(`alertrules`)을 생성, 검사, 일시 중지, 삭제합니다.

!!! note

    `notifications.alerting.grafana.app/v1beta1`(Grafana 13.0 이상)과 `rules.alerting.grafana.app/v1beta1`(Grafana 13.3 이상) API는 `beta` 단계입니다. 이 명령을 실행하기 전에 Grafana 인스턴스의 `/swagger`에서 두 API 그룹을 모두 사용할 수 있는지 확인하세요.

## 시작하기 전에

시작하기 전에 다음이 준비되어 있는지 확인하세요.

- **Grafana 인스턴스:** Grafana Alerting이 활성화된 Grafana Cloud, Grafana Enterprise 또는 Grafana OSS에 대한 접근 권한입니다.
- **서비스 계정 토큰:** 폴더, 수신 지점, 경보 규칙을 생성하고 대상 데이터 소스를 쿼리할 권한이 있는 토큰입니다(예: **Editor** 또는 **Admin** 기본 역할). [Grafana Alerting의 RBAC 구성하기](../../../../alerting/set-up/configure-rbac/index.md)를 참고하세요.
- **Prometheus 데이터 소스 UID:** 인스턴스에 있는 Prometheus 데이터 소스의 `uid`입니다(찾아봐야 한다면 `GET /api/datasources`로 데이터 소스를 나열하세요).
- **명령줄 도구:** 로컬에 설치된 `curl` 또는 [`gcx`](https://grafana.com/docs/grafana/latest/ai-tools/grafana-cli/gcx/installation/)와 JSON 출력을 필터링할 `jq`입니다.

세션의 환경 변수를 내보냅니다.

```sh
export GRAFANA_URL="<GRAFANA_URL>"
export GRAFANA_TOKEN="<SERVICE_ACCOUNT_TOKEN>"
export GRAFANA_NAMESPACE="<NAMESPACE>"
```

자리 표시자를 다음과 같이 바꿉니다.

- **`<GRAFANA_URL>`:** 끝에 슬래시가 없는 Grafana 인스턴스의 기본 URL입니다. 예: `https://my-stack.grafana.net` 또는 `http://localhost:3000`.
- **`<SERVICE_ACCOUNT_TOKEN>`:** 서비스 계정의 Bearer 토큰입니다.
- **`<NAMESPACE>`:** `/apis` 경로의 리소스 네임스페이스입니다. Grafana Cloud에서는 `stacks-<STACK_ID>`, 자체 관리형 Grafana의 조직 `1`에는 `default`, 다른 조직에는 `org-<ORG_ID>`를 사용합니다.

`gcx`를 사용하는 경우 세션에서 한 번 로그인합니다(네임스페이스가 `org-<ORG_ID>`이면 `--org-id <ORG_ID>`를 추가합니다).

```sh
gcx login --server "$GRAFANA_URL" --token "$GRAFANA_TOKEN" --yes
```

## 1단계: 수신 지점 테스트 및 생성하기

Grafana는 경보 규칙이 참조하는 수신자가 이미 존재하는지 검증하므로, 경보 규칙을 생성하기 전에 수신 지점을 생성합니다.

### 저장하기 전에 테스트 알림 보내기

수신 지점을 영구 저장하기 전에 웹훅 엔드포인트에 도달할 수 있는지 확인하려면, 수신자 이름으로 `-`를 사용하여 `POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers/-/test`를 호출합니다.

```curl
curl -sS -X POST \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  -d '{
    "integration": {
      "type": "webhook",
      "version": "1",
      "settings": {
        "url": "<WEBHOOK_URL>",
        "httpMethod": "POST"
      }
    },
    "alert": {
      "labels": {
        "alertname": "WebhookConnectivityTest",
        "severity": "warning"
      },
      "annotations": {
        "summary": "Verifying webhook delivery from Grafana Alerting"
      }
    }
  }' \
  "$GRAFANA_URL/apis/notifications.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/receivers/-/test"
```

```gcx
gcx api "/apis/notifications.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/receivers/-/test" \
  -d '{
    "integration": {
      "type": "webhook",
      "version": "1",
      "settings": {
        "url": "<WEBHOOK_URL>",
        "httpMethod": "POST"
      }
    },
    "alert": {
      "labels": {
        "alertname": "WebhookConnectivityTest",
        "severity": "warning"
      },
      "annotations": {
        "summary": "Verifying webhook delivery from Grafana Alerting"
      }
    }
  }'
```

`<WEBHOOK_URL>`을 경보 페이로드를 받을 HTTPS 또는 HTTP 엔드포인트로 바꿉니다.

전달에 성공하면 `200 OK`를 반환합니다.

```json
{
  "status": "success",
  "duration": "118ms"
}
```

### 수신 지점 저장하기

`Receiver` 리소스를 생성하려면 `POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers`를 호출합니다.

```curl
curl -sS -X POST \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  -d '{
    "apiVersion": "notifications.alerting.grafana.app/v1beta1",
    "kind": "Receiver",
    "metadata": {
      "name": "oncall-webhook"
    },
    "spec": {
      "title": "On-call webhook",
      "integrations": [
        {
          "type": "webhook",
          "version": "1",
          "disableResolveMessage": false,
          "settings": {
            "url": "<WEBHOOK_URL>",
            "httpMethod": "POST"
          }
        }
      ]
    }
  }' \
  "$GRAFANA_URL/apis/notifications.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/receivers"
```

```gcx
gcx api "/apis/notifications.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/receivers" \
  -d '{
    "apiVersion": "notifications.alerting.grafana.app/v1beta1",
    "kind": "Receiver",
    "metadata": {
      "name": "oncall-webhook"
    },
    "spec": {
      "title": "On-call webhook",
      "integrations": [
        {
          "type": "webhook",
          "version": "1",
          "disableResolveMessage": false,
          "settings": {
            "url": "<WEBHOOK_URL>",
            "httpMethod": "POST"
          }
        }
      ]
    }
  }'
```

`<WEBHOOK_URL>`을 자신의 웹훅 엔드포인트 URL로 바꿉니다.

Grafana는 저장된 `Receiver` 리소스와 함께 `201 Created`를 반환합니다.

```json
{
  "kind": "Receiver",
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "metadata": {
    "name": "oncall-webhook",
    "namespace": "default",
    "uid": "7f3a9d2e-1b4c-4e8a-9c0d-2f4b6e8a0c12",
    "resourceVersion": "a1b2c3d4e5f60718"
  },
  "spec": {
    "title": "On-call webhook",
    "integrations": [
      {
        "uid": "d9e8f7a6b5c4",
        "type": "webhook",
        "version": "1",
        "disableResolveMessage": false,
        "settings": {
          "url": "https://example.com/alerts/webhook",
          "httpMethod": "POST"
        }
      }
    ]
  }
}
```

`Receiver`의 두 가지 이름 필드에 주의하세요.

- **`metadata.name`(`oncall-webhook`):** 수신자를 `GET`, `PUT`, `PATCH`, `DELETE`할 때 URL 경로에서 수신 지점을 식별합니다.
- **`spec.title`(`On-call webhook`):** 경보 규칙의 `notificationSettings.receiver`와 알림 정책 트리 안에서 수신 지점을 식별합니다.

## 2단계: 경보 규칙용 폴더 생성하기

모든 `AlertRule` 리소스는 폴더에 속해야 합니다(루트 수준 배치는 지원되지 않습니다). 전용 폴더를 생성하려면 `POST /apis/folder.grafana.app/v1/namespaces/{namespace}/folders`를 호출합니다.

```curl
curl -sS -X POST \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  -d '{
    "metadata": {
      "name": "alerts-production"
    },
    "spec": {
      "title": "Production Alerts"
    }
  }' \
  "$GRAFANA_URL/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders"
```

```gcx
gcx api "/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders" \
  -d '{
    "metadata": {
      "name": "alerts-production"
    },
    "spec": {
      "title": "Production Alerts"
    }
  }'
```

Grafana는 `Folder` 리소스와 함께 `201 Created`를 반환합니다(`metadata.name`은 `alerts-production`입니다).

## 3단계: 수신 지점으로 라우팅되는 경보 규칙 생성하기

다음 `AlertRule` 정의를 `alert-rule.json`에 저장합니다. 필드가 서로 어떻게 맞물리는지 살펴보세요.

- **`metadata.annotations["grafana.app/folder"]`:** `alerts-production`으로 설정합니다(2단계에서 만든 폴더의 `metadata.name`).
- **`spec.notificationSettings`:** `"type": "SimplifiedRouting"`을 사용하고(`v1beta1`에서 필수), 1단계의 `spec.title`과 일치하도록 `"receiver": "On-call webhook"`을 설정합니다.
- **`spec.expressions`:** 쿼리 `A`는 Prometheus에서 CPU 사용량을 가져오고, 표현식 `B`는 각 시리즈를 최신 값으로 축소하며, 표현식 `C`는 `> 80` 임계값을 적용하고 `"source": true`로 이를 발생 조건으로 표시합니다.

```json
{
  "apiVersion": "rules.alerting.grafana.app/v1beta1",
  "kind": "AlertRule",
  "metadata": {
    "name": "high-cpu-usage",
    "annotations": {
      "grafana.app/folder": "alerts-production"
    }
  },
  "spec": {
    "title": "High CPU usage",
    "trigger": {
      "interval": "1m"
    },
    "for": "5m",
    "noDataState": "NoData",
    "execErrState": "Error",
    "labels": {
      "severity": "warning",
      "team": "platform"
    },
    "annotations": {
      "summary": "CPU usage is above 80% for 5 minutes"
    },
    "notificationSettings": {
      "type": "SimplifiedRouting",
      "receiver": "On-call webhook"
    },
    "expressions": {
      "A": {
        "queryType": "",
        "datasourceUID": "<PROMETHEUS_DATASOURCE_UID>",
        "relativeTimeRange": {
          "from": "5m",
          "to": "0s"
        },
        "model": {
          "expr": "100 - (avg by (instance) (rate(node_cpu_seconds_total{mode=\"idle\"}[5m])) * 100)"
        }
      },
      "B": {
        "model": {
          "type": "reduce",
          "expression": "A",
          "reducer": "last"
        }
      },
      "C": {
        "source": true,
        "model": {
          "type": "threshold",
          "expression": "B",
          "conditions": [
            {
              "evaluator": {
                "type": "gt",
                "params": [80]
              }
            }
          ]
        }
      }
    }
  }
}
```

`<PROMETHEUS_DATASOURCE_UID>`를 Prometheus 데이터 소스의 `uid`로 바꿉니다. Grafana UI에서 편집할 수 없도록 규칙을 잠그려면 `metadata.annotations` 안에 `"grafana.com/provenance": "api"`도 추가합니다.

`POST /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules`로 규칙을 생성합니다.

```curl
curl -sS -X POST \
  -H "Accept: application/json" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  -d @alert-rule.json \
  "$GRAFANA_URL/apis/rules.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/alertrules"
```

```gcx
gcx api "/apis/rules.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/alertrules" \
  -d @alert-rule.json
```

Grafana는 저장된 `AlertRule` 리소스와 함께 `201 Created`를 반환합니다(`metadata.name`은 `high-cpu-usage`입니다).

## 4단계: 평가 상태 검사, 일시 중지, 정리하기

경보 규칙이 만들어지면 실시간 평가 `status`를 읽거나, 부분 `PATCH`로 평가를 일시 중지하거나, 의존성 순서대로 리소스를 제거할 수 있습니다.

### 런타임 평가 상태 확인하기

`GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules/{name}`을 호출하고 `jq`로 `status`를 검사합니다.

```curl
curl -sS \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  "$GRAFANA_URL/apis/rules.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/alertrules/high-cpu-usage" \
  | jq '{name: .metadata.name, title: .spec.title, health: .status.health, state: .status.state, lastEvaluationTime: .status.lastEvaluationTime}'
```

```gcx
gcx api "/apis/rules.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/alertrules/high-cpu-usage" \
  | jq '{name: .metadata.name, title: .spec.title, health: .status.health, state: .status.state, lastEvaluationTime: .status.lastEvaluationTime}'
```

첫 번째 평가 주기가 완료되면 응답이 규칙의 상태(health)와 상태값(state)을 보고합니다.

```json
{
  "name": "high-cpu-usage",
  "title": "High CPU usage",
  "health": "OK",
  "state": "Healthy",
  "lastEvaluationTime": "2026-11-12T09:01:00Z"
}
```

### 병합 패치로 평가 일시 중지하기

유지 관리 기간에 평가를 일시 중지하려면 `PUT`으로 전체 규칙 정의를 보내는 대신 `Content-Type: application/merge-patch+json`을 사용하여 `PATCH` 요청을 보냅니다.

```curl
curl -sS -X PATCH \
  -H "Accept: application/json" \
  -H "Content-Type: application/merge-patch+json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  -d '{
    "spec": {
      "paused": true
    }
  }' \
  "$GRAFANA_URL/apis/rules.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/alertrules/high-cpu-usage"
```

```gcx
gcx api "/apis/rules.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/alertrules/high-cpu-usage" \
  -X PATCH \
  -H "Content-Type: application/merge-patch+json" \
  -d '{
    "spec": {
      "paused": true
    }
  }'
```

평가를 재개하려면 같은 `PATCH` 요청으로 `"paused": false`를 설정합니다.

### 순서대로 리소스 정리하기

테스트용으로 이 리소스를 생성했다면 경보 규칙을 먼저 삭제하고, 이어서 수신 지점을, 마지막으로 빈 폴더를 삭제합니다. 아직 경보 규칙이 참조하는 수신 지점을 삭제하거나 비어 있지 않은 폴더를 삭제하면 오류와 함께 실패합니다.

```curl
curl -sS -X DELETE \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  "$GRAFANA_URL/apis/rules.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/alertrules/high-cpu-usage"

curl -sS -X DELETE \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  "$GRAFANA_URL/apis/notifications.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/receivers/oncall-webhook"

curl -sS -X DELETE \
  -H "Accept: application/json" \
  -H "Authorization: Bearer $GRAFANA_TOKEN" \
  "$GRAFANA_URL/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders/alerts-production"
```

```gcx
gcx api "/apis/rules.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/alertrules/high-cpu-usage" \
  -X DELETE

gcx api "/apis/notifications.alerting.grafana.app/v1beta1/namespaces/$GRAFANA_NAMESPACE/receivers/oncall-webhook" \
  -X DELETE

gcx api "/apis/folder.grafana.app/v1/namespaces/$GRAFANA_NAMESPACE/folders/alerts-production" \
  -X DELETE
```

## 관련 자료

라우팅 정책, 음소거 시간, 기록 규칙 또는 RBAC 범위를 사용자 지정하려면 다음 가이드를 참고하세요.

- **경보 규칙, 기록 규칙, 규칙 시퀀스:** [경보 규칙 HTTP API](../alert-rules.md)를 참고하세요.
- **수신 지점, 알림 정책 트리, 음소거 시간:** [경보 알림 HTTP API](../alert-notifications.md)를 참고하세요.
- **CLI 기초와 오류 처리:** [CLI 예제](curl-examples.md)를 참고하세요.
- **전용 CLI 명령으로 경보 관리하기:** [`gcx`로 경보 리소스 프로비저닝하기](../../../../alerting/set-up/provision-alerting-resources/gcx-provisioning/index.md)를 참고하세요.
- **세분화된 경보 권한:** [Grafana Alerting의 RBAC 구성하기](../../../../alerting/set-up/configure-rbac/index.md)를 참고하세요.
