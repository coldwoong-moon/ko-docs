<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/alerting_provisioning/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 프로비저닝 HTTP API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

!!! note

    이 API는 두 개의 새 HTTP API로 일부 대체되었습니다.

    - **[경보 규칙 HTTP API](../alert-rules.md):** 경보 규칙과 규칙 그룹 엔드포인트를 대체합니다. 두 API가 어떻게 대응하는지 알아보려면 [레거시 경보 프로비저닝 API에서 마이그레이션하기](../alert-rules.md#migrate-from-the-legacy-alerting-provisioning-api)를 참고하세요.
    - **[경보 알림 HTTP API](../alert-notifications.md):** 수신 지점, 알림 정책, 알림 템플릿 그룹, 음소거 시간 엔드포인트를 대체합니다. 두 API가 어떻게 대응하는지 알아보려면 [레거시 경보 프로비저닝 API에서 마이그레이션하기](../alert-notifications.md#migrate-from-the-legacy-alerting-provisioning-api)를 참고하세요.

    파일 프로비저닝용 `export` 엔드포인트와 수신자 권한 엔드포인트는 아직 새 API에 대응하는 것이 없으며 여기에서 계속 사용할 수 있습니다.

경보 프로비저닝 HTTP API를 사용하여 Grafana 관리형 경보와 관련된 리소스를 만들고, 수정하고, 삭제할 수 있습니다. 이 API는 [Grafana Terraform provider](https://registry.terraform.io/providers/grafana/grafana/latest/docs)에서 사용하는 API입니다.

> Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한을 추가해야 합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

!!! warning

    이 API는 [경보 규칙 HTTP API](../alert-rules.md)(경보 규칙, 기록 규칙, 규칙 그룹)와 [경보 알림 HTTP API](../alert-notifications.md)(스테이징된 Alertmanager 설정을 포함한 수신 지점, 알림 정책, 알림 템플릿 그룹, 음소거 시간)로 일부 대체되었습니다. 해당 레거시 엔드포인트는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 파일 프로비저닝용 `export` 엔드포인트와 수신자 권한 엔드포인트는 이 API에 남아 있습니다.

## Grafana 관리형 엔드포인트

!!! note

    경보 프로비저닝 HTTP API의 엔드포인트는 `export` 엔드포인트가 반환하는 형식과 다른 JSON 형식을 사용합니다.

    `export` 엔드포인트를 사용하면 [파일을 통한 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md)에 적합한 JSON 형식으로 경보 리소스를 내보낼 수 있습니다. 하지만 이 형식은 HTTP API를 통해 리소스를 업데이트하는 데 사용할 수 없습니다.

### 경보 규칙

다음 엔드포인트는 경보 규칙과 기록 규칙을 모두 관리하는 데 사용할 수 있습니다. 기록 규칙을 만들려면 요청에 `condition` 필드 대신 `record` 블록을 포함하세요.

| 메서드 | URI | 이름 | 요약 |
| ------ | ---------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------- |
| DELETE | /api/v1/provisioning/alert-rules/:uid | [route delete alert rule](#route-delete-alert-rule) | UID로 특정 경보 규칙을 삭제합니다. |
| GET | /api/v1/provisioning/alert-rules/:uid | [route get alert rule](#route-get-alert-rule) | UID로 특정 경보 규칙을 가져옵니다. |
| POST | /api/v1/provisioning/alert-rules | [route post alert rule](#route-post-alert-rule) | 새 경보 규칙을 만듭니다. |
| PUT | /api/v1/provisioning/alert-rules/:uid | [route put alert rule](#route-put-alert-rule) | 기존 경보 규칙을 업데이트합니다. |
| GET | /api/v1/provisioning/alert-rules/:uid/export | [route get alert rule export](#route-get-alert-rule-export) | 경보 규칙을 프로비저닝 파일 형식으로 내보냅니다. |
| DELETE | /api/v1/provisioning/folder/:folderUid/rule-groups/:group | [route delete alert rule group](#route-delete-alert-rule-group) | 규칙 그룹을 삭제합니다. |
| GET | /api/v1/provisioning/folder/:folderUid/rule-groups/:group | [route get alert rule group](#route-get-alert-rule-group) | 규칙 그룹을 가져옵니다. |
| PUT | /api/v1/provisioning/folder/:folderUid/rule-groups/:group | [route put alert rule group](#route-put-alert-rule-group) | 규칙 그룹을 만들거나 업데이트합니다. |
| GET | /api/v1/provisioning/folder/:folderUid/rule-groups/:group/export | [route get alert rule group export](#route-get-alert-rule-group-export) | 경보 규칙 그룹을 프로비저닝 파일 형식으로 내보냅니다. |
| GET | /api/v1/provisioning/alert-rules | [route get alert rules](#route-get-alert-rules) | 모든 경보 규칙을 가져옵니다. |
| GET | /api/v1/provisioning/alert-rules/export | [route get alert rules export](#route-get-alert-rules-export) | 모든 경보 규칙을 프로비저닝 파일 형식으로 내보냅니다. |

**새 경보 규칙 요청 예:**

```http
POST /api/v1/provisioning/alert-rules
Accept: application/json
Content-Type: application/json
Authorization: Bearer EXAMPLE_API_KEY

{
  "title": "TEST-API_1",
  "ruleGroup": "API",
  "folderUID": "SET_FOLDER_UID",
  "noDataState": "OK",
  "execErrState": "OK",
  "for": "5m",
  "keepFiringFor": "2m",
  "orgId": 1,
  "uid": "",
  "condition": "B",
  "annotations": {
    "summary": "test_api_1"
  },
  "labels": {
    "API": "test1"
  },
  "data": [
    {
      "refId": "A",
      "queryType": "",
      "relativeTimeRange": {
        "from": 600,
        "to": 0
      },
      "datasourceUid": "XXXXXXXXX-XXXXXXXXX-XXXXXXXXXX",
      "model": {
        "expr": "up",
        "hide": false,
        "intervalMs": 1000,
        "maxDataPoints": 43200,
        "refId": "A"
      }
    },
    {
      "refId": "B",
      "queryType": "",
      "relativeTimeRange": {
        "from": 0,
        "to": 0
      },
      "datasourceUid": "-100",
      "model": {
        "conditions": [
          {
            "evaluator": {
              "params": [6],
              "type": "gt"
            },
            "operator": {
              "type": "and"
            },
            "query": {
              "params": ["A"]
            },
            "reducer": {
              "params": [],
              "type": "last"
            },
            "type": "query"
          }
        ],
        "datasource": {
          "type": "__expr__",
          "uid": "-100"
        },
        "hide": false,
        "intervalMs": 1000,
        "maxDataPoints": 43200,
        "refId": "B",
        "type": "classic_conditions"
      }
    }
  ]
}

```

#### 응답 예:

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": 1,
  "uid": "XXXXXXXXX",
  "orgID": 1,
  "folderUID": "SET_FOLDER_UID",
  "ruleGroup": "API3",
  "title": "TEST-API_1",
  "condition": "B",
  "data": [
    {
      "refId": "A",
      "queryType": "",
      "relativeTimeRange": {
        "from": 600,
        "to": 0
      },
      "datasourceUid": "XXXXXXXXX-XXXXXXXXX-XXXXXXXXXX",
      "model": {
        "expr": "up",
        "hide": false,
        "intervalMs": 1000,
        "maxDataPoints": 43200,
        "refId": "A"
      }
    },
    {
      "refId": "B",
      "queryType": "",
      "relativeTimeRange": {
        "from": 0,
        "to": 0
      },
      "datasourceUid": "-100",
      "model": {
        "conditions": [
          {
            "evaluator": {
              "params": [
                6
              ],
              "type": "gt"
            },
            "operator": {
              "type": "and"
            },
            "query": {
              "params": [
                "A"
              ]
            },
            "reducer": {
              "params": [],
              "type": "last"
            },
            "type": "query"
          }
        ],
        "datasource": {
          "type": "__expr__",
          "uid": "-100"
        },
        "hide": false,
        "intervalMs": 1000,
        "maxDataPoints": 43200,
        "refId": "B",
        "type": "classic_conditions"
      }
    }
  ],
  "updated": "2024-08-02T13:19:32.609640048Z",
  "noDataState": "OK",
  "execErrState": "OK",
  "for": "5m",
  "keepFiringFor": "2m",
  "annotations": {
    "summary": "test_api_1"
  },
  "labels": {
    "API": "test1"
  },
  "provenance": "api",
  "isPaused": false,
  "notification_settings": null,
  "record": null
}
```

#### 기록 규칙

기록 규칙을 사용하면 자주 사용하거나 계산 비용이 큰 쿼리를 미리 계산하고 그 결과를 새 시계열 메트릭으로 저장할 수 있습니다. 같은 경보 규칙 프로비저닝 엔드포인트에서 `condition`, `noDataState`, `execErrState` 같은 경보 전용 필드 대신 `record` 필드를 포함하여 기록 규칙을 만들 수 있습니다.

**새 기록 규칙 요청 예:**

```http
POST /api/v1/provisioning/alert-rules
Accept: application/json
Content-Type: application/json
Authorization: Bearer EXAMPLE_API_KEY

{
  "title": "my_recording_rule",
  "ruleGroup": "recording_rules_group",
  "folderUID": "SET_FOLDER_UID",
  "for": "0s",
  "orgId": 1,
  "uid": "",
  "labels": {
    "team": "backend"
  },
  "data": [
    {
      "refId": "A",
      "queryType": "",
      "relativeTimeRange": {
        "from": 600,
        "to": 0
      },
      "datasourceUid": "PROMETHEUS_DATASOURCE_UID",
      "model": {
        "expr": "sum(rate(http_requests_total[5m]))",
        "intervalMs": 1000,
        "maxDataPoints": 43200,
        "refId": "A"
      }
    }
  ],
  "record": {
    "metric": "http_requests:rate5m:sum",
    "from": "A",
    "target_datasource_uid": "TARGET_PROMETHEUS_UID"
  }
}
```

**응답 예:**

```http
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": 2,
  "uid": "YYYYYYYYY",
  "orgID": 1,
  "folderUID": "SET_FOLDER_UID",
  "ruleGroup": "recording_rules_group",
  "title": "my_recording_rule",
  "for": "0s",
  "data": [
    {
      "refId": "A",
      "queryType": "",
      "relativeTimeRange": {
        "from": 600,
        "to": 0
      },
      "datasourceUid": "PROMETHEUS_DATASOURCE_UID",
      "model": {
        "expr": "sum(rate(http_requests_total[5m]))",
        "intervalMs": 1000,
        "maxDataPoints": 43200,
        "refId": "A"
      }
    }
  ],
  "updated": "2024-08-02T14:30:15.123456789Z",
  "labels": {
    "team": "backend"
  },
  "provenance": "api",
  "isPaused": false,
  "record": {
    "metric": "http_requests:rate5m:sum",
    "from": "A",
    "target_datasource_uid": "TARGET_PROMETHEUS_UID"
  }
}
```

**기록 규칙에 대한 중요 참고 사항:**

- `metric` 필드는 유효한 Prometheus 메트릭 이름이어야 하며 공백이 없어야 합니다.
- `from` 필드는 기록되는 메트릭의 소스로 사용할 쿼리 참조(refId)를 지정합니다.
- `target_datasource_uid`는 결과를 기록할 Prometheus 호환 데이터 소스를 지정합니다. 지정하지 않으면 `[recording_rules].default_datasource_uid`에 설정된 기본 데이터 소스가 사용됩니다.
- 기록 규칙은 `condition`, `noDataState`, `execErrState`, `notification_settings` 필드를 지원하지 않습니다.
- 기록 규칙에는 대기(pending) 상태가 없으므로 `for`를 `0s`로 설정하세요.

### 수신 지점

수신 지점 엔드포인트는 v1 통합만 지원합니다. `GET` 요청은 다른 버전을 사용하는 통합을 생략합니다. 이러한 통합에 대한 `PUT` 및 `DELETE` 요청은 `404 Not Found`를 반환합니다.

| 메서드 | URI | 이름 | 요약 |
| ------ | ------------------------------------------ | ----------------------------------------------------------------- | ------------------------------------------------------ |
| DELETE | /api/v1/provisioning/contact-points/:uid | [route delete contactpoints](#route-delete-contactpoints) | 수신 지점을 삭제합니다. |
| GET | /api/v1/provisioning/contact-points | [route get contactpoints](#route-get-contactpoints) | 모든 수신 지점을 가져옵니다. |
| POST | /api/v1/provisioning/contact-points | [route post contactpoints](#route-post-contactpoints) | 수신 지점을 만듭니다. |
| PUT | /api/v1/provisioning/contact-points/:uid | [route put contactpoint](#route-put-contactpoint) | 기존 수신 지점을 업데이트합니다. |
| GET | /api/v1/provisioning/contact-points/export | [route get contactpoints export](#route-get-contactpoints-export) | 모든 수신 지점을 프로비저닝 파일 형식으로 내보냅니다. |

**모든 수신 지점 요청 예:**

```http
GET /api/v1/provisioning/contact-points
Accept: application/json
Content-Type: application/json
Authorization: Bearer EXAMPLE_API_KEY
```

**응답 예:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

[
  {
    "uid": "",
    "name": "email receiver",
    "type": "email",
    "settings": {
      "addresses": "<example@example.com>"
    },
    "disableResolveMessage": false
  }
]
```

### 수신자 권한

수신자 권한 엔드포인트는 수신 지점 수신자의 접근 제어를 관리합니다. 이 엔드포인트를 사용하면 특정 수신자에 대해 사용자, 팀 또는 내장 역할에 권한을 할당할 수 있습니다.

| 메서드 | URI | 이름 | 요약 |
| ------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| POST | /api/access-control/receivers/:uid/users/:userID | [route set user receiver permission](#route-set-user-receiver-permission) | 특정 수신자에 대한 사용자의 권한을 설정합니다. |
| POST | /api/access-control/receivers/:uid/teams/:teamID | [route set team receiver permission](#route-set-team-receiver-permission) | 특정 수신자에 대한 팀의 권한을 설정합니다. |
| POST | /api/access-control/receivers/:uid/builtInRoles/:builtInRole | [route set builtin receiver permission](#route-set-builtin-receiver-permission) | 특정 수신자에 대한 내장 역할의 권한을 설정합니다. |

**사용자에게 권한을 할당하는 요청 예:**

```http
POST /api/access-control/receivers/abc123/users/5
Accept: application/json
Content-Type: application/json
Authorization: Bearer EXAMPLE_API_KEY

{
  "permission": "Edit"
}
```

**응답 예:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Permission updated"
}
```

**팀에서 권한을 제거하는 요청 예:**

```http
POST /api/access-control/receivers/abc123/teams/3
Accept: application/json
Content-Type: application/json
Authorization: Bearer EXAMPLE_API_KEY

{
  "permission": ""
}
```

**응답 예:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Permission removed"
}
```

**내장 역할에 권한을 할당하는 요청 예:**

```http
POST /api/access-control/receivers/abc123/builtInRoles/Viewer
Accept: application/json
Content-Type: application/json
Authorization: Bearer EXAMPLE_API_KEY

{
  "permission": "View"
}
```

**응답 예:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Permission updated"
}
```

**사용 가능한 권한 집합:**

- `View` - 수신자에 대한 읽기 전용 접근.
    - `alert.notifications.receivers:read`를 부여합니다.
- `Edit` - 수신자를 업데이트하고 테스트할 수 있는 권한.
    - `View` 작업에 더해 다음을 부여합니다.
        - `alert.notifications.receivers:write`
        - `alert.notifications.receivers:delete`
        - `alert.notifications.receivers.test:create`
- `Admin` - 권한 관리와 비밀 읽기를 포함한 전체 접근.
    - `Edit` 작업에 더해 다음을 부여합니다.
        - `alert.notifications.receivers.secrets:read`
        - `receivers.permissions:read`
        - `receivers.permissions:write`
        - `alert.notifications.receivers.protected:write`
- 빈 문자열(`""`) - 권한을 제거합니다.

### 알림 정책

| 메서드 | URI | 이름 | 요약 |
| ------ | ------------------------------------ | ------------------------------------------------------------- | ---------------------------------------------------------------- |
| DELETE | /api/v1/provisioning/policies | [route reset policy tree](#route-reset-policy-tree) | 알림 정책 트리를 지웁니다. |
| GET | /api/v1/provisioning/policies | [route get policy tree](#route-get-policy-tree) | 알림 정책 트리를 가져옵니다. |
| PUT | /api/v1/provisioning/policies | [route put policy tree](#route-put-policy-tree) | 알림 정책 트리를 설정합니다. |
| GET | /api/v1/provisioning/policies/export | [route get policy tree export](#route-get-policy-tree-export) | 알림 정책 트리를 프로비저닝 파일 형식으로 내보냅니다. |

**알림 정책 트리를 YAML 형식으로 내보내는 요청 예:**

```http
GET /api/v1/provisioning/policies/export?format=yaml
Accept: application/json
Content-Type: application/json
Authorization: Bearer EXAMPLE_API_KEY
```

**응답 예:**

```http
HTTP/1.1 200 OK
Content-Type: text/yaml

apiVersion: 1
policies:
    - orgId: 1
      receiver: My Contact Email Point
      group_by:
        - grafana_folder
        - alertname
      routes:
        - receiver: My Contact Email Point
          object_matchers:
            - - monitor
              - =
              - testdata
          mute_time_intervals:
            - weekends
```

### 알림 템플릿 그룹

템플릿 그룹을 사용하면 단일 그룹 안에 여러 알림 템플릿(`{{ define "" }}`)을 정의할 수 있습니다. Grafana Alerting UI에서 관리할 수 있습니다.

| 메서드 | URI | 이름 | 요약 |
| ------ | ------------------------------------ | ----------------------------------------------- | ----------------------------------------------- |
| DELETE | /api/v1/provisioning/templates/:name | [route delete template](#route-delete-template) | 알림 템플릿 그룹을 삭제합니다. |
| GET | /api/v1/provisioning/templates/:name | [route get template](#route-get-template) | 알림 템플릿 그룹을 가져옵니다. |
| GET | /api/v1/provisioning/templates | [route get template](#route-get-templates) | 모든 알림 템플릿 그룹을 가져옵니다. |
| PUT | /api/v1/provisioning/templates/:name | [route put template](#route-put-template) | 알림 템플릿 그룹을 만들거나 업데이트합니다. |

**모든 알림 템플릿 그룹 요청 예:**

```http
GET /api/v1/provisioning/templates
Accept: application/json
Content-Type: application/json
Authorization: Bearer EXAMPLE_API_KEY
```

**응답 예:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

[
  {
    "name": "custom_email.message",
    "template": "{{ define \"custom_email.message\" }}\n  Custom alert!\n{{ end }}",
    "provenance": "file"
  },
  {
    "name": "custom_email.subject",
    "template": "{{ define \"custom_email.subject\" }}\n{{ len .Alerts.Firing }} firing alert(s), {{ len .Alerts.Resolved }} resolved alert(s)\n{{ end }}",
    "provenance": "file"
  }
]
```

### 음소거 시간

| 메서드 | URI | 이름 | 요약 |
| ------ | ---------------------------------------------- | --------------------------------------------------------------- | ---------------------------------------------------- |
| DELETE | /api/v1/provisioning/mute-timings/:name | [route delete mute timing](#route-delete-mute-timing) | 음소거 시간을 삭제합니다. |
| GET | /api/v1/provisioning/mute-timings/:name | [route get mute timing](#route-get-mute-timing) | 음소거 시간을 가져옵니다. |
| GET | /api/v1/provisioning/mute-timings | [route get mute timings](#route-get-mute-timings) | 모든 음소거 시간을 가져옵니다. |
| POST | /api/v1/provisioning/mute-timings | [route post mute timing](#route-post-mute-timing) | 새 음소거 시간을 만듭니다. |
| PUT | /api/v1/provisioning/mute-timings/:name | [route put mute timing](#route-put-mute-timing) | 기존 음소거 시간을 교체합니다. |
| GET | /api/v1/provisioning/mute-timings/export | [route get mute timings export](#route-get-mute-timings-export) | 모든 음소거 시간을 프로비저닝 파일 형식으로 내보냅니다. |
| GET | /api/v1/provisioning/mute-timings/:name/export | [route get mute timing export](#route-get-mute-timing-export) | 음소거 시간을 프로비저닝 파일 형식으로 내보냅니다. |

**모든 음소거 시간 요청 예:**

```http
GET /api/v1/provisioning/mute-timings
Accept: application/json
Content-Type: application/json
Authorization: Bearer EXAMPLE_API_KEY
```

**응답 예:**

```http
HTTP/1.1 200 OK
Content-Type: application/json

[
  {
    "name": "weekends",
    "time_intervals": [
      {
        "weekdays": [
          "saturday",
          "sunday"
        ]
      }
    ],
    "version": "",
    "provenance": "file"
  }
]
```

### Grafana UI에서 리소스 편집하기

기본적으로 API로 프로비저닝된 경보 리소스는 Grafana에서 편집할 수 없습니다.

Grafana UI에서 이러한 리소스를 편집할 수 있게 하려면 다음 API 요청에 **`X-Disable-Provenance: true`** 헤더를 추가하세요.

- [`PUT /api/v1/provisioning/folder/{FolderUID}/rule-groups/{Group}`](#route-put-alert-rule-group): 이 작업은 규칙 그룹과 그 안의 모든 경보 규칙의 출처(provenance)도 설정합니다.
- [`POST /api/v1/provisioning/alert-rules`](#route-post-alert-rule): 새 경보 규칙의 출처는 해당 규칙 그룹에 설정된 출처 값과 일치해야 합니다.
- [`POST /api/v1/provisioning/contact-points`](##route-post-contactpoints)
- [`POST /api/v1/provisioning/mute-timings`](#route-post-mute-timing)
- [`PUT /api/v1/provisioning/templates/{name}`](#route-put-template)
- [`PUT /api/v1/provisioning/policies`](#route-put-policy-tree)

알림 정책 트리를 기본값으로 재설정하고 Grafana UI에서 편집할 수 있도록 잠금을 해제하려면 다음을 사용하세요.

- [`DELETE /api/v1/provisioning/policies`](#route-reset-policy-tree)

## 데이터 소스 관리형 리소스

!!! caution

    미리 프로비저닝된 Loki 및 Prometheus 데이터 소스 관리형 경보는 Grafana Cloud에서 사용 중단되었으며 새 스택에서 만들 수 없습니다.
    새 Grafana Cloud 스택은 기본적으로 Grafana 관리형 경보(GMA)를 사용합니다. 데이터 소스 관리형 경보(DMA)는 새 스택에 프로비저닝되지 않습니다. 기존 스택은 영향을 받지 않습니다.

    이는 Grafana Labs가 관리하는 기본 Loki 및 Prometheus Grafana Cloud 데이터 소스와 Cloud Alertmanager에 적용되며, 이들은 사용할 수 없고 Grafana가 해당 데이터 소스를 프로비저닝하지도 않습니다. 자체 Mimir, Loki 또는 Alertmanager 데이터 소스를 추가하면 데이터 소스 관리형 경보를 계속 사용할 수 있습니다.

    Cloud 사용자는 가져오기 도구를 사용하여 DMA 규칙을 GMA 규칙으로 가져올 수 있습니다. 방법에 대한 정보는 [데이터 소스 관리형 경보를 Grafana 관리형 경보로 가져오기 문서](../../../../alerting/alerting-rules/alerting-migration.md)를 참고하세요.

## 경로

### <span id="route-delete-alert-rule"></span> UID로 특정 경보 규칙 삭제하기 (_RouteDeleteAlertRule_)

```
DELETE /api/v1/provisioning/alert-rules/:uid
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/rules.alerting.grafana.app-v1beta1.json)를 사용하세요. 경보 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules/{name}`을, 기록 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules/{name}`을 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------------------------- | ------ | ------ | ------- | :------: | ------- | --------------------------------------------------------- |
| `UID` | path | string | string | ✓ | | 경보 규칙 UID |
| `X-Disable-Provenance: true` | header | string | string | | | Grafana UI에서 프로비저닝된 리소스를 편집할 수 있게 합니다. |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ----------------------------------- | ---------- | ---------------------------------------- | :---------: | --------------------------------------------- |
| [204](#route-delete-alert-rule-204) | No Content | 경보 규칙이 성공적으로 삭제되었습니다. | | [스키마](#route-delete-alert-rule-204-schema) |

#### 응답

##### <span id="route-delete-alert-rule-204"></span> 204 - 경보 규칙이 성공적으로 삭제되었습니다.

상태: No Content

###### <span id="route-delete-alert-rule-204-schema"></span> 스키마

### <span id="route-delete-alert-rule-group"></span> 규칙 그룹 삭제하기 (_RouteDeleteAlertRuleGroup_)

```
DELETE /api/v1/provisioning/folder/:folderUid/rule-groups/:group
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/rules.alerting.grafana.app-v1beta1.json)를 사용하세요. 경보 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules`를, 기록 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules`를 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------------------------- | ------ | ------ | ------- | :------: | ------- | --------------------------------------------------------- |
| `FolderUID` | path | string | string | ✓ | | |
| `Group` | path | string | string | ✓ | | |
| `X-Disable-Provenance: true` | header | string | string | | | Grafana UI에서 프로비저닝된 리소스를 편집할 수 있게 합니다. |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ----------------------------------------- | ---------- | ---------------------------------------------- | :---------: | --------------------------------------------------- |
| [204](#route-delete-alert-rule-group-204) | No Content | 경보 규칙 그룹이 성공적으로 삭제되었습니다. | | [스키마](#route-delete-alert-rule-group-204-schema) |
| [403](#route-delete-alert-rule-group-403) | Forbidden | ForbiddenError | | [스키마](#route-delete-alert-rule-group-403-schema) |
| [404](#route-delete-alert-rule-group-404) | Not Found | NotFound | | [스키마](#route-delete-alert-rule-group-404-schema) |

#### 응답

##### <span id="route-delete-alert-rule-group-204"></span> 204 - 경보 규칙 그룹이 성공적으로 삭제되었습니다.

상태: No Content

###### <span id="route-delete-alert-rule-group-204-schema"></span> 스키마

##### <span id="route-delete-alert-rule-group-403"></span> 403 - ForbiddenError

상태: Forbidden

###### <span id="route-delete-alert-rule-group-403-schema"></span> 스키마

[ForbiddenError](#forbidden-error)

##### <span id="route-delete-alert-rule-group-404"></span> 404 - NotFound

상태: Not Found

###### <span id="route-delete-alert-rule-group-404-schema"></span> 스키마

[NotFound](#not-found)

### <span id="route-delete-contactpoints"></span> 수신 지점 삭제하기 (_RouteDeleteContactpoints_)

```
DELETE /api/v1/provisioning/contact-points/:uid
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 수신자에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers/{name}`을 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ----- | ------ | ------ | ------- | :------: | ------- | ------------------------------------------ |
| `UID` | path | string | string | ✓ | | UID는 수신 지점의 고유 식별자입니다. |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| -------------------------------------- | ---------- | ------------------------------------------- | :---------: | ------------------------------------------------ |
| [204](#route-delete-contactpoints-204) | No Content | 수신 지점이 성공적으로 삭제되었습니다. | | [스키마](#route-delete-contactpoints-204-schema) |

#### 응답

##### <span id="route-delete-contactpoints-204"></span> 204 - 수신 지점이 성공적으로 삭제되었습니다.

상태: No Content

###### <span id="route-delete-contactpoints-204-schema"></span> 스키마

### <span id="route-delete-mute-timing"></span> 음소거 시간 삭제하기 (_RouteDeleteMuteTiming_)

```
DELETE /api/v1/provisioning/mute-timings/:name
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 음소거 시간에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals/{name}`을 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| --------- | ------ | ------ | ------- | :------: | ------- | ------------------------------------------------------------------------------------------------------------- |
| `name` | path | string | string | ✓ | | 음소거 시간 이름 |
| `version` | query | string | string | | | 리소스의 현재 버전입니다. 낙관적 동시성 검증에 사용됩니다. 검증을 건너뛰려면 비워 둡니다. |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ------------------------------------ | ---------- | ----------------------------------------- | :---------: | ---------------------------------------------- |
| [204](#route-delete-mute-timing-204) | No Content | 음소거 시간이 성공적으로 삭제되었습니다. | | [스키마](#route-delete-mute-timing-204-schema) |
| [409](#route-delete-mute-timing-409) | Conflict | GenericPublicError | | [스키마](#route-delete-mute-timing-409-schema) |

#### 응답

##### <span id="route-delete-mute-timing-204"></span> 204 - 음소거 시간이 성공적으로 삭제되었습니다.

상태: No Content

###### <span id="route-delete-mute-timing-204-schema"></span> 스키마

##### <span id="route-delete-mute-timing-409"></span> 409 - Conflict

상태: Conflict

###### <span id="route-delete-mute-timing-409-schema"></span> 스키마

[GenericPublicError](#generic-public-error)

### <span id="route-delete-template"></span> 알림 템플릿 그룹 삭제하기 (_RouteDeleteTemplate_)

```
DELETE /api/v1/provisioning/templates/:name
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 알림 템플릿 그룹에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups/{name}`을 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| --------- | ------ | ------ | ------- | :------: | ------- | ------------------------------------------------------------------------------------------------------------- |
| `name` | path | string | string | ✓ | | 템플릿 그룹의 이름 |
| `version` | query | string | string | | | 리소스의 현재 버전입니다. 낙관적 동시성 검증에 사용됩니다. 검증을 건너뛰려면 비워 둡니다. |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| --------------------------------- | ---------- | -------------------------------------- | :---------: | ------------------------------------------- |
| [204](#route-delete-template-204) | No Content | 템플릿이 성공적으로 삭제되었습니다. | | [스키마](#route-delete-template-204-schema) |
| [409](#route-delete-template-409) | Conflict | GenericPublicError | | [스키마](#route-delete-template-409-schema) |

#### 응답

##### <span id="route-delete-template-204"></span> 204 - 템플릿이 성공적으로 삭제되었습니다.

상태: No Content

###### <span id="route-delete-template-204-schema"></span> 스키마

##### <span id="route-delete-template-409"></span> 409 - Conflict

상태: Conflict

###### <span id="route-delete-template-409-schema"></span> 스키마

[GenericPublicError](#generic-public-error)

### <span id="route-get-alert-rule"></span> UID로 특정 경보 규칙 가져오기 (_RouteGetAlertRule_)

```
GET /api/v1/provisioning/alert-rules/:uid
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/rules.alerting.grafana.app-v1beta1.json)를 사용하세요. 경보 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules/{name}`을, 기록 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules/{name}`을 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ----- | ------ | ------ | ------- | :------: | ------- | -------------- |
| `UID` | path | string | string | ✓ | | 경보 규칙 UID |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| -------------------------------- | --------- | -------------------- | :---------: | ------------------------------------------ |
| [200](#route-get-alert-rule-200) | OK | ProvisionedAlertRule | | [스키마](#route-get-alert-rule-200-schema) |
| [404](#route-get-alert-rule-404) | Not Found | 찾을 수 없습니다. | | [스키마](#route-get-alert-rule-404-schema) |

#### 응답

##### <span id="route-get-alert-rule-200"></span> 200 - ProvisionedAlertRule

상태: OK

###### <span id="route-get-alert-rule-200-schema"></span> 스키마

[ProvisionedAlertRule](#provisioned-alert-rule)

##### <span id="route-get-alert-rule-404"></span> 404 - 찾을 수 없습니다.

상태: Not Found

###### <span id="route-get-alert-rule-404-schema"></span> 스키마

### <span id="route-get-alert-rule-export"></span> 경보 규칙을 프로비저닝 파일 형식으로 내보내기 (_RouteGetAlertRuleExport_)

```
GET /api/v1/provisioning/alert-rules/:uid/export
```

#### 생성 형식

- `application/json`
- `application/yaml`
- `application/terraform+hcl`
- `text/yaml`
- `text/hcl`

이 출력은 [파일 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md) 또는 [Terraform 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md)용이며, JSON 출력을 포함하여 HTTP API를 통해 리소스를 업데이트하는 데 사용할 수 없습니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------- | ------ | ------- | ------- | :------: | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `UID` | path | string | string | ✓ | | 경보 규칙 UID |
| `download` | query | boolean | `bool` | | | 파일 다운로드를 시작할지 여부입니다. |
| `format` | query | string | string | | `yaml` | 다운로드되는 파일의 형식이며 `yaml`, `json`, `hcl` 중 하나입니다. Accept 헤더도 사용할 수 있지만 쿼리 매개변수가 우선합니다. |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| --------------------------------------- | --------- | ------------------ | :---------: | ------------------------------------------------- |
| [200](#route-get-alert-rule-export-200) | OK | AlertingFileExport | | [스키마](#route-get-alert-rule-export-200-schema) |
| [404](#route-get-alert-rule-export-404) | Not Found | 찾을 수 없습니다. | | [스키마](#route-get-alert-rule-export-404-schema) |

#### 응답

##### <span id="route-get-alert-rule-export-200"></span> 200 - AlertingFileExport

상태: OK

###### <span id="route-get-alert-rule-export-200-schema"></span> 스키마

[AlertingFileExport](#alerting-file-export)

##### <span id="route-get-alert-rule-export-404"></span> 404 - 찾을 수 없습니다.

상태: Not Found

###### <span id="route-get-alert-rule-export-404-schema"></span> 스키마

### <span id="route-get-alert-rule-group"></span> 규칙 그룹 가져오기 (_RouteGetAlertRuleGroup_)

```
GET /api/v1/provisioning/folder/:folderUid/rule-groups/:group
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/rules.alerting.grafana.app-v1beta1.json)를 사용하세요. 경보 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules`를, 기록 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules`를 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ----------- | ------ | ------ | ------- | :------: | ------- | ----------- |
| `FolderUID` | path | string | string | ✓ | | |
| `Group` | path | string | string | ✓ | | |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| -------------------------------------- | --------- | -------------- | :---------: | ------------------------------------------------ |
| [200](#route-get-alert-rule-group-200) | OK | AlertRuleGroup | | [스키마](#route-get-alert-rule-group-200-schema) |
| [404](#route-get-alert-rule-group-404) | Not Found | 찾을 수 없습니다. | | [스키마](#route-get-alert-rule-group-404-schema) |

#### 응답

##### <span id="route-get-alert-rule-group-200"></span> 200 - AlertRuleGroup

상태: OK

###### <span id="route-get-alert-rule-group-200-schema"></span> 스키마

[AlertRuleGroup](#alert-rule-group)

##### <span id="route-get-alert-rule-group-404"></span> 404 - 찾을 수 없습니다.

상태: Not Found

###### <span id="route-get-alert-rule-group-404-schema"></span> 스키마

### <span id="route-get-alert-rule-group-export"></span> 경보 규칙 그룹을 프로비저닝 파일 형식으로 내보내기 (_RouteGetAlertRuleGroupExport_)

```
GET /api/v1/provisioning/folder/:folderUid/rule-groups/:group/export
```

#### 생성 형식

- `application/json`
- `application/yaml`
- `application/terraform+hcl`
- `text/yaml`
- `text/hcl`

이 출력은 [파일 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md) 또는 [Terraform 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md)용이며, JSON 출력을 포함하여 HTTP API를 통해 리소스를 업데이트하는 데 사용할 수 없습니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ----------- | ------ | ------- | ------- | :------: | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `FolderUID` | path | string | string | ✓ | | |
| `Group` | path | string | string | ✓ | | |
| `download` | query | boolean | `bool` | | | 파일 다운로드를 시작할지 여부입니다. |
| `format` | query | string | string | | `yaml` | 다운로드되는 파일의 형식이며 `yaml`, `json`, `hcl` 중 하나입니다. Accept 헤더도 사용할 수 있지만 쿼리 매개변수가 우선합니다. |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| --------------------------------------------- | --------- | ------------------ | :---------: | ------------------------------------------------------- |
| [200](#route-get-alert-rule-group-export-200) | OK | AlertingFileExport | | [스키마](#route-get-alert-rule-group-export-200-schema) |
| [404](#route-get-alert-rule-group-export-404) | Not Found | 찾을 수 없습니다. | | [스키마](#route-get-alert-rule-group-export-404-schema) |

#### 응답

##### <span id="route-get-alert-rule-group-export-200"></span> 200 - AlertingFileExport

상태: OK

###### <span id="route-get-alert-rule-group-export-200-schema"></span> 스키마

[AlertingFileExport](#alerting-file-export)

##### <span id="route-get-alert-rule-group-export-404"></span> 404 - 찾을 수 없습니다.

상태: Not Found

###### <span id="route-get-alert-rule-group-export-404-schema"></span> 스키마

### <span id="route-get-alert-rules"></span> 모든 경보 규칙 가져오기 (_RouteGetAlertRules_)

```
GET /api/v1/provisioning/alert-rules
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/rules.alerting.grafana.app-v1beta1.json)를 사용하세요. 경보 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules`를, 기록 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules`를 사용합니다.

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| --------------------------------- | ------ | --------------------- | :---------: | ------------------------------------------- |
| [200](#route-get-alert-rules-200) | OK | ProvisionedAlertRules | | [스키마](#route-get-alert-rules-200-schema) |

#### 응답

##### <span id="route-get-alert-rules-200"></span> 200 - ProvisionedAlertRules

상태: OK

###### <span id="route-get-alert-rules-200-schema"></span> 스키마

[ProvisionedAlertRules](#provisioned-alert-rules)

### <span id="route-get-alert-rules-export"></span> 모든 경보 규칙을 프로비저닝 파일 형식으로 내보내기 (_RouteGetAlertRulesExport_)

```
GET /api/v1/provisioning/alert-rules/export
```

#### 생성 형식

- `application/json`
- `application/yaml`
- `application/terraform+hcl`
- `text/yaml`
- `text/hcl`

이 출력은 [파일 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md) 또는 [Terraform 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md)용이며, JSON 출력을 포함하여 HTTP API를 통해 리소스를 업데이트하는 데 사용할 수 없습니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------- | ------ | ------- | ------- | :------: | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `download` | query | boolean | `bool` | | | 파일 다운로드를 시작할지 여부입니다. |
| `format` | query | string | string | | `yaml` | 다운로드되는 파일의 형식이며 `yaml`, `json`, `hcl` 중 하나입니다. Accept 헤더도 사용할 수 있지만 쿼리 매개변수가 우선합니다. |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ---------------------------------------- | --------- | ------------------ | :---------: | -------------------------------------------------- |
| [200](#route-get-alert-rules-export-200) | OK | AlertingFileExport | | [스키마](#route-get-alert-rules-export-200-schema) |
| [404](#route-get-alert-rules-export-404) | Not Found | 찾을 수 없습니다. | | [스키마](#route-get-alert-rules-export-404-schema) |

#### 응답

##### <span id="route-get-alert-rules-export-200"></span> 200 - AlertingFileExport

상태: OK

###### <span id="route-get-alert-rules-export-200-schema"></span> 스키마

[AlertingFileExport](#alerting-file-export)

##### <span id="route-get-alert-rules-export-404"></span> 404 - 찾을 수 없습니다.

상태: Not Found

###### <span id="route-get-alert-rules-export-404-schema"></span> 스키마

### <span id="route-get-contactpoints"></span> 모든 수신 지점 가져오기 (_RouteGetContactpoints_)

```
GET /api/v1/provisioning/contact-points
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 수신자에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers`를 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ------ | ------ | ------ | ------- | :------: | ------- | -------------- |
| `name` | query | string | string | | | 이름으로 필터링 |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ----------------------------------- | ------ | ------------- | :---------: | --------------------------------------------- |
| [200](#route-get-contactpoints-200) | OK | ContactPoints | | [스키마](#route-get-contactpoints-200-schema) |

#### 응답

##### <span id="route-get-contactpoints-200"></span> 200 - ContactPoints

상태: OK

###### <span id="route-get-contactpoints-200-schema"></span> 스키마

[ContactPoints](#contact-points)

### <span id="route-get-contactpoints-export"></span> 모든 수신 지점을 프로비저닝 파일 형식으로 내보내기 (_RouteGetContactpointsExport_)

```
GET /api/v1/provisioning/contact-points/export
```

#### 생성 형식

- `application/json`
- `application/yaml`
- `application/terraform+hcl`
- `text/yaml`
- `text/hcl`

이 출력은 [파일 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md) 또는 [Terraform 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md)용이며, JSON 출력을 포함하여 HTTP API를 통해 리소스를 업데이트하는 데 사용할 수 없습니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------- | ------ | ------- | ------- | :------: | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `decrypt` | query | boolean | `bool` | | | 포함된 보안 설정을 복호화할지, 가려진 상태로 둘지 여부입니다. 가려진 설정에는 대신 RedactedValue가 들어 있습니다. 현재는 조직 관리자만 복호화된 보안 설정을 볼 수 있습니다. |
| `download` | query | boolean | `bool` | | | 파일 다운로드를 시작할지 여부입니다. |
| `format` | query | string | string | | `yaml` | 다운로드되는 파일의 형식이며 `yaml`, `json`, `hcl` 중 하나입니다. Accept 헤더도 사용할 수 있지만 쿼리 매개변수가 우선합니다. |
| `name` | query | string | string | | | 이름으로 필터링 |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ------------------------------------------ | --------- | ------------------ | :---------: | ---------------------------------------------------- |
| [200](#route-get-contactpoints-export-200) | OK | AlertingFileExport | | [스키마](#route-get-contactpoints-export-200-schema) |
| [403](#route-get-contactpoints-export-403) | Forbidden | PermissionDenied | | [스키마](#route-get-contactpoints-export-403-schema) |

#### 응답

##### <span id="route-get-contactpoints-export-200"></span> 200 - AlertingFileExport

상태: OK

###### <span id="route-get-contactpoints-export-200-schema"></span> 스키마

[AlertingFileExport](#alerting-file-export)

##### <span id="route-get-contactpoints-export-403"></span> 403 - PermissionDenied

상태: Forbidden

###### <span id="route-get-contactpoints-export-403-schema"></span> 스키마

[PermissionDenied](#permission-denied)

### <span id="route-set-user-receiver-permission"></span> 특정 수신자에 대한 사용자의 권한 설정하기 (_RouteSetUserReceiverPermission_)

```
POST /api/access-control/receivers/:uid/users/:userID
```

이 엔드포인트는 수신자에 대한 특정 사용자의 권한을 설정하거나 제거합니다. 권한을 제거하려면 권한 값으로 빈 문자열을 보내세요.

!!! note

    이 엔드포인트를 사용하려면 Grafana Enterprise가 필요하며, 사용자에게 지정한 수신자에 대한 `receivers.permissions:write` 권한이 있어야 합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| -------- | ------ | ------ | ------- | :------: | ------- | ------------------------------------------------------------------------------------- |
| `uid` | path | string | string | ✓ | | 수신자의 UID |
| `userID` | path | int64 | int64 | ✓ | | 권한을 할당할 사용자의 ID |
| `body` | body | object | object | ✓ | | `permission` 필드가 있는 JSON 본문: `View`, `Edit`, `Admin` 또는 `""`(제거하려면 빈 값) |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ---------------------------------------------- | ----------- | ------------------ | :---------: | -------------------------------------------------------- |
| [200](#route-set-user-receiver-permission-200) | OK | 권한 업데이트됨 | | [스키마](#route-set-user-receiver-permission-200-schema) |
| [400](#route-set-user-receiver-permission-400) | Bad Request | 잘못된 요청 | | [스키마](#route-set-user-receiver-permission-400-schema) |
| [403](#route-set-user-receiver-permission-403) | Forbidden | 권한 거부됨 | | [스키마](#route-set-user-receiver-permission-403-schema) |

#### 응답

##### <span id="route-set-user-receiver-permission-200"></span> 200 - 권한 업데이트됨

상태: OK

###### <span id="route-set-user-receiver-permission-200-schema"></span> 스키마

```json
{
  "message": "Permission updated"
}
```

##### <span id="route-set-user-receiver-permission-400"></span> 400 - 잘못된 요청

상태: Bad Request

###### <span id="route-set-user-receiver-permission-400-schema"></span> 스키마

##### <span id="route-set-user-receiver-permission-403"></span> 403 - 권한 거부됨

상태: Forbidden

###### <span id="route-set-user-receiver-permission-403-schema"></span> 스키마

[PermissionDenied](#permission-denied)

### <span id="route-set-team-receiver-permission"></span> 특정 수신자에 대한 팀의 권한 설정하기 (_RouteSetTeamReceiverPermission_)

```
POST /api/access-control/receivers/:uid/teams/:teamID
```

이 엔드포인트는 수신자에 대한 특정 팀의 권한을 설정하거나 제거합니다. 권한을 제거하려면 권한 값으로 빈 문자열을 보내세요.

!!! note

    이 엔드포인트를 사용하려면 Grafana Enterprise가 필요하며, 사용자에게 지정한 수신자에 대한 `receivers.permissions:write` 권한이 있어야 합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| -------- | ------ | ------ | ------- | :------: | ------- | ------------------------------------------------------------------------------------- |
| `uid` | path | string | string | ✓ | | 수신자의 UID |
| `teamID` | path | int64 | int64 | ✓ | | 권한을 할당할 팀의 ID |
| `body` | body | object | object | ✓ | | `permission` 필드가 있는 JSON 본문: `View`, `Edit`, `Admin` 또는 `""`(제거하려면 빈 값) |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ---------------------------------------------- | ----------- | ------------------ | :---------: | -------------------------------------------------------- |
| [200](#route-set-team-receiver-permission-200) | OK | 권한 업데이트됨 | | [스키마](#route-set-team-receiver-permission-200-schema) |
| [400](#route-set-team-receiver-permission-400) | Bad Request | 잘못된 요청 | | [스키마](#route-set-team-receiver-permission-400-schema) |
| [403](#route-set-team-receiver-permission-403) | Forbidden | 권한 거부됨 | | [스키마](#route-set-team-receiver-permission-403-schema) |

#### 응답

##### <span id="route-set-team-receiver-permission-200"></span> 200 - 권한 업데이트됨

상태: OK

###### <span id="route-set-team-receiver-permission-200-schema"></span> 스키마

```json
{
  "message": "Permission updated"
}
```

##### <span id="route-set-team-receiver-permission-400"></span> 400 - 잘못된 요청

상태: Bad Request

###### <span id="route-set-team-receiver-permission-400-schema"></span> 스키마

##### <span id="route-set-team-receiver-permission-403"></span> 403 - 권한 거부됨

상태: Forbidden

###### <span id="route-set-team-receiver-permission-403-schema"></span> 스키마

[PermissionDenied](#permission-denied)

### <span id="route-set-builtin-receiver-permission"></span> 특정 수신자에 대한 내장 역할의 권한 설정하기 (_RouteSetBuiltinReceiverPermission_)

```
POST /api/access-control/receivers/:uid/builtInRoles/:builtInRole
```

이 엔드포인트는 수신자에 대한 내장 역할의 권한을 설정하거나 제거합니다. 권한을 제거하려면 권한 값으로 빈 문자열을 보내세요.

!!! note

    이 엔드포인트를 사용하려면 Grafana Enterprise가 필요하며, 사용자에게 지정한 수신자에 대한 `receivers.permissions:write` 권한이 있어야 합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ------------- | ------ | ------ | ------- | :------: | ------- | ------------------------------------------------------------------------------------- |
| `uid` | path | string | string | ✓ | | 수신자의 UID |
| `builtInRole` | path | string | string | ✓ | | 내장 역할 이름: `Viewer`, `Editor` 또는 `Admin` |
| `body` | body | object | object | ✓ | | `permission` 필드가 있는 JSON 본문: `View`, `Edit`, `Admin` 또는 `""`(제거하려면 빈 값) |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ------------------------------------------------- | ----------- | ------------------ | :---------: | ----------------------------------------------------------- |
| [200](#route-set-builtin-receiver-permission-200) | OK | 권한 업데이트됨 | | [스키마](#route-set-builtin-receiver-permission-200-schema) |
| [400](#route-set-builtin-receiver-permission-400) | Bad Request | 잘못된 요청 | | [스키마](#route-set-builtin-receiver-permission-400-schema) |
| [403](#route-set-builtin-receiver-permission-403) | Forbidden | 권한 거부됨 | | [스키마](#route-set-builtin-receiver-permission-403-schema) |

#### 응답

##### <span id="route-set-builtin-receiver-permission-200"></span> 200 - 권한 업데이트됨

상태: OK

###### <span id="route-set-builtin-receiver-permission-200-schema"></span> 스키마

```json
{
  "message": "Permission updated"
}
```

##### <span id="route-set-builtin-receiver-permission-400"></span> 400 - 잘못된 요청

상태: Bad Request

###### <span id="route-set-builtin-receiver-permission-400-schema"></span> 스키마

##### <span id="route-set-builtin-receiver-permission-403"></span> 403 - 권한 거부됨

상태: Forbidden

###### <span id="route-set-builtin-receiver-permission-403-schema"></span> 스키마

[PermissionDenied](#permission-denied)

### <span id="route-get-mute-timing"></span> 음소거 시간 가져오기 (_RouteGetMuteTiming_)

```
GET /api/v1/provisioning/mute-timings/:name
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 음소거 시간에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals/{name}`을 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ------ | ------ | ------ | ------- | :------: | ------- | ---------------- |
| `name` | path | string | string | ✓ | | 음소거 시간 이름 |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| --------------------------------- | --------- | ---------------- | :---------: | ------------------------------------------- |
| [200](#route-get-mute-timing-200) | OK | MuteTimeInterval | | [스키마](#route-get-mute-timing-200-schema) |
| [404](#route-get-mute-timing-404) | Not Found | 찾을 수 없습니다. | | [스키마](#route-get-mute-timing-404-schema) |

#### 응답

##### <span id="route-get-mute-timing-200"></span> 200 - MuteTimeInterval

상태: OK

###### <span id="route-get-mute-timing-200-schema"></span> 스키마

[MuteTimeInterval](#mute-time-interval)

##### <span id="route-get-mute-timing-404"></span> 404 - 찾을 수 없습니다.

상태: Not Found

###### <span id="route-get-mute-timing-404-schema"></span> 스키마

### <span id="route-get-mute-timings"></span> 모든 음소거 시간 가져오기 (_RouteGetMuteTimings_)

```
GET /api/v1/provisioning/mute-timings
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 음소거 시간에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals`를 사용합니다.

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ---------------------------------- | ------ | ----------- | :---------: | -------------------------------------------- |
| [200](#route-get-mute-timings-200) | OK | MuteTimings | | [스키마](#route-get-mute-timings-200-schema) |

#### 응답

##### <span id="route-get-mute-timings-200"></span> 200 - MuteTimings

상태: OK

###### <span id="route-get-mute-timings-200-schema"></span> 스키마

[MuteTimings](#mute-timings)

### <span id="route-get-mute-timings-export"></span> 모든 음소거 시간을 프로비저닝 파일 형식으로 내보내기 (_RouteGetMuteTimingsExport_)

```
GET /api/v1/provisioning/mute-timings/export
```

#### 생성 형식

- `application/json`
- `application/yaml`
- `application/terraform+hcl`
- `text/yaml`
- `text/hcl`

이 출력은 [파일 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md) 또는 [Terraform 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md)용이며, JSON 출력을 포함하여 HTTP API를 통해 리소스를 업데이트하는 데 사용할 수 없습니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------- | ------ | ------- | ------- | :------: | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `download` | query | boolean | `bool` | | | 파일 다운로드를 시작할지 여부입니다. |
| `format` | query | string | string | | `yaml` | 다운로드되는 파일의 형식이며 `yaml`, `json`, `hcl` 중 하나입니다. Accept 헤더도 사용할 수 있지만 쿼리 매개변수가 우선합니다. |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ----------------------------------------- | --------- | ----------------- | :---------: | --------------------------------------------------- |
| [200](#route-get-mute-timings-export-200) | OK | MuteTimingsExport | | [스키마](#route-get-mute-timings-export-200-schema) |
| [403](#route-get-mute-timings-export-403) | Forbidden | PermissionDenied | | [스키마](#route-get-mute-timings-export-403-schema) |

#### 응답

##### <span id="route-get-mute-timings-export-200"></span> 200 - MuteTimingsExport

상태: OK

###### <span id="route-get-mute-timings-export-200-schema"></span> 스키마

[AlertingFileExport](#alerting-file-export)

##### <span id="route-get-mute-timings-export-403"></span> 403 - PermissionDenied

상태: Forbidden

###### <span id="route-get-mute-timings-export-403-schema"></span> 스키마

[PermissionDenied](#permission-denied)

### <span id="route-get-mute-timing-export"></span> 음소거 시간을 프로비저닝 파일 형식으로 내보내기 (_RouteGetMuteTimingExport_)

```
GET /api/v1/provisioning/mute-timings/:name/export
```

#### 생성 형식

- `application/json`
- `application/yaml`
- `application/terraform+hcl`
- `text/yaml`
- `text/hcl`

이 출력은 [파일 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md) 또는 [Terraform 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md)용이며, JSON 출력을 포함하여 HTTP API를 통해 리소스를 업데이트하는 데 사용할 수 없습니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------- | ------ | ------- | ------- | :------: | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `name` | path | string | string | ✓ | | 음소거 시간 이름입니다. |
| `download` | query | boolean | `bool` | | | 파일 다운로드를 시작할지 여부입니다. |
| `format` | query | string | string | | `yaml` | 다운로드되는 파일의 형식이며 `yaml`, `json`, `hcl` 중 하나입니다. Accept 헤더도 사용할 수 있지만 쿼리 매개변수가 우선합니다. |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ---------------------------------------- | --------- | ---------------- | :---------: | --------------------------------------------------- |
| [200](#route-get-mute-timing-export-200) | OK | MuteTimingExport | | [스키마](#route-get-mute-timings-export-200-schema) |
| [403](#route-get-mute-timing-export-403) | Forbidden | PermissionDenied | | [스키마](#route-get-mute-timings-export-403-schema) |

#### 응답

##### <span id="route-get-mute-timing-export-200"></span> 200 - MuteTimingExport

상태: OK

###### <span id="route-get-mute-timing-export-200-schema"></span> 스키마

[AlertingFileExport](#alerting-file-export)

##### <span id="route-get-mute-timing-export-403"></span> 403 - PermissionDenied

상태: Forbidden

###### <span id="route-get-mute-timing-export-403-schema"></span> 스키마

[PermissionDenied](#permission-denied)

### <span id="route-get-policy-tree"></span> 알림 정책 트리 가져오기 (_RouteGetPolicyTree_)

```
GET /api/v1/provisioning/policies
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 알림 정책에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees`를 사용합니다.

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| --------------------------------- | ------ | ----------- | :---------: | ------------------------------------------- |
| [200](#route-get-policy-tree-200) | OK | Route | | [스키마](#route-get-policy-tree-200-schema) |

#### 응답

##### <span id="route-get-policy-tree-200"></span> 200 - Route

상태: OK

###### <span id="route-get-policy-tree-200-schema"></span> 스키마

[Route](#route)

### <span id="route-get-policy-tree-export"></span> 알림 정책 트리를 프로비저닝 파일 형식으로 내보내기 (_RouteGetPolicyTreeExport_)

```
GET /api/v1/provisioning/policies/export
```

#### 생성 형식

- `application/json`
- `application/yaml`
- `application/terraform+hcl`
- `text/yaml`
- `text/hcl`

이 출력은 [파일 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md) 또는 [Terraform 프로비저닝](../../../../alerting/set-up/provision-alerting-resources/file-provisioning/index.md)용이며, JSON 출력을 포함하여 HTTP API를 통해 리소스를 업데이트하는 데 사용할 수 없습니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ----------- | ------ | ------- | ------- | :------: | ------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `download` | query | boolean | `bool` | | | 파일 다운로드를 시작할지 여부입니다. |
| `format` | query | string | string | | `yaml` | 다운로드되는 파일의 형식이며 `yaml`, `json`, `hcl` 중 하나입니다. Accept 헤더도 사용할 수 있지만 쿼리 매개변수가 우선합니다. |
| `routeName` | query | string | string | | | 내보낼 특정 라우팅 트리의 이름입니다. 생략하면 기본 정책 트리를 내보냅니다. |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ---------------------------------------- | --------- | ------------------ | :---------: | -------------------------------------------------- |
| [200](#route-get-policy-tree-export-200) | OK | AlertingFileExport | | [스키마](#route-get-policy-tree-export-200-schema) |
| [404](#route-get-policy-tree-export-404) | Not Found | NotFound | | [스키마](#route-get-policy-tree-export-404-schema) |

#### 응답

##### <span id="route-get-policy-tree-export-200"></span> 200 - AlertingFileExport

상태: OK

###### <span id="route-get-policy-tree-export-200-schema"></span> 스키마

[AlertingFileExport](#alerting-file-export)

##### <span id="route-get-policy-tree-export-404"></span> 404 - NotFound

상태: Not Found

###### <span id="route-get-policy-tree-export-404-schema"></span> 스키마

[NotFound](#not-found)

### <span id="route-get-template"></span> 알림 템플릿 그룹 가져오기 (_RouteGetTemplate_)

```
GET /api/v1/provisioning/templates/:name
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 알림 템플릿 그룹에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups/{name}`을 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ------ | ------ | ------ | ------- | :------: | ------- | -------------------------- |
| `name` | path | string | string | ✓ | | 템플릿 그룹의 이름 |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ------------------------------ | --------- | -------------------- | :---------: | ---------------------------------------- |
| [200](#route-get-template-200) | OK | NotificationTemplate | | [스키마](#route-get-template-200-schema) |
| [404](#route-get-template-404) | Not Found | GenericPublicError | | [스키마](#route-get-template-404-schema) |

#### 응답

##### <span id="route-get-template-200"></span> 200 - NotificationTemplate

상태: OK

###### <span id="route-get-template-200-schema"></span> 스키마

[NotificationTemplate](#notification-template)

##### <span id="route-get-template-404"></span> 404 - 찾을 수 없습니다.

[GenericPublicError](#generic-public-error)

###### <span id="route-get-template-404-schema"></span> 스키마

### <span id="route-get-templates"></span> 모든 알림 템플릿 그룹 가져오기 (_RouteGetTemplates_)

```
GET /api/v1/provisioning/templates
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 알림 템플릿 그룹에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups`를 사용합니다.

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ------------------------------- | ------ | --------------------- | :---------: | ----------------------------------------- |
| [200](#route-get-templates-200) | OK | NotificationTemplates | | [스키마](#route-get-templates-200-schema) |

#### 응답

##### <span id="route-get-templates-200"></span> 200 - NotificationTemplates

상태: OK

###### <span id="route-get-templates-200-schema"></span> 스키마

[NotificationTemplates](#notification-templates)

### <span id="route-post-alert-rule"></span> 새 경보 규칙 만들기 (_RoutePostAlertRule_)

```
POST /api/v1/provisioning/alert-rules
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/rules.alerting.grafana.app-v1beta1.json)를 사용하세요. 경보 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules`를, 기록 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules`를 사용합니다.

이 작업은 새 경보 규칙을 만듭니다.

새 규칙의 출처(`X-Disable-Provenance`)는 해당 규칙 그룹에 설정된 출처와 일치해야 합니다. 같은 규칙 그룹 안에 프로비저닝된 경보 규칙과 프로비저닝되지 않은 경보 규칙을 섞을 수 없습니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------------------------- | ------ | ----------------------------------------------- | ----------------------------- | :------: | ------- | --------------------------------------------------------- |
| `X-Disable-Provenance: true` | header | string | string | | | Grafana UI에서 프로비저닝된 리소스를 편집할 수 있게 합니다. |
| `Body` | body | [ProvisionedAlertRule](#provisioned-alert-rule) | `models.ProvisionedAlertRule` | | | |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| --------------------------------- | ----------- | -------------------- | :---------: | ------------------------------------------- |
| [201](#route-post-alert-rule-201) | Created | ProvisionedAlertRule | | [스키마](#route-post-alert-rule-201-schema) |
| [400](#route-post-alert-rule-400) | Bad Request | ValidationError | | [스키마](#route-post-alert-rule-400-schema) |

#### 응답

##### <span id="route-post-alert-rule-201"></span> 201 - ProvisionedAlertRule

상태: Created

###### <span id="route-post-alert-rule-201-schema"></span> 스키마

[ProvisionedAlertRule](#provisioned-alert-rule)

##### <span id="route-post-alert-rule-400"></span> 400 - ValidationError

상태: Bad Request

###### <span id="route-post-alert-rule-400-schema"></span> 스키마

[ValidationError](#validation-error)

### <span id="route-post-contactpoints"></span> 수신 지점 만들기 (_RoutePostContactpoints_)

```
POST /api/v1/provisioning/contact-points
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 수신자에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers`를 사용합니다.

수신 지점을 만들 때 `EmbeddedContactPoint.name` 프로퍼티는 새 수신 지점을 기존 수신 지점에 추가할지를 결정합니다. UI에서는 이름이 같은 수신 지점이 단일 수신 지점 아래에 함께 묶입니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------------------------- | ------ | ----------------------------------------------- | ----------------------------- | :------: | ------- | --------------------------------------------------------- |
| `X-Disable-Provenance: true` | header | string | string | | | Grafana UI에서 프로비저닝된 리소스를 편집할 수 있게 합니다. |
| `Body` | body | [EmbeddedContactPoint](#embedded-contact-point) | `models.EmbeddedContactPoint` | | | |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ------------------------------------ | ----------- | -------------------- | :---------: | ---------------------------------------------- |
| [202](#route-post-contactpoints-202) | Accepted | EmbeddedContactPoint | | [스키마](#route-post-contactpoints-202-schema) |
| [400](#route-post-contactpoints-400) | Bad Request | ValidationError | | [스키마](#route-post-contactpoints-400-schema) |

#### 응답

##### <span id="route-post-contactpoints-202"></span> 202 - EmbeddedContactPoint

상태: Accepted

###### <span id="route-post-contactpoints-202-schema"></span> 스키마

[EmbeddedContactPoint](#embedded-contact-point)

##### <span id="route-post-contactpoints-400"></span> 400 - ValidationError

상태: Bad Request

###### <span id="route-post-contactpoints-400-schema"></span> 스키마

[ValidationError](#validation-error)

### <span id="route-post-mute-timing"></span> 새 음소거 시간 만들기 (_RoutePostMuteTiming_)

```
POST /api/v1/provisioning/mute-timings
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 음소거 시간에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals`를 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------------------------- | ------ | --------------------------------------- | ------------------------- | :------: | ------- | --------------------------------------------------------- |
| `X-Disable-Provenance: true` | header | string | string | | | Grafana UI에서 프로비저닝된 리소스를 편집할 수 있게 합니다. |
| `Body` | body | [MuteTimeInterval](#mute-time-interval) | `models.MuteTimeInterval` | | | |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ---------------------------------- | ----------- | ---------------- | :---------: | -------------------------------------------- |
| [201](#route-post-mute-timing-201) | Created | MuteTimeInterval | | [스키마](#route-post-mute-timing-201-schema) |
| [400](#route-post-mute-timing-400) | Bad Request | ValidationError | | [스키마](#route-post-mute-timing-400-schema) |

#### 응답

##### <span id="route-post-mute-timing-201"></span> 201 - MuteTimeInterval

상태: Created

###### <span id="route-post-mute-timing-201-schema"></span> 스키마

[MuteTimeInterval](#mute-time-interval)

##### <span id="route-post-mute-timing-400"></span> 400 - ValidationError

상태: Bad Request

###### <span id="route-post-mute-timing-400-schema"></span> 스키마

[ValidationError](#validation-error)

### <span id="route-put-alert-rule"></span> 기존 경보 규칙 업데이트하기 (_RoutePutAlertRule_)

```
PUT /api/v1/provisioning/alert-rules/:uid
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/rules.alerting.grafana.app-v1beta1.json)를 사용하세요. 경보 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules/{name}`을, 기록 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules/{name}`을 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------------------------- | ------ | ----------------------------------------------- | ----------------------------- | :------: | ------- | --------------------------------------------------------- |
| `UID` | path | string | string | ✓ | | 경보 규칙 UID |
| `X-Disable-Provenance: true` | header | string | string | | | Grafana UI에서 프로비저닝된 리소스를 편집할 수 있게 합니다. |
| `Body` | body | [ProvisionedAlertRule](#provisioned-alert-rule) | `models.ProvisionedAlertRule` | | | |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| -------------------------------- | ----------- | -------------------- | :---------: | ------------------------------------------ |
| [200](#route-put-alert-rule-200) | OK | ProvisionedAlertRule | | [스키마](#route-put-alert-rule-200-schema) |
| [400](#route-put-alert-rule-400) | Bad Request | ValidationError | | [스키마](#route-put-alert-rule-400-schema) |

#### 응답

##### <span id="route-put-alert-rule-200"></span> 200 - ProvisionedAlertRule

상태: OK

###### <span id="route-put-alert-rule-200-schema"></span> 스키마

[ProvisionedAlertRule](#provisioned-alert-rule)

##### <span id="route-put-alert-rule-400"></span> 400 - ValidationError

상태: Bad Request

###### <span id="route-put-alert-rule-400-schema"></span> 스키마

[ValidationError](#validation-error)

### <span id="route-put-alert-rule-group"></span> 규칙 그룹 만들기 또는 업데이트하기 (_RoutePutAlertRuleGroup_)

```
PUT /api/v1/provisioning/folder/:folderUid/rule-groups/:group
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/rules.alerting.grafana.app-v1beta1.json)를 사용하세요. 경보 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/alertrules`를, 기록 규칙에는 `/apis/rules.alerting.grafana.app/v1beta1/namespaces/{namespace}/recordingrules`를 사용합니다.

이 작업은 경보 그룹에 있는 모든 경보 규칙의 출처 설정(`X-Disable-Provenance`)도 변경합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------------------------- | ------ | ----------------------------------- | ----------------------- | :------: | ------- | ----------------------------------------------------------------------------------------------------------------------- |
| `FolderUID` | path | string | string | ✓ | | |
| `Group` | path | string | string | ✓ | | |
| `X-Disable-Provenance: true` | header | string | string | | | Grafana UI에서 프로비저닝된 리소스를 편집할 수 있게 합니다. 이는 경보 그룹 안의 모든 경보 규칙에도 적용됩니다. |
| `Body` | body | [AlertRuleGroup](#alert-rule-group) | `models.AlertRuleGroup` | | | 이 작업은 멱등이며, 이 본문에 포함된 규칙이 그룹에 설정된 규칙을 덮어씁니다. |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| -------------------------------------- | ----------- | --------------- | :---------: | ------------------------------------------------ |
| [200](#route-put-alert-rule-group-200) | OK | AlertRuleGroup | | [스키마](#route-put-alert-rule-group-200-schema) |
| [400](#route-put-alert-rule-group-400) | Bad Request | ValidationError | | [스키마](#route-put-alert-rule-group-400-schema) |

#### 응답

##### <span id="route-put-alert-rule-group-200"></span> 200 - AlertRuleGroup

상태: OK

###### <span id="route-put-alert-rule-group-200-schema"></span> 스키마

[AlertRuleGroup](#alert-rule-group)

##### <span id="route-put-alert-rule-group-400"></span> 400 - ValidationError

상태: Bad Request

###### <span id="route-put-alert-rule-group-400-schema"></span> 스키마

[ValidationError](#validation-error)

### <span id="route-put-contactpoint"></span> 기존 수신 지점 업데이트하기 (_RoutePutContactpoint_)

```
PUT /api/v1/provisioning/contact-points/:uid
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 수신자에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers/{name}`을 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------------------------- | ------ | ----------------------------------------------- | ----------------------------- | :------: | ------- | --------------------------------------------------------- |
| `UID` | path | string | string | ✓ | | UID는 수신 지점의 고유 식별자입니다. |
| `X-Disable-Provenance: true` | header | string | string | | | Grafana UI에서 프로비저닝된 리소스를 편집할 수 있게 합니다. |
| `Body` | body | [EmbeddedContactPoint](#embedded-contact-point) | `models.EmbeddedContactPoint` | | | |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ---------------------------------- | ----------- | --------------- | :---------: | -------------------------------------------- |
| [202](#route-put-contactpoint-202) | Accepted | Ack | | [스키마](#route-put-contactpoint-202-schema) |
| [400](#route-put-contactpoint-400) | Bad Request | ValidationError | | [스키마](#route-put-contactpoint-400-schema) |

#### 응답

##### <span id="route-put-contactpoint-202"></span> 202 - Ack

상태: Accepted

###### <span id="route-put-contactpoint-202-schema"></span> 스키마

[Ack](#ack)

##### <span id="route-put-contactpoint-400"></span> 400 - ValidationError

상태: Bad Request

###### <span id="route-put-contactpoint-400-schema"></span> 스키마

[ValidationError](#validation-error)

### <span id="route-put-mute-timing"></span> 기존 음소거 시간 교체하기 (_RoutePutMuteTiming_)

```
PUT /api/v1/provisioning/mute-timings/:name
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 음소거 시간에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals/{name}`을 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------------------------- | ------ | --------------------------------------- | ------------------------- | -------- | :-----: | --------------------------------------------------------- |
| `name` | path | string | string | ✓ | | 음소거 시간 이름 |
| `X-Disable-Provenance: true` | header | string | string | | | Grafana UI에서 프로비저닝된 리소스를 편집할 수 있게 합니다. |
| `Body` | body | [MuteTimeInterval](#mute-time-interval) | `models.MuteTimeInterval` | | | |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| --------------------------------- | ----------- | ------------------ | :---------: | ------------------------------------------- |
| [200](#route-put-mute-timing-200) | OK | MuteTimeInterval | | [스키마](#route-put-mute-timing-200-schema) |
| [400](#route-put-mute-timing-400) | Bad Request | ValidationError | | [스키마](#route-put-mute-timing-400-schema) |
| [409](#route-put-mute-timing-409) | Conflict | GenericPublicError | | [스키마](#route-put-mute-timing-409-schema) |

#### 응답

##### <span id="route-put-mute-timing-200"></span> 200 - MuteTimeInterval

상태: OK

###### <span id="route-put-mute-timing-200-schema"></span> 스키마

[MuteTimeInterval](#mute-time-interval)

##### <span id="route-put-mute-timing-400"></span> 400 - ValidationError

상태: Bad Request

###### <span id="route-put-mute-timing-400-schema"></span> 스키마

[ValidationError](#validation-error)

##### <span id="route-put-mute-timing-409"></span> 409 - Conflict

상태: Conflict

###### <span id="route-put-mute-timing-409-schema"></span> 스키마

[GenericPublicError](#generic-public-error)

### <span id="route-put-policy-tree"></span> 알림 정책 트리 설정하기 (_RoutePutPolicyTree_)

!!! warning

    정책 트리는 단일 리소스이므로, 이를 프로비저닝하면 알림 정책 트리의 모든 정책을 덮어씁니다. 하지만 경보 규칙이 수신 지점을 직접 선택할 때 생성되는 내부 정책에는 영향을 주지 않습니다.

```
PUT /api/v1/provisioning/policies
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 알림 정책에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees`를 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------------------------- | ------ | --------------- | -------------- | :------: | ------- | --------------------------------------------------------- |
| `X-Disable-Provenance: true` | header | string | string | | | Grafana UI에서 프로비저닝된 리소스를 편집할 수 있게 합니다. |
| `Body` | body | [Route](#route) | `models.Route` | | | 사용할 새 알림 라우팅 트리 |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| --------------------------------- | ----------- | --------------- | :---------: | ------------------------------------------- |
| [202](#route-put-policy-tree-202) | Accepted | Ack | | [스키마](#route-put-policy-tree-202-schema) |
| [400](#route-put-policy-tree-400) | Bad Request | ValidationError | | [스키마](#route-put-policy-tree-400-schema) |

#### 응답

##### <span id="route-put-policy-tree-202"></span> 202 - Ack

상태: Accepted

###### <span id="route-put-policy-tree-202-schema"></span> 스키마

[Ack](#ack)

##### <span id="route-put-policy-tree-400"></span> 400 - ValidationError

상태: Bad Request

###### <span id="route-put-policy-tree-400-schema"></span> 스키마

[ValidationError](#validation-error)

### <span id="route-put-template"></span> 알림 템플릿 그룹 만들기 또는 업데이트하기 (_RoutePutTemplate_)

```
PUT /api/v1/provisioning/templates/:name
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 알림 템플릿 그룹에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups/{name}`을 사용합니다.

#### 매개변수

| 이름 | 소스 | 유형 | Go 유형 | 필수 | 기본값 | 설명 |
| ---------------------------- | ------ | ------------------------------------------------------------- | ------------------------------------ | -------- | :-----: | --------------------------------------------------------- |
| `name` | path | string | string | ✓ | | 템플릿 그룹의 이름 |
| `X-Disable-Provenance: true` | header | string | string | | | Grafana UI에서 프로비저닝된 리소스를 편집할 수 있게 합니다. |
| `Body` | body | [NotificationTemplateContent](#notification-template-content) | `models.NotificationTemplateContent` | | | |

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ------------------------------ | ----------- | -------------------- | :---------: | ---------------------------------------- |
| [202](#route-put-template-202) | Accepted | NotificationTemplate | | [스키마](#route-put-template-202-schema) |
| [400](#route-put-template-400) | Bad Request | GenericPublicError | | [스키마](#route-put-template-400-schema) |
| [409](#route-put-template-409) | Conflict | GenericPublicError | | [스키마](#route-put-template-409-schema) |

#### 응답

##### <span id="route-put-template-202"></span> 202 - NotificationTemplate

상태: Accepted

###### <span id="route-put-template-202-schema"></span> 스키마

[NotificationTemplate](#notification-template)

##### <span id="route-put-template-400"></span> 400 - ValidationError

상태: Bad Request

###### <span id="route-put-template-400-schema"></span> 스키마

[GenericPublicError](#generic-public-error)

##### <span id="route-put-template-409"></span> 409 - Conflict

상태: Conflict

###### <span id="route-put-template-409-schema"></span> 스키마

[GenericPublicError](#generic-public-error)

### <span id="route-reset-policy-tree"></span> 알림 정책 트리 지우기 (_RouteResetPolicyTree_)

```
DELETE /api/v1/provisioning/policies
```

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다. 대신 [Grafana App Platform 경보 API](https://editor.swagger.io/?url=https://raw.githubusercontent.com/grafana/grafana/main/packages/grafana-openapi/src/apis/notifications.alerting.grafana.app-v1beta1.json)를 사용하세요. 알림 정책에는 `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees`를 사용합니다.

#### 모든 응답

| 코드 | 상태 | 설명 | 헤더 있음 | 스키마 |
| ----------------------------------- | -------- | ----------- | :---------: | --------------------------------------------- |
| [202](#route-reset-policy-tree-202) | Accepted | Ack | | [스키마](#route-reset-policy-tree-202-schema) |

#### 응답

##### <span id="route-reset-policy-tree-202"></span> 202 - Ack

상태: Accepted

###### <span id="route-reset-policy-tree-202-schema"></span> 스키마

[Ack](#ack)

## 모델

### <span id="ack"></span> Ack

[interface{}](#interface)

### <span id="alert-query"></span> AlertQuery

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ------------------- | ----------------------------------------- | ------------------- | :------: | ------- | -------------------------------------------------------------------------------------------------------------------- | ------- |
| `datasourceUid` | string | string | | | Grafana 데이터 소스의 고유 식별자입니다. 서버 측 표현식 작업의 경우 '**expr**'이어야 합니다. | |
| `model` | [interface{}](#interface) | `interface{}` | | | JSON은 원시 JSON 쿼리이며, 위의 프로퍼티와 사용자 지정 프로퍼티를 포함합니다. | |
| `queryType` | string | string | | | QueryType은 쿼리 유형을 나타내는 선택적 식별자입니다. 서로 다른 유형의 쿼리를 구분하는 데 사용할 수 있습니다. | |
| `refId` | string | string | | | RefID는 쿼리의 고유 식별자이며, 프런트엔드 호출에서 설정됩니다. | |
| `relativeTimeRange` | [RelativeTimeRange](#relative-time-range) | `RelativeTimeRange` | | | | |

### <span id="alert-query-export"></span> AlertQueryExport

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ------------------- | ----------------------------------------- | ------------------- | :------: | ------- | ----------- | ------- |
| `datasourceUid` | string | string | | | | |
| `model` | [interface{}](#interface) | `interface{}` | | | | |
| `queryType` | string | string | | | | |
| `refId` | string | string | | | | |
| `relativeTimeRange` | [RelativeTimeRange](#relative-time-range) | `RelativeTimeRange` | | | | |

### <span id="alert-rule-export"></span> AlertRuleExport

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| --------------- | ----------------------------------------- | --------------------- | :------: | ------- | --------------------------------------------------------------------------------------------------- | ------- |
| `annotations` | map of string | `map[string]string` | | | | |
| `condition` | string | string | | | | |
| `dashboardUid` | string | string | | | | |
| `data` | [][AlertQueryExport](#alert-query-export) | `[]*AlertQueryExport` | | | | |
| `execErrState` | string | string | | | | |
| `for` | [Duration](#duration) | Duration | | | | |
| `keepFiringFor` | [Duration](#duration) | Duration | | | 조건이 더 이상 충족되지 않은 후 경보가 계속 발생하는 기간입니다. 경보 플래핑을 방지합니다. | `2m` |
| `isPaused` | boolean | `bool` | | | | |
| `labels` | map of string | `map[string]string` | | | | |
| `noDataState` | string | string | | | | |
| `panelId` | int64 (formatted integer) | int64 | | | | |
| `title` | string | string | | | | |
| `uid` | string | string | | | | |

### <span id="alert-rule-group"></span> AlertRuleGroup

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ----------- | ------------------------------------------------- | ------------------------- | :------: | ------- | ----------- | ------- |
| `folderUid` | string | string | | | | |
| `interval` | int64 (formatted integer) | int64 | | | | |
| `rules` | [][ProvisionedAlertRule](#provisioned-alert-rule) | `[]*ProvisionedAlertRule` | | | | |
| `title` | string | string | | | | |

### <span id="alert-rule-group-export"></span> AlertRuleGroupExport

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ---------- | --------------------------------------- | -------------------- | :------: | ------- | ----------- | ------- |
| `folder` | string | string | | | | |
| `interval` | [Duration](#duration) | Duration | | | | |
| `name` | string | string | | | | |
| `orgId` | int64 (formatted integer) | int64 | | | | |
| `rules` | [][AlertRuleExport](#alert-rule-export) | `[]*AlertRuleExport` | | | | |

### <span id="alerting-file-export"></span> AlertingFileExport

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| --------------- | --------------------------------------------------------- | ----------------------------- | :------: | ------- | ----------- | ------- |
| `apiVersion` | int64 (formatted integer) | int64 | | | | |
| `contactPoints` | [][ContactPointExport](#contact-point-export) | `[]*ContactPointExport` | | | | |
| `groups` | [][AlertRuleGroupExport](#alert-rule-group-export) | `[]*AlertRuleGroupExport` | | | | |
| `policies` | [][NotificationPolicyExport](#notification-policy-export) | `[]*NotificationPolicyExport` | | | | |

### <span id="contact-point-export"></span> ContactPointExport

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ----------- | ------------------------------------ | ------------------- | :------: | ------- | ----------- | ------- |
| `name` | string | string | | | | |
| `orgId` | int64 (formatted integer) | int64 | | | | |
| `receivers` | [][ReceiverExport](#receiver-export) | `[]*ReceiverExport` | | | | |

### <span id="contact-points"></span> ContactPoints

[][EmbeddedContactPoint](#embedded-contact-point)

### <span id="duration"></span> Duration

| 이름 | 유형 | Go 유형 | 기본값 | 설명 | 예 |
| ---------- | ------ | ------- | ------- | ----------- | ------- |
| `Duration` | string | int64 | | | |

### <span id="embedded-contact-point"></span> EmbeddedContactPoint

EmbeddedContactPoint는 Grafana 관리형 경보에서 사용하는 수신 지점 유형입니다.

수신 지점을 만들 때 `EmbeddedContactPoint.name` 프로퍼티는 새 수신 지점을 기존 수신 지점에 추가할지를 결정합니다. UI에서는 이름이 같은 수신 지점이 단일 수신 지점 아래에 함께 묶입니다.

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ----------------------- | ------------- | ------- | :------: | ------- | ---------------------------------------------------------------------------------- | ----------------------- |
| `disableResolveMessage` | boolean | `bool` | | | | false |
| `name` | string | string | | | `name`은 UI에서 이름이 같은 여러 수신 지점을 묶습니다. | `webhook_1` |
| `provenance` | string | string | | | | |
| `settings` | [JSON](#json) | JSON | ✓ | | | |
| `type` | string | string | ✓ | | | `webhook` |
| `uid` | string | string | | | UID는 수신 지점의 고유 식별자입니다. UID는 사용자가 설정할 수 있습니다. | `my_external_reference` |

### <span id="json"></span> Json

[interface{}](#interface)

### <span id="match-regexps"></span> MatchRegexps

[MatchRegexps](#match-regexps)

### <span id="match-type"></span> MatchType

| 이름 | 유형 | Go 유형 | 기본값 | 설명 | 예 |
| ----------- | ------------------------- | ------- | ------- | ----------- | ------- |
| `MatchType` | int64 (formatted integer) | int64 | | | |

### <span id="matcher"></span> Matcher

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ------- | ------------------------ | --------- | :------: | ------- | ----------- | ------- |
| `Name` | string | string | | | | |
| `Type` | [MatchType](#match-type) | MatchType | | | | |
| `Value` | string | string | | | | |

### <span id="matchers"></span> Matchers

> Matchers는 정렬 가능한 Matcher의 슬라이스이며, Stringer를 구현하고,
> LabelSet을 슬라이스의 모든 Matcher와 비교하는 Matches 메서드를
> 제공합니다. Matchers를 사용하는 일부 코드에서는 정렬되어 있어야 할 수도 있습니다.

[][Matcher](#matcher)

### <span id="mute-time-interval"></span> MuteTimeInterval

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ---------------- | -------------------------------- | ----------------- | :------: | ------- | ------------------- | ------- |
| `name` | string | string | | | | |
| `time_intervals` | [][TimeInterval](#time-interval) | `[]*TimeInterval` | | | | |
| `version` | string | string | | | 리소스의 버전 | |

### <span id="mute-timing-export"></span> MuteTimingExport

**프로퍼티**

### <span id="mute-timings-export"></span> MuteTimingsExport

**프로퍼티**

### <span id="mute-timings"></span> MuteTimings

[][MuteTimeInterval](#mute-time-interval)

### <span id="not-found"></span> NotFound

[interface{}](#interface)

### <span id="notification-policy-export"></span> NotificationPolicyExport

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| -------- | ---------------------------- | ---------------------------- | :------: | ------- | ----------- | ------- |
| `Policy` | [RouteExport](#route-export) | [RouteExport](#route-export) | | | 인라인 | |
| `orgId` | int64 (formatted integer) | int64 | | | | |

### <span id="notification-template"></span> NotificationTemplate

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ------------ | ------------------------- | ------------------------- | :------: | ------- | ------------------- | ------- |
| `name` | string | string | | | | |
| `provenance` | [Provenance](#provenance) | [Provenance](#provenance) | | | | |
| `template` | string | string | | | | |
| `version` | string | string | | | 리소스의 버전 | |

### <span id="notification-template-content"></span> NotificationTemplateContent

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ---------- | ------ | ------- | :------: | ------- | ------------------------------------------------------- | ------- |
| `template` | string | string | | | | |
| `version` | string | string | | | 리소스의 버전입니다. 새 템플릿의 경우 비어 있어야 합니다. | |

### <span id="notification-templates"></span> NotificationTemplates

[][NotificationTemplate](#notification-template)

### <span id="object-matchers"></span> ObjectMatchers

[Matchers](#matchers)

#### 인라인 모델

### <span id="permission-denied"></span> PermissionDenied

[interface{}](#interface)

### <span id="provenance"></span> Provenance

| 이름 | 유형 | Go 유형 | 기본값 | 설명 | 예 |
| ------------ | ------ | ------- | ------- | ----------- | ------- |
| `Provenance` | string | string | | | |

### <span id="provisioned-alert-rule"></span> ProvisionedAlertRule

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ------------- | ---------------------------- | ------------------------- | :------: | ------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `annotations` | map of string | `map[string]string` | | | 선택적 키-값 쌍입니다. `__dashboardUid__`와 `__panelId__`는 함께 설정해야 하며, 하나만 설정할 수 없습니다. | `{"runbook_url":"https://supercoolrunbook.com/page/13"}` |
| `condition` | string | string | ✓ | | | `A` |
| `data` | [][AlertQuery](#alert-query) | `[]*AlertQuery` | ✓ | | | `[{"datasourceUid":"__expr__","model":{"conditions":[{"evaluator":{"params":[0,0],"type":"gt"},"operator":{"type":"and"},"query":{"params":[]},"reducer":{"params":[],"type":"avg"},"type":"query"}],"datasource":{"type":"__expr__","uid":"__expr__"},"expression":"1 == 1","hide":false,"intervalMs":1000,"maxDataPoints":43200,"refId":"A","type":"math"},"queryType":"","refId":"A","relativeTimeRange":{"from":0,"to":0}}]` |
| execErrState | string | string | ✓ | | | |
| `folderUID` | string | string | ✓ | | | `project_x` |
| `for` | [Duration](#duration) | [Duration](#duration) | ✓ | | | |
| `id` | int64 (formatted integer) | int64 | | | | |
| `isPaused` | boolean | `bool` | | | | `false` |
| `labels` | map of string | `map[string]string` | | | | `{"team":"sre-team-1"}` |
| `noDataState` | string | string | ✓ | | | |
| `orgID` | int64 (formatted integer) | `int64 | ✓ | | | |
| `provenance` | [Provenance](#provenance) | [Provenance](#provenance) | | | | |
| `record` | [Record](#record) | [Record](#record) | | | 기록 규칙 설정입니다. 이 값이 있으면 경보 규칙이 아니라 기록 규칙입니다. | `{"metric":"http_requests:rate5m:sum","from":"A","target_datasource_uid":"my-prom"}` |
| `ruleGroup` | string | string | ✓ | | | `eval_group_1` |
| `title` | string | string | ✓ | | | `Always firing` |
| `uid` | string | string | | | | |
| `updated` | date-time (formatted string) | `strfmt.DateTime` | | | | |

### <span id="provisioned-alert-rules"></span> ProvisionedAlertRules

[][ProvisionedAlertRule](#provisioned-alert-rule)

### <span id="raw-message"></span> RawMessage

[interface{}](#interface)

### <span id="record"></span> Record

> Record는 쿼리 결과를 미리 계산하여 새 시계열 메트릭으로 저장하는 기록 규칙의 설정을 정의합니다.

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ----------------------- | ------ | ------- | :------: | ------- | -------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| `metric` | string | string | ✓ | | 만들 새 메트릭의 이름입니다. 공백이 없는 유효한 Prometheus 메트릭 이름이어야 합니다. | `http_requests:rate5m:sum` |
| `from` | string | string | ✓ | | 기록되는 메트릭의 소스로 사용할 쿼리 참조 ID(refId)입니다. | `A` |
| `target_datasource_uid` | string | string | | | 결과를 기록할 Prometheus 호환 데이터 소스의 UID입니다. 지정하지 않으면 설정된 기본값을 사용합니다. | `my-prometheus-datasource-uid` |

### <span id="receiver-export"></span> ReceiverExport

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ----------------------- | -------------------------- | ---------- | :------: | ------- | ----------- | ------- |
| `disableResolveMessage` | boolean | `bool` | | | | |
| `settings` | [RawMessage](#raw-message) | RawMessage | | | | |
| `type` | string | string | | | | |
| `uid` | string | string | | | | |

### <span id="regexp"></span> Regexp

> Regexp는 Longest 같은 설정 메서드를 제외하면
> 여러 고루틴이 동시에 사용해도 안전합니다.

[interface{}](#interface)

### <span id="relative-time-range"></span> RelativeTimeRange

> RelativeTimeRange는 요청의 쿼리별 시작 시각과
> 종료 시각입니다.

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ------ | --------------------- | -------- | :------: | ------- | ----------- | ------- |
| `from` | [Duration](#duration) | Duration | | | | |
| `to` | [Duration](#duration) | Duration | | | | |

### <span id="route"></span> Route

> Route는 경보를 처리하는 방법에 대한 정의가 들어 있는 노드입니다. ObjectMatchers 프로퍼티를 추가한다는 점에서
> 업스트림 alertmanager를 수정한 것입니다.

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| --------------------- | ---------------------------------- | ------------------- | :------: | ------- | --------------------------------------- | ------- |
| `continue` | boolean | `bool` | | | | |
| `group_by` | []string | `[]string` | | | | |
| `group_interval` | string | string | | | | |
| `group_wait` | string | string | | | | |
| `match` | map of string | `map[string]string` | | | 사용 중단되었습니다. v1.0 릴리스 전에 제거합니다. | |
| `match_re` | [MatchRegexps](#match-regexps) | `MatchRegexps` | | | | |
| `matchers` | [Matchers](#matchers) | `Matchers` | | | | |
| `mute_time_intervals` | []string | `[]string` | | | | |
| `object_matchers` | [ObjectMatchers](#object-matchers) | `ObjectMatchers` | | | | |
| `provenance` | [Provenance](#provenance) | Provenance | | | | |
| `receiver` | string | string | | | | |
| `repeat_interval` | string | string | | | | |
| `routes` | [][Route](#route) | `[]*Route` | | | | |

### <span id="route-export"></span> RouteExport

> RouteExport는 definitions.Route를 프로비저닝 파일로 내보낸 형태입니다. 프로비저닝 파일 형식에서 사용할 수 없는
> 필드를 숨기는 데 필요합니다. 대안은 이러한 필드를 제외하는 사용자 지정 MarshalJSON과 MarshalYAML을 정의하는 것입니다.

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| --------------------- | ---------------------------------- | ------------------- | :------: | ------- | --------------------------------------- | ------- |
| `continue` | boolean | `bool` | | | | |
| `group_by` | []string | `[]string` | | | | |
| `group_interval` | string | string | | | | |
| `group_wait` | string | string | | | | |
| `match` | map of string | `map[string]string` | | | 사용 중단되었습니다. v1.0 릴리스 전에 제거합니다. | |
| `match_re` | [MatchRegexps](#match-regexps) | `MatchRegexps` | | | | |
| `matchers` | [Matchers](#matchers) | `Matchers` | | | | |
| `mute_time_intervals` | []string | `[]string` | | | | |
| `object_matchers` | [ObjectMatchers](#object-matchers) | `ObjectMatchers` | | | | |
| `receiver` | string | string | | | | |
| `repeat_interval` | string | string | | | | |
| `routes` | [][RouteExport](#route-export) | `[]*RouteExport` | | | | |

### <span id="time-interval"></span> TimeInterval

> TimeInterval은 시간의 간격을 설명합니다. ContainsTime은 golang 시간이 간격 안에
> 포함되는지 알려 줍니다.

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| --------------- | -------------------------- | -------------- | :------: | ------- | ----------- | ------- |
| `days_of_month` | []string | []string | | | | |
| `location` | string | string | | | | |
| `months` | []string | []string | | | | |
| `times` | [][TimeRange](#time-range) | `[]*TimeRange` | | | | |
| `weekdays` | []string | []string | | | | |
| `years` | []string | []string | | | | |

### <span id="time-range"></span> TimeRange

> 예를 들어 오후 4:00부터 하루의 끝까지는 1020에서 시작하고 1440에서 끝납니다.

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ------------ | ------ | ------- | :------: | ------- | ----------- | ----------------------- |
| `end_time` | string | string | | | | `"end_time": "24:00"` |
| `start_time` | string | string | | | | `"start_time": "18:00"` |

### <span id="validation-error"></span> ValidationError

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ----- | ------ | ------- | :------: | ------- | ----------- | --------------- |
| `msg` | string | string | | | | `error message` |

### <span id="generic-public-error"></span> GenericPublicError

**프로퍼티**

| 이름 | 유형 | Go 유형 | 필수 | 기본값 | 설명 | 예 |
| ------------ | ---------- | ---------------- | :------: | ------- | ------------------------------------------------------------------------ | ------- |
| `statusCode` | string | string | ✓ | | HTTP 상태 코드 | |
| `messageId` | string | string | ✓ | | 오류의 고유 코드 | |
| `message` | string | string | | | 오류 메시지 | |
| `extra` | map of any | `map[string]any` | | | 오류에 대한 추가 정보입니다. 형식은 오류 코드에 따라 다릅니다. | |
