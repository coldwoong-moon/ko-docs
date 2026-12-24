<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/alert-rules/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 규칙 HTTP API

!!! note

    Grafana 13.3 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 자세한 내용은 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    레거시 [경보 프로비저닝 HTTP API](api-legacy/alerting_provisioning.md)는 아직 사용할 수 있습니다. 이 API는 [경보 알림 HTTP API](alert-notifications.md)와 함께 레거시 API를 일부 대체합니다. 두 API가 어떻게 대응하는지 알아보려면 [레거시 경보 프로비저닝 API에서 마이그레이션하기](#migrate-from-the-legacy-alerting-provisioning-api)를 참고하세요.

    **이 문서에는 API의 최신 버전이 담겨 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [rules.alerting.grafana.app/v1beta1](https://play.grafana.org/swagger?api=rules.alerting.grafana.app-v1beta1)을 참고하세요.**

    이 API는 `beta` 상태이므로 향후 릴리스에서 변경될 수 있습니다.

이 API를 사용하여 Grafana 관리형 경보 규칙, 기록 규칙, 규칙 시퀀스를 독립된 리소스로 관리합니다. 각 규칙에는 버전이 관리되고 스키마로 검증되는 자체 리소스가 있으므로, 전체 규칙 그룹을 다시 작성하지 않고도 단일 규칙을 만들고, 읽고, 업데이트하고, 삭제할 수 있습니다.

Grafana는 하위 호환성을 위해 이전 `v0alpha1` 버전도 제공하며, 여기에는 `v0alpha1`의 실험적 `configs` 리소스와 규칙 검색 라우트가 포함됩니다. 새로운 통합에는 `v1beta1`을 사용하세요. `v1beta1`에서는 경보 규칙의 `notificationSettings`에 `type`(`SimplifiedRouting` 또는 `NamedRoutingTree`)이 있어야 하며, `RuleSequence`는 `spec.alertingRules` 대신 `spec.alertRules`를 사용합니다.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- **Grafana Alerting 활성화:** 인스턴스에서 Grafana Alerting이 활성화되어 있어야 합니다.
- **대상 폴더:** 경보 규칙, 기록 규칙, 규칙 시퀀스는 폴더에 속해야 합니다. `metadata.annotations["grafana.app/folder"]`에 폴더 UID를 전달합니다. 루트 수준에는 둘 수 없습니다.
- **API 인증:** 서비스 계정 토큰 또는 기본 인증(OSS 및 Enterprise)으로 인증합니다. [HTTP API 인증](authentication.md)을 참고하세요.

## 요구 사항

기본적으로 **Viewer** 기본 역할의 사용자는 접근 권한이 있는 폴더의 경보 규칙, 기록 규칙, 규칙 시퀀스를 읽을 수 있고, **Editor** 또는 **Admin** 기본 역할의 사용자는 이를 만들고, 업데이트하고, 삭제할 수도 있습니다.

Grafana Enterprise 또는 Grafana Cloud를 실행하면서 폴더 범위, 데이터 소스 쿼리 권한, `grafana.com/provenance`의 출처(provenance) 권한을 포함한 세분화된 역할 기반 접근 제어(RBAC) 권한을 설정하려면 [Grafana Alerting의 RBAC 설정하기](../../../alerting/set-up/configure-rbac/index.md)를 참고하세요.

## 경보 규칙

`AlertRule` 리소스(`alertrules`)는 Grafana 관리형 경보 규칙을 정의합니다. 쿼리와 표현식, 평가 간격, 대기 및 발생 유지 기간, 데이터 없음 및 실행 오류 처리, 레이블, 어노테이션, 알림 라우팅이 여기에 포함됩니다.

### 스키마

`AlertRule` 리소스의 `metadata`, `spec`, `status`에는 다음 필드가 있습니다.

- **`metadata.name`:** 레거시 스토리지에서는 필수이며, 통합 스토리지가 활성화되어 있고 `metadata.generateName`이 설정된 경우에는 선택 사항입니다. 요청 경로에서 규칙 UID를 식별합니다.
- **`metadata.annotations["grafana.app/folder"]`:** 필수입니다. 규칙이 들어 있는 폴더의 UID입니다.
- **`metadata.annotations["grafana.com/provenance"]`:** 선택 사항입니다. `api`로 설정하면 규칙이 프로비저닝된 것으로 표시되어 Grafana UI에서 편집할 수 없으며, 생략하면 UI 편집이 허용됩니다.
- **`spec.title`:** 필수입니다. 경보 규칙의 표시 제목입니다(최대 190자).
- **`spec.trigger.interval`:** 필수입니다. 평가 간격을 `1m` 같은 Prometheus 기간 문자열로 지정하며, 인스턴스의 기본 평가 간격의 배수여야 합니다.
- **`spec.expressions`:** 필수입니다. `refId`(예: `A`, `B`, `C`)를 키로 하는 쿼리 및 표현식 노드의 맵입니다. 정확히 하나의 표현식에 `"source": true`를 설정하여 경보 조건을 표시해야 합니다. 서버 측 표현식 노드(`__expr__`)에서는 `datasourceUID`를 생략합니다.
- **`spec.noDataState`:** 필수입니다. 평가가 데이터를 반환하지 않을 때의 상태입니다. `NoData`, `Ok`, `Alerting` 또는 `KeepLast`입니다.
- **`spec.execErrState`:** 필수입니다. 평가가 오류로 실패할 때의 상태입니다. `Error`, `Ok`, `Alerting` 또는 `KeepLast`입니다.
- **`spec.for`:** 선택 사항입니다. 규칙이 발생 상태로 전환되기 전의 대기 기간입니다. 예: `5m`.
- **`spec.keepFiringFor`:** 선택 사항입니다. 조건이 해소된 후 발생 상태를 유지하는 기간입니다. 예: `2m`.
- **`spec.paused`:** 선택 사항입니다. 평가를 일시 중지하려면 `true`로 설정합니다.
- **`spec.labels` 및 `spec.annotations`:** 발생한 경보 인스턴스에 첨부되는 키-값 템플릿 문자열의 선택적 맵입니다.
- **`spec.panelRef`:** `dashboardUID`와 `panelID`를 사용하는, 대시보드 패널에 대한 선택적 링크입니다.
- **`spec.notificationSettings`:** 선택적 라우팅 설정입니다. 생략하면 경보는 기본 알림 정책 트리를 사용합니다. 설정하는 경우 `v1beta1`에서는 `type`이 필수입니다.
    - **`SimplifiedRouting`:** 수신 지점(`receiver`)으로 직접 라우팅하며, 선택적으로 `groupBy`, `groupWait`, `groupInterval`, `repeatInterval`, `muteTimeIntervals`, `activeTimeIntervals`를 사용합니다.
    - **`NamedRoutingTree`:** 이름이 지정된 알림 정책 트리(`routingTree`)로 라우팅합니다.
- **`status`:** Grafana가 보고하는 읽기 전용 런타임 상태입니다. `health`(`Unknown`, `OK`, `Paused`, `Error`, `NoData`), `state`(`Inactive`, `Healthy`, `Firing`, `Pending`, `Recovering`), `stateReason`, `lastEvaluationTime`, `evaluationDuration`, `lastError`, 그리고 `totals`의 상태별 인스턴스 수가 포함됩니다.

### 엔드포인트

다음 표에는 `AlertRule` 리소스의 주요 엔드포인트가 나열되어 있습니다. `PATCH`, 컬렉션 `DELETE`, `POST /alertrules/search`, `/status` 하위 리소스 엔드포인트는 [Swagger](https://play.grafana.org/swagger?api=rules.alerting.grafana.app-v1beta1)를 참고하세요.

**기본 경로:** `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/`

`{namespace}`를 사용 중인 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용해야 하는지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | --------------------------------------------- | ------------------- |
| GET | [경보 규칙 나열하기](#list-alert-rules) | `alertrules` |
| GET | [경보 규칙 가져오기](#get-an-alert-rule) | `alertrules/{name}` |
| POST | [경보 규칙 만들기](#create-an-alert-rule) | `alertrules` |
| PUT | [경보 규칙 업데이트하기](#update-an-alert-rule) | `alertrules/{name}` |
| DELETE | [경보 규칙 삭제하기](#delete-an-alert-rule) | `alertrules/{name}` |

#### 경보 규칙 나열하기

`GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules`

네임스페이스의 `AlertRule` 리소스를 나열합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

**쿼리 매개변수**:

- **`limit`**(선택 사항): 페이지당 반환할 경보 규칙의 최대 수입니다.
- **`continue`**(선택 사항): 다음 페이지를 가져오기 위한, 이전 응답의 `metadata.continue` 토큰입니다.
- **`labelSelector`**(선택 사항): 폴더(`grafana.app/folder=<FOLDER_UID>`) 또는 규칙 그룹(`grafana.com/group=<GROUP_NAME>`)으로 필터링합니다.
- **`fieldSelector`**(선택 사항): 선택 가능한 `spec` 필드로 필터링합니다([세부 정보](#details) 참고).

##### 요청 예

다음 예제는 특정 폴더의 경보 규칙을 나열합니다.

```http
GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/alertrules?labelSelector=grafana.app/folder=<FOLDER_UID> HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `items`에 일치하는 `AlertRule` 항목이 들어 있는 `AlertRuleList` 객체와 함께 `200 OK`를 반환합니다.

#### 경보 규칙 가져오기

`GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules/{name}`

런타임 `status`를 포함하여 `metadata.name`으로 `AlertRule` 리소스를 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 경보 규칙의 `metadata.name`(규칙 UID)입니다.

##### 요청 예

다음 예제는 경보 규칙을 가져옵니다.

```http
GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/alertrules/high-cpu-usage HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 [경보 규칙 만들기](#create-an-alert-rule)에 나온 `AlertRule` 객체와 함께 `200 OK`를 반환합니다.

#### 경보 규칙 만들기

`POST /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules`

`metadata.annotations["grafana.app/folder"]`로 지정한 폴더에 `AlertRule` 리소스를 만듭니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

다음 예제는 Prometheus 데이터 소스를 쿼리하고 알림을 수신 지점으로 직접 라우팅하는 경보 규칙을 만듭니다.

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
      "grafana.app/folder": "<FOLDER_UID>"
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
      "receiver": "oncall-slack"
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

`<SERVICE_ACCOUNT_TOKEN>`, `<FOLDER_UID>`, `<DATASOURCE_UID>`를 Grafana 인스턴스의 값으로 바꿉니다.

##### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "kind": "AlertRule",
  "apiVersion": "rules.alerting.grafana.app/v1beta1",
  "metadata": {
    "name": "high-cpu-usage",
    "namespace": "default",
    "uid": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "resourceVersion": "1",
    "labels": {
      "grafana.app/folder": "<FOLDER_UID>"
    },
    "annotations": {
      "grafana.app/folder": "<FOLDER_UID>",
      "grafana.app/updatedBy": "service-account:cef2t2rfm73lsb",
      "grafana.app/updatedTimestamp": "2026-11-12T09:00:00Z"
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
      "receiver": "oncall-slack"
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
  },
  "status": {}
}
```

#### 경보 규칙 업데이트하기

`PUT /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules/{name}`

기존 `AlertRule` 리소스를 교체합니다. 동시 업데이트가 서로를 덮어쓰지 않도록 먼저 현재 리소스를 가져온 다음 그 `metadata.resourceVersion`을 `PUT` 본문에 전달하세요. 부분 업데이트의 경우에는 대신 같은 경로로 `PATCH` 요청을 보내세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 경보 규칙의 `metadata.name`입니다.

##### 요청 예

다음 예제는 경보 규칙의 제목과 대기 기간을 업데이트합니다.

```http
PUT /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/alertrules/high-cpu-usage HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "rules.alerting.grafana.app/v1beta1",
  "kind": "AlertRule",
  "metadata": {
    "name": "high-cpu-usage",
    "resourceVersion": "1",
    "annotations": {
      "grafana.app/folder": "<FOLDER_UID>"
    }
  },
  "spec": {
    "title": "High CPU usage (sustained)",
    "trigger": {
      "interval": "1m"
    },
    "for": "10m",
    "noDataState": "NoData",
    "execErrState": "Error",
    "notificationSettings": {
      "type": "SimplifiedRouting",
      "receiver": "oncall-slack"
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

##### 응답 예

응답은 업데이트된 `AlertRule` 리소스 및 증가한 `metadata.resourceVersion`과 함께 `200 OK`를 반환합니다.

#### 경보 규칙 삭제하기

`DELETE /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules/{name}`

지정한 `metadata.name`의 `AlertRule` 리소스를 삭제합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 경보 규칙의 `metadata.name`입니다.

##### 요청 예

다음 예제는 경보 규칙을 삭제합니다.

```http
DELETE /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/alertrules/high-cpu-usage HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 삭제된 `AlertRule` 객체(통합 스토리지에서 제공되는 경우 `Status` 객체)와 함께 `200 OK`를 반환합니다.

### 세부 정보

- **선택 가능한 필드:** `GET /alertrules`에서 `fieldSelector`는 `spec.title`, `spec.paused`, `spec.panelRef.dashboardUID`, `spec.panelRef.panelID`, `spec.notificationSettings.type`, `spec.notificationSettings.receiver`, `spec.notificationSettings.routingTree`를 지원합니다.
- **기록 및 휴지통 모드:** 경보 규칙의 버전 기록을 나열하려면 `labelSelector=grafana.app/get-history=true`를 `fieldSelector=metadata.name=<RULE_UID>`와 함께 전달하고, 휴지통에 있는 삭제된 경보 규칙을 나열하려면 `labelSelector=grafana.app/get-trash=true`를 전달합니다.
- **시퀀스 소속:** 경보 규칙이 `RuleSequence`에 속해 있으면, 삭제하거나 다른 폴더로 옮기기 전에 시퀀스에서 제거하세요.

## 기록 규칙

`RecordingRule` 리소스(`recordingrules`)는 고정된 간격으로 메트릭 표현식을 평가하고, 결과 시계열을 Prometheus 호환 대상 데이터 소스에 기록합니다.

### 스키마

`RecordingRule` 리소스는 `AlertRule`과 같은 폴더 및 출처 어노테이션을 사용하며, `spec`과 `status`에는 다음 필드가 있습니다.

- **`spec.title`:** 필수입니다. 기록 규칙의 표시 제목입니다.
- **`spec.metric`:** 필수입니다. 기록할 유효한 Prometheus 메트릭 이름이며 `^[a-zA-Z_:][a-zA-Z0-9_:]*$`와 일치해야 합니다.
- **`spec.targetDatasourceUID`:** 필수입니다. Grafana가 기록된 샘플을 쓰는 Prometheus 호환 데이터 소스의 UID입니다.
- **`spec.trigger.interval`:** 필수입니다. 평가 간격을 `1m` 같은 Prometheus 기간 문자열로 지정합니다.
- **`spec.expressions`:** 필수입니다. `refId`를 키로 하는 쿼리 및 표현식 노드의 맵이며, `"source": true`가 기록할 표현식을 표시합니다.
- **`spec.paused`:** 선택 사항입니다. 평가를 일시 중지하려면 `true`로 설정합니다.
- **`spec.labels`:** 기록된 메트릭 시계열에 추가되는 레이블의 선택적 맵입니다.
- **`status`:** 읽기 전용 런타임 상태이며 `health`(`Unknown`, `Recording`, `Paused`, `Error`, `NoData`), `lastEvaluationTime`, `evaluationDuration`, `lastError`를 보고합니다.

### 엔드포인트

다음 표에는 `RecordingRule` 리소스의 주요 엔드포인트가 나열되어 있습니다. `PATCH`, 컬렉션 `DELETE`, `POST /recordingrules/search`, `/status` 하위 리소스 엔드포인트는 [Swagger](https://play.grafana.org/swagger?api=rules.alerting.grafana.app-v1beta1)를 참고하세요.

**기본 경로:** `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/`

| 메서드 | 요약 | 경로 |
| ------ | --------------------------------------------------- | ----------------------- |
| GET | [기록 규칙 나열하기](#list-recording-rules) | `recordingrules` |
| GET | [기록 규칙 가져오기](#get-a-recording-rule) | `recordingrules/{name}` |
| POST | [기록 규칙 만들기](#create-a-recording-rule) | `recordingrules` |
| PUT | [기록 규칙 업데이트하기](#update-a-recording-rule) | `recordingrules/{name}` |
| DELETE | [기록 규칙 삭제하기](#delete-a-recording-rule) | `recordingrules/{name}` |

#### 기록 규칙 나열하기

`GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules`

네임스페이스의 `RecordingRule` 리소스를 나열합니다. `limit`, `continue`, `labelSelector`, `fieldSelector`를 지원합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

다음 예제는 폴더의 기록 규칙을 나열합니다.

```http
GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/recordingrules?labelSelector=grafana.app/folder=<FOLDER_UID> HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `items`에 일치하는 `RecordingRule` 항목이 들어 있는 `RecordingRuleList` 객체와 함께 `200 OK`를 반환합니다.

#### 기록 규칙 가져오기

`GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules/{name}`

런타임 `status`를 포함하여 `metadata.name`으로 `RecordingRule` 리소스를 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 기록 규칙의 `metadata.name`(규칙 UID)입니다.

##### 요청 예

다음 예제는 기록 규칙을 가져옵니다.

```http
GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/recordingrules/service-request-rate HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `RecordingRule` 리소스와 함께 `200 OK`를 반환합니다.

#### 기록 규칙 만들기

`POST /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules`

`metadata.annotations["grafana.app/folder"]`로 지정한 폴더에 `RecordingRule` 리소스를 만듭니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

다음 예제는 서비스별 요청률을 1분마다 기록하는 기록 규칙을 만듭니다.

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
      "grafana.app/folder": "<FOLDER_UID>"
    }
  },
  "spec": {
    "title": "Service request rate",
    "metric": "job:http_requests_total:rate5m",
    "targetDatasourceUID": "<TARGET_DATASOURCE_UID>",
    "trigger": {
      "interval": "1m"
    },
    "labels": {
      "env": "production"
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

`<SERVICE_ACCOUNT_TOKEN>`, `<FOLDER_UID>`, `<SOURCE_DATASOURCE_UID>`, `<TARGET_DATASOURCE_UID>`를 Grafana 인스턴스의 값으로 바꿉니다.

##### 응답 예

성공하면 Grafana는 생성된 `RecordingRule` 객체와 함께 `201 Created`를 반환합니다.

#### 기록 규칙 업데이트하기

`PUT /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules/{name}`

기존 `RecordingRule` 리소스를 교체합니다. 마지막으로 읽은 최신 버전의 `metadata.resourceVersion`을 포함하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 기록 규칙의 `metadata.name`입니다.

##### 요청 예

다음 예제는 기록 규칙의 평가 간격을 업데이트합니다.

```http
PUT /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/recordingrules/service-request-rate HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "rules.alerting.grafana.app/v1beta1",
  "kind": "RecordingRule",
  "metadata": {
    "name": "service-request-rate",
    "resourceVersion": "1",
    "annotations": {
      "grafana.app/folder": "<FOLDER_UID>"
    }
  },
  "spec": {
    "title": "Service request rate",
    "metric": "job:http_requests_total:rate5m",
    "targetDatasourceUID": "<TARGET_DATASOURCE_UID>",
    "trigger": {
      "interval": "2m"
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

##### 응답 예

응답은 업데이트된 `RecordingRule` 객체 및 증가한 `metadata.resourceVersion`과 함께 `200 OK`를 반환합니다.

#### 기록 규칙 삭제하기

`DELETE /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules/{name}`

`metadata.name`으로 `RecordingRule` 리소스를 삭제합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 기록 규칙의 `metadata.name`입니다.

##### 요청 예

다음 예제는 기록 규칙을 삭제합니다.

```http
DELETE /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/recordingrules/service-request-rate HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 삭제된 `RecordingRule` 객체(통합 스토리지에서 제공되는 경우 `Status` 객체)와 함께 `200 OK`를 반환합니다.

### 세부 정보

- **선택 가능한 필드:** `GET /recordingrules`에서 `fieldSelector`는 `spec.title`, `spec.paused`, `spec.metric`, `spec.targetDatasourceUID`를 지원합니다. `labelSelector`는 `grafana.app/folder`와 `grafana.com/group`을 지원하며, `grafana.app/get-history=true`(`fieldSelector=metadata.name=<RULE_UID>`와 함께 사용)와 `grafana.app/get-trash=true`도 지원합니다.
- **시퀀스 소속:** 기록 규칙을 삭제하거나 다른 폴더로 옮기기 전에 모든 `RuleSequence`에서 제거하세요.

## 규칙 시퀀스

!!! note

    규칙 시퀀스는 [공개 프리뷰](https://grafana.com/docs/release-life-cycle/#public-preview) 상태입니다. 평가 동작과 제약 사항은 [규칙 시퀀스 설정하기](../../../alerting/alerting-rules/rule-sequences.md)를 참고하세요.

`RuleSequence` 리소스(`rulesequences`)는 기존 Grafana 관리형 기록 규칙과 선택적인 경보 규칙을 공유 평가 간격으로 정의된 순서에 따라 평가합니다.

### 스키마

`RuleSequence` 리소스에는 `metadata.annotations["grafana.app/folder"]`가 필요하며, `spec`에는 다음 필드가 있습니다.

- **`spec.trigger.interval`:** 필수입니다. 시퀀스에 있는 모든 규칙의 공유 평가 간격이며, 규칙이 시퀀스에 속해 있는 동안 각 규칙의 개별 간격을 재정의합니다.
- **`spec.recordingRules`:** 같은 폴더에 있는 `RecordingRule` 리소스를 참조하는 `{ "name": "<RULE_UID>" }`의, 비어 있지 않은 순서 있는 필수 배열입니다.
- **`spec.alertRules`:** 같은 폴더에 있는 `AlertRule` 리소스를 참조하는 `{ "name": "<RULE_UID>" }`의 순서 있는 선택적 배열이며, `recordingRules` 다음에 평가됩니다(`v0alpha1`에서는 이름이 `spec.alertingRules`입니다).

### 엔드포인트

다음 표에는 `RuleSequence` 리소스의 주요 엔드포인트가 나열되어 있습니다. `PATCH`, 컬렉션 `DELETE`, `POST /rulesequences/search`, `/status` 하위 리소스 엔드포인트는 [Swagger](https://play.grafana.org/swagger?api=rules.alerting.grafana.app-v1beta1)를 참고하세요.

**기본 경로:** `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/`

| 메서드 | 요약 | 경로 |
| ------ | ------------------------------------------------- | ---------------------- |
| GET | [규칙 시퀀스 나열하기](#list-rule-sequences) | `rulesequences` |
| GET | [규칙 시퀀스 가져오기](#get-a-rule-sequence) | `rulesequences/{name}` |
| POST | [규칙 시퀀스 만들기](#create-a-rule-sequence) | `rulesequences` |
| PUT | [규칙 시퀀스 업데이트하기](#update-a-rule-sequence) | `rulesequences/{name}` |
| DELETE | [규칙 시퀀스 삭제하기](#delete-a-rule-sequence) | `rulesequences/{name}` |

#### 규칙 시퀀스 나열하기

`GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/rulesequences`

네임스페이스의 `RuleSequence` 리소스를 나열합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

다음 예제는 네임스페이스의 규칙 시퀀스를 나열합니다.

```http
GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/rulesequences HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `items`에 `RuleSequence` 항목이 들어 있는 `RuleSequenceList` 객체와 함께 `200 OK`를 반환합니다.

#### 규칙 시퀀스 가져오기

`GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/rulesequences/{name}`

`metadata.name`으로 `RuleSequence` 리소스를 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 규칙 시퀀스의 `metadata.name`입니다.

##### 요청 예

다음 예제는 규칙 시퀀스를 가져옵니다.

```http
GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/rulesequences/request-error-sequence HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `RuleSequence` 객체와 함께 `200 OK`를 반환합니다.

#### 규칙 시퀀스 만들기

`POST /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/rulesequences`

`metadata.annotations["grafana.app/folder"]`로 지정한 폴더에 `RuleSequence` 리소스를 만듭니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

다음 예제는 두 개의 기록 규칙과 그 뒤를 잇는 경보 규칙을 1분마다 평가하는 규칙 시퀀스를 `v1beta1`에서 만듭니다.

```http
POST /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/rulesequences HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "rules.alerting.grafana.app/v1beta1",
  "kind": "RuleSequence",
  "metadata": {
    "name": "request-error-sequence",
    "annotations": {
      "grafana.app/folder": "<FOLDER_UID>"
    }
  },
  "spec": {
    "trigger": {
      "interval": "1m"
    },
    "recordingRules": [
      { "name": "<REQUEST_RATE_RULE_UID>" },
      { "name": "<ERROR_RATIO_RULE_UID>" }
    ],
    "alertRules": [
      { "name": "<ALERT_RULE_UID>" }
    ]
  }
}
```

`<FOLDER_UID>`를 공유 폴더 UID로 바꾸고, `<REQUEST_RATE_RULE_UID>`, `<ERROR_RATIO_RULE_UID>`, `<ALERT_RULE_UID>`를 각 규칙의 `metadata.name`으로 바꿉니다.

##### 응답 예

성공하면 Grafana는 생성된 `RuleSequence` 객체와 함께 `201 Created`를 반환합니다.

#### 규칙 시퀀스 업데이트하기

`PUT /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/rulesequences/{name}`

`RuleSequence` 리소스의 평가 순서, 소속 규칙 또는 간격을 업데이트합니다. 마지막으로 읽은 최신 버전의 `metadata.resourceVersion`을 포함하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 규칙 시퀀스의 `metadata.name`입니다.

##### 요청 예

다음 예제는 규칙 시퀀스의 공유 평가 간격을 업데이트합니다.

```http
PUT /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/rulesequences/request-error-sequence HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "rules.alerting.grafana.app/v1beta1",
  "kind": "RuleSequence",
  "metadata": {
    "name": "request-error-sequence",
    "resourceVersion": "1",
    "annotations": {
      "grafana.app/folder": "<FOLDER_UID>"
    }
  },
  "spec": {
    "trigger": {
      "interval": "2m"
    },
    "recordingRules": [
      { "name": "<REQUEST_RATE_RULE_UID>" },
      { "name": "<ERROR_RATIO_RULE_UID>" }
    ],
    "alertRules": [
      { "name": "<ALERT_RULE_UID>" }
    ]
  }
}
```

##### 응답 예

응답은 업데이트된 `RuleSequence` 객체 및 증가한 `metadata.resourceVersion`과 함께 `200 OK`를 반환합니다.

#### 규칙 시퀀스 삭제하기

`DELETE /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/rulesequences/{name}`

참조하는 규칙은 삭제하지 않고 `RuleSequence` 리소스를 삭제합니다. 제거된 규칙은 저장되어 있는 자체 평가 간격으로 돌아갑니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 규칙 시퀀스의 `metadata.name`입니다.

##### 요청 예

다음 예제는 규칙 시퀀스를 삭제합니다.

```http
DELETE /apis/rules.alerting.grafana.app/v1beta1/namespaces/default/rulesequences/request-error-sequence HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 삭제를 확인하는 `Status` 객체와 함께 `200 OK`를 반환합니다.

### 세부 정보

- **같은 폴더 요구 사항:** 참조하는 모든 기록 규칙과 경보 규칙은 `RuleSequence`와 같은 폴더에 이미 있어야 합니다.
- **단일 시퀀스 소속:** 각 규칙은 최대 하나의 `RuleSequence`에 속할 수 있으며, `spec.trigger.interval`은 인스턴스의 기본 평가 간격의 정수배여야 합니다.

## 상태 코드

다음 절에는 이 페이지의 엔드포인트가 반환하는 상태 코드가 리소스별로 나열되어 있습니다.

### 경보 규칙

경보 규칙 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `200` | 정상. | [나열](#list-alert-rules), [가져오기](#get-an-alert-rule), [업데이트](#update-an-alert-rule), [삭제](#delete-an-alert-rule) |
| `201` | 생성됨. | [만들기](#create-an-alert-rule) |
| `400` | 잘못된 요청(유효하지 않은 선택자). | [나열](#list-alert-rules) |
| `400` | 잘못된 요청(유효하지 않은 JSON이거나, UID가 유효하지 않은 경우처럼 경보 규칙 서비스가 규칙을 거부함). | [만들기](#create-an-alert-rule), [업데이트](#update-an-alert-rule) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | [나열](#list-alert-rules), [가져오기](#get-an-alert-rule), [삭제](#delete-an-alert-rule) |
| `403` | 접근 거부됨 또는 규칙의 유효성 검사 실패(예: 폴더가 누락되었거나 존재하지 않는 경우, 기간이나 표현식이 유효하지 않은 경우, 규칙이 `RuleSequence`에 있는데 다른 폴더로 옮기는 경우). | [업데이트](#update-an-alert-rule) |
| `403` | 접근 거부됨(RBAC 권한 누락 또는 경보 규칙 할당량 도달) 또는 규칙의 유효성 검사 실패(예: 폴더가 누락되었거나 존재하지 않는 경우, 기간이나 표현식이 유효하지 않은 경우). | [만들기](#create-an-alert-rule) |
| `403` | 경보 규칙이 아직 `RuleSequence`에서 참조되고 있습니다. | [삭제](#delete-an-alert-rule) |
| `404` | 경보 규칙을 찾을 수 없음. | [가져오기](#get-an-alert-rule), [업데이트](#update-an-alert-rule), [삭제](#delete-an-alert-rule) |
| `409` | 충돌(같은 `metadata.name`을 가진 경보 규칙이 이미 있음). | [만들기](#create-an-alert-rule) |
| `409` | Grafana가 경보 규칙에 통합 스토리지를 사용하는 경우 충돌(`metadata.resourceVersion`이 저장된 버전과 일치하지 않음). 레거시 스토리지는 `metadata.resourceVersion`을 무시합니다. | [업데이트](#update-an-alert-rule) |
| `409` | 충돌(경보 규칙이 파일 프로비저닝 같은 다른 출처로 관리됨). | [업데이트](#update-an-alert-rule), [삭제](#delete-an-alert-rule) |
| `422` | 스키마 유효성 검사 오류(예: `notificationSettings.type` 누락). | [만들기](#create-an-alert-rule) |
| `422` | 스키마 유효성 검사 오류. | [업데이트](#update-an-alert-rule) |

### 기록 규칙

기록 규칙 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `200` | 정상. | [나열](#list-recording-rules), [가져오기](#get-a-recording-rule), [업데이트](#update-a-recording-rule), [삭제](#delete-a-recording-rule) |
| `201` | 생성됨. | [만들기](#create-a-recording-rule) |
| `400` | 잘못된 요청(유효하지 않은 선택자). | [나열](#list-recording-rules) |
| `400` | 잘못된 요청(유효하지 않은 JSON이거나, 레거시 스토리지 모드에서 `metadata.generateName` 또는 그룹 레이블이 설정됨). | [만들기](#create-a-recording-rule) |
| `400` | 잘못된 요청(유효하지 않은 JSON). | [업데이트](#update-a-recording-rule) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | [나열](#list-recording-rules), [가져오기](#get-a-recording-rule), [삭제](#delete-a-recording-rule) |
| `403` | 접근 거부됨 또는 규칙의 유효성 검사 실패(예: 폴더가 누락되었거나 존재하지 않는 경우, 메트릭이나 기간이 유효하지 않은 경우, 규칙이 `RuleSequence`에 있는데 다른 폴더로 옮기는 경우). | [만들기](#create-a-recording-rule), [업데이트](#update-a-recording-rule) |
| `403` | 기록 규칙이 아직 `RuleSequence`에서 참조되고 있습니다. | [삭제](#delete-a-recording-rule) |
| `404` | 기록 규칙을 찾을 수 없음. | [가져오기](#get-a-recording-rule), [업데이트](#update-a-recording-rule), [삭제](#delete-a-recording-rule) |
| `409` | 충돌(같은 `metadata.name`을 가진 기록 규칙이 이미 있음). | [만들기](#create-a-recording-rule) |
| `409` | Grafana가 기록 규칙에 통합 스토리지를 사용하는 경우 충돌(`metadata.resourceVersion`이 저장된 버전과 일치하지 않음). 레거시 스토리지는 `metadata.resourceVersion`을 무시합니다. | [업데이트](#update-a-recording-rule) |
| `409` | 충돌(기록 규칙이 파일 프로비저닝 같은 다른 출처로 관리됨). | [업데이트](#update-a-recording-rule), [삭제](#delete-a-recording-rule) |
| `422` | 스키마 유효성 검사 오류(예: 메트릭 이름이 필요한 패턴과 일치하지 않음). | [만들기](#create-a-recording-rule), [업데이트](#update-a-recording-rule) |

### 규칙 시퀀스

규칙 시퀀스 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `200` | 정상. | [나열](#list-rule-sequences), [가져오기](#get-a-rule-sequence), [업데이트](#update-a-rule-sequence), [삭제](#delete-a-rule-sequence) |
| `201` | 생성됨. | [만들기](#create-a-rule-sequence) |
| `400` | 잘못된 요청(유효하지 않은 JSON). | [만들기](#create-a-rule-sequence), [업데이트](#update-a-rule-sequence) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | 모든 엔드포인트 |
| `403` | 규칙 시퀀스의 유효성 검사 실패(예: 폴더가 누락되었거나 존재하지 않는 경우, 참조하는 규칙이 없거나, 다른 폴더에 있거나, 이미 다른 시퀀스에 있는 경우). | [만들기](#create-a-rule-sequence), [업데이트](#update-a-rule-sequence) |
| `404` | 규칙 시퀀스를 찾을 수 없음. | [가져오기](#get-a-rule-sequence), [업데이트](#update-a-rule-sequence), [삭제](#delete-a-rule-sequence) |
| `409` | 충돌(같은 `metadata.name`을 가진 규칙 시퀀스가 이미 있음). | [만들기](#create-a-rule-sequence) |
| `409` | 충돌(`metadata.resourceVersion`이 저장된 버전과 일치하지 않음). | [업데이트](#update-a-rule-sequence) |
| `422` | 스키마 유효성 검사 오류(예: 규칙 참조 이름이 필요한 패턴과 일치하지 않음). | [만들기](#create-a-rule-sequence), [업데이트](#update-a-rule-sequence) |

## 레거시 경보 프로비저닝 API에서 마이그레이션하기

이 API는 [경보 알림 HTTP API](alert-notifications.md)와 함께 레거시 [경보 프로비저닝 HTTP API](api-legacy/alerting_provisioning.md)를 일부 대체합니다. 구체적으로 이 API는 경보 규칙과 규칙 그룹의 CRUD 엔드포인트를 대체하며, 알림 엔드포인트는 `notifications.alerting.grafana.app/v1beta1`로 옮겨집니다.

다음 표는 레거시 경보 규칙 엔드포인트가 `rules.alerting.grafana.app/v1beta1`에 어떻게 대응하는지 보여 줍니다.

| 레거시 엔드포인트 | 새 엔드포인트 |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/provisioning/alert-rules` | `GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules` 및 `GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules` |
| `GET /api/v1/provisioning/alert-rules/:uid` | `GET /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules/{name}` 또는 `.../recordingrules/{name}` |
| `POST /api/v1/provisioning/alert-rules` | `POST /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules` 또는 `.../recordingrules` |
| `PUT /api/v1/provisioning/alert-rules/:uid` | `PUT /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules/{name}` 또는 `.../recordingrules/{name}` |
| `DELETE /api/v1/provisioning/alert-rules/:uid` | `DELETE /apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules/{name}` 또는 `.../recordingrules/{name}` |
| `GET /api/v1/provisioning/folder/:folderUid/rule-groups/:group` | `labelSelector=grafana.app/folder=<FOLDER_UID>,grafana.com/group=<GROUP>`을 사용하는 `GET .../alertrules` 또는 `.../recordingrules` |
| `PUT /api/v1/provisioning/folder/:folderUid/rule-groups/:group` | 개별 `AlertRule` 및 `RecordingRule` 리소스를 관리합니다. 순서 있는 평가에는 `RuleSequence`를 사용합니다. |
| `DELETE /api/v1/provisioning/folder/:folderUid/rule-groups/:group` | 개별 `AlertRule` 및 `RecordingRule` 리소스를 삭제합니다. |
| `GET /api/v1/provisioning/alert-rules*/export` 및 `.../rule-groups/:group/export` | 이 API에는 대응하는 것이 없습니다. 파일 프로비저닝 내보내기는 레거시 API에 남아 있습니다. |

마이그레이션할 때 다음 차이점을 고려하세요.

- **분리된 리소스 종류:** 레거시 API는 경보 규칙과 기록 규칙 모두에 하나의 `ProvisionedAlertRule` 페이로드를 사용합니다(`record`의 설정 여부로 구분). 새 API는 이를 `AlertRule`(`alertrules`)과 `RecordingRule`(`recordingrules`)로 분리하며, 각각 검증되는 자체 스키마가 있습니다.
- **규칙당 하나의 리소스:** 평가 간격이나 소속 규칙을 변경하려고 전체 규칙 그룹을 `PUT`할 필요가 더 이상 없습니다. 각 규칙은 자체 `spec.trigger.interval`을 설정하며, 규칙 간의 순서 있는 평가에는 `RuleSequence`를 사용합니다.
- **메타데이터 위치:** `uid`는 `metadata.name`으로, `folderUID`는 `metadata.annotations["grafana.app/folder"]`로 옮겨지며, 낙관적 동시성은 `metadata.resourceVersion`을 사용합니다.
- **표현식 맵:** 레거시 `data` 배열과 최상위 `condition` 문자열은 `refId`를 키로 하는 맵인 `spec.expressions`가 됩니다. 여기서 경보 조건 또는 기록되는 쿼리는 `"source": true`를 설정하고, `relativeTimeRange`는 정수 초 대신 기간 문자열(예: `"from": "5m", "to": "0s"`)을 사용합니다.
- **출처:** `X-Disable-Provenance` 요청 헤더를 보내는 대신, `metadata.annotations["grafana.com/provenance"]`를 `"api"`로 설정하여 UI에서 규칙을 편집하지 못하게 잠그거나, 어노테이션을 생략하여 UI 편집을 허용하세요.
- **알림 엔드포인트:** 수신 지점, 알림 정책, 템플릿, 음소거 시간은 [경보 알림 HTTP API](alert-notifications.md)를 통해 관리합니다.

## 관련 자료

다음 리소스를 활용하여 Grafana Alerting API 작업을 이어 가세요.

- **경보 알림 HTTP API:** [경보 알림 HTTP API](alert-notifications.md)를 참고하세요.
- **경보 보강 HTTP API:** [경보 보강 HTTP API](alert-enrichment.md)를 참고하세요.
- **규칙 시퀀스:** [규칙 시퀀스 설정하기](../../../alerting/alerting-rules/rule-sequences.md)를 참고하세요.
- **API 구조:** [Grafana의 API 구조](apis.md)를 참고하세요.
