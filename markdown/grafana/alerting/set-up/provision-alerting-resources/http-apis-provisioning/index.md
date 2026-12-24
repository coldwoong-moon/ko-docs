<!-- 원문: https://grafana.com/docs/grafana/latest/alerting/set-up/provision-alerting-resources/http-apis-provisioning/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 새 HTTP API를 사용하여 경보 리소스 관리하기

새로운 Grafana HTTP API(`/apis`)를 사용하여 Grafana 관리형 경보 리소스를 버전이 지정된 독립적인 객체로 만들고 업데이트하고 삭제합니다. 레거시 [Alerting Provisioning HTTP API](../http-api-provisioning/index.md)와 달리 이 API는 타입이 지정된 스키마로 요청을 검증하고, `metadata.resourceVersion`으로 낙관적 동시성을 추적하며, 전체 규칙 그룹을 다시 쓰지 않고도 개별 규칙을 관리할 수 있게 해 줍니다.

경보 리소스는 두 API 그룹(그리고 경보 보강을 위한 Grafana Cloud API 그룹)에서 제공됩니다.

- **`rules.alerting.grafana.app/v1beta1`:** 경보 규칙, 기록 규칙, 규칙 시퀀스. 전체 스키마와 상태 코드는 [경보 규칙 HTTP API 레퍼런스](../../../../developer-resources/api-reference/http-api/alert-rules.md)를 참고하세요.
- **`notifications.alerting.grafana.app/v1beta1`:** 수신 지점(`receivers`), 알림 정책 트리(`routingtrees`), 알림 템플릿 그룹(`templategroups`), 음소거 시간과 활성 시간 간격(`timeintervals`), 억제 규칙(`inhibitionrules`), 외부 Alertmanager 동기화(`configs`). 전체 스키마와 상태 코드는 [경보 알림 HTTP API 레퍼런스](../../../../developer-resources/api-reference/http-api/alert-notifications.md)를 참고하세요.
- **`alertenrichment.grafana.app/v1beta1`(Grafana Cloud만 해당):** 경보 보강 파이프라인(`alert-enrichments`). [경보 보강 HTTP API 레퍼런스](../../../../developer-resources/api-reference/http-api/alert-enrichment.md)를 참고하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추고 있는지 확인하세요.

