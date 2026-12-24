<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/other/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 프런트엔드 설정 API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단됩니다. Grafana가 기존 API를 마이그레이션하는 중이므로, 현재 사용 중인 레거시 API와 정확히 일치하는 API가 아직 없을 수 있습니다.

    **이 변경은 현재 설정을 방해하거나 망가뜨리지 않습니다**. 레거시 API는 비활성화되지 않으며 계속 완전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    더 알아보려면 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

## 설정 조회하기

`GET /api/frontend/settings`

**요청 예제**:

```http
GET /api/frontend/settings HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{
  "allowOrgCreate":true,
  "appSubUrl":"",
  "buildInfo":{
    "buildstamp":xxxxxx,
    "commit":"vyyyy",
    "version":"zzzzz"
  },
  "datasources":{
    "datasourcename":{
      "index":"grafana-dash",
      "meta":{
        "annotations":true,
        "module":"plugins/datasource/grafana/datasource",
        "name":"Grafana",
        "partials":{
          "annotations":"app/plugins/datasource/grafana/partials/annotations.editor.html",
          "config":"app/plugins/datasource/grafana/partials/config.html"
        },
        "pluginType":"datasource",
        "serviceName":"Grafana",
        "type":"grafanasearch"
      }
    }
  },
  "defaultDatasource": "Grafana"
}
```

# 로그인 API

## 로그인 유지 쿠키로 세션 갱신하기

`GET /api/login/ping`

**요청 예제**:

```http
GET /api/login/ping HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>
```

**응답 예제**:

```http
HTTP/1.1 200
Content-Type: application/json

{"message": "Logged in"}
```

# 상태 확인 API

## Grafana의 상태 정보 반환하기

`GET /api/health`

**요청 예제**

```http
GET /api/health
Accept: application/json
```

**응답 예제**:

```http
HTTP/1.1 200 OK

{
  "commit": "087143285",
  "database": "ok",
  "version": "5.1.3"
}
```
