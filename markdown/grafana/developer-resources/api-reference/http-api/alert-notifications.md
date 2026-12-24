<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/alert-notifications/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 경보 알림 HTTP API

!!! note

    Grafana 13.0 이상에서 사용할 수 있습니다.

    이 API는 새 Grafana API 구조를 따릅니다. 자세한 내용은 [Grafana의 API 구조](apis.md) 문서를 참고하세요.

    레거시 [경보 프로비저닝 HTTP API](api-legacy/alerting_provisioning.md)는 아직 사용할 수 있습니다. 이 API는 [경보 규칙 HTTP API](alert-rules.md)와 함께 레거시 API를 일부 대체합니다. 두 API가 어떻게 대응하는지 알아보려면 [레거시 경보 프로비저닝 API에서 마이그레이션하기](#migrate-from-the-legacy-alerting-provisioning-api)를 참고하세요.

    **이 문서에는 API의 최신 버전이 담겨 있지 않을 수 있습니다. 사용 가능한 엔드포인트의 최신 목록은 Swagger의 [notifications.alerting.grafana.app/v1beta1](https://play.grafana.org/swagger?api=notifications.alerting.grafana.app-v1beta1)을 참고하세요.**

    이 API는 `beta` 상태이므로 향후 릴리스에서 변경될 수 있습니다.

이 API를 사용하여 Grafana 관리형 경보 알림 리소스를 관리합니다. 수신 지점(`Receiver`), 알림 정책 트리(`RoutingTree`), 알림 템플릿 그룹(`TemplateGroup`), 음소거 시간과 활성 시간 간격(`TimeInterval`), 억제 규칙(`InhibitionRule`), 외부 Alertmanager 동기화 설정(`Config`)이 여기에 포함됩니다.

Grafana는 하위 호환성을 위해 `v0alpha1`도 제공합니다. 새로운 통합에는 `v1beta1`을 사용하세요.

## 시작하기 전에

시작하기 전에 다음을 갖추었는지 확인하세요.

- **Grafana Alerting 활성화:** 인스턴스에서 Grafana Alerting이 활성화되어 있어야 합니다.
- **API 인증:** 서비스 계정 토큰 또는 기본 인증(OSS 및 Enterprise)으로 인증합니다. [HTTP API 인증](authentication.md)을 참고하세요.

## 요구 사항

기본적으로 **Viewer** 기본 역할의 사용자는 알림 리소스를 읽을 수 있고, **Editor** 또는 **Admin** 기본 역할의 사용자는 이를 만들고, 업데이트하고, 삭제할 수 있습니다(싱글턴 `Config` 리소스를 업데이트하려면 **Admin** 역할이 필요합니다).

Grafana Enterprise 또는 Grafana Cloud를 실행하면서 리소스별 역할, 범위, `grafana.com/provenance`의 출처(provenance) 권한을 포함한 세분화된 역할 기반 접근 제어(RBAC) 권한을 설정하려면 [Grafana Alerting의 RBAC 설정하기](../../../alerting/set-up/configure-rbac/index.md)를 참고하세요.

## 수신자(수신 지점)

`Receiver` 리소스(`receivers`)는 수신 지점을 나타내며, 이메일, Slack, PagerDuty, 웹훅 등 모든 알림 통합을 단일 객체로 묶습니다.

### 스키마

`Receiver` 리소스의 `metadata`와 `spec`에는 다음 필드가 있습니다.

- **`metadata.name`:** 만들 때는 선택 사항입니다(제공하는 경우 DNS와 호환되는 소문자 UID여야 하며, 그렇지 않으면 Grafana가 생성합니다). URL 경로에서 수신자를 식별합니다. 반면 `spec.title`은 라우팅 트리와 경보 규칙에서 참조하는 수신 지점 이름입니다.
- **`spec.title`:** 필수입니다. 수신 지점의 표시 이름입니다.
- **`spec.integrations`:** 알림 통합의 필수 배열입니다. 각 항목에는 `type`(예: `email`, `slack`, `webhook`), `version`(예: `1`), `settings`, 선택적 `disableResolveMessage`, 선택적 `uid`(Grafana가 할당), 그리고 `settings`의 어떤 키가 암호화되어 저장되는지 나타내는 읽기 전용 `secureFields`를 지정합니다.

### 엔드포인트

다음 표에는 `Receiver` 리소스의 주요 엔드포인트가 나열되어 있습니다. `PATCH`, 컬렉션 `DELETE`, `POST /receivers/search`는 [Swagger](https://play.grafana.org/swagger?api=notifications.alerting.grafana.app-v1beta1)를 참고하세요.

**기본 경로:** `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/`

`{namespace}`를 사용 중인 네임스페이스로 바꿉니다. 어떤 네임스페이스를 사용해야 하는지 알아보려면 [API 개요](apis.md)를 참고하세요.

| 메서드 | 요약 | 경로 |
| ------ | --------------------------------------------------------------- | ------------------------ |
| GET | [수신자 나열하기](#list-receivers) | `receivers` |
| GET | [수신자 가져오기](#get-a-receiver) | `receivers/{name}` |
| POST | [수신자 만들기](#create-a-receiver) | `receivers` |
| PUT | [수신자 업데이트하기](#update-a-receiver) | `receivers/{name}` |
| DELETE | [수신자 삭제하기](#delete-a-receiver) | `receivers/{name}` |
| POST | [수신자 통합 테스트하기](#test-a-receiver-integration) | `receivers/{name}/test` |
| GET | [통합 유형 스키마 나열하기](#list-integration-type-schemas) | `integrationtypeschemas` |

#### 수신자 나열하기

`GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers`

네임스페이스에서 읽기 권한이 있는 모든 `Receiver` 리소스를 나열합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

다음 예제는 네임스페이스의 수신자를 나열합니다.

```http
GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/receivers HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `items`에 `Receiver` 항목이 들어 있는 `ReceiverList` 객체와 함께 `200 OK`를 반환합니다.

#### 수신자 가져오기

`GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers/{name}`

`metadata.name`으로 `Receiver` 리소스를 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 수신자의 `metadata.name`입니다.

##### 요청 예

다음 예제는 수신자를 가져옵니다.

```http
GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/receivers/oncall-webhook HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 [수신자 만들기](#create-a-receiver)에 나온 `Receiver` 객체와 함께 `200 OK`를 반환합니다.

#### 수신자 만들기

`POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers`

모든 알림 통합이 포함된 수신 지점을 만듭니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

다음 예제는 웹훅 통합이 있는 수신 지점을 만듭니다.

```http
POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/receivers HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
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
          "url": "https://example.com/alerts/webhook",
          "httpMethod": "POST"
        }
      }
    ]
  }
}
```

`<SERVICE_ACCOUNT_TOKEN>`을 수신 지점 만들기 권한이 있는 토큰으로 바꿉니다.

##### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 201 Created
Content-Type: application/json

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

#### 수신자 업데이트하기

`PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers/{name}`

기존 `Receiver` 리소스를 교체합니다. 마지막으로 읽은 최신 버전의 `metadata.resourceVersion`을 포함하거나, 부분 업데이트에는 `PATCH`를 사용하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 수신자의 `metadata.name`입니다.

##### 요청 예

다음 예제는 수신자를 업데이트합니다.

```http
PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/receivers/oncall-webhook HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "kind": "Receiver",
  "metadata": {
    "name": "oncall-webhook",
    "resourceVersion": "a1b2c3d4e5f60718"
  },
  "spec": {
    "title": "On-call webhook",
    "integrations": [
      {
        "uid": "d9e8f7a6b5c4",
        "type": "webhook",
        "version": "1",
        "disableResolveMessage": true,
        "settings": {
          "url": "https://example.com/alerts/webhook",
          "httpMethod": "POST"
        }
      }
    ]
  }
}
```

##### 응답 예

응답은 업데이트된 `Receiver` 객체 및 새 `metadata.resourceVersion`과 함께 `200 OK`를 반환합니다.

#### 수신자 삭제하기

`DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers/{name}`

`metadata.name`으로 `Receiver` 리소스를 삭제합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 수신자의 `metadata.name`입니다.

##### 요청 예

다음 예제는 수신자를 삭제합니다.

```http
DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/receivers/oncall-webhook HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 삭제된 `Receiver` 객체(또는 `Status` 객체)와 함께 `200 OK`를 반환합니다.

#### 수신자 통합 테스트하기

`POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers/{name}/test`

하나의 통합을 통해 테스트 경보 알림을 보냅니다. 저장된 통합을 테스트하려면 기존 수신자의 `metadata.name`을 `{name}`으로 전달하고(저장된 비밀을 재사용하는 경우 `integration.uid`를 참조), 저장하기 전에 새 통합을 테스트하려면 `-`를 `{name}`으로 전달합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 수신자의 `metadata.name`입니다. 저장되지 않은 수신자의 경우 `-`입니다.

##### 요청 예

다음 예제는 저장되지 않은 웹훅 통합을 테스트합니다.

```http
POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/receivers/-/test HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "integration": {
    "type": "webhook",
    "version": "1",
    "settings": {
      "url": "https://example.com/alerts/webhook"
    }
  },
  "alert": {
    "labels": {
      "alertname": "TestAlert",
      "severity": "warning"
    },
    "annotations": {
      "summary": "Test notification"
    }
  }
}
```

##### 응답 예

다음 예제는 응답을 보여 줍니다.

```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "status": "success",
  "duration": "124ms"
}
```

#### 통합 유형 스키마 나열하기

`GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/integrationtypeschemas`

Grafana 인스턴스에서 지원하는 알림 통합의 `type` 값, 버전, `settings` 필드 정의를 반환합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

다음 예제는 통합 유형 스키마를 나열합니다.

```http
GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/integrationtypeschemas HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 각 통합 유형의 스키마 정의가 들어 있는 `items` 배열과 함께 `200 OK`를 반환합니다.

### 세부 정보

- **이름과 제목:** URL 경로는 `metadata.name`(수신 지점의 UID)으로 수신 지점을 가리키지만, 라우팅 트리와 경보 규칙의 `notificationSettings.receiver`는 `spec.title`로 수신 지점을 참조합니다.
- **암호화된 필드:** 비밀 설정(예: 웹훅 토큰이나 API 키)은 호출자에게 비밀 읽기 권한이 없으면 `GET`에서 평문으로 반환되지 않습니다. 대신 `secureFields`가 어떤 키가 암호화되어 저장되는지 표시합니다.

## 라우팅 트리(알림 정책)

`RoutingTree` 리소스(`routingtrees`)는 발생한 경보를 수신 지점으로 라우팅하는 알림 정책 트리를 정의합니다.

### 스키마

`RoutingTree` 리소스의 `spec`에는 다음 필드가 있습니다.

- **`spec.defaults`:** 필수인 루트 라우트 기본값이며, `receiver`(수신 지점의 `spec.title`)와 선택적 `group_by`, `group_wait`, `group_interval`, `repeat_interval`이 있습니다.
- **`spec.routes`:** 하위 정책의 배열입니다. 각 하위 정책에는 `continue`(`true` 또는 `false`), 선택적 `receiver`, `matchers`(`label`, `type`, `value`. 여기서 `type`은 `=`, `!=`, `=~` 또는 `!~`), `group_by`, `mute_time_intervals`, `active_time_intervals`, `group_wait`, `group_interval`, `repeat_interval`, 중첩된 `routes`를 지정합니다.

### 엔드포인트

다음 표에는 `RoutingTree` 리소스의 주요 엔드포인트가 나열되어 있습니다. `PATCH`, 컬렉션 `DELETE`, `POST /routingtrees/search`는 [Swagger](https://play.grafana.org/swagger?api=notifications.alerting.grafana.app-v1beta1)를 참고하세요.

**기본 경로:** `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/`

| 메서드 | 요약 | 경로 |
| ------ | ----------------------------------------------------------- | --------------------- |
| GET | [라우팅 트리 나열하기](#list-routing-trees) | `routingtrees` |
| GET | [라우팅 트리 가져오기](#get-a-routing-tree) | `routingtrees/{name}` |
| POST | [이름이 지정된 라우팅 트리 만들기](#create-a-named-routing-tree) | `routingtrees` |
| PUT | [라우팅 트리 업데이트하기](#update-a-routing-tree) | `routingtrees/{name}` |
| DELETE | [라우팅 트리 삭제하기](#delete-a-routing-tree) | `routingtrees/{name}` |

#### 라우팅 트리 나열하기

`GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees`

네임스페이스의 기본 라우팅 트리(`user-defined`)와 이름이 지정된 모든 라우팅 트리를 나열합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

```http
GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/routingtrees HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `items`에 `RoutingTree` 항목이 들어 있는 `RoutingTreeList` 객체와 함께 `200 OK`를 반환합니다.

#### 라우팅 트리 가져오기

`GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees/{name}`

`metadata.name`으로 `RoutingTree` 리소스를 가져옵니다(기본 정책 트리에는 `user-defined` 또는 `default`를 사용).

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 기본 트리의 경우 `user-defined`(또는 `default`), 그 밖에는 이름이 지정된 라우팅 트리의 `metadata.name`입니다.

##### 요청 예

```http
GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/routingtrees/user-defined HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `RoutingTree` 객체와 함께 `200 OK`를 반환합니다.

#### 이름이 지정된 라우팅 트리 만들기

`POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees`

경보 규칙이 `notificationSettings.type: "NamedRoutingTree"`로 대상 지정할 수 있는, 이름이 지정된 추가 `RoutingTree` 리소스를 만듭니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

```http
POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/routingtrees HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "kind": "RoutingTree",
  "metadata": {
    "name": "platform-routing"
  },
  "spec": {
    "defaults": {
      "receiver": "On-call webhook",
      "group_by": ["grafana_folder", "alertname"]
    },
    "routes": []
  }
}
```

##### 응답 예

응답은 생성된 `RoutingTree` 객체와 함께 `201 Created`를 반환합니다.

#### 라우팅 트리 업데이트하기

`PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees/{name}`

기본 라우팅 트리(`user-defined`) 또는 이름이 지정된 라우팅 트리를 교체합니다. 먼저 현재 `RoutingTree`를 가져온 다음 그 `metadata.resourceVersion`을 포함하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 기본 트리의 경우 `user-defined`(또는 `default`), 그 밖에는 이름이 지정된 라우팅 트리의 `metadata.name`입니다.

##### 요청 예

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
    "resourceVersion": "<RESOURCE_VERSION>"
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

`<RESOURCE_VERSION>`을 `GET .../routingtrees/user-defined`에서 얻은 `metadata.resourceVersion`으로, `<SERVICE_ACCOUNT_TOKEN>`을 토큰으로 바꿉니다.

##### 응답 예

성공하면 Grafana는 업데이트된 `RoutingTree` 객체와 함께 `200 OK`를 반환합니다.

#### 라우팅 트리 삭제하기

`DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees/{name}`

기본 라우팅 트리(`user-defined`)를 인스턴스 기본값으로 재설정하거나, 이름이 지정된 라우팅 트리를 삭제합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 기본 트리의 경우 `user-defined`(또는 `default`), 그 밖에는 이름이 지정된 라우팅 트리의 `metadata.name`입니다.

##### 요청 예

```http
DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/routingtrees/platform-routing HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 삭제된(또는 재설정된) `RoutingTree` 객체와 함께 `200 OK`를 반환합니다.

### 세부 정보

모든 조직에는 `metadata.name`이 `user-defined`로 설정된 기본 알림 정책 트리가 있습니다(Grafana는 요청에서 `default`도 별칭으로 허용합니다). `user-defined`와 `default`는 모두 예약되어 있으므로, `POST /routingtrees`로 이름이 지정된 라우팅 트리를 만들 때 사용자 지정 이름으로 사용할 수 없습니다.

## 템플릿 그룹

`TemplateGroup` 리소스(`templategroups`)는 수신 지점 통합에서 참조하는 재사용 가능한 Go 알림 템플릿을 저장합니다.

### 스키마

`TemplateGroup` 리소스의 `spec`에는 다음 필드가 있습니다.

- **`spec.title`:** 필수입니다. 템플릿 그룹의 표시 이름입니다.
- **`spec.content`:** 필수입니다. Go 템플릿 구문(`{{ define "..." }}...{{ end }}`)으로 작성한 알림 템플릿 정의입니다.
- **`spec.kind`:** 필수입니다. 템플릿 종류이며 `grafana`(기본값) 또는 `mimir`입니다.

### 엔드포인트

다음 표에는 `TemplateGroup` 리소스의 주요 엔드포인트가 나열되어 있습니다. `PATCH`, 컬렉션 `DELETE`, `POST /templategroups/search`는 [Swagger](https://play.grafana.org/swagger?api=notifications.alerting.grafana.app-v1beta1)를 참고하세요.

**기본 경로:** `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/`

| 메서드 | 요약 | 경로 |
| ------ | --------------------------------------------------- | ----------------------- |
| GET | [템플릿 그룹 나열하기](#list-template-groups) | `templategroups` |
| GET | [템플릿 그룹 가져오기](#get-a-template-group) | `templategroups/{name}` |
| POST | [템플릿 그룹 만들기](#create-a-template-group) | `templategroups` |
| PUT | [템플릿 그룹 업데이트하기](#update-a-template-group) | `templategroups/{name}` |
| DELETE | [템플릿 그룹 삭제하기](#delete-a-template-group) | `templategroups/{name}` |

#### 템플릿 그룹 나열하기

`GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups`

네임스페이스의 모든 `TemplateGroup` 리소스를 나열합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

```http
GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/templategroups HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `items`에 `TemplateGroup` 항목이 들어 있는 `TemplateGroupList` 객체와 함께 `200 OK`를 반환합니다.

#### 템플릿 그룹 가져오기

`GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups/{name}`

`metadata.name`으로 `TemplateGroup` 리소스를 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 템플릿 그룹의 `metadata.name`입니다.

##### 요청 예

```http
GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/templategroups/slack-summary HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `TemplateGroup` 객체와 함께 `200 OK`를 반환합니다.

#### 템플릿 그룹 만들기

`POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups`

`TemplateGroup` 리소스를 만듭니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

```http
POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/templategroups HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "kind": "TemplateGroup",
  "metadata": {
    "name": "slack-summary"
  },
  "spec": {
    "title": "slack-summary",
    "kind": "grafana",
    "content": "{{ define \"slack.summary\" }}[{{ .Status | toUpper }}] {{ .CommonLabels.alertname }}{{ end }}"
  }
}
```

##### 응답 예

응답은 생성된 `TemplateGroup` 객체와 함께 `201 Created`를 반환합니다.

#### 템플릿 그룹 업데이트하기

`PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups/{name}`

기존 `TemplateGroup` 리소스를 교체합니다. 마지막으로 읽은 최신 버전의 `metadata.resourceVersion`을 포함하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 템플릿 그룹의 `metadata.name`입니다.

##### 요청 예

```http
PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/templategroups/slack-summary HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "kind": "TemplateGroup",
  "metadata": {
    "name": "slack-summary",
    "resourceVersion": "<RESOURCE_VERSION>"
  },
  "spec": {
    "title": "slack-summary",
    "kind": "grafana",
    "content": "{{ define \"slack.summary\" }}[{{ .Status | toUpper }}] {{ .CommonLabels.alertname }} ({{ .CommonLabels.severity }}){{ end }}"
  }
}
```

##### 응답 예

응답은 업데이트된 `TemplateGroup` 객체와 함께 `200 OK`를 반환합니다.

#### 템플릿 그룹 삭제하기

`DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups/{name}`

`metadata.name`으로 `TemplateGroup` 리소스를 삭제합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 템플릿 그룹의 `metadata.name`입니다.

##### 요청 예

```http
DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/templategroups/slack-summary HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 삭제된 `TemplateGroup` 객체(또는 `Status` 객체)와 함께 `200 OK`를 반환합니다.

### 세부 정보

`spec.content` 안에서 `{{ define "..." }}`로 정의한 명명된 템플릿은 같은 네임스페이스의 여러 수신 지점 통합에서 참조할 수 있습니다.

## 시간 간격(음소거 시간)

`TimeInterval` 리소스(`timeintervals`)는 음소거 시간이나 활성 시간 간격으로 참조할 수 있는 반복 일정을 정의합니다.

### 스키마

`TimeInterval` 리소스의 `spec`에는 다음 필드가 있습니다.

- **`spec.name`:** 필수입니다. 라우팅 트리와 경보 규칙의 `mute_time_intervals` 및 `active_time_intervals`에서 참조하는 일정 이름입니다.
- **`spec.time_intervals`:** 일정 항목의 필수 배열입니다. 각 항목에는 `times`(`HH:MM` 형식의 `start_time`과 `end_time`), `weekdays`(예: `saturday`, `sunday` 또는 `monday:friday`), `days_of_month`, `months`, `years`, IANA `location`(예: `UTC` 또는 `America/New_York`)을 지정할 수 있습니다.

### 엔드포인트

다음 표에는 `TimeInterval` 리소스의 주요 엔드포인트가 나열되어 있습니다. `PATCH`, 컬렉션 `DELETE`, `POST /timeintervals/search`는 [Swagger](https://play.grafana.org/swagger?api=notifications.alerting.grafana.app-v1beta1)를 참고하세요.

**기본 경로:** `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/`

| 메서드 | 요약 | 경로 |
| ------ | ------------------------------------------------- | ---------------------- |
| GET | [시간 간격 나열하기](#list-time-intervals) | `timeintervals` |
| GET | [시간 간격 가져오기](#get-a-time-interval) | `timeintervals/{name}` |
| POST | [시간 간격 만들기](#create-a-time-interval) | `timeintervals` |
| PUT | [시간 간격 업데이트하기](#update-a-time-interval) | `timeintervals/{name}` |
| DELETE | [시간 간격 삭제하기](#delete-a-time-interval) | `timeintervals/{name}` |

#### 시간 간격 나열하기

`GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals`

네임스페이스의 모든 `TimeInterval` 리소스를 나열합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

```http
GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/timeintervals HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `items`에 `TimeInterval` 항목이 들어 있는 `TimeIntervalList` 객체와 함께 `200 OK`를 반환합니다.

#### 시간 간격 가져오기

`GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals/{name}`

`metadata.name`으로 `TimeInterval` 리소스를 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 시간 간격의 `metadata.name`입니다.

##### 요청 예

```http
GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/timeintervals/weekends HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `TimeInterval` 객체와 함께 `200 OK`를 반환합니다.

#### 시간 간격 만들기

`POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals`

`TimeInterval` 리소스를 만듭니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

```http
POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/timeintervals HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "kind": "TimeInterval",
  "metadata": {
    "name": "weekends"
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

##### 응답 예

응답은 생성된 `TimeInterval` 객체와 함께 `201 Created`를 반환합니다.

#### 시간 간격 업데이트하기

`PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals/{name}`

기존 `TimeInterval` 리소스를 교체합니다. 마지막으로 읽은 최신 버전의 `metadata.resourceVersion`을 포함하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 시간 간격의 `metadata.name`입니다.

##### 요청 예

```http
PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/timeintervals/weekends HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "kind": "TimeInterval",
  "metadata": {
    "name": "weekends",
    "resourceVersion": "<RESOURCE_VERSION>"
  },
  "spec": {
    "name": "Weekends",
    "time_intervals": [
      {
        "weekdays": ["saturday", "sunday"],
        "location": "Europe/London"
      }
    ]
  }
}
```

##### 응답 예

응답은 업데이트된 `TimeInterval` 객체와 함께 `200 OK`를 반환합니다.

#### 시간 간격 삭제하기

`DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals/{name}`

`metadata.name`으로 `TimeInterval` 리소스를 삭제합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 시간 간격의 `metadata.name`입니다.

##### 요청 예

```http
DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/timeintervals/weekends HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 삭제된 `TimeInterval` 객체(또는 `Status` 객체)와 함께 `200 OK`를 반환합니다.

### 세부 정보

라우팅 트리나 경보 규칙의 `mute_time_intervals` 또는 `active_time_intervals`에서 아직 참조되고 있는 `TimeInterval`을 삭제하면 `409 Conflict`가 반환됩니다.

## 억제 규칙

`InhibitionRule` 리소스(`inhibitionrules`)는 일치하는 소스 경보가 발생하는 동안 대상 경보의 알림을 억제합니다.

### 스키마

`InhibitionRule` 리소스에는 유효한 DNS 하위 도메인 이름인 `metadata.name`이 필요하며, `spec`에는 다음 필드가 있습니다.

- **`spec.source_matchers`:** 다른 경보를 억제하는, 발생한 경보를 식별하는 매처(`label`, `type`, `value`. 여기서 `type`은 `=`, `!=`, `=~` 또는 `!~`)의 필수 배열이며 최소 하나가 있어야 합니다.
- **`spec.target_matchers`:** 억제할 경보를 식별하는 매처의 필수 배열이며 최소 하나가 있어야 합니다.
- **`spec.equal`:** 억제가 적용되려면 소스 경보와 대상 경보에서 값이 같아야 하는 레이블 이름의 선택적 배열입니다.

### 엔드포인트

다음 표에는 `InhibitionRule` 리소스의 주요 엔드포인트가 나열되어 있습니다. `PATCH`, 컬렉션 `DELETE`, `POST /inhibitionrules/search`는 [Swagger](https://play.grafana.org/swagger?api=notifications.alerting.grafana.app-v1beta1)를 참고하세요.

**기본 경로:** `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/`

| 메서드 | 요약 | 경로 |
| ------ | ------------------------------------------------------- | ------------------------ |
| GET | [억제 규칙 나열하기](#list-inhibition-rules) | `inhibitionrules` |
| GET | [억제 규칙 가져오기](#get-an-inhibition-rule) | `inhibitionrules/{name}` |
| POST | [억제 규칙 만들기](#create-an-inhibition-rule) | `inhibitionrules` |
| PUT | [억제 규칙 업데이트하기](#update-an-inhibition-rule) | `inhibitionrules/{name}` |
| DELETE | [억제 규칙 삭제하기](#delete-an-inhibition-rule) | `inhibitionrules/{name}` |

#### 억제 규칙 나열하기

`GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/inhibitionrules`

네임스페이스의 모든 `InhibitionRule` 리소스를 나열합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

```http
GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/inhibitionrules HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `items`에 `InhibitionRule` 항목이 들어 있는 `InhibitionRuleList` 객체와 함께 `200 OK`를 반환합니다.

#### 억제 규칙 가져오기

`GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/inhibitionrules/{name}`

`metadata.name`으로 `InhibitionRule` 리소스를 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 억제 규칙의 `metadata.name`입니다.

##### 요청 예

```http
GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/inhibitionrules/840967b51b1bbda8 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `InhibitionRule` 객체와 함께 `200 OK`를 반환합니다.

#### 억제 규칙 만들기

`POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/inhibitionrules`

`InhibitionRule` 리소스를 만듭니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

```http
POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/inhibitionrules HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "kind": "InhibitionRule",
  "metadata": {
    "name": "critical-inhibits-warning"
  },
  "spec": {
    "source_matchers": [
      {
        "label": "severity",
        "type": "=",
        "value": "critical"
      }
    ],
    "target_matchers": [
      {
        "label": "severity",
        "type": "=",
        "value": "warning"
      }
    ],
    "equal": ["cluster"]
  }
}
```

##### 응답 예

응답은 생성된 `InhibitionRule` 객체와 함께 `201 Created`를 반환합니다.

#### 억제 규칙 업데이트하기

`PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/inhibitionrules/{name}`

기존 `InhibitionRule` 리소스를 교체합니다. 마지막으로 읽은 최신 버전의 `metadata.resourceVersion`을 포함하세요.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 억제 규칙의 `metadata.name`입니다.

##### 요청 예

```http
PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/inhibitionrules/840967b51b1bbda8 HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "kind": "InhibitionRule",
  "metadata": {
    "name": "840967b51b1bbda8",
    "resourceVersion": "<RESOURCE_VERSION>"
  },
  "spec": {
    "source_matchers": [
      {
        "label": "severity",
        "type": "=",
        "value": "critical"
      }
    ],
    "target_matchers": [
      {
        "label": "severity",
        "type": "=",
        "value": "warning"
      }
    ],
    "equal": ["cluster", "namespace"]
  }
}
```

##### 응답 예

응답은 업데이트된 `InhibitionRule` 객체와 함께 `200 OK`를 반환합니다.

#### 억제 규칙 삭제하기

`DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/inhibitionrules/{name}`

`metadata.name`으로 `InhibitionRule` 리소스를 삭제합니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.
- `{name}`: 억제 규칙의 `metadata.name`입니다.

##### 요청 예

```http
DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/inhibitionrules/840967b51b1bbda8 HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 삭제된 `InhibitionRule` 객체(또는 `Status` 객체)와 함께 `200 OK`를 반환합니다.

### 세부 정보

Grafana가 대상 경보의 알림을 억제하려면 `spec.equal`에 나열된 모든 레이블에서 소스 경보와 대상 경보의 값이 같아야 합니다.

## Alertmanager 동기화 설정

`Config` 리소스(`configs`)는 관리용 알림 설정을 위한 조직별 싱글턴(`metadata.name: "default"`)입니다.

### 스키마

`Config` 리소스의 `spec`과 `status`에는 다음 필드가 있습니다.

- **`spec.externalAlertmanagerSync.datasourceUid`:** Alertmanager 설정을 주기적으로 동기화해 올 Mimir 또는 Cortex Alertmanager 데이터 소스의 선택적 UID입니다. 비어 있으면 동기화가 비활성화됩니다.
- **`status.conditions`:** 동기화 상태를 보고하는 읽기 전용 Kubernetes 방식 조건입니다(예: `ExternalAlertmanagerSynced`).
- **`status.externalAlertmanagerSync`:** 마지막 동기화 실행에 대한 읽기 전용 관측 정보입니다(`datasourceUid`, `api` 또는 `ini`로 설정되는 `origin`, 가져온 라우팅 트리의 `identifier`).

### 엔드포인트

다음 표에는 싱글턴 `Config` 리소스의 주요 엔드포인트가 나열되어 있습니다. `PATCH`와 `/status` 엔드포인트는 [Swagger](https://play.grafana.org/swagger?api=notifications.alerting.grafana.app-v1beta1)를 참고하세요.

**기본 경로:** `/apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/`

| 메서드 | 요약 | 경로 |
| ------ | --------------------------------------------------------------------------------------------------- | ----------------- |
| GET | [외부 Alertmanager 동기화 설정 가져오기](#get-external-alertmanager-sync-configuration) | `configs/default` |
| PUT | [외부 Alertmanager 동기화 설정 업데이트하기](#update-external-alertmanager-sync-configuration) | `configs/default` |

#### 외부 Alertmanager 동기화 설정 가져오기

`GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/configs/default`

`status`의 현재 동기화 상태를 포함하여 조직의 `Config` 싱글턴을 가져옵니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

```http
GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/configs/default HTTP/1.1
Accept: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

##### 응답 예

응답은 `Config` 싱글턴 객체와 함께 `200 OK`를 반환합니다.

#### 외부 Alertmanager 동기화 설정 업데이트하기

`PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/configs/default`

`default` `Config` 싱글턴의 `spec.externalAlertmanagerSync.datasourceUid`를 업데이트합니다(`PATCH`도 사용할 수 있습니다). 사용자는 `POST`로 다른 이름의 `Config`를 만들거나 `DELETE`로 `configs/default`를 삭제할 수 없습니다.

**경로 매개변수**:

- `{namespace}`: 어떤 네임스페이스를 사용해야 하는지 자세히 알아보려면 [API 개요](apis.md)를 참고하세요.

##### 요청 예

```http
PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/default/configs/default HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "apiVersion": "notifications.alerting.grafana.app/v1beta1",
  "kind": "Config",
  "metadata": {
    "name": "default",
    "resourceVersion": "<RESOURCE_VERSION>"
  },
  "spec": {
    "externalAlertmanagerSync": {
      "datasourceUid": "<ALERTMANAGER_DATASOURCE_UID>"
    }
  }
}
```

##### 응답 예

응답은 업데이트된 `Config` 싱글턴 객체와 함께 `200 OK`를 반환합니다.

### 세부 정보

`spec.externalAlertmanagerSync.datasourceUid`를 업데이트하려면 `alerting.syncExternalAlertmanager` 기능 토글이 활성화되어 있고 `grafana.ini`의 `unified_alerting.external_alertmanager_uid` 설정이 지정되지 않은 상태여야 합니다(`grafana.ini`에 설정되어 있으면 운영자의 재정의가 우선하며 API 쓰기는 거부됩니다).

## 상태 코드

다음 절에는 이 페이지의 엔드포인트가 반환하는 상태 코드가 리소스별로 나열되어 있습니다.

### 수신자(수신 지점)

수신자 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `200` | 정상. | [수신자 나열](#list-receivers), [가져오기](#get-a-receiver), [업데이트](#update-a-receiver), [삭제](#delete-a-receiver), [통합 유형 스키마 나열](#list-integration-type-schemas) |
| `200` | 정상(전달이 `success`인지 `failure`인지는 응답 본문의 `status`에서 확인). | [테스트](#test-a-receiver-integration) |
| `201` | 생성됨. | [만들기](#create-a-receiver) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 유효하지 않은 리소스 이름 또는 유효하지 않은 통합 설정). | [만들기](#create-a-receiver) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 유효하지 않은 통합 설정, 다른 수신자가 이미 사용 중인 `spec.title`, 또는 수신자가 가져온 Alertmanager 설정에 속함). | [업데이트](#update-a-receiver) |
| `400` | 잘못된 요청(수신자가 가져온 Alertmanager 설정에 속함). | [삭제](#delete-a-receiver) |
| `400` | 잘못된 요청(유효하지 않은 통합 설정). | [테스트](#test-a-receiver-integration) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | [수신자 나열](#list-receivers), [가져오기](#get-a-receiver), [업데이트](#update-a-receiver), [삭제](#delete-a-receiver), [테스트](#test-a-receiver-integration), [통합 유형 스키마 나열](#list-integration-type-schemas) |
| `403` | 접근 거부됨(RBAC 권한 또는 출처 권한 누락). | [만들기](#create-a-receiver) |
| `404` | 수신자를 찾을 수 없음. | [가져오기](#get-a-receiver), [업데이트](#update-a-receiver), [삭제](#delete-a-receiver) |
| `404` | 수신자 또는 통합을 찾을 수 없음. | [테스트](#test-a-receiver-integration) |
| `409` | 충돌(같은 `metadata.name` 또는 `spec.title`을 가진 수신자가 이미 있음). | [만들기](#create-a-receiver) |
| `409` | 충돌(`metadata.resourceVersion`이 저장된 버전과 일치하지 않거나, 프로비저닝된 리소스가 참조하는 수신자의 이름을 변경함). | [업데이트](#update-a-receiver) |
| `409` | 충돌(수신자가 아직 알림 정책이나 경보 규칙에서 참조되고 있거나, `resourceVersion` 사전 조건이 일치하지 않음). | [삭제](#delete-a-receiver) |

### 라우팅 트리(알림 정책)

라우팅 트리 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `200` | 정상. | [나열](#list-routing-trees), [가져오기](#get-a-routing-tree), [업데이트](#update-a-routing-tree) |
| `200` | 삭제됨(`user-defined`의 경우 재설정됨). | [삭제](#delete-a-routing-tree) |
| `201` | 생성됨. | [만들기](#create-a-named-routing-tree) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 유효하지 않은 이름 또는 유효하지 않은 라우트 설정). | [만들기](#create-a-named-routing-tree) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 유효하지 않은 라우트 설정, 또는 라우팅 트리가 가져온 Alertmanager 설정에 속함). | [업데이트](#update-a-routing-tree) |
| `400` | 잘못된 요청(라우팅 트리가 가져온 Alertmanager 설정에 속함). | [삭제](#delete-a-routing-tree) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | 모든 엔드포인트 |
| `404` | 라우팅 트리를 찾을 수 없음. | [가져오기](#get-a-routing-tree), [업데이트](#update-a-routing-tree), [삭제](#delete-a-routing-tree) |
| `409` | 충돌(같은 `metadata.name`을 가진 라우팅 트리가 이미 있거나, `user-defined`처럼 예약된 이름이거나, 가져온 라우팅 트리와 충돌함). | [만들기](#create-a-named-routing-tree) |
| `409` | 충돌(`metadata.resourceVersion`이 저장된 버전과 일치하지 않음). | [업데이트](#update-a-routing-tree) |
| `409` | 충돌(`resourceVersion` 사전 조건이 일치하지 않음). | [삭제](#delete-a-routing-tree) |

### 템플릿 그룹

템플릿 그룹 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `200` | 정상. | [나열](#list-template-groups), [가져오기](#get-a-template-group), [업데이트](#update-a-template-group), [삭제](#delete-a-template-group) |
| `201` | 생성됨. | [만들기](#create-a-template-group) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 유효하지 않은 이름, 유효하지 않은 Go 템플릿 구문, 또는 같은 `spec.title`을 가진 템플릿 그룹이 이미 있음). | [만들기](#create-a-template-group) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 유효하지 않은 Go 템플릿 구문, 다른 템플릿 그룹이 이미 사용 중인 `spec.title`, 또는 템플릿 그룹이 가져온 Alertmanager 설정에 속함). | [업데이트](#update-a-template-group) |
| `400` | 잘못된 요청(템플릿 그룹이 가져온 Alertmanager 설정에 속함). | [삭제](#delete-a-template-group) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | 모든 엔드포인트 |
| `404` | 템플릿 그룹을 찾을 수 없음. | [가져오기](#get-a-template-group), [업데이트](#update-a-template-group), [삭제](#delete-a-template-group) |
| `409` | 충돌(같은 `metadata.name`을 가진 템플릿 그룹이 이미 있음). | [만들기](#create-a-template-group) |
| `409` | 충돌(`metadata.resourceVersion`이 저장된 버전과 일치하지 않음). | [업데이트](#update-a-template-group) |
| `409` | 충돌(`resourceVersion` 사전 조건이 일치하지 않음). | [삭제](#delete-a-template-group) |

### 시간 간격(음소거 시간)

시간 간격 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `200` | 정상. | [나열](#list-time-intervals), [가져오기](#get-a-time-interval), [업데이트](#update-a-time-interval), [삭제](#delete-a-time-interval) |
| `201` | 생성됨. | [만들기](#create-a-time-interval) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 유효하지 않은 일정 구문, 또는 같은 `spec.name`을 가진 시간 간격이 이미 있음). | [만들기](#create-a-time-interval) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 유효하지 않은 일정 구문, 다른 시간 간격이 이미 사용 중인 `spec.name`, 또는 시간 간격이 가져온 Alertmanager 설정에 속함). | [업데이트](#update-a-time-interval) |
| `400` | 잘못된 요청(시간 간격이 가져온 Alertmanager 설정에 속함). | [삭제](#delete-a-time-interval) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | 모든 엔드포인트 |
| `404` | 시간 간격을 찾을 수 없음. | [가져오기](#get-a-time-interval), [업데이트](#update-a-time-interval), [삭제](#delete-a-time-interval) |
| `409` | 충돌(같은 `metadata.name`을 가진 시간 간격이 이미 있음). | [만들기](#create-a-time-interval) |
| `409` | 충돌(`metadata.resourceVersion`이 저장된 버전과 일치하지 않거나, 프로비저닝된 리소스가 참조하는 시간 간격의 이름을 변경함). | [업데이트](#update-a-time-interval) |
| `409` | 충돌(시간 간격이 아직 라우팅 트리나 경보 규칙에서 참조되고 있거나, `resourceVersion` 사전 조건이 일치하지 않음). | [삭제](#delete-a-time-interval) |

### 억제 규칙

억제 규칙 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `200` | 정상. | [나열](#list-inhibition-rules), [가져오기](#get-an-inhibition-rule), [업데이트](#update-an-inhibition-rule), [삭제](#delete-an-inhibition-rule) |
| `201` | 생성됨. | [만들기](#create-an-inhibition-rule) |
| `400` | 잘못된 요청(유효하지 않은 JSON, 누락되거나 유효하지 않은 `metadata.name`, `source_matchers` 또는 `target_matchers` 누락, 유효하지 않은 매처 구문, 또는 같은 `metadata.name`을 가진 억제 규칙이 이미 있음). | [만들기](#create-an-inhibition-rule) |
| `400` | 잘못된 요청(유효하지 않은 JSON, `source_matchers` 또는 `target_matchers` 누락, 유효하지 않은 매처 구문, 또는 억제 규칙이 가져온 Alertmanager 설정에 속함). | [업데이트](#update-an-inhibition-rule) |
| `400` | 잘못된 요청(억제 규칙이 가져온 Alertmanager 설정에 속함). | [삭제](#delete-an-inhibition-rule) |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | 모든 엔드포인트 |
| `404` | 억제 규칙을 찾을 수 없음. | [가져오기](#get-an-inhibition-rule), [업데이트](#update-an-inhibition-rule), [삭제](#delete-an-inhibition-rule) |
| `409` | 충돌(`metadata.resourceVersion`이 저장된 버전과 일치하지 않음). | [업데이트](#update-an-inhibition-rule) |
| `409` | 충돌(`resourceVersion` 사전 조건이 일치하지 않음). | [삭제](#delete-an-inhibition-rule) |

### Alertmanager 동기화 설정

Alertmanager 동기화 설정 엔드포인트는 다음 상태 코드를 반환합니다.

| 코드 | 의미 | 반환하는 엔드포인트 |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `200` | 정상. | 모든 엔드포인트 |
| `401` | 인증되지 않음. | 모든 엔드포인트 |
| `403` | 접근 거부됨. | [가져오기](#get-external-alertmanager-sync-configuration) |
| `403` | 접근 거부됨 또는 업데이트가 거부됨(기능 토글이 비활성화됨, 운영자의 `grafana.ini` 재정의가 설정됨, 데이터 소스를 찾을 수 없거나 적합하지 않음, 또는 설정이 아직 초기화되지 않음). | [업데이트](#update-external-alertmanager-sync-configuration) |
| `404` | 싱글턴 설정이 아직 초기화되지 않음. | [가져오기](#get-external-alertmanager-sync-configuration) |
| `409` | 충돌(`metadata.resourceVersion`이 저장된 버전과 일치하지 않음). | [업데이트](#update-external-alertmanager-sync-configuration) |

`POST`나 `DELETE`로 이 설정을 만들거나 삭제할 수 없습니다. 이러한 요청은 모든 사용자에게 `403`을 반환합니다.

## 레거시 경보 프로비저닝 API에서 마이그레이션하기

이 API는 [경보 규칙 HTTP API](alert-rules.md)와 함께 레거시 [경보 프로비저닝 HTTP API](api-legacy/alerting_provisioning.md)를 일부 대체합니다. 구체적으로 이 API는 수신 지점, 알림 정책, 템플릿 그룹, 음소거 시간의 CRUD 엔드포인트를 대체하며, 스테이징된 Alertmanager 설정, 이름이 지정된 라우팅 트리, 억제 규칙, 수신자 테스트에 대한 지원을 추가합니다.

다음 표는 레거시 알림 엔드포인트가 `notifications.alerting.grafana.app/v1beta1`에 어떻게 대응하는지 보여 줍니다.

| 레거시 엔드포인트 | 새 엔드포인트 |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `GET /api/v1/provisioning/contact-points` | `GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers` |
| `POST /api/v1/provisioning/contact-points` | `POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers` |
| `PUT /api/v1/provisioning/contact-points/:uid` | `PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers/{name}` |
| `DELETE /api/v1/provisioning/contact-points/:uid` | `DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/receivers/{name}` |
| `GET /api/v1/provisioning/policies` | `GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees/user-defined` |
| `PUT /api/v1/provisioning/policies` | `PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees/user-defined` |
| `DELETE /api/v1/provisioning/policies` | `DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/routingtrees/user-defined` |
| `GET /api/v1/provisioning/templates` | `GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups` |
| `GET /api/v1/provisioning/templates/:name` | `GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups/{name}` |
| `PUT /api/v1/provisioning/templates/:name` | `POST` 또는 `PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups/{name}` |
| `DELETE /api/v1/provisioning/templates/:name` | `DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/templategroups/{name}` |
| `GET /api/v1/provisioning/mute-timings` | `GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals` |
| `GET /api/v1/provisioning/mute-timings/:name` | `GET /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals/{name}` |
| `POST /api/v1/provisioning/mute-timings` | `POST /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals` |
| `PUT /api/v1/provisioning/mute-timings/:name` | `PUT /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals/{name}` |
| `DELETE /api/v1/provisioning/mute-timings/:name` | `DELETE /apis/notifications.alerting.grafana.app/v1beta1/namespaces/{namespace}/timeintervals/{name}` |
| `GET /api/v1/provisioning/*/export` | 이 API에는 대응하는 것이 없습니다. 파일 프로비저닝 내보내기는 레거시 API에 남아 있습니다. |
| `POST /api/access-control/receivers/:uid/*` | 이 API에는 대응하는 것이 없습니다. 수신자 접근 제어 권한은 `/api/access-control/receivers/*`에 남아 있습니다. |

마이그레이션할 때 다음 차이점을 고려하세요.

- **수신 지점 구조:** 레거시 API는 요청당 하나의 `EmbeddedContactPoint` 통합을 만들거나 업데이트하고, 같은 `name`을 공유하는 통합을 묶습니다. `notifications.alerting.grafana.app/v1beta1`에서는 `Receiver` 리소스가 수신 지점의 모든 통합을 `spec.integrations`에 담으며, 수신 지점의 `metadata.name`으로 가리킵니다.
- **스테이징된 Alertmanager 설정:** 레거시 프로비저닝 엔드포인트와 달리, 이 API는 스테이징된 Alertmanager 설정(예: 가져온 Alertmanager 설정)의 리소스를 반환하고 관리합니다.
- **라우팅 트리:** 루트 알림 정책은 `user-defined` `RoutingTree` 리소스이며(`default`도 별칭으로 허용됨), 별도의 이름이 지정된 라우팅 트리도 관리할 수 있습니다.
- **출처:** 리소스를 UI에서 편집하지 못하게 잠그려면 `X-Disable-Provenance` 요청 헤더를 보내는 대신 `metadata.annotations["grafana.com/provenance"]`를 `"api"`로 설정하세요.
- **경보 규칙:** 경보 규칙과 기록 규칙은 [경보 규칙 HTTP API](alert-rules.md)를 통해 관리합니다.

## 관련 자료

다음 리소스를 활용하여 Grafana Alerting API 작업을 이어 가세요.

- **경보 규칙 HTTP API:** [경보 규칙 HTTP API](alert-rules.md)를 참고하세요.
- **경보 보강 HTTP API:** [경보 보강 HTTP API](alert-enrichment.md)를 참고하세요.
- **알림 설정하기:** [알림 설정하기](../../../alerting/configure-notifications/index.md)를 참고하세요.
- **API 구조:** [Grafana의 API 구조](apis.md)를 참고하세요.