- **Grafana 경보 활성화:** 인스턴스에서 Grafana 경보가 활성화되어 있어야 합니다.
- **네임스페이스:** 인스턴스의 `{namespace}`를 확인합니다.
    - **Grafana OSS 및 Enterprise:** 조직 1은 `default`, 다른 조직은 `org-<ORG_ID>`.
    - **Grafana Cloud:** `stacks-<STACK_ID>`.

    자세한 내용은 [Grafana의 API 구조](../../../../developer-resources/api-reference/http-api/apis.md#namespace-namespace)를 참고하세요.

- **인증과 권한:** [서비스 계정 토큰](../../../../developer-resources/api-reference/http-api/authentication.md)(또는 OSS와 Enterprise의 기본 인증)으로 인증합니다. 기본적으로 **Viewer**는 읽기 접근을, **Editor** 또는 **Admin**은 쓰기 접근을 부여합니다. 세분화된 역할 기반 접근 제어(RBAC) 권한은 [Grafana 경보의 RBAC 설정하기](../../configure-rbac/index.md)를 참고하세요.
- **규칙을 위한 폴더:** 경보 규칙, 기록 규칙, 규칙 시퀀스는 폴더에 속해야 합니다. `metadata.annotations["grafana.app/folder"]`에 폴더 UID를 전달하세요.

!!! note

    `/apis` 엔드포인트가 반환하는 JSON은 Kubernetes 방식의 리소스 봉투(`apiVersion`, `kind`, `metadata`, `spec`)를 사용하며 [설정 파일을 통한 프로비저닝](../file-provisioning/index.md)과 호환되지 않습니다. 파일 프로비저닝 형식으로 리소스를 내보내려면 레거시 API의 [Export API 엔드포인트](../export-alerting-resources/index.md#export-api-endpoints)를 계속 사용하세요.

## 규칙 관리하기(`rules.alerting.grafana.app/v1beta1`)

각 규칙 리소스는 폴더(`metadata.annotations["grafana.app/folder"]`)에 저장되고 URL 경로에서는 `metadata.name`(규칙 UID)으로 식별됩니다. 전체 필드 정의와 상태 코드는 [경보 규칙 HTTP API 레퍼런스](../../../../developer-resources/api-reference/http-api/alert-rules.md)를 참고하세요.

| 리소스 | 컬렉션 URI | 항목 URI |
| --------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 경보 규칙 | `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules` | `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules/{name}` |
| 기록 규칙 | `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules` | `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules/{name}` |
| 규칙 시퀀스 | `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/rulesequences` | `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/rulesequences/{name}` |

세 리소스 모두 `GET`(목록 및 조회), `POST`(생성), `PUT`(교체), `PATCH`(부분 업데이트), `DELETE`를 지원합니다.

### 경보 규칙 프로비저닝하기

`/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules`로 `POST` 요청을 보내 `AlertRule`을 만듭니다. 경보 조건 역할을 하는 표현식 노드에 `"source": true`를 설정하고, 규칙에서 직접 라우팅할 때는 `notificationSettings.type`(`SimplifiedRouting` 또는 `NamedRoutingTree`)을 지정합니다.

```http
POST /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/alertrules HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "rules.alerting.grafana.app/v1beta1",
  "kind": "AlertRule",
  "metadata": {
    "name": "high-cpu-usage",
    "annotations": {
      "grafana.app/folder": "<FOLDER_UID>",
      "grafana.com/provenance": "api"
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
      "severity": "warning"
    },
    "annotations": {
      "summary": "CPU usage is above 80%"
    },
    "notificationSettings": {
      "type": "SimplifiedRouting",
      "receiver": "On-call webhook"
    },
    "expressions": {
      "A": {
        "queryType": "",
        "datasourceUID": "<DATASOURCE_UID>",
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

`<SERVICE_ACCOUNT_TOKEN>`, `<FOLDER_UID>`, `<DATASOURCE_UID>`를 Grafana 인스턴스의 값으로 바꾸세요.

### 기록 규칙 프로비저닝하기

기록 규칙은 경보 규칙 페이로드를 공유하지 않고 전용 `RecordingRule` 리소스를 사용합니다. `spec.metric`에 출력 메트릭 이름을, `spec.targetDatasourceUID`에 대상 Prometheus 호환 데이터 소스를 지정합니다.

```http
POST /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/recordingrules HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "rules.alerting.grafana.app/v1beta1",
  "kind": "RecordingRule",
  "metadata": {
    "name": "service-request-rate",
    "annotations": {
      "grafana.app/folder": "<FOLDER_UID>",
      "grafana.com/provenance": "api"
    }
  },
  "spec": {
    "title": "Service request rate",
    "metric": "job:http_requests_total:rate5m",
    "targetDatasourceUID": "<TARGET_DATASOURCE_UID>",
    "trigger": {
      "interval": "1m"
    },
    "expressions": {
      "A": {
        "source": true,
        "datasourceUID": "<SOURCE_DATASOURCE_UID>",
        "relativeTimeRange": {
          "from": "5m",
          "to": "0s"
        },
        "model": {
          "expr": "sum by (job) (rate(http_requests_total[5m]))"
        }
      }
    }
  }
}
```

`<SERVICE_ACCOUNT_TOKEN>`, `<FOLDER_UID>`, `<SOURCE_DATASOURCE_UID>`, `<TARGET_DATASOURCE_UID>`를 Grafana 인스턴스의 값으로 바꾸세요.

### 규칙 시퀀스로 규칙 평가 순서 지정하기

각 규칙은 규칙 그룹 페이로드 안이 아니라 독립적으로 관리되므로, 기록 규칙이나 경보 규칙이 같은 폴더에 있는 다른 기록 규칙의 출력에 의존하는 경우 `RuleSequence` 리소스를 사용하세요. 자세한 내용은 [규칙 시퀀스 설정하기](../../../alerting-rules/rule-sequences.md)와 [경보 규칙 HTTP API의 규칙 시퀀스](../../../../developer-resources/api-reference/http-api/alert-rules.md#rule-sequences)를 참고하세요.

## 알림 리소스 관리하기(`notifications.alerting.grafana.app/v1beta1`)

알림 리소스는 폴더가 아니라 `{namespace}`로 범위가 지정되며, 활성 및 스테이징된 Alertmanager 설정 모두에서 리소스를 반환합니다. 전체 필드 정의와 상태 코드는 [경보 알림 HTTP API 레퍼런스](../../../../developer-resources/api-reference/http-api/alert-notifications.md)를 참고하세요.

| 리소스 | 컬렉션 URI | 항목 URI |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| 수신 지점(`Receiver`) | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers` | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers/{name}` |
| 알림 정책 트리(`RoutingTree`) | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees` | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees/{name}` |
| 알림 템플릿 그룹(`TemplateGroup`) | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups` | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups/{name}` |
| 음소거 시간과 간격(`TimeInterval`) | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals` | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals/{name}` |
| 억제 규칙(`InhibitionRule`) | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/inhibitionrules` | `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/inhibitionrules/{name}` |

!!! note

    사용자, 팀 또는 기본 제공 역할에 대해 개별 수신 지점의 접근 제어 권한을 관리하려면 [수신기 권한](../http-api-provisioning/index.md#receiver-permissions)에 문서화된 `/api/access-control/receivers/*` 엔드포인트를 계속 사용하세요.

### 수신 지점

`Receiver` 리소스는 수신 지점의 모든 통합을 `spec.integrations`로 그룹화합니다. 지원되는 통합 `type` 값과 필수 `settings` 필드를 확인하려면 `GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/integrationtypeschemas`를 보내세요.

```http
POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/receivers HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "kind": "Receiver",
  "metadata": {
    "name": "oncall-webhook",
    "annotations": {
      "grafana.com/provenance": "api"
    }
  },
  "spec": {
    "title": "On-call webhook",
    "integrations": [
      {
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

### 알림 정책

조직의 기본 알림 정책 트리는 `user-defined`라는 이름의 `RoutingTree` 리소스입니다(Grafana는 별칭으로 `default`도 허용합니다). 먼저 `GET`으로 조회하여 `metadata.resourceVersion`을 얻은 다음 `PUT`으로 업데이트합니다.

```http
PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/routingtrees/user-defined HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "kind": "RoutingTree",
  "metadata": {
    "name": "user-defined",
    "resourceVersion": "<RESOURCE_VERSION>",
    "annotations": {
      "grafana.com/provenance": "api"
    }
  },
  "spec": {
    "defaults": {
      "receiver": "grafana-default-email",
      "group_by": ["grafana_folder", "alertname"],
      "group_wait": "30s",
      "group_interval": "5m",
      "repeat_interval": "4h"
    },
    "routes": [
      {
        "receiver": "On-call webhook",
        "continue": false,
        "mute_time_intervals": ["Weekends"],
        "matchers": [
          {
            "label": "severity",
            "type": "=",
            "value": "critical"
          }
        ]
      }
    ]
  }
}
```

`<RESOURCE_VERSION>`을 `GET .../routingtrees/user-defined`의 `metadata.resourceVersion`으로 바꾸세요. `POST /routingtrees`로 추가 명명된 라우팅 트리를 만들어 경보 규칙이 직접 대상으로 지정하게 할 수도 있습니다.

### 알림 템플릿 그룹과 음소거 시간

`POST .../templategroups`로 알림 템플릿 그룹을, `POST .../timeintervals`로 음소거 시간이나 활성 시간 간격을 만듭니다.

```http
POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/timeintervals HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "kind": "TimeInterval",
  "metadata": {
    "name": "weekends",
    "annotations": {
      "grafana.com/provenance": "api"
    }
  },
  "spec": {
    "name": "Weekends",
    "time_intervals": [
      {
        "weekdays": ["saturday", "sunday"],
        "location": "UTC"
      }
    ]
  }
}
```

## Grafana UI에서의 편집 제어하기(출처)

`/apis` 경보 엔드포인트에서 출처(provenance)는 레거시 `X-Disable-Provenance` HTTP 헤더가 아니라 리소스별로 `metadata.annotations["grafana.com/provenance"]` 어노테이션으로 제어됩니다.

- **UI 편집을 막도록 리소스 잠그기(프로비저닝됨):** `metadata.annotations`에 `"grafana.com/provenance": "api"`를 설정합니다. 출처를 설정하려면 프로비저닝 RBAC 권한이 필요합니다. [Grafana 경보의 RBAC 설정하기](../../configure-rbac/index.md#provisioning)를 참고하세요.
- **Grafana UI에서 편집 허용하기:** 리소스를 만들 때 `metadata.annotations`에서 `grafana.com/provenance`를 생략합니다. 이 어노테이션 없이 만든 리소스는 Grafana UI에서 계속 편집할 수 있습니다.

기본 알림 정책 트리를 재설정하고 Grafana UI에서 편집할 수 있도록 잠금을 해제하려면 `DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees/user-defined`를 보내세요.

## 레거시 Alerting Provisioning API에서 마이그레이션하기

현재 `/api/v1/provisioning/*` 엔드포인트를 사용하고 있다면 엔드포인트 매핑과 스키마 차이에 대해 다음 가이드를 참고하세요.

- [새 Grafana API로 마이그레이션하기](../../../../developer-resources/api-reference/http-api/apis-migration.md#alerting-provisioning-api)
- [경보 규칙 HTTP API 마이그레이션 가이드](../../../../developer-resources/api-reference/http-api/alert-rules.md#migrate-from-the-legacy-alerting-provisioning-api)
- [경보 알림 HTTP API 마이그레이션 가이드](../../../../developer-resources/api-reference/http-api/alert-notifications.md#migrate-from-the-legacy-alerting-provisioning-api)
