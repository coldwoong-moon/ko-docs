<!-- 원문: https://grafana.com/docs/grafana/latest/developer-resources/api-reference/http-api/api-legacy/short_url/ | Grafana 13.4.1 | 라이선스: AGPL-3.0 | 번역 상태: 완료 -->

# 짧은 URL API

!!! note

    Grafana 13부터 `/api` 엔드포인트는 `/apis` 라우트로 대체되면서 사용 중단되고 있습니다. Grafana가 기존 API의 마이그레이션을 진행하고 있지만, 현재로서는 사용 중인 레거시 API와 정확히 일치하는 API가 없을 수 있습니다.

    **이 변경으로 현재 설정이 중단되거나 망가지지는 않습니다**. 레거시 API는 비활성화되지 않으며 계속 온전히 접근하고 사용할 수 있지만, `/api` 라우트는 더 이상 업데이트되지 않습니다.

    자세한 내용은 [Grafana의 새 API 구조](../apis.md)를 참고하세요.

!!! note

    이 HTTP API는 2026년 9월부터 사용 중단되었습니다. 대신 [짧은 URL HTTP API](../short_url.md)를 사용하세요.

    새 API에 대한 자세한 내용과 마이그레이션 방법은 [레거시 짧은 URL API에서 마이그레이션하기](../short_url.md#migrate-from-the-legacy-short-url-api)를 참고하세요.

이 API를 사용하여 단축 URL을 만듭니다. 짧은 URL은 복잡한 쿼리 매개변수가 포함된 긴 URL을 더 작고 단순한 형식으로 나타냅니다.

## 짧은 URL 만들기

`POST /api/short-urls`

짧은 URL을 만듭니다.

**요청 예:**

```http
POST /api/short-urls HTTP/1.1
Accept: application/json
Content-Type: application/json
Authorization: Bearer <SERVICE_ACCOUNT_TOKEN>

{
  "path": "d/TxKARsmGz/new-dashboard?orgId=1&from=1599389322894&to=1599410922894"
}
```

JSON 본문 스키마:

- **path** – 단축할 경로입니다. Grafana [root_url](../../../../setup-grafana/configure-grafana/index.md#root_url)을 기준으로 하는 상대 경로입니다.

**응답 예:**

```http
HTTP/1.1 200
Content-Type: application/json

{
  "uid": AT76wBvGk,
  "url": http://localhost:3000/goto/AT76wBvGk?orgId=1
}

```

상태 코드:

- **200** – 생성됨
- **400** – 오류(잘못된 JSON, 누락되거나 잘못된 필드)
