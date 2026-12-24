<!-- 원문: https://docs.docker.com/dhi/tools/api/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DHI API 사용하기

DHI API는 DHI 데이터를 기반으로 자동화나 대시보드를 구축하는 등의 용도로 Docker Hardened Images 데이터를 프로그래밍 방식으로 조회하는 GraphQL API입니다.

## 엔드포인트

다음 주소로 `POST` 요청을 보냅니다.

```text
https://api.dso.docker.com/v1/graphql
```

## 요청 형식

API는 표준 GraphQL 요청, 즉 `query`와 선택적으로 `variables`가 담긴 JSON 본문을 받습니다.

```console
$ curl https://api.dso.docker.com/v1/graphql \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"query": "...", "variables": { ... }}'
```

모든 쿼리는 쿼리별 인수와 함께 `Context` 인수(관례적으로 `variables` 객체에서 `ctx`라는 이름을 사용)를 받습니다.

| 인수 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `ctx` | `Context` | 예 | 요청의 범위를 조직으로 지정합니다. |
| `ctx.organization` | `String` | 예 | 토큰이 속한 Docker 조직. |

## 인증

[조직 액세스 토큰](../../security/access-tokens/organization-access-tokens.md)(OAT)이나 개인 액세스 토큰(PAT)은 bearer 토큰으로 직접 사용하지 않습니다. 먼저 액세스 토큰으로 교환하세요.

```console
$ curl -X POST https://hub.docker.com/v2/auth/token \
  -H "Content-Type: application/json" \
  -d '{"identifier": "<identifier>", "secret": "<token>"}'
```

`identifier`에는 PAT의 경우 Docker Hub 사용자 이름을, OAT의 경우 조직 이름을 사용합니다. 응답에 액세스 토큰이 들어 있습니다.

```json
{ "access_token": "..." }
```

이 `access_token`을 `Authorization: Bearer <access_token>`으로 전달합니다. 또한 `variables`의 `ctx.organization`을 토큰이 속한 조직으로 설정합니다([요청 형식](#request-format) 참고).

## 응답 형식

응답은 표준 GraphQL 봉투(envelope) 형식을 따릅니다.

| 키 | 설명 |
|---|---|
| `data` | 요청한 필드. 권한 부여 실패 등으로 필드를 확인할 수 없으면 `null`입니다. |
| `errors` | 필드를 확인하지 못했을 때 나타납니다. `message`와 어떤 필드가 실패했는지 나타내는 `path`가 포함됩니다. |
| `extensions` | 문제를 보고할 때 유용한 `correlation_id` 같은 메타데이터. |

예를 들어 인증되지 않은 요청이나 토큰으로 접근할 수 없는 데이터에 대한 요청은 HTTP 수준의 실패가 아니라 `data` 아래의 `null` 결과와 `errors`의 권한 부여 오류를 함께 반환합니다.

```json
{
  "errors": [
    {
      "message": "You are not allowed to read data for this team",
      "path": ["someQuery"],
      "extensions": { "code": "DOWNSTREAM_SERVICE_ERROR", "status": 403 }
    }
  ],
  "data": { "someQuery": null },
  "extensions": { "correlation_id": "..." }
}
```

## 쿼리

### `imagePackagesForImageCoords`

다이제스트로 이미지의 모든 패키지, 각 패키지에 보고된 모든 CVE, Docker가 해당 CVE를 억제하는지 여부를 가져옵니다. 안내 예제는 [Docker Hardened Image의 VEX 조회하기](../how-to/vex-api.md)를 참고하세요.

| 인수 | 타입 | 필수 | 설명 |
|---|---|---|---|
| `digest` | `String` | 예 | 멀티 아키텍처 인덱스 다이제스트가 아닌 이미지의 플랫폼 매니페스트 다이제스트. |
| `hostName` | `String` | 예 | `hub.docker.com` 또는 `docker.io`. |
| `repoName` | `String` | 예 | 저장소 이름. 네임스페이스 접두사는 있어도 되고 없어도 됩니다. |
| `includeExcepted` | `Boolean` | 아니요 | 억제된 CVE를 억제 이유와 함께 응답에 포함합니다. 지정하지 않으면 응답에 억제된 항목을 제외한 목록만 표시되며 무엇이 억제되었는지 알 수 없습니다. |
| `includeNodsa` | `Boolean` | 아니요 | Debian 기반 이미지에서 억제의 대부분을 차지하는 Debian NODSA 제외 항목을 포함합니다. |
| `includePublic` | `Boolean` | 아니요 | `ctx.organization`이 요청의 범위를 조직으로 지정할 때 공개 이미지도 포함합니다. 일반적인 조회에는 필요하지 않습니다. |

요청하는 응답 필드는 실제로 표시할 것으로만 제한하세요. `locations`, `description`, `vulnerableRange`, `epss` 같은 필드는 응답 크기를 크게 늘리며, CVE 수나 억제된 CVE를 보여 주는 화면에는 필요하지 않습니다.

#### 응답 필드

`vulnerabilityExceptions`에는 실제로 CVE를 억제하는 레코드만 들어 있으므로 항상 `isExcepted`와 일치합니다. 빈 배열은 해당 CVE가 유효하다는 뜻입니다. "이 CVE가 억제되었는가"를 판단하는 필터로는 `isExcepted`를 사용하세요.

| 필드 | 의미 |
|---|---|
| `isExcepted` | Docker가 이 이미지에서 이 CVE를 억제합니다. 필터링에 이 필드를 사용하세요. |
| `sourceType` | `EXTERNAL`(Debian NODSA), `MANUAL_EXCEPTION`(Docker 분석가 예외), `VEX_STATEMENT`(수집된 VEX 문서) 중 하나. |
| `type` | `FALSE_POSITIVE`와 `ACCEPTED_RISK`는 CVE를 억제합니다. `UNDER_INVESTIGATION`과 `AFFECTED`는 억제하지 않습니다. |
| `justification` | OpenVEX 정당화(justification) 값. NODSA 제외 항목에서는 항상 `null`입니다. |
| `additionalDetails` | 억제 근거를 설명하는 자유 형식 텍스트. |
| `isDhiStatement` | 해당 문이 DHI 기본 이미지에서 상속되었는지 여부. |
| `id` | 해당 문의 고정 식별자. |

#### OpenVEX에 매핑하기

파이프라인에서 OpenVEX 문서를 사용한다면(예: Trivy의 `--vex` 플래그) 억제된 각 레코드는 다음과 같이 매핑됩니다.

| OpenVEX 필드 | 소스 |
|---|---|
| `vulnerability.name` | `sourceId` |
| `products[].@id` | 상위 패키지의 `purl` |
| `status` | `not_affected`(`type: FALSE_POSITIVE`에서) |
| `justification` | `justification`. NODSA 제외 항목의 기본값은 `vulnerable_code_cannot_be_controlled_by_adversary` |
| `status_notes` | `additionalDetails` |
| `@id` | `id` |
