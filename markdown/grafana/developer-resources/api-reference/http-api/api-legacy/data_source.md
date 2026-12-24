<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/data_source/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 데이터 소스 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

## 요구 사항

Grafana Enterprise를 실행하는 경우 일부 엔드포인트에는 특정 권한이 필요합니다. 자세한 내용은 [역할 기반 접근 제어 권한](../../../../administration/roles-and-permissions/access-control/custom-role-actions-scopes/index.md)을 참고하세요.

## 엔드포인트

| 메서드 | URI | 요약 |
| ------ | -------------------------------------- | ---------------------------------------------------------------------------------------------- |
| GET | /api/datasources | [모든 데이터 소스 가져오기](#get-all-data-sources) |
| GET | /api/datasources/uid/:uid | [uid로 단일 데이터 소스 가져오기](#get-a-single-data-source-by-uid) |
| GET | /api/datasources/name/:name | [이름으로 단일 데이터 소스 가져오기](#get-a-single-data-source-by-name)(사용 중단됨) |
| GET | /api/datasources/id/:name | [이름으로 데이터 소스 ID 가져오기](#get-data-source-id-by-name)(사용 중단됨) |
| POST | /api/datasources | [데이터 소스 만들기](#create-a-data-source) |
| PUT | /api/datasources/uid/:uid | [기존 데이터 소스 업데이트하기](#update-an-existing-data-source) |
| DELETE | /api/datasources/uid/:uid | [uid로 기존 데이터 소스 삭제하기](#delete-an-existing-data-source-by-uid) |
| DELETE | /api/datasources/name/:datasourceName | [이름으로 기존 데이터 소스 삭제하기](#delete-an-existing-data-source-by-name)(사용 중단됨) |
| GET | /api/datasources/proxy/uid/:uid/\* | [데이터 소스 프록시 호출](#data-source-proxy-calls) |
| POST | /api/datasources/proxy/uid/:uid/\* | [데이터 소스 프록시 호출](#data-source-proxy-calls) |
| GET | /api/datasources/uid/:uid/health | [데이터 소스 상태 확인하기](#check-data-source-health) |
| GET | /api/datasources/uid/:uid/resources/\* | [데이터 소스 리소스 가져오기](#fetch-data-source-resources) |
| POST | /api/ds/query | [데이터 소스 쿼리하기](#query-a-data-source) |

## 모든 데이터 소스 가져오기

`GET /api/datasources`

!!! warning

    이 API는 현재 페이지 나누기를 처리하지 않습니다. 반환되는 데이터 소스의 기본 최대 수는 5000입니다. 이 값은 default.ini 파일에서 변경할 수 있습니다.

**필요한 권한**

설명은 [소개](#data-source-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ---------------- | -------------- |
| datasources:read | datasources:\* |

### 예제

**요청 예**:

```http
GET /api/datasources HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

[
   {
     "id": 1,
     "orgId": 1,
     "uid": "H8joYFVGz"
     "name": "datasource_elastic",
     "type": "elasticsearch",
     "typeLogoUrl": "public/app/plugins/datasource/elasticsearch/img/elasticsearch.svg",
     "access": "proxy",
     "url": "http://mydatasource.com",
     "password": "",
     "user": "",
     "database": "grafana-dash",
     "basicAuth": false,
     "isDefault": false,
     "jsonData": {
         "logLevelField": "",
         "logMessageField": "",
         "maxConcurrentShardRequests": 256,
         "timeField": "@timestamp"
     },
     "readOnly": false
   }
]
```

## uid로 단일 데이터 소스 가져오기

`GET /api/datasources/uid/:uid`

**필요한 권한**

설명은 [소개](#data-source-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ---------------- | -------------------------------------------------------------------------------------- |
| datasources:read | datasources:\*<br>datasources:uid:\*<br>datasources:uid:kLtEtcRGk(단일 데이터 소스) |

### 예제

**요청 예:**

```http
GET /api/datasources/uid/kLtEtcRGk HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "id": 1,
  "uid": "kLtEtcRGk",
  "orgId": 1,
  "name": "test_datasource",
  "type": "graphite",
  "typeLogoUrl": "",
  "access": "proxy",
  "url": "http://mydatasource.com",
  "password": "",
  "user": "",
  "database": "",
  "basicAuth": false,
  "basicAuthUser": "",
  "basicAuthPassword": "",
  "withCredentials": false,
  "isDefault": false,
  "jsonData": {
    "graphiteType": "default",
    "graphiteVersion": "1.1"
  },
  "secureJsonFields": {},
  "version": 1,
  "readOnly": false
}
```

## 이름으로 단일 데이터 소스 가져오기

`GET /api/datasources/name/:name`

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

**필요한 권한**

설명은 [소개](#data-source-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ---------------- | ---------------------------------------------------------------------------------------------- |
| datasources:read | datasources:\*<br>datasources:name:\*<br>datasources:name:test_datasource(단일 데이터 소스) |

### 예제

**요청 예**:

```http
GET /api/datasources/name/test_datasource HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "id": 1,
  "uid": "kLtEtcRGk",
  "orgId": 1,
  "name": "test_datasource",
  "type": "graphite",
  "typeLogoUrl": "",
  "access": "proxy",
  "url": "http://mydatasource.com",
  "password": "",
  "user": "",
  "database": "",
  "basicAuth": false,
  "basicAuthUser": "",
  "basicAuthPassword": "",
  "withCredentials": false,
  "isDefault": false,
  "jsonData": {
    "graphiteType": "default",
    "graphiteVersion": "1.1"
  },
  "secureJsonFields": {},
  "version": 1,
  "readOnly": false
}
```

## 이름으로 데이터 소스 ID 가져오기

`GET /api/datasources/id/:name`

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

**필요한 권한**

설명은 [소개](#data-source-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ------------------- | ---------------------------------------------------------------------------------------------- |
| datasources.id:read | datasources:\*<br>datasources:name:\*<br>datasources:name:test_datasource(단일 데이터 소스) |

### 예제

**요청 예**:

```http
GET /api/datasources/id/test_datasource HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "id":1
}
```

## 데이터 소스 만들기

`POST /api/datasources`

**필요한 권한**

설명은 [소개](#data-source-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ------------------ | ----- |
| datasources:create | n/a |

### 예제

**Graphite 요청 예**:

```http
POST /api/datasources HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "name":"test_datasource",
  "type":"graphite",
  "url":"http://mydatasource.com",
  "access":"proxy",
  "basicAuth":false
}
```

**Graphite 응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "datasource": {
    "id": 1,
    "orgId": 1,
    "name": "test_datasource",
    "type": "graphite",
    "typeLogoUrl": "",
    "access": "proxy",
    "url": "http://mydatasource.com",
    "password": "",
    "user": "",
    "database": "",
    "basicAuth": false,
    "basicAuthUser": "",
    "basicAuthPassword": "",
    "withCredentials": false,
    "isDefault": false,
    "jsonData": {},
    "secureJsonFields": {},
    "version": 1,
    "readOnly": false
  },
  "id": 1,
  "message": "Datasource added",
  "name": "test_datasource"
}
```

!!! note

    `password`와 `basicAuthPassword`를 `secureJsonData` 아래에 정의하면 Grafana는 이를 데이터베이스에 암호화된 blob으로 안전하게 암호화합니다. 그러면 응답에서 암호화된 필드가 `secureJsonFields` 아래에 나열됩니다.

**기본 인증을 활성화한 Graphite 요청 예**:

```http
POST /api/datasources HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "name": "test_datasource",
  "type": "graphite",
  "url": "http://mydatasource.com",
  "access": "proxy",
  "basicAuth": true,
  "basicAuthUser": "basicuser",
  "secureJsonData": {
    "basicAuthPassword": "basicpassword"
  }
}
```

**기본 인증을 활성화한 응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "datasource": {
    "id": 1,
    "orgId": 1,
    "name": "test_datasource",
    "type": "graphite",
    "typeLogoUrl": "",
    "access": "proxy",
    "url": "http://mydatasource.com",
    "password": "",
    "user": "",
    "database": "",
    "basicAuth": true,
    "basicAuthUser": "basicuser",
    "basicAuthPassword": "",
    "withCredentials": false,
    "isDefault": false,
    "jsonData": {},
    "secureJsonFields": {
      "basicAuthPassword": true
    },
    "version": 1,
    "readOnly": false
  },
  "id": 102,
  "message": "Datasource added",
  "name": "test_datasource"
}
```

**CloudWatch 요청 예**:

```http
POST /api/datasources HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "name": "test_datasource",
  "type": "cloudwatch",
  "url": "http://monitoring.us-west-1.amazonaws.com",
  "access": "proxy",
  "jsonData": {
    "authType": "keys",
    "defaultRegion": "us-west-1"
  },
  "secureJsonData": {
    "accessKey": "Ol4pIDpeKSA6XikgOl4p",
    "secretKey": "dGVzdCBrZXkgYmxlYXNlIGRvbid0IHN0ZWFs"
  }
}
```

## 기존 데이터 소스 업데이트하기

`PUT /api/datasources/uid/:uid`

**필요한 권한**

설명은 [소개](#data-source-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ----------------- | -------------------------------------------------------------------------------------- |
| datasources:write | datasources:\*<br>datasources:uid:\*<br>datasources:uid:kLtEtcRGk(단일 데이터 소스) |

### 예제

**요청 예**:

```http
PUT /api/datasources/uid/kLtEtcRGk HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "id":1,
  "uid": "uid",
  "orgId":1,
  "name":"test_datasource",
  "type":"graphite",
  "access":"proxy",
  "url":"http://mydatasource.com",
  "password":"",
  "user":"",
  "database":"",
  "basicAuth":true,
  "basicAuthUser":"basicuser",
  "secureJsonData": {
    "basicAuthPassword": "basicpassword"
  },
  "isDefault":false,
  "jsonData":null
}
```

UID는 수정할 수 없습니다.

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "datasource": {
    "id": 1,
    "uid": "uid",
    "orgId": 1,
    "name": "test_datasource",
    "type": "graphite",
    "typeLogoUrl": "",
    "access": "proxy",
    "url": "http://mydatasource.com",
    "password": "",
    "user": "",
    "database": "",
    "basicAuth": true,
    "basicAuthUser": "basicuser",
    "basicAuthPassword": "",
    "withCredentials": false,
    "isDefault": false,
    "jsonData": {},
    "secureJsonFields": {
      "basicAuthPassword": true
    },
    "version": 1,
    "readOnly": false
  },
  "id": 102,
  "message": "Datasource updated",
  "name": "test_datasource"
}
```

!!! note

    [데이터 소스 만들기](#create-a-data-source)와 마찬가지로, `password`와 `basicAuthPassword`는 데이터베이스에 암호화된 blob으로 안전하게 저장되도록 `secureJsonData` 아래에 정의해야 합니다. 그러면 암호화된 필드가 응답의 `secureJsonFields` 절 아래에 나열됩니다.

## uid로 기존 데이터 소스 삭제하기

`DELETE /api/datasources/uid/:uid`

**필요한 권한**

설명은 [소개](#data-source-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ------------------ | -------------------------------------------------------------------------------------- |
| datasources:delete | datasources:\*<br>datasources:uid:\*<br>datasources:uid:kLtEtcRGk(단일 데이터 소스) |

### 예제

**요청 예:**

```http
DELETE /api/datasources/uid/kLtEtcRGk HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
    "message": "Data source deleted",
    "id": 1
}
```

## 이름으로 기존 데이터 소스 삭제하기

`DELETE /api/datasources/name/:datasourceName`

!!! warning

    이 API는 사용 중단되었으며 향후 릴리스에서 제거될 예정입니다.

**필요한 권한**

설명은 [소개](#data-source-api)의 참고 사항을 보세요.

| 작업(Action) | 범위(Scope) |
| ------------------ | ---------------------------------------------------------------------------------------------- |
| datasources:delete | datasources:\*<br>datasources:name:\*<br>datasources:name:test_datasource(단일 데이터 소스) |

### 예제

**요청 예**:

```http
DELETE /api/datasources/name/test_datasource HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "message":"Data source deleted",
  "id": 1
}
```

## 데이터 소스 프록시 호출

`GET /api/datasources/proxy/uid/:uid/*`

`POST /api/datasources/proxy/uid/:uid/*`

`GET`과 `POST` 요청을 `uid`로 식별되는 데이터 소스로 프록시합니다.
`*`는 데이터 소스로 프록시할 경로를 나타냅니다.
데이터 소스가 요청한 HTTP 메서드와 경로를 지원해야 합니다.

Grafana는 다음과 같은 라우트 및 메서드 제한을 적용합니다.

- **플러그인 라우트:** 라우트는 경로 접두사와 HTTP 메서드에 따라 일치합니다. 빈 메서드나 `*`는 모든 메서드와 일치합니다.
- **Loki 및 Prometheus:** Loki 및 Prometheus 호환 데이터 소스의 경우 Grafana는 `POST`, `PUT`, `DELETE` 요청을 명시적으로 허용된 경로로 제한합니다. 지원되는 작업은 데이터 소스와 엔드포인트에 따라 다릅니다.
- **Elasticsearch:** `POST`는 `/_msearch`에만 허용됩니다. `PUT`과 `DELETE`는 허용되지 않습니다.

해당 데이터 소스에 대한 `datasources:query` 권한이 있어야 합니다.
일치하는 플러그인 라우트의 경우 `reqAction`이 지정되어 있으면 그 권한도 있어야 합니다.
라우트에 `reqAction`이 지정되어 있지 않고 `reqRole`이 지정되어 있으면 조직 역할이 이를 충족해야 합니다.
요청이 이러한 제한을 위반하거나 라우트 권한 부여에 실패하면 Grafana는 `403`을 반환합니다.

## 데이터 소스 상태 확인하기

`GET /api/datasources/uid/:uid/health`

지정한 `uid`로 식별되는 데이터 소스의 상태(health) 엔드포인트를 호출합니다. 이는 필수가 아니며, 모든 플러그인 작성자가 자신의 플러그인에서 직접 <a href="https://grafana.com/tutorials/build-a-data-source-backend-plugin/#add-support-for-health-checks" target="_blank">상태 확인 지원을 구현</a>해야 합니다.

### 예제

**요청 예**:

```http
GET api/datasources/uid/P8045C56BDA891CB2/health HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "message": "1. Successfully queried the CloudWatch metrics API.\n2. Successfully queried the CloudWatch logs API.",
  "status": "OK"
}
```

## 데이터 소스 리소스 가져오기

`GET /api/datasources/uid/:uid/resources/*`

지정한 `uid`로 식별되는 데이터 소스의 리소스 엔드포인트를 호출합니다.

### 예제

**요청 예**:

```http
GET api/datasources/uid/P8045C56BDA891CB2/resources/dimension-keys?region=us-east-2&namespace=AWS%2FEC2&dimensionFilters=%7B%7D&metricName=CPUUtilization HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예**:

```http
HTTP/1.1 200
Content-Type: application/json

[
	{
		"text": "AutoScalingGroupName",
		"value": "AutoScalingGroupName",
		"label": "AutoScalingGroupName"
	},
	{
		"text": "ImageId",
		"value": "ImageId",
		"label": "ImageId"
	},
	{
		"text": "InstanceId",
		"value": "InstanceId",
		"label": "InstanceId"
	},
	{
		"text": "InstanceType",
		"value": "InstanceType",
		"label": "InstanceType"
	}
]
```

## 데이터 소스 쿼리하기

백엔드 구현이 있는 데이터 소스를 쿼리합니다.

`POST /api/ds/query`

!!! note

    Grafana의 내장 데이터 소스에는 대개 백엔드 구현이 있습니다.

**Test 데이터 소스의 요청 예**:

```http
POST /api/ds/query HTTP/1.1
Accept: application/json
Content-Type: application/json

{
   "queries":[
      {
         "refId":"A",
         "scenarioId":"csv_metric_values",
         "datasource":{
            "uid":"PD8C576611E62080A"
         },
         "format": "table",
         "maxDataPoints":1848,
         "intervalMs":200,
         "stringInput":"1,20,90,30,5,0"
      }
   ],
   "from":"now-5m",
   "to":"now"
}
```

JSON 본문 스키마:

- **from/to** – 쿼리의 시간 범위를 지정합니다. 시간은 밀리초 단위의 에포크 타임스탬프이거나 Grafana 시간 단위를 사용한 상대 시간일 수 있습니다. 예: `now-5m`.
- **queries** – 하나 이상의 쿼리를 지정합니다. 최소 1개가 있어야 합니다.
- **queries.datasource.uid** – 쿼리할 데이터 소스의 UID를 지정합니다. 요청의 각 쿼리에는 고유한 `datasource`가 있어야 합니다.
- **queries.refId** – 쿼리의 식별자를 지정합니다. 기본값은 "A"입니다.
- **queries.format** – 데이터가 반환될 형식을 지정합니다. 유효한 옵션은 데이터 소스에 따라 `time_series` 또는 `table`입니다.
- **queries.maxDataPoints** - 대시보드 패널이 렌더링할 수 있는 데이터 포인트의 최대 개수를 지정합니다. 기본값은 100입니다.
- **queries.intervalMs** - 시계열의 시간 간격을 밀리초 단위로 지정합니다. 기본값은 1000입니다.

또한 각 데이터 소스의 고유한 프로퍼티를 요청에 추가해야 합니다(예: 위 요청에 나온 **queries.stringInput**). 특정 데이터 소스의 쿼리를 구성하는 방법을 더 잘 이해하려면 사용하는 브라우저의 개발자 도구를 열고 `/api/ds/query`로 보내는 HTTP 요청을 살펴보세요.

**Test 데이터 소스의 시계열 쿼리 응답 예:**

```json
{
  "results": {
    "A": {
      "frames": [
        {
          "schema": {
            "refId": "A",
            "fields": [
              {
                "name": "time",
                "type": "time",
                "typeInfo": {
                  "frame": "time.Time"
                }
              },
              {
                "name": "A-series",
                "type": "number",
                "typeInfo": {
                  "frame": "int64",
                  "nullable": true
                }
              }
            ]
          },
          "data": {
            "values": [
              [1644488152084, 1644488212084, 1644488272084, 1644488332084, 1644488392084, 1644488452084],
              [1, 20, 90, 30, 5, 0]
            ]
          }
        }
      ]
    }
  }
}
```

#### 상태 코드

| 코드 | 설명 |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 200 | 모든 데이터 소스 쿼리가 성공적인 응답을 반환했습니다. |
| 400 | 유효하지 않은 JSON, 콘텐츠 유형 누락, 누락되거나 잘못된 필드 등으로 인한 잘못된 요청입니다. 또는 하나 이상의 데이터 소스 쿼리가 실패했습니다. 자세한 내용은 본문을 참고하세요. |
| 403 | 접근이 거부되었습니다. |
| 404 | 요청을 처리하는 데 필요한 데이터 소스 또는 플러그인을 찾을 수 없습니다. |
| 500 | 예기치 않은 오류입니다. 자세한 내용은 본문 및/또는 서버 로그를 참고하세요. |
