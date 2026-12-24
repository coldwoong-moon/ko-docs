<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/query_and_resource_caching/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 쿼리 및 리소스 캐싱 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

## 요구 사항

Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 데이터 소스의 캐싱 활성화하기

`POST /api/datasources/:dataSourceUID/cache/enable`

**필요한 권한**

설명은 [소개](#query-and-resource-caching-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------------------- | -------------- |
| datasources.caching:write | datasources:\* |

### 예제

**요청 예제**:

```http
POST /api/datasources/jZrmlLCGka/cache/enable HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
   "message": "Data source cache enabled",
   "dataSourceID": 1,
   "dataSourceUID": "jZrmlLCGka",
   "enabled": true,
   "ttlQueriesMs": 300000,
   "ttlResourcesMs": 300000,
   "useDefaultTTL": true,
   "defaultTTLMs": 300000,
   "created": "2023-04-21T11:49:22-04:00",
   "updated": "2023-04-24T16:30:29-04:00"
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | ------------------------------------------------------------------------ |
| 200 | 데이터 소스의 캐시가 성공적으로 활성화되었습니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

## 데이터 소스의 캐싱 비활성화하기

`POST /api/datasources/:dataSourceUID/cache/disable`

**필요한 권한**

설명은 [소개](#query-and-resource-caching-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------------------- | -------------- |
| datasources.caching:write | datasources:\* |

### 예제

**요청 예제**:

```http
POST /api/datasources/jZrmlLCGka/cache/disable HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
   "message": "Data source cache disabled",
   "dataSourceID": 1,
   "dataSourceUID": "jZrmlLCGka",
   "enabled": false,
   "ttlQueriesMs": 300000,
   "ttlResourcesMs": 300000,
   "useDefaultTTL": true,
   "defaultTTLMs": 0,
   "created": "2023-04-21T11:49:22-04:00",
   "updated": "2023-04-24T16:30:31-04:00"
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | ------------------------------------------------------------------------ |
| 200 | 데이터 소스의 캐시가 성공적으로 활성화되었습니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

## 모든 데이터 소스의 캐시 정리하기

`POST /api/datasources/:dataSourceUID/cache/clean`

캐싱이 활성화된 *모든* 데이터 소스의 캐시된 데이터를 정리합니다. 지정한 `dataSourceUID`는 해당 데이터 소스의 구성을 반환하는 데만 사용됩니다.

**필요한 권한**

설명은 [소개](#query-and-resource-caching-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------------------- | -------------- |
| datasources.caching:write | datasources:\* |

### 예제

**요청 예제**:

```http
POST /api/datasources/jZrmlLCGka/cache/clean HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
   "message": "Data source cache cleaned",
   "dataSourceID": 1,
   "dataSourceUID": "jZrmlLCGka",
   "enabled": false,
   "ttlQueriesMs": 300000,
   "ttlResourcesMs": 300000,
   "useDefaultTTL": true,
   "defaultTTLMs": 0,
   "created": "2023-04-21T11:49:22-04:00",
   "updated": "2023-04-24T16:30:31-04:00"
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | ------------------------------------------------------------------------ |
| 200 | 데이터 소스의 캐시가 성공적으로 활성화되었습니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

## 데이터 소스의 캐시 구성 업데이트하기

`POST /api/datasources/:dataSourceUID/cache`

**필요한 권한**

설명은 [소개](#query-and-resource-caching-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------------------- | -------------- |
| datasources.caching:write | datasources:\* |

### 예제

**요청 예제**:

```http
POST /api/datasources/jZrmlLCGka/cache HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
   "dataSourceID": 1,
   "dataSourceUID": "jZrmlLCGka",
   "enabled": true,
   "useDefaultTTL": false,
   "ttlQueriesMs": 60000,
   "ttlResourcesMs": 300000,
}
```

#### JSON 본문 스키마

| 필드 이름 | 데이터 타입 | 설명 |
| -------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| dataSourceID | number | 구성할 데이터 소스의 ID입니다. |
| dataSourceUID | string | 구성할 데이터 소스의 UID입니다. |
| enabled | boolean | 이 데이터 소스에 캐싱을 활성화할지 여부입니다. |
| useDefaultTTL | boolean | 쿼리 캐싱과 리소스 캐싱 모두에 사용자가 지정한 값 대신 구성된 기본 TTL(Time-To-Live)을 사용할지 여부입니다. |
| ttlQueriesMs | number | 쿼리 캐싱에 사용할 TTL(밀리초)입니다. |
| ttlResourcesMs | number | 리소스 캐싱에 사용할 TTL(밀리초)입니다. |

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
   "message": "Data source cache settings updated",
   "dataSourceID": 1,
   "dataSourceUID": "jZrmlLCGka",
   "enabled": true,
   "useDefaultTTL": false,
   "ttlQueriesMs": 60000,
   "ttlResourcesMs": 300000,
   "defaultTTLMs": 300000,
   "created": "2023-04-21T11:49:22-04:00",
   "updated": "2023-04-24T17:03:40-04:00"
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | ------------------------------------------------------------------------ |
| 200 | 데이터 소스의 캐시가 성공적으로 활성화되었습니다. |
| 400 | 요청 오류(유효하지 않은 json, 누락되었거나 유효하지 않은 필드 등) |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |

## 데이터 소스의 캐시 구성 조회하기

`GET /api/datasources/:dataSourceUID/cache`

**필요한 권한**

설명은 [소개](#query-and-resource-caching-api)의 참고 사항을 확인하세요.

| 액션 | 범위 |
| ------------------------ | -------------- |
| datasources.caching:read | datasources:\* |

### 예제

**요청 예제**:

```http
GET /api/datasources/jZrmlLCGka/cache HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
   "message": "Data source cache settings loaded",
   "dataSourceID": 1,
   "dataSourceUID": "jZrmlLCGka",
   "enabled": true,
   "useDefaultTTL": false,
   "ttlQueriesMs": 60000,
   "ttlResourcesMs": 300000,
   "defaultTTLMs": 300000,
   "created": "2023-04-21T11:49:22-04:00",
   "updated": "2023-04-24T17:03:40-04:00"
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | ------------------------------------------------------------------------ |
| 200 | 데이터 소스의 캐시가 성공적으로 활성화되었습니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문이나 서버 로그를 참고하세요. |
