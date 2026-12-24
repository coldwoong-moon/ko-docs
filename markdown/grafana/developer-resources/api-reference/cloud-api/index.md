<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/cloud-api/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# Grafana Cloud API

Grafana.com API 또는 GCOM API라고도 하는 Grafana Cloud API를 사용하면 [Grafana Cloud 스택](https://grafana.com/docs/grafana-cloud/account-management/cloud-stacks/)의 리소스와 프로그래밍 방식으로 상호작용할 수 있습니다.

다음은 일반 사용이 승인된 정적 엔드포인트와 호출의 목록입니다. 그 밖의 경로는 변경될 수 있으며 일반 사용자용으로 유지 관리되지 않습니다.

!!! note

    대시보드, 경보, 데이터 소스, 사용자 등 Grafana 인스턴스의 리소스를 관리하거나 접근해야 한다면 대신 [HTTP API](../http-api/index.md)를 참고하세요.

## 인증

Cloud API를 사용하려면 Cloud 접근 정책과 토큰을 생성해야 합니다.
Grafana Cloud 접근 정책을 생성하려면 [접근 정책 생성하기](https://grafana.com/docs/grafana-cloud/security-and-account-management/authentication-and-permissions/access-policies/create-access-policies/)를 참고하세요.

API에 대한 요청은 `Authorization` 헤더를 사용하여 인증합니다.

```http
Authorization: Bearer <CLOUD ACCESS POLICY TOKEN>
```

## 접근 정책과 토큰

!!! note

    접근 정책용 Grafana Cloud API 엔드포인트의 요청 속도 제한은 시간당 600회입니다.

접근 정책과 토큰은 `access policy`, `token`, `scope`, `realm`, `labelselector`, `conditions` 리소스를 사용합니다.
이 리소스에 대한 자세한 내용은 [Grafana Cloud 접근 정책](https://grafana.com/docs/grafana-cloud/security-and-account-management/authentication-and-permissions/access-policies/)을 참고하세요.

!!! note

    접근 정책과 토큰은 이름, 조직 ID, 리전의 조합이 고유해야 합니다.

모든 API 요청은 요청의 `Authorization` 헤더에 토큰을 지정해야 합니다.

이 API는 스택 ID, 조직 ID, 리전을 사용합니다.

- 스택 ID: `https://grafana.com/api/orgs/{org}/instances` 엔드포인트에서 가져옵니다.
- 조직 ID: `https://grafana.com/api/orgs/{org}` 엔드포인트에서 가져옵니다.
- 리전: `https://grafana.com/api/orgs/{org}/instances` 엔드포인트에서 스택의 리전을 가져오거나, `https://grafana.com/api/stack-regions` 엔드포인트에서 사용 가능한 모든 리전의 목록을 가져옵니다.

페이지로 나뉘는 엔드포인트는 선택적으로 `pageSize`와 `pageCursor` 쿼리 매개변수를 모두 받습니다.
`pageCursor` 매개변수를 생략하거나 빈 `pageCursor` 값을 제공하면 첫 페이지를 받습니다.

다음 페이지의 URL은 현재 페이지의 `metadata.pagination.nextPage` 프로퍼티에서 얻을 수 있습니다.
이 필드가 `null`이면 마지막 페이지에 도달했으며 남은 레코드가 없습니다.

### 접근 정책 생성하기

`POST` 메서드로 접근 정책을 생성합니다.

```http
POST https://www.grafana.com/api/v1/accesspolicies
```

#### 매개변수

| 이름 | 타입 | 설명 | 필수 |
| -------- | ------ | -------------------------------------------------------------------- | -------- |
| `region` | String | 접근 정책의 리전입니다. 일반적으로 스택이 배포된 곳입니다. | 예 |

#### 요청 본문

| 이름 | 타입 | 설명 | 필수 |
| ------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `name` | String | 접근 정책의 이름입니다. 길이는 1~255자여야 합니다. 영문 소문자(a-z), 숫자(0-9), 하이픈(-), 밑줄(\_)만 포함할 수 있습니다. | 예 |
| `displayName` | String | UI에 표시되는 접근 정책의 표시 이름입니다. 제공하지 않으면 `name`으로 설정됩니다. 길이는 1~255자여야 합니다. | 아니요 |
| `scopes` | List[String] | [**scopes**](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/#scopes)의 목록입니다. | 예 |
| `realms` | List[Realm] | [**realms**](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/#realms)의 목록입니다. | 예 |
| `conditions` | Conditions | 접근 정책과 토큰의 접근을 제한하는 데 사용되는 조건 집합입니다. | 아니요 |

**Realm**

| 이름 | 타입 | 설명 | 필수 |
| --------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| `type` | String | realm의 유형입니다. `org` 또는 `stack`일 수 있습니다. | 예 |
| `identifier` | String | realm의 고유 식별자입니다(realm 유형에 따라 조직 또는 스택의 ID). | 예 |
| `labelPolicies` | List[LabelPolicy] | [레이블 정책](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/#labelpolicy-or-label-selectors)의 목록입니다. 메트릭과 로그에 대한 읽기 권한에서만 사용할 수 있습니다. | 아니요 |

**LabelPolicy**

| 이름 | 타입 | 설명 | 필수 |
| ---------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `selector` | String | [레이블 선택자](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/#labelpolicy-or-label-selectors)입니다. | 예 |

**Conditions**

| 이름 | 타입 | 설명 | 필수 |
| ---------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `allowedSubnets` | List[String] | [IP 범위 기반 접근 제어](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/#ip-range-based-access-control)를 위한 CIDR 표기법의 서브넷 마스크가 있는 IP 주소 배열입니다(IPv4와 IPv6를 모두 지원합니다). | 예 |

요청 예제:

```json
{
  "name": "stack-readers",
  "displayName": "Stack Readers",
  "scopes": ["metrics:read", "logs:read", "traces:read", "alerts:read"],
  "realms": [
    {
      "type": "stack",
      "identifier": "123",
      "labelPolicies": [
        {
          "selector": "{env != \"dev\"}"
        }
      ]
    }
  ],
  "conditions": {
    "allowedSubnets": ["192.168.0.0/24", "10.1.2.99/32"]
  }
}
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------- |
| `200` | 작업 성공 |

응답 예제:

```json
{
  "id": "c45485b6-8321-4cf2-bcec-12006df755ff",
  "orgId": "1",
  "name": "stack-readers",
  "displayName": "Stack Readers",
  "scopes": ["metrics:read", "logs:read", "traces:read", "alerts:read"],
  "realms": [
    {
      "type": "stack",
      "identifier": "123",
      "labelPolicies": [
        {
          "selector": "{env != \"dev\"}"
        }
      ]
    }
  ],
  "conditions": {
    "allowedSubnets": ["192.168.0.0/24", "10.1.2.99/32"]
  },
  "createdAt": "2022-06-08T20:07:21.223Z",
  "updatedAt": "2022-06-08T20:07:21.223Z"
}
```

| 코드 | 설명 |
| ----- | -------------------------------- |
| `400` | 잘못된 요청 |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `409` | 충돌 |

### 접근 정책 목록 조회하기

`GET` 메서드로 지정한 접근 정책을 나열합니다.

```http
GET https://www.grafana.com/api/v1/accesspolicies
```

#### 매개변수

| 이름 | 타입 | 설명 | 필수 |
| ----------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `name` | Query | 필터링할 접근 정책의 이름입니다. | 아니요 |
| `realmType` | String | 쿼리. 사용할 수 있는 값은 `org`와 `stack`입니다. | 아니요 |
| `realmIdentifier` | String | `realmType`이 필요합니다. realm의 식별자입니다. | 아니요 |
| `pageSize` | String | 페이지당 반환할 레코드 수입니다. 기본값은 500이고 최댓값은 500입니다. | 아니요 |
| `pageCursor` | String | 쿼리. 결과를 페이지 단위로 넘기는 데 사용하는 커서입니다. `pageCursor` 매개변수를 생략하거나 빈 `pageCursor` 값을 제공하면 첫 페이지를 받습니다. | 아니요 |
| `region` | String | 쿼리. 접근 정책에 정의된 접근 정책의 리전입니다. 값의 예로는 `us`, `eu`, `au`, `prod-eu-west-3`이 있습니다. 자세한 내용은 [리전 목록 조회하기](#list-regions)를 참고하세요. | 예 |
| `status` | String | 쿼리. 최종 접근 정책 목록을 필터링하는 데 사용할 수 있는 상태입니다. 사용할 수 있는 값은 `active`와 `inactive`입니다. | 아니요 |

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------- |
| `200` | 작업 성공 |

응답 예제:

```json
{
  "items": [
    {
      "id": "c45485b6-8321-4cf2-bcec-12006df755ff",
      "orgId": "1",
      "name": "stack-readers",
      "displayName": "Stack Readers",
      "scopes": ["metrics:read", "logs:read", "traces:read", "alerts:read"],
      "realms": [
        {
          "type": "stack",
          "identifier": "123",
          "labelPolicies": [
            {
              "selector": "{env != \"dev\"}"
            }
          ]
        }
      ],
      "conditions": {
        "allowedSubnets": ["192.168.0.0/24", "10.1.2.99/32"]
      },
      "createdAt": "2022-06-08T16:47:46.151Z",
      "updatedAt": "2022-06-08T16:47:46.151Z",
      "status": "active"
    }
  ],
  "metadata": {
    "pagination": {
      "pageSize": 500,
      "pageCursor": "ZDMyYzZhODktZjU1ZC00NGViLWJmYWEtMTEyYmE2NTFlNDJifDIwMjItMDQtMTFUMTI6NTQ6MDBa",
      "nextPage": "/v1/accesspolicies?pageCursor=ZDMyYzZhODktZjU1ZC00NGViLWJmYWEtMTEyYmE2NTFlNDJifDIwMjItMDQtMTFUMTI6NTQ6MDBa"
    }
  }
}
```

| 코드 | 설명 |
| ----- | -------------------------------- |
| `400` | 잘못된 요청 |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |

### 접근 정책 하나 조회하기

`GET` 메서드로 접근 정책 하나를 조회합니다.

```http
GET https://www.grafana.com/api/v1/accesspolicies/{accessPolicyID}
```

#### 매개변수

| 이름 | 타입 | 설명 | 필수 |
| ---------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `region` | String | 쿼리. 접근 정책에 정의된 접근 정책의 리전입니다. 값의 예로는 `us`, `eu`, `au`, `prod-eu-west-3`이 있습니다. 자세한 내용은 [리전 목록 조회하기](#list-regions)를 참고하세요. | 예 |
| `accessPolicyId` | String | UUID. 경로. 접근 정책의 ID입니다. | 예 |

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------- |
| `200` | 작업 성공 |

응답 예제:

```json
{
  "id": "c45485b6-8321-4cf2-bcec-12006df755ff",
  "orgId": "1",
  "name": "stack-readers",
  "displayName": "Stack Readers",
  "scopes": ["metrics:read", "logs:read", "traces:read", "alerts:read"],
  "realms": [
    {
      "type": "stack",
      "identifier": "123",
      "labelPolicies": [
        {
          "selector": "{env != \"dev\"}"
        }
      ]
    }
  ],
  "conditions": {
    "allowedSubnets": ["192.168.0.0/24", "10.1.2.99/32"]
  },
  "createdAt": "2022-06-08T21:06:27.853Z",
  "updatedAt": "2022-06-08T21:06:27.853Z",
  "status": "active"
}
```

| 코드 | 설명 |
| ----- | -------------------------------- |
| `400` | 잘못된 요청 |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |

### 접근 정책 업데이트하기

`POST` 메서드로 기존 접근 정책을 업데이트합니다.

!!! note

    [IP 범위](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/ip-ranges-access-policies/)를 제거하려면 다음 중 하나를 수행합니다.

    - `allowedSubnets`를 빈 배열(`[]`)로 설정합니다.
    - `conditions`를 `null` 또는 빈 객체(`{}`)로 설정합니다.

```http
POST https://www.grafana.com/api/v1/accesspolicies/{accessPolicyId}
```

#### 매개변수

| 이름 | 타입 | 설명 | 필수 |
| ---------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `region` | String | 쿼리. 접근 정책에 정의된 접근 정책의 리전입니다. 값의 예로는 `us`, `eu`, `au`, `prod-eu-west-3`이 있습니다. 자세한 내용은 [리전 목록 조회하기](#list-regions)를 참고하세요. | 예 |
| `accessPolicyId` | String | (`UUID`). 경로. 접근 정책의 ID입니다. | 예 |

#### 요청 본문

요청 본문은 수정된 접근 정책을 지정합니다.

| 이름 | 타입 | 설명 | 필수 |
| ------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| `displayName` | String | UI에 표시되는 접근 정책의 표시 이름입니다. 길이는 1~255자여야 합니다. | 아니요 |
| `scopes` | List[String] | [**scopes**](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/#scopes)의 목록입니다. | 예 |
| `realms` | List[Realm] | [**realms**](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/#realms)의 목록입니다. | 예 |
| `conditions` | Conditions | 접근 정책과 토큰의 접근을 제한하는 데 사용되는 조건 집합입니다. 빈 객체 `{}`를 제공하면 `conditions`가 완전히 제거됩니다. | 아니요 |
| `status` | String | 접근 정책의 상태입니다. `active` 또는 `inactive`여야 합니다. | 아니요 |

**Realm**

| 이름 | 타입 | 설명 | 필수 |
| --------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| `type` | String | realm의 유형입니다. `org` 또는 `stack`일 수 있습니다. | 예 |
| `identifier` | String | realm의 고유 식별자입니다(realm 유형에 따라 조직 또는 스택의 ID). | 예 |
| `labelPolicies` | List[LabelPolicy] | [레이블 정책](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/#labelpolicy-or-label-selectors)의 목록입니다. 메트릭과 로그에 대한 읽기 권한에서만 사용할 수 있습니다. | 아니요 |

**LabelPolicy**

| 이름 | 타입 | 설명 | 필수 |
| ---------- | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `selector` | String | [레이블 선택자](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/#labelpolicy-or-label-selectors)입니다. | 예 |

**Conditions**

| 이름 | 타입 | 설명 | 필수 |
| ---------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `allowedSubnets` | List[String] | [IP 범위 기반 접근 제어](https://grafana.com/docs/grafana-cloud/account-management/authentication-and-permissions/access-policies/#ip-range-based-access-control)를 위한 CIDR 표기법의 서브넷 마스크가 있는 IP 주소 배열입니다(IPv4와 IPv6를 모두 지원합니다). | 예 |

요청 예제:

```json
{
  "displayName": "Stack Readers",
  "scopes": ["metrics:read", "logs:read", "traces:read", "alerts:read"],
  "realms": [
    {
      "type": "stack",
      "identifier": "123",
      "labelPolicies": [
        {
          "selector": "{env != \"dev\"}"
        }
      ]
    }
  ],
  "conditions": {
    "allowedSubnets": ["192.168.99.100/32"]
  },
  "status": "active"
}
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------- |
| `200` | 작업 성공 |

응답 예제:

```json
{
  "id": "c45485b6-8321-4cf2-bcec-12006df755ff",
  "orgId": "1",
  "name": "stack-readers",
  "displayName": "Stack Readers",
  "scopes": ["metrics:read", "logs:read", "traces:read", "alerts:read"],
  "realms": [
    {
      "type": "stack",
      "identifier": "123",
      "labelPolicies": [
        {
          "selector": "{env != \"dev\"}"
        }
      ]
    }
  ],
  "conditions": {
    "allowedSubnets": ["192.168.99.100/32"]
  },
  "createdAt": "2022-06-08T21:10:37.011Z",
  "updatedAt": "2022-06-08T21:10:37.011Z",
  "status": "active"
}
```

| 코드 | 설명 |
| ----- | -------------------------------- |
| `400` | 잘못된 요청 |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |

### 접근 정책 삭제하기

`DELETE` 메서드로 접근 정책을 제거합니다.

```http
DELETE https://www.grafana.com/api/v1/accesspolicies/{accessPolicyId}
```

#### 매개변수

| 이름 | 타입 | 설명 | 필수 |
| ---------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `region` | String | 쿼리. 접근 정책에 정의된 접근 정책의 리전입니다. 값의 예로는 `us`, `eu`, `au`, `prod-eu-west-3`이 있습니다. 자세한 내용은 [리전 목록 조회하기](#list-regions)를 참고하세요. | 예 |
| `accessPolicyId` | String | (`UUID`). 경로. 접근 정책의 ID입니다. | 예 |

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | ----------------------------------- |
| `204` | 접근 정책이 성공적으로 삭제되었습니다. |
| `400` | 잘못된 요청 |
| `401` | API 토큰이 누락되었거나 유효하지 않음 |

### 토큰 생성하기

`POST` 메서드로 토큰을 생성합니다.

```http
POST https://www.grafana.com/api/v1/tokens
```

#### 매개변수

| 이름 | 타입 | 설명 | 필수 |
| -------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `region` | String | 쿼리. 접근 정책에 정의된 접근 정책의 리전입니다. 값의 예로는 `us`, `eu`, `au`, `prod-eu-west-3`이 있습니다. 자세한 내용은 [리전 목록 조회하기](#list-regions)를 참고하세요. | 예 |

#### 요청 본문

요청 본문에는 생성할 토큰에 대한 세부 정보가 들어 있습니다.

| 이름 | 타입 | 설명 | 필수 |
| ---------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `name` | String | 접근 정책의 이름입니다. 길이는 1~255자여야 합니다. 영문 소문자(a-z), 숫자(0-9), 하이픈(-), 밑줄(\_)만 포함할 수 있습니다. | 예 |
| `displayName` | String | UI에 표시되는 토큰의 표시 이름입니다. 제공하지 않으면 `name`으로 설정됩니다. 길이는 1~255자여야 합니다. | 아니요 |
| `accessPolicyId` | String | 토큰을 생성할 접근 정책의 ID입니다. | 예 |
| `expiresAt` | String | 토큰 만료 날짜입니다. 제공하지 않으면 토큰이 만료되지 않습니다. | 아니요 |

요청 예제:

```json
{
  "accessPolicyId": "c45485b6-8321-4cf2-bcec-12006df755ff",
  "name": "mytoken",
  "displayName": "My Token",
  "expiresAt": "2022-06-08T22:05:46.958Z"
}
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------- |
| `200` | 작업 성공 |

응답 예제:

```json
{
  "id": "c45485b6-8321-4cf2-bcec-12006df755ff",
  "accessPolicyId": "c45485b6-8321-4cf2-bcec-12006df755ff",
  "name": "mytoken",
  "displayName": "My Token",
  "expiresAt": "2022-06-08T22:05:46.959Z",
  "firstUsedAt": "2022-06-08T22:05:46.959Z",
  "lastUsedAt": "2022-06-08T22:05:46.959Z",
  "createdAt": "2022-06-08T22:05:46.959Z",
  "updatedAt": "2022-06-08T22:05:46.959Z",
  "token": "glc_<redacted-example-token>"
}
```

| 코드 | 설명 |
| ----- | ------------------------------- |
| `400` | 잘못된 요청 |
| `401` | API 토큰이 누락되었거나 유효하지 않음 |
| `409` | 충돌 |

### 토큰 목록 조회하기

`GET` 메서드로 토큰 목록을 조회합니다.

```http
GET https://www.grafana.com/api/v1/tokens
```

#### 매개변수

| 이름 | 타입 | 설명 | 필수 |
| ----------------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `accessPolicyId ` | String | 쿼리. 필터링할 접근 정책의 ID입니다. | 아니요 |
| `accessPolicyName` | String | 쿼리. 필터링할 접근 정책의 이름입니다. | 아니요 |
| `accessPolicyRealmType` | String | 쿼리. 접근 정책 realm의 유형입니다. 사용할 수 있는 값은 `org`와 `stack`입니다. | 아니요 |
| `accessPolicyRealmIdentifier` | String | 쿼리. 접근 정책 realm의 식별자입니다. `accessPolicyRealmType.`이 필요합니다. | 아니요 |
| `name` | String | 쿼리. 필터링할 토큰의 이름입니다. | 아니요 |
| `expiresBefore` | String | 쿼리. `expiresAt`이 주어진 시간 이전으로 설정된 토큰을 필터링할 시간(ISO8601 UTC 형식)입니다. | 아니요 |
| `expiresAfter` | String | 쿼리. `expiresAt`이 주어진 시간 이후로 설정된 토큰을 필터링할 시간(ISO8601 UTC 형식)입니다. | 아니요 |
| `pageSize` | String | 쿼리. 페이지당 반환할 레코드 수입니다. 기본값은 `500`이고 최댓값은 `500`입니다. | 아니요 |
| `pageCursor` | String | 쿼리. 결과를 페이지 단위로 넘기는 데 사용하는 커서입니다. `pageCursor` 매개변수를 생략하거나 빈 `pageCursor` 값을 제공하면 첫 페이지를 받습니다. | 아니요 |
| `region` | String | 쿼리. 접근 정책에 정의된 접근 정책의 리전입니다. 값의 예로는 `us`, `eu`, `au`, `prod-eu-west-3`이 있습니다. 자세한 내용은 [리전 목록 조회하기](#list-regions)를 참고하세요. | 예 |
| `accessPolicyStatus` | String | 쿼리. 접근 정책이 주어진 상태에 있는 토큰만 나열하는 필터입니다. 사용할 수 있는 값은 `active`와 `inactive`입니다. | 아니요 |

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------- |
| `200` | 작업 성공 |

응답 예제:

```json
{
  "items": [
    {
      "id": "c45485b6-8321-4cf2-bcec-12006df755ff",
      "accessPolicyId": "c45485b6-8321-4cf2-bcec-12006df755ff",
      "name": "mytoken",
      "displayName": "My Token",
      "expiresAt": "2022-06-08T22:11:05.614Z",
      "firstUsedAt": "2022-06-08T22:11:05.614Z",
      "lastUsedAt": "2022-06-08T22:11:05.614Z",
      "createdAt": "2022-06-08T22:11:05.614Z",
      "updatedAt": "2022-06-08T22:11:05.614Z"
    }
  ],
  "metadata": {
    "pagination": {
      "pageSize": 500,
      "pageCursor": "ZDMyYzZhODktZjU1ZC00NGViLWJmYWEtMTEyYmE2NTFlNDJifDIwMjItMDQtMTFUMTI6NTQ6MDBa",
      "nextPage": "/v1/accesspolicies?pageCursor=ZDMyYzZhODktZjU1ZC00NGViLWJmYWEtMTEyYmE2NTFlNDJifDIwMjItMDQtMTFUMTI6NTQ6MDBa"
    }
  }
}
```

| 코드 | 설명 |
| ----- | ------------------------------- |
| `400` | 잘못된 요청 |
| `401` | API 토큰이 누락되었거나 유효하지 않음 |

### 단일 토큰 조회하기

`GET` 메서드로 지정한 토큰을 조회합니다.

```http
GET https://www.grafana.com/api/v1/tokens/{tokenId}
```

#### 매개변수

| 이름 | 타입 | 설명 | 필수 |
| --------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `region` | String | 쿼리. 접근 정책에 정의된 접근 정책의 리전입니다. 값의 예로는 `us`, `eu`, `au`, `prod-eu-west-3`이 있습니다. 자세한 내용은 [리전 목록 조회하기](#list-regions)를 참고하세요. | 예 |
| `tokenId` | String | (`UUID`). 경로. 토큰의 ID입니다. | 예 |

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------- |
| `200` | 작업 성공 |

응답 예제:

```json
{
  "id": "c45485b6-8321-4cf2-bcec-12006df755ff",
  "accessPolicyId": "c45485b6-8321-4cf2-bcec-12006df755ff",
  "name": "mytoken",
  "displayName": "My Token",
  "expiresAt": "2022-06-09T04:31:23.559Z",
  "firstUsedAt": "2022-06-09T04:31:23.559Z",
  "lastUsedAt": "2022-06-09T04:31:23.559Z",
  "createdAt": "2022-06-09T04:31:23.559Z",
  "updatedAt": "2022-06-09T04:31:23.559Z"
}
```

| 코드 | 설명 |
| ----- | ------------------------------- |
| `400` | 잘못된 요청 |
| `401` | API 토큰이 누락되었거나 유효하지 않음 |

### 토큰 업데이트하기

`POST` 메서드로 지정한 토큰을 업데이트합니다.

```http
POST https://www.grafana.com/api/v1/tokens/{tokenId}
```

#### 매개변수

| 이름 | 타입 | 설명 | 필수 |
| --------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `region` | String | 쿼리. 접근 정책에 정의된 접근 정책의 리전입니다. 값의 예로는 `us`, `eu`, `au`, `prod-eu-west-3`이 있습니다. 자세한 내용은 [리전 목록 조회하기](#list-regions)를 참고하세요. | 예 |
| `tokenId` | String | (`UUID`). 경로. 토큰의 ID입니다. | 예 |

#### 요청 본문

요청 본문에는 토큰에 적용할 업데이트된 값이 들어 있습니다.

| 이름 | 타입 | 설명 | 필수 |
| ------------- | ------ | -------------------------------------------------------------------------------------------------------- | -------- |
| `displayName` | String | UI에 표시되는 토큰의 표시 이름입니다. 길이는 1~255자여야 합니다. | 아니요 |
| `expiresAt` | String | 토큰 만료 날짜(ISO8601 UTC 형식)입니다. 이 필드를 `null`로 설정하면 토큰이 만료되지 않습니다. | 아니요 |

요청 예제:

```json
{
  "displayName": "My token",
  "expiresAt": "2022-06-09T04:43:16.296Z"
}
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------- |
| `200` | 작업 성공 |

응답 예제:

```json
{
  "id": "c45485b6-8321-4cf2-bcec-12006df755ff",
  "accessPolicyId": "c45485b6-8321-4cf2-bcec-12006df755ff",
  "name": "mytoken",
  "displayName": "My token",
  "expiresAt": "2022-06-09T04:43:16.296Z",
  "firstUsedAt": "2022-06-09T04:43:16.296Z",
  "lastUsedAt": "2022-06-09T04:43:16.296Z",
  "createdAt": "2022-06-09T04:43:16.296Z",
  "updatedAt": "2022-06-09T04:43:16.296Z"
}
```

| 코드 | 설명 |
| ----- | ------------------------------- |
| `400` | 잘못된 요청 |
| `401` | API 토큰이 누락되었거나 유효하지 않음 |
| `409` | 충돌. |

### 토큰 삭제하기

`DELETE` 메서드로 지정한 토큰을 제거합니다.

```http
DELETE https://www.grafana.com/api/v1/tokens/{tokenId}
```

#### 매개변수

| 이름 | 타입 | 설명 | 필수 |
| --------- | ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `region` | String | 쿼리. 접근 정책에 정의된 접근 정책의 리전입니다. 값의 예로는 `us`, `eu`, `au`, `prod-eu-west-3`이 있습니다. 자세한 내용은 [리전 목록 조회하기](#list-regions)를 참고하세요. | 예 |
| `tokenId` | String | (`UUID`). 경로. 토큰의 ID입니다. | 예 |

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | ------------------------------- |
| `204` | 토큰이 성공적으로 삭제됨 |
| `400` | 잘못된 요청 |
| `401` | API 토큰이 누락되었거나 유효하지 않음 |

## 스택

!!! note

    Grafana Cloud Free에는 스택 1개가 포함되고 Grafana Cloud Pro에는 최대 3개의 스택이 포함됩니다.
    계정에 스택을 추가하려면 Grafana Cloud 계약 요금제에 대해 [지원팀에 문의](https://grafana.com/contact/)하세요.

### 스택 목록 조회하기

```http
GET https://grafana.com/api/orgs/<ORG_SLUG>/instances
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `403` | 금지됨. |

응답 예제:

```json
{
  "items": [
    {
      "id": 007303,
      "orgId": 052992,
      "orgSlug": "grafanacom",
      "orgName": "grafanacom",
      "type": "grafana",
      "name": "cloudapistack.grafana.net",
      "url": "https://cloudapistack.grafana.net",
      "slug": "cloudapistack",
      "version": "stable",
      "description": "",
      "status": "active",
      "gateway": "istio",
      "createdAt": "2023-01-04T06:43:24.000Z",
      "createdBy": "foobar",
      "updatedAt": null,
      "updatedBy": "",
      "trial": 0,
      "trialExpiresAt": null,
      "clusterId": 69,
      "clusterSlug": "prod-us-central-0",
      "clusterName": "prod-us-central-0",
      "plan": "gcloud",
      "planName": "Grafana Cloud",
      "billingStartDate": "2023-01-04T06:43:23.000Z",
      "billingEndDate": null,
      "billingActiveUsers": 0,
      "billingGrafanaActiveUsers": 0,
      "billingOnCallActiveUsers": 0,
      "currentActiveUsers": 0,
      "currentActiveAdminUsers": 0,
      "currentActiveEditorUsers": 0,
      "currentActiveViewerUsers": 0,
      "dailyUserCnt": 0,
      "dailyAdminCnt": 0,
      "dailyEditorCnt": 0,
      "dailyViewerCnt": 0,
      "dashboardCnt": 8,
      "datasourceCnts": {},
      "userQuota": 10,
      "dashboardQuota": -1,
      "alertQuota": -1,
      "alertCnt": 0,
      "ssl": true,
      "customAuth": true,
      "customDomain": true,
      "support": true,
      "runningVersion": "9.3.2-45365 (commit: ef5286dd77, branch: v9.3.x)",
      "machineLearning": 0,
      "incident": 0,
      "hmInstancePromId": 715391,
      "hmInstancePromUrl": "https://prometheus-us-central1.grafana.net",
      "hmInstancePromName": "cloudapistack-prom",
      "hmInstancePromStatus": "active",
      "hmInstancePromCurrentUsage": 0,
      "hmInstancePromCurrentActiveSeries": 0,
      "hmInstanceGraphiteId": 715392,
      "hmInstanceGraphiteUrl": "https://graphite-prod-10-prod-us-central-0.grafana.net",
      "hmInstanceGraphiteName": "cloudapistack-graphite",
      "hmInstanceGraphiteType": "graphite-v5",
      "hmInstanceGraphiteStatus": "active",
      "hmInstanceGraphiteCurrentUsage": 0,
      "hlInstanceId": 356665,
      "hlInstanceUrl": "https://logs-prod-017.grafana.net",
      "hlInstanceName": "cloudapistack-logs",
      "hlInstanceStatus": "active",
      "hlInstanceCurrentUsage": 0,
      "amInstanceId": 355647,
      "amInstanceName": "cloudapistack-alerts",
      "amInstanceUrl": "https://alertmanager-us-central1.grafana.net",
      "amInstanceStatus": "active",
      "amInstanceGeneratorUrl": "https://cloudapistack.grafana.net",
      "amInstanceGeneratorUrlDatasource": "",
      "htInstanceId": 353178,
      "htInstanceUrl": "https://tempo-us-central1.grafana.net",
      "htInstanceName": "cloudapistack-traces",
      "htInstanceStatus": "active",
      "regionId": 1,
      "regionSlug": "us",
      "links": [
        {
          "rel": "self",
          "href": "/instances/cloudapistack"
        },
        {
          "rel": "org",
          "href": "/orgs/grafanacom"
        },
        {
          "rel": "plugins",
          "href": "/instances/cloudapistack/plugins"
        }
      ]
    }
  ],
  "orderBy": "name",
  "direction": "asc",
  "total": 1,
  "pages": 1,
  "pageSize": 1000000,
  "page": 1,
  "links": [
    {
      "rel": "self",
      "href": "/instances"
    }
  ]
}
```

### 스택의 연결 정보 조회하기

```http
GET https://grafana.com/api/instances/<STACK_SLUG>/connections
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `403` | 금지됨. |

응답 예제:

```json
{
  "privateConnectivityInfo": {
    "tenants": [
      {
        "type": "prometheus",
        "id": 1899232,
        "info": {
          "privateDNS": "cortex-prod-13-cortex-gw.us-east-2.vpce.grafana.net",
          "serviceName": "com.amazonaws.vpce.us-east-2.vpce-svc-0d13a270cd91a0a3a"
        },
        "ipAllowListCNAME": "src-ips.prometheus-prod-13-prod-us-east-0.grafana.net"
      },
      {
        "type": "graphite",
        "id": 1899233,
        "info": {
          "privateDNS": "cortex-prod-13-cortex-gw.us-east-2.vpce.grafana.net",
          "serviceName": "com.amazonaws.vpce.us-east-2.vpce-svc-0d13a270cd91a0a3a"
        },
        "ipAllowListCNAME": "src-ips.prometheus-prod-13-prod-us-east-0.grafana.net"
      },
      {
        "type": "logs",
        "id": 1048899,
        "info": {
          "privateDNS": "loki-prod-006-cortex-gw.us-east-2.vpce.grafana.net",
          "serviceName": "com.amazonaws.vpce.us-east-2.vpce-svc-071e7d98821c1698b"
        },
        "ipAllowListCNAME": "src-ips.logs-prod-006.grafana.net"
      },
      {
        "type": "traces",
        "id": 1043214,
        "info": {
          "privateDNS": "tempo-prod-04-cortex-gw.us-east-2.vpce.grafana.net",
          "serviceName": "com.amazonaws.vpce.us-east-2.vpce-svc-0a830aaea99ecfc91"
        },
        "ipAllowListCNAME": "src-ips.tempo-prod-04-prod-us-east-0.grafana.net"
      },
      {
        "type": "profiles",
        "id": 1091120,
        "info": {
          "privateDNS": "profiles-prod-001-cortex-gw.us-east-2.vpce.grafana.net",
          "serviceName": "com.amazonaws.vpce.us-east-2.vpce-svc-079d447d0143b24e7"
        },
        "ipAllowListCNAME": "src-ips.profiles-prod-001.grafana.net"
      },
      {
        "type": "alerts",
        "id": 947554,
        "ipAllowListCNAME": "src-ips.alertmanager-prod-us-east-0.grafana.net"
      },
      {
        "type": "grafana",
        "id": 1091120,
        "ipAllowListCNAME": null
      }
    ],
    "otlp": {
      "privateDNS": "prod-us-east-0-otlp-gateway.us-east-2.vpce.grafana.net",
      "serviceName": "com.amazonaws.vpce.us-east-2.vpce-svc-0d36af67949f874c4"
    },
    "pdc": {
      "api": {
        "privateDNS": "private-datasource-connect-api.us-east-2.vpce.grafana.net",
        "serviceName": "com.amazonaws.vpce.us-east-2.vpce-svc-0078cfdaab047fc37"
      },
      "gateway": {
        "privateDNS": "private-datasource-connect.us-east-2.vpce.grafana.net",
        "serviceName": "com.amazonaws.vpce.us-east-2.vpce-svc-032570426402bc97e"
      }
    }
  },
  "influxUrl": "https://influx-prod-13-prod-us-east-0.grafana.net",
  "otlpHttpUrl": "https://otlp-gateway-prod-us-east-0.grafana.net",
  "oncallApiUrl": "https://oncall-prod-us-east-0.grafana.net/oncall",
  "appPlatform": {
    "url": "https://app-platform-apiserver-prod-us-east-0.grafana.net",
    "caData": "<SOME-VERY-LONG-PUBLIC-KEY>"
  }
}
```

이 엔드포인트에는 스택이 가진 다양한 테넌트에 연결하는 방법이 들어 있으며,
리전이 AWS인 경우 [AWS PrivateLink](https://grafana.com/docs/grafana-cloud/send-data/aws-privatelink/)도 포함됩니다.

### 스택 생성하기

!!! note

    이 `POST` 요청은 소문자만 받습니다.

```http
POST https://grafana.com/api/instances
```

#### 요청 본문

| 이름 | 타입 | 설명 | 필수 |
| ------------------ | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `name` | String | 스택의 이름입니다. 관례적으로 인스턴스의 URL과 일치합니다. 예: `<STACK_SLUG>.grafana.net`. | 예 |
| `slug` | String | Grafana 인스턴스를 제공할 하위 도메인입니다. 예를 들어 slug를 `<STACK_SLUG>`로 설정하면 인스턴스의 전체 URL은 `https://<STACK_SLUG>.grafana.net`입니다. | 예 |
| `url` | String | 인스턴스에 사용자 지정 도메인을 사용하는 경우 여기에 제공해야 합니다. 예: `"https://grafana.yourdoman.io"`. | 아니요 |
| `region` | String | 스택의 리전을 선택합니다. 예를 들어 미국(`us`)이나 유럽(`eu`)을 지정할 수 있습니다. 선택할 수 있는 리전 목록을 보려면 `GET /api/stack-regions` 엔드포인트를 사용하세요. 자세한 내용은 [리전 목록 조회하기](#list-regions)를 참고하세요. 리전을 지정하지 않으면 기본값은 `us`입니다. | 아니요 |
| `description` | String | 스택의 용도를 설명하는 짧은 텍스트입니다. | 아니요 |
| `labels` | map[String]String | [UI에서](https://grafana.com/docs/grafana-cloud/account-management/cloud-portal/#create-stack-labels) 스택을 시각적으로 구별할 방법을 추가하려면 스택에 레이블을 추가합니다. 레이블은 `key:value` 쌍이며 키와 값 모두 영숫자, `.`, `-` 또는 `/`일 수 있습니다. 레이블은 최대 10개까지 허용됩니다. 예: `{"team":"platform", "environment":"dev"}` | 아니요 |
| `deleteProtection` | Boolean | 스택이 실수로 삭제되는 것을 방지합니다. true로 설정하면 이 보호를 비활성화할 때까지 스택에 대한 삭제 작업이 차단됩니다. 프로덕션이나 중요한 환경에 권장됩니다. | 아니요 |

!!! note

    사용자 지정 도메인의 경우 도메인을 지정하기 전에 `<STACK_SLUG>.grafana.net`을 가리키는 `CNAME` 레코드를 설정해야 합니다.

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `403` | 금지됨. |
| `409` | 충돌. |

응답 예제:

```json
{
  "id": 507363,
  "orgId": 652992,
  "orgSlug": "grafanacom",
  "orgName": "grafanacom",
  "type": "grafana",
  "name": "createcloudstack",
  "url": "https://createcloudstack.grafana.net",
  "slug": "createcloudstack",
  "version": "stable",
  "labels": {
    "key": "value"
  },
  "description": "",
  "status": "active",
  "gateway": "istio",
  "createdAt": "2023-01-04T08:20:07.000Z",
  "createdBy": "testengineer",
  "updatedAt": null,
  "updatedBy": "",
  "trial": 0,
  "trialExpiresAt": null,
  "clusterId": 69,
  "clusterSlug": "prod-us-central-0",
  "clusterName": "prod-us-central-0",
  "plan": "gcloud",
  "planName": "Grafana Cloud",
  "billingStartDate": "2023-01-04T08:20:06.000Z",
  "billingEndDate": null,
  "billingActiveUsers": 0,
  "billingGrafanaActiveUsers": 0,
  "billingOnCallActiveUsers": 0,
  "currentActiveUsers": 0,
  "currentActiveAdminUsers": 0,
  "currentActiveEditorUsers": 0,
  "currentActiveViewerUsers": 0,
  "dailyUserCnt": 0,
  "dailyAdminCnt": 0,
  "dailyEditorCnt": 0,
  "dailyViewerCnt": 0,
  "dashboardCnt": 0,
  "datasourceCnts": {},
  "userQuota": 10,
  "dashboardQuota": -1,
  "alertQuota": -1,
  "alertCnt": 0,
  "ssl": true,
  "customAuth": true,
  "customDomain": true,
  "support": true,
  "runningVersion": "",
  "machineLearning": 0,
  "incident": 0,
  "deleteProtection": true,
  "hmInstancePromId": 715511,
  "hmInstancePromUrl": "https://prometheus-us-central1.grafana.net",
  "hmInstancePromName": "createcloudstack-prom",
  "hmInstancePromStatus": "active",
  "hmInstancePromCurrentUsage": 0,
  "hmInstancePromCurrentActiveSeries": 0,
  "hmInstanceGraphiteId": 715512,
  "hmInstanceGraphiteUrl": "https://graphite-prod-10-prod-us-central-0.grafana.net",
  "hmInstanceGraphiteName": "createcloudstack-graphite",
  "hmInstanceGraphiteType": "graphite-v5",
  "hmInstanceGraphiteStatus": "active",
  "hmInstanceGraphiteCurrentUsage": 0,
  "hlInstanceId": 356725,
  "hlInstanceUrl": "https://logs-prod-017.grafana.net",
  "hlInstanceName": "createcloudstack-logs",
  "hlInstanceStatus": "active",
  "hlInstanceCurrentUsage": 0,
  "amInstanceId": 355707,
  "amInstanceName": "createcloudstack-alerts",
  "amInstanceUrl": "https://alertmanager-us-central1.grafana.net",
  "amInstanceStatus": "active",
  "amInstanceGeneratorUrl": "https://createcloudstack.grafana.net",
  "amInstanceGeneratorUrlDatasource": "",
  "htInstanceId": 353238,
  "htInstanceUrl": "https://tempo-us-central1.grafana.net",
  "htInstanceName": "createcloudstack-traces",
  "htInstanceStatus": "active",
  "regionId": 1,
  "regionSlug": "us",
  "links": [
    {
      "rel": "self",
      "href": "/instances/createcloudstack"
    },
    {
      "rel": "org",
      "href": "/orgs/grafanacom"
    },
    {
      "rel": "plugins",
      "href": "/instances/createcloudstack/plugins"
    }
  ]
}
```

### 스택의 세부 정보 조회하기

```http
GET https://grafana.com/api/instances/<STACK_SLUG>
```

slug로 단일 Grafana Cloud 스택의 세부 정보를 가져옵니다. 이는 페이지로 나뉘는 [스택 목록 조회하기](#list-stacks) 엔드포인트에서 스택을 가져오는 것보다 직접적인 대안입니다.

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `403` | 금지됨. |
| `404` | Cloud 스택을 찾을 수 없습니다. |

응답 예제:

```json
{
  "id": 007303,
  "orgId": 052992,
  "orgSlug": "grafanacom",
  "orgName": "grafanacom",
  "type": "grafana",
  "name": "cloudapistack.grafana.net",
  "url": "https://cloudapistack.grafana.net",
  "slug": "cloudapistack",
  "version": "stable",
  "description": "",
  "status": "active",
  "gateway": "istio",
  "createdAt": "2023-01-04T06:43:24.000Z",
  "createdBy": "foobar",
  "updatedAt": null,
  "updatedBy": "",
  "trial": 0,
  "trialExpiresAt": null,
  "clusterId": 69,
  "clusterSlug": "prod-us-central-0",
  "clusterName": "prod-us-central-0",
  "plan": "gcloud",
  "planName": "Grafana Cloud",
  "billingStartDate": "2023-01-04T06:43:23.000Z",
  "billingEndDate": null,
  "billingActiveUsers": 0,
  "billingGrafanaActiveUsers": 0,
  "billingOnCallActiveUsers": 0,
  "currentActiveUsers": 0,
  "currentActiveAdminUsers": 0,
  "currentActiveEditorUsers": 0,
  "currentActiveViewerUsers": 0,
  "dailyUserCnt": 0,
  "dailyAdminCnt": 0,
  "dailyEditorCnt": 0,
  "dailyViewerCnt": 0,
  "dashboardCnt": 8,
  "datasourceCnts": {},
  "userQuota": 10,
  "dashboardQuota": -1,
  "alertQuota": -1,
  "alertCnt": 0,
  "ssl": true,
  "customAuth": true,
  "customDomain": true,
  "support": true,
  "runningVersion": "9.3.2-45365 (commit: ef5286dd77, branch: v9.3.x)",
  "machineLearning": 0,
  "incident": 0,
  "deleteProtection": false,
  "hmInstancePromId": 715391,
  "hmInstancePromUrl": "https://prometheus-us-central1.grafana.net",
  "hmInstancePromName": "cloudapistack-prom",
  "hmInstancePromStatus": "active",
  "hmInstancePromCurrentUsage": 0,
  "hmInstancePromCurrentActiveSeries": 0,
  "hmInstanceGraphiteId": 715392,
  "hmInstanceGraphiteUrl": "https://graphite-prod-10-prod-us-central-0.grafana.net",
  "hmInstanceGraphiteName": "cloudapistack-graphite",
  "hmInstanceGraphiteType": "graphite-v5",
  "hmInstanceGraphiteStatus": "active",
  "hmInstanceGraphiteCurrentUsage": 0,
  "hlInstanceId": 356665,
  "hlInstanceUrl": "https://logs-prod-017.grafana.net",
  "hlInstanceName": "cloudapistack-logs",
  "hlInstanceStatus": "active",
  "hlInstanceCurrentUsage": 0,
  "amInstanceId": 355647,
  "amInstanceName": "cloudapistack-alerts",
  "amInstanceUrl": "https://alertmanager-us-central1.grafana.net",
  "amInstanceStatus": "active",
  "amInstanceGeneratorUrl": "https://cloudapistack.grafana.net",
  "amInstanceGeneratorUrlDatasource": "",
  "htInstanceId": 353178,
  "htInstanceUrl": "https://tempo-us-central1.grafana.net",
  "htInstanceName": "cloudapistack-traces",
  "htInstanceStatus": "active",
  "regionId": 1,
  "regionSlug": "us",
  "links": [
    {
      "rel": "self",
      "href": "/instances/cloudapistack"
    },
    {
      "rel": "org",
      "href": "/orgs/grafanacom"
    },
    {
      "rel": "plugins",
      "href": "/instances/cloudapistack/plugins"
    }
  ]
}
```

### 스택 업데이트하기

!!! note

    이 `POST` 요청은 소문자만 받습니다.

```http
POST https://grafana.com/api/instances/<STACK_SLUG>
```

#### 요청 본문

| 이름 | 타입 | 설명 | 필수 |
| ------------------ | ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `description` | String | 스택의 용도를 설명하는 짧은 텍스트입니다. | 아니요 |
| `labels` | map[String]String | 스택의 레이블을 업데이트합니다. 레이블은 `key:value` 쌍이며 키와 값 모두 영숫자, `.`, `-` 또는 `/`일 수 있습니다. 레이블은 최대 10개까지 허용됩니다. 레이블을 제거하려면 이 요청에서 생략하기만 하면 됩니다. 모든 레이블을 제거하려면 빈 객체를 보냅니다. 예: `{"team":"platform", "environment":"dev"}` | 아니요 |
| `name` | String | 스택의 이름입니다. 관례적으로 인스턴스의 URL과 일치합니다. 예: `<STACK_SLUG>.grafana.net`. | 아니요 |
| `deleteProtection` | Boolean | 스택의 삭제 보호를 활성화하거나 비활성화합니다. true로 설정하면 스택이 실수로 삭제되는 것을 방지합니다. 삭제를 허용하려면 false로 설정합니다. | 아니요 |

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `403` | 금지됨. |
| `409` | 충돌. |

응답 예제:

```json
{
  "id": 507363,
  "orgId": 652992,
  "orgSlug": "grafanacom",
  "orgName": "grafanacom",
  "type": "grafana",
  "name": "createcloudstack",
  "url": "https://createcloudstack.grafana.net",
  "slug": "createcloudstack",
  "labels": {
    "newkey": "newvalue"
  },
  "version": "stable",
  "description": "",
  "status": "active",
  "gateway": "istio",
  "createdAt": "2023-01-04T08:20:07.000Z",
  "createdBy": "testengineer",
  "updatedAt": null,
  "updatedBy": "",
  "trial": 0,
  "trialExpiresAt": null,
  "clusterId": 69,
  "clusterSlug": "prod-us-central-0",
  "clusterName": "prod-us-central-0",
  "plan": "gcloud",
  "planName": "Grafana Cloud",
  "billingStartDate": "2023-01-04T08:20:06.000Z",
  "billingEndDate": null,
  "billingActiveUsers": 0,
  "billingGrafanaActiveUsers": 0,
  "billingOnCallActiveUsers": 0,
  "currentActiveUsers": 0,
  "currentActiveAdminUsers": 0,
  "currentActiveEditorUsers": 0,
  "currentActiveViewerUsers": 0,
  "dailyUserCnt": 0,
  "dailyAdminCnt": 0,
  "dailyEditorCnt": 0,
  "dailyViewerCnt": 0,
  "dashboardCnt": 0,
  "datasourceCnts": {},
  "userQuota": 10,
  "dashboardQuota": -1,
  "alertQuota": -1,
  "alertCnt": 0,
  "ssl": true,
  "customAuth": true,
  "customDomain": true,
  "support": true,
  "runningVersion": "",
  "machineLearning": 0,
  "incident": 0,
  "deleteProtection": true,
  "hmInstancePromId": 715511,
  "hmInstancePromUrl": "https://prometheus-us-central1.grafana.net",
  "hmInstancePromName": "createcloudstack-prom",
  "hmInstancePromStatus": "active",
  "hmInstancePromCurrentUsage": 0,
  "hmInstancePromCurrentActiveSeries": 0,
  "hmInstanceGraphiteId": 715512,
  "hmInstanceGraphiteUrl": "https://graphite-prod-10-prod-us-central-0.grafana.net",
  "hmInstanceGraphiteName": "createcloudstack-graphite",
  "hmInstanceGraphiteType": "graphite-v5",
  "hmInstanceGraphiteStatus": "active",
  "hmInstanceGraphiteCurrentUsage": 0,
  "hlInstanceId": 356725,
  "hlInstanceUrl": "https://logs-prod-017.grafana.net",
  "hlInstanceName": "createcloudstack-logs",
  "hlInstanceStatus": "active",
  "hlInstanceCurrentUsage": 0,
  "amInstanceId": 355707,
  "amInstanceName": "createcloudstack-alerts",
  "amInstanceUrl": "https://alertmanager-us-central1.grafana.net",
  "amInstanceStatus": "active",
  "amInstanceGeneratorUrl": "https://createcloudstack.grafana.net",
  "amInstanceGeneratorUrlDatasource": "",
  "htInstanceId": 353238,
  "htInstanceUrl": "https://tempo-us-central1.grafana.net",
  "htInstanceName": "createcloudstack-traces",
  "htInstanceStatus": "active",
  "regionId": 1,
  "regionSlug": "us",
  "links": [
    {
      "rel": "self",
      "href": "/instances/createcloudstack"
    },
    {
      "rel": "org",
      "href": "/orgs/grafanacom"
    },
    {
      "rel": "plugins",
      "href": "/instances/createcloudstack/plugins"
    }
  ]
}
```

### 스택 삭제하기

```http
DELETE https://grafana.com/api/instances/<STACK_SLUG>
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `404` | Cloud 스택을 찾을 수 없습니다. |
| `409` | 삭제 보호가 활성화되어 있습니다. |

!!! caution

    `409` 응답 코드를 받으면 스택에 삭제 보호가 활성화되어 있다는 뜻입니다. 스택을 삭제하려면 먼저 스택의 `deleteProtection` 플래그를 비활성화해야 합니다.

응답 예제:

```json
{
  "id": 507366,
  "orgId": 652992,
  "orgSlug": "grafanacom",
  "orgName": "grafanacom",
  "type": "grafana",
  "name": "createcloudstack",
  "url": "https://createcloudstack.grafana.net",
  "slug": "createcloudstack",
  "version": "stable",
  "description": "",
  "status": "deleted",
  "gateway": "istio",
  "createdAt": "2023-01-04T08:22:00.000Z",
  "createdBy": "ishanjain",
  "updatedAt": "2023-01-04T08:30:36.066Z",
  "updatedBy": "ishanjain",
  "trial": 0,
  "trialExpiresAt": null,
  "clusterId": 69,
  "clusterSlug": "prod-us-central-0",
  "clusterName": "prod-us-central-0",
  "plan": "gcloud",
  "planName": "Grafana Cloud",
  "billingStartDate": "2023-01-04T08:21:59.000Z",
  "billingEndDate": "2023-01-04T08:30:36.066Z",
  "billingActiveUsers": 0,
  "billingGrafanaActiveUsers": 0,
  "billingOnCallActiveUsers": 0,
  "currentActiveUsers": 0,
  "currentActiveAdminUsers": 0,
  "currentActiveEditorUsers": 0,
  "currentActiveViewerUsers": 0,
  "dailyUserCnt": 0,
  "dailyAdminCnt": 0,
  "dailyEditorCnt": 0,
  "dailyViewerCnt": 0,
  "dashboardCnt": 0,
  "datasourceCnts": {},
  "userQuota": 10,
  "dashboardQuota": -1,
  "alertQuota": -1,
  "alertCnt": 0,
  "ssl": true,
  "customAuth": true,
  "customDomain": true,
  "support": true,
  "runningVersion": "9.3.2-45365 (commit: ef5286dd77, branch: v9.3.x)",
  "machineLearning": 0,
  "incident": 0,
  "deleteProtection": false,
  "hmInstancePromId": 715517,
  "hmInstancePromUrl": "https://prometheus-us-central1.grafana.net",
  "hmInstancePromName": "createcloudstack-prom",
  "hmInstancePromStatus": "active",
  "hmInstancePromCurrentUsage": 0,
  "hmInstancePromCurrentActiveSeries": 0,
  "hmInstanceGraphiteId": 715518,
  "hmInstanceGraphiteUrl": "https://graphite-prod-10-prod-us-central-0.grafana.net",
  "hmInstanceGraphiteName": "createcloudstack-graphite",
  "hmInstanceGraphiteType": "graphite-v5",
  "hmInstanceGraphiteStatus": "active",
  "hmInstanceGraphiteCurrentUsage": 0,
  "hlInstanceId": 356728,
  "hlInstanceUrl": "https://logs-prod-017.grafana.net",
  "hlInstanceName": "createcloudstack-logs",
  "hlInstanceStatus": "active",
  "hlInstanceCurrentUsage": 0,
  "amInstanceId": 355710,
  "amInstanceName": "createcloudstack1-alerts",
  "amInstanceUrl": "https://alertmanager-us-central1.grafana.net",
  "amInstanceStatus": "active",
  "amInstanceGeneratorUrl": "https://createcloudstack.grafana.net",
  "amInstanceGeneratorUrlDatasource": "",
  "htInstanceId": 353241,
  "htInstanceUrl": "https://tempo-us-central1.grafana.net",
  "htInstanceName": "createcloudstack-traces",
  "htInstanceStatus": "active",
  "regionId": 1,
  "regionSlug": "us",
  "links": [
    {
      "rel": "self",
      "href": "/instances/507366"
    },
    {
      "rel": "org",
      "href": "/orgs/grafanacom"
    },
    {
      "rel": "plugins",
      "href": "/instances/507366/plugins"
    }
  ]
}
```

### Grafana 다시 시작하기

```http
POST https://grafana.com/api/instances/<STACK_SLUG>/restart
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------------------- |
| `200` | 작업 성공 |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `404` | Cloud 스택을 찾을 수 없음 |

응답 예제:

```json
true
```

### Hosted Grafana 인스턴스 API 키 생성하기

```http
POST https://grafana.com/api/instances/<STACK_SLUG>/api/auth/keys
```

호스팅된 Grafana 인스턴스를 관리하는 데 사용하는 전용 API 키를 생성합니다.
이는 Grafana Cloud 작업용으로 생성하는 [Grafana Cloud API 키](#api-keys)와 다릅니다.

이 엔드포인트에는 Admin 역할이 필요합니다.

#### 요청 본문

| 이름 | 타입 | 설명 | 필수 |
| --------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `name` | String | API 키의 이름입니다. | 예 |
| `role` | String | 키의 접근 수준/Grafana 역할입니다. `Viewer`, `Editor`, `Admin` 값 중 하나일 수 있습니다. | 예 |
| `secondsToLive` | Number | 초 단위의 키 만료 시간입니다. 양수이면 키의 만료 날짜가 설정됩니다. `null`이거나 `0`이거나 완전히 생략하면 키가 만료되지 않습니다(`api_key_max_seconds_to_live` 구성 옵션이 설정된 경우는 제외). | 아니요 |

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `404` | Cloud 스택을 찾을 수 없습니다. |
| `409` | 충돌. |

응답 예제:

```json
{
  "id": 1,
  "name": "testkey",
  "key": "EXAMPLE_API_KEY"
}
```

### 데이터 소스 목록 조회하기

```http
GET https://grafana.com/api/instances/<STACK_SLUG>/datasources
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | ---------------------------------------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `404` | Cloud 스택을 찾을 수 없습니다. |
| `409` | 충돌하는 작업입니다. 다른 작업이 이미 진행 중입니다. |

응답 예제:

```json
{
  "items": [
    {
      "id": 25744816,
      "instanceId": 2860016,
      "name": "grafanacloud-usage",
      "type": "prometheus",
      "access": "proxy",
      "grafanaOrgId": 1,
      "url": "https://billing.grafana.net/api/prom",
      "password": "",
      "user": "",
      "database": "",
      "basicAuth": 1,
      "basicAuthUser": "65299211",
      "withCredentials": 0,
      "isDefault": 0,
      "jsonData": {
        "timeInterval": "60s",
        "timeout": "150",
        "prometheusVersion": "2.3.0",
        "prometheusType": "Mimir"
      },
      "version": 1,
      "editable": 1,
      "delete": 0,
      "createdAt": "2023-01-04T08:20:13.484927Z",
      "updatedAt": null
    },
    {
      "id": 25744915,
      "instanceId": 2860016,
      "name": "grafanacloud-createcloudstack-logs",
      "type": "loki",
      "access": "proxy",
      "grafanaOrgId": 1,
      "url": "https://logs-prod-017.grafana.net",
      "password": "",
      "user": "",
      "database": "",
      "basicAuth": 1,
      "basicAuthUser": "3567215",
      "withCredentials": 0,
      "isDefault": 0,
      "jsonData": {
        "timeout": "300"
      },
      "version": 1,
      "editable": 1,
      "delete": 0,
      "createdAt": "2023-01-04T08:20:13.625323Z",
      "updatedAt": null
    }
  ]
}
```

## Grafana 플러그인

이 API를 사용하면 호스팅된 Grafana 인스턴스에 설치된 플러그인을 관리할 수 있습니다.

[Grafana 플러그인 디렉터리](https://grafana.com/grafana/plugins/)에서 플러그인을 찾을 수 있습니다.

### 인스턴스에 설치된 플러그인 목록 조회하기

```http
GET https://grafana.com/api/instances/<STACK_SLUG>/plugins
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | ---------------------------------------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `404` | Cloud 스택을 찾을 수 없습니다. |
| `409` | 충돌하는 작업입니다. 다른 작업이 이미 진행 중입니다. |

응답 예제:

```json
{
  "items": [
    {
      "id": 256529,
      "instanceId": 507363,
      "instanceUrl": "https://createcloudstack.grafana.net",
      "pluginId": 663,
      "pluginSlug": "grafana-github-datasource",
      "pluginName": "GitHub",
      "version": "1.3.1",
      "latestVersion": "1.3.1",
      "createdAt": "2023-01-04T09:33:55.000Z",
      "updatedAt": null,
      "links": [
        {
          "rel": "self",
          "href": "/instances/507363/plugins/grafana-github-datasource"
        },
        {
          "rel": "instance",
          "href": "/instances/507363"
        }
      ]
    }
  ],
  "orderBy": "pluginName",
  "direction": "asc",
  "links": [
    {
      "rel": "self",
      "href": "/instances/createcloudstack/plugins"
    }
  ]
}
```

### 인스턴스에 플러그인 추가하기

```http
POST https://grafana.com/api/instances/<STACK_SLUG>/plugins
```

#### 요청 본문

| 이름 | 타입 | 설명 | 필수 |
| --------- | ------ | ------------------------------------------------------------- | -------- |
| `plugin` | String | 플러그인의 이름입니다. 예: `grafana-github-datasource`. | 예 |
| `version` | String | 설치할 플러그인의 버전입니다. 기본값은 `latest`입니다. | 아니요 |

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | ---------------------------------------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `404` | 플러그인 또는 Cloud 스택을 찾을 수 없습니다. |
| `409` | 충돌하는 작업입니다. 다른 작업이 이미 진행 중입니다. |

응답 예제:

```json
{
  "id": 256519,
  "instanceId": 507363,
  "instanceUrl": "https://createcloudstack.grafana.net",
  "instanceSlug": "createcloudstack",
  "pluginId": 663,
  "pluginSlug": "grafana-github-datasource",
  "pluginName": "GitHub",
  "version": "1.3.1",
  "latestVersion": "1.3.1",
  "createdAt": "2023-01-04T08:50:42.000Z",
  "updatedAt": null,
  "links": [
    {
      "rel": "self",
      "href": "/instances/createcloudstack/plugins/grafana-github-datasource"
    },
    {
      "rel": "instance",
      "href": "/instances/createcloudstack"
    }
  ]
}
```

### 설치된 플러그인 정보 조회하기

```http
GET https://grafana.com/api/instances/<STACK_SLUG>/plugins/<PLUGIN>
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | ---------------------------------------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `404` | 플러그인 또는 Cloud 스택을 찾을 수 없습니다. |
| `409` | 충돌하는 작업입니다. 다른 작업이 이미 진행 중입니다. |

응답 예제:

```json
{
  "id": 256519,
  "instanceId": 507363,
  "instanceUrl": "https://createcloudstack.grafana.net",
  "instanceSlug": "createcloudstack",
  "pluginId": 663,
  "pluginSlug": "grafana-github-datasource",
  "pluginName": "GitHub",
  "version": "1.3.1",
  "latestVersion": "1.3.1",
  "createdAt": "2023-01-04T08:50:42.000Z",
  "updatedAt": null,
  "links": [
    {
      "rel": "self",
      "href": "/instances/createcloudstack/plugins/grafana-github-datasource"
    },
    {
      "rel": "instance",
      "href": "/instances/createcloudstack"
    }
  ]
}
```

### 설치된 플러그인 버전 업데이트하기

```http
POST https://grafana.com/api/instances/<STACK_SLUG>/plugins/<PLUGIN>
```

#### 요청 본문

| 이름 | 타입 | 설명 | 필수 |
| --------- | ------ | ------------------------------ | -------- |
| `version` | String | 업데이트할 플러그인 버전입니다. | 예 |

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | ---------------------------------------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `404` | 플러그인 또는 Cloud 스택을 찾을 수 없습니다. |
| `409` | 충돌하는 작업입니다. 다른 작업이 이미 진행 중입니다. |

응답 예제:

```json
{
  "id": 256519,
  "instanceId": 507363,
  "instanceUrl": "https://createcloudstack.grafana.net",
  "instanceSlug": "createcloudstack",
  "pluginId": 663,
  "pluginSlug": "grafana-github-datasource",
  "pluginName": "GitHub",
  "version": "1.3.0",
  "latestVersion": "1.3.1",
  "createdAt": "2023-01-04T08:50:42.000Z",
  "updatedAt": "2023-01-04T08:55:00.088Z",
  "links": [
    {
      "rel": "self",
      "href": "/instances/createcloudstack/plugins/grafana-github-datasource"
    },
    {
      "rel": "instance",
      "href": "/instances/createcloudstack"
    }
  ]
}
```

### 설치된 플러그인 삭제하기

```http
DELETE https://grafana.com/api/instances/<STACK_SLUG>/plugins/<PLUGIN>
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | ---------------------------------------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `404` | 플러그인 또는 Cloud 스택을 찾을 수 없습니다. |
| `409` | 충돌하는 작업입니다. 다른 작업이 이미 진행 중입니다. |

응답 예제:

```json
{
  "id": 256519,
  "instanceId": 507363,
  "instanceUrl": "https://createcloudstack.grafana.net",
  "instanceSlug": "createcloudstack",
  "pluginId": 663,
  "pluginSlug": "grafana-github-datasource",
  "pluginName": "GitHub",
  "version": "1.3.1",
  "latestVersion": "1.3.1",
  "createdAt": "2023-01-04T08:50:42.000Z",
  "updatedAt": "2023-01-04T08:59:20.794Z",
  "links": [
    {
      "rel": "self",
      "href": "/instances/createcloudstack/plugins/grafana-github-datasource"
    },
    {
      "rel": "instance",
      "href": "/instances/createcloudstack"
    }
  ]
}
```

## 리전

### 리전 목록 조회하기

스택을 생성할 때 지정할 리전 목록을 가져오려면 다음 호출을 사용합니다.

```http
GET https://grafana.com/api/stack-regions
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | ---------------------------------------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `409` | 충돌하는 작업입니다. 다른 작업이 이미 진행 중입니다. |

응답 예제:

```json
{
  "items": [
    {
      "id": 1,
      "status": "active",
      "slug": "us",
      "name": "GCP US Central",
      "description": "United States",
      "provider": "gcp",
      "createdAt": "2021-08-20T20:00:27.000Z",
      "updatedAt": "2022-12-12T12:29:37.000Z"
    },
    {
      "id": 2,
      "status": "active",
      "slug": "us-azure",
      "name": "Azure US Central",
      "description": "United States (Azure)",
      "provider": "azure",
      "createdAt": "2021-08-20T20:08:03.000Z",
      "updatedAt": "2022-11-29T12:04:00.000Z"
    },
    {
      "id": 3,
      "status": "active",
      "slug": "eu",
      "name": "GCP Belgium",
      "description": "Europe",
      "provider": "gcp",
      "createdAt": "2021-08-20T20:28:52.000Z",
      "updatedAt": "2022-12-05T18:05:33.000Z"
    },
    {
      "id": 4,
      "status": "active",
      "slug": "au",
      "name": "GCP Australia",
      "description": "Australia",
      "provider": "gcp",
      "createdAt": "2021-11-16T22:03:18.000Z",
      "updatedAt": "2022-09-22T09:27:47.000Z"
    }
  ],
  "orderBy": "id",
  "direction": "asc",
  "total": 9,
  "pages": 1,
  "pageSize": 1000000,
  "page": 1,
  "links": [
    {
      "rel": "self",
      "href": "/stack-regions"
    }
  ]
}
```

## API 키

!!! caution

    Cloud API 키는 이제 사용 중단되었습니다. 대신 [Cloud 접근 정책](#access-policies-and-tokens)을 사용하세요.

### API 키 목록 조회하기

```http
GET https://grafana.com/api/orgs/<ORG_SLUG>/api-keys
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `403` | 금지됨. |

응답 예제:

```json
{
  "items": [
    {
      "id": 5045812,
      "orgId": 652945,
      "orgSlug": "grafanacom",
      "orgName": "grafanacom",
      "instanceId": null,
      "name": "SRE",
      "role": "Admin",
      "createdAt": "2023-01-04T06:43:51.000Z",
      "updatedAt": null,
      "firstUsed": "2023-01-04T06:44:26.000Z",
      "links": [
        {
          "rel": "self",
          "href": "/orgs/grafanacom/api-keys/SRE"
        },
        {
          "rel": "org",
          "href": "/orgs/grafanacom"
        }
      ]
    }
  ],
  "orderBy": "name",
  "direction": "asc",
  "links": [
    {
      "rel": "self",
      "href": "/orgs/grafanacom/api-keys"
    }
  ]
}
```

### API 키 생성하기

```http
POST https://grafana.com/api/orgs/<ORG_SLUG>/api-keys
```

#### 요청 본문

| 이름 | 타입 | 설명 | 필수 |
| ------ | ------ | --------------------------------------------------------------------------------------- | -------- |
| `name` | String | API 키 이름 | 예 |
| `role` | String | API 키의 권한 수준입니다. `Viewer`, `Editor`, `Admin`, `MetricsPublisher` 중 하나입니다. | 예 |

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `409` | 충돌. |

응답 예제:

```json
{
  "id": 5046212,
  "orgId": 652945,
  "orgSlug": "grafanacom",
  "orgName": "grafanacom",
  "instanceId": null,
  "name": "createapikey",
  "role": "Admin",
  "createdAt": "2023-01-04T07:50:54.000Z",
  "updatedAt": null,
  "firstUsed": null,
  "token": "EXAMPLE_API_KEY",
  "links": [
    {
      "rel": "self",
      "href": "/orgs/grafanacom/api-keys/createapikey"
    },
    {
      "rel": "org",
      "href": "/orgs/grafanacom"
    }
  ]
}
```

### API 키 삭제하기

```http
DELETE https://grafana.com/api/orgs/<ORG_SLUG>/api-keys/<API KEY NAME>
```

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `404` | API 키를 찾을 수 없습니다. |

응답 예제:

```json
true
```

## 청구된 사용량

이 API를 사용하면 지정한 연도와 월에 대해 스택별로 나눈 청구된 사용량을 가져올 수 있습니다.

### 청구된 사용량 조회하기

```http
GET https://grafana.com/api/orgs/<ORG_SLUG>/billed-usage?month=<MONTH>&year=<YEAR>
```

#### 매개변수

| 이름 | 타입 | 설명 | 필수 |
| ------- | ----- | -------------------------------------------------------- | -------- |
| `month` | Query | 청구된 사용량을 조회할 월의 숫자 값 | 예 |
| `year` | Query | 청구된 사용량을 조회할 연도의 숫자 값 | 예 |

#### 응답

다음 응답이 반환될 수 있습니다.

| 코드 | 설명 |
| ----- | -------------------------------- |
| `200` | 작업 성공. |
| `401` | API 토큰이 누락되었거나 유효하지 않습니다. |
| `403` | 금지됨. |
| `404` | 찾을 수 없음. |
| `409` | 잘못되었거나 누락된 매개변수입니다. |

응답 예제:

```json
{
  "items": [
    {
      "id": 1111198068,
      "dimensionId": "hl",
      "dimensionName": "Logs",
      "unit": "GB",
      "includedUsage": 50,
      "totalUsage": 251.02109133593612,
      "overage": 201,
      "orgRates": {
        "tiers": [
          {
            "min": 50,
            "rate": 0.5
          }
        ]
      },
      "amountDue": 100.5,
      "periodStart": "2024-09-01T00:00:00Z",
      "periodEnd": "2024-09-30T23:59:59Z",
      "description": "Hosted Logs Usage - September 2024",
      "notes": "Per-instance Usage\n - example-logs - Usage: 251.021GB\n\nIncluded Usage: 50GB\nTotal Usage: 251.021GB\nUsage in excess of 50GB: 201GB @ $0.5/GB = $100.50\nTotal Usage Amount: $100.50",
      "usages": [
        {
          "id": 1111163428,
          "stackId": 111118,
          "periodStart": "2024-09-01T00:00:00Z",
          "periodEnd": "2024-09-30T23:59:59Z",
          "totalUsage": 251.02109133593612,
          "isProrated": false,
          "ingestUsage": 251.02109133593612,
          "queryUsage": 1255.8636820528654,
          "stackName": "example.grafana.net",
          "stackLabels": {}
        }
      ]
    },
    {
      "id": 2222297587,
      "dimensionId": "hm",
      "dimensionName": "Metrics",
      "unit": "series",
      "includedUsage": 10000,
      "totalUsage": 129755.72,
      "overage": 119756,
      "orgRates": {
        "tiers": [
          {
            "min": 10000,
            "rate": 6.5
          }
        ],
        "includedDPM": 1
      },
      "amountDue": 778.41,
      "periodStart": "2024-09-01T00:00:00Z",
      "periodEnd": "2024-09-30T23:59:59Z",
      "description": "Hosted Metrics Usage - September 2024",
      "notes": "Per-instance Usage\n - example-prom - Series: 55937, DPM: 132364, Usage: 132364\n   Usage pro-rated 2024-09-01 - 2024-09-30: 129756\n\nIncluded Usage: 10000\nTotal Usage: 129756\nUsage in excess of 10000: 119756 @ $6.50/1000 = $778.41\nTotal Usage Amount: $778.41",
      "usages": [
        {
          "id": 1111162008,
          "stackId": 111118,
          "periodStart": "2024-09-01T00:00:00Z",
          "periodEnd": "2024-09-30T23:59:59Z",
          "totalUsage": 129755.72,
          "isProrated": false,
          "activeSeries": 55937,
          "dpm": 132364,
          "stackName": "example.grafana.net",
          "stackLabels": {}
        }
      ]
    },
    {
      "id": 1111195084,
      "dimensionId": "hg",
      "dimensionName": "Grafana Users",
      "unit": "user",
      "includedUsage": 3,
      "totalUsage": 14,
      "overage": 11,
      "orgRates": {
        "tiers": [
          {
            "min": 3,
            "rate": 8
          }
        ]
      },
      "amountDue": 88,
      "periodStart": "2024-09-01T00:00:00Z",
      "periodEnd": "2024-09-30T23:59:59Z",
      "description": "Hosted Grafana Usage - September 2024",
      "notes": "Per-instance Usage\n - example.grafana.net - Total Unique Users: 14\n\nIncluded Users: 3\nTotal Unique Users: 14\nUsers in excess of 3: 11 @ $8/User = $88.00\nTotal Usage Amount: $88.00",
      "usages": [
        {
          "id": 1111157272,
          "stackId": 111118,
          "periodStart": "2024-09-01T00:00:00Z",
          "periodEnd": "2024-09-30T23:59:59Z",
          "totalUsage": 14,
          "isProrated": false,
          "grafanaUsage": 14,
          "onCallUsage": 0,
          "stackName": "example.grafana.net",
          "stackLabels": {}
        }
      ]
    }
  ]
}
```
