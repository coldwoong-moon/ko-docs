<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/openapi/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenAPI 도구

_OpenAPI 사양에서 도구를 자동으로 생성합니다._

## 개요

OpenAPI 도구는 URL에서 OpenAPI 3.x 사양을 가져와 API 작업마다 도구를 하나씩 만듭니다. 각 엔드포인트의 매개변수, 요청 본문, 설명은 에이전트가 직접 호출할 수 있는 도구로 변환됩니다.

## 구성

```yaml
toolsets:
  - type: openapi
    url: "https://petstore3.swagger.io/api/v3/openapi.json"
```

### 사용자 지정 헤더 사용

생성된 도구가 보내는 모든 HTTP 요청에 사용자 지정 헤더를 전달합니다(예: 인증 용도).

```yaml
toolsets:
  - type: openapi
    url: "https://api.example.com/openapi.json"
    headers:
      Authorization: "Bearer ${env.API_TOKEN}"
      X-Custom-Header: "my-value"
```

### 사용자 지정 타임아웃

기본값인 30초 HTTP 타임아웃을 재정의합니다(사양 가져오기와 생성된 도구 호출에 모두 적용됨).

```yaml
toolsets:
  - type: openapi
    url: "https://api.example.com/openapi.json"
    timeout: 60
```

### 내부 서비스에 접근하기

기본적으로 OpenAPI 도구의 **직접 경로**는 공개되지 않은 IP 주소로의 연결을 거부하며, 내부 주소로 해석되는 공개 호스트 이름도 여기에 포함됩니다. Docker Agent는 PAC를 평가하지 않으므로, 연결 시점의 보호 장치는 Docker Desktop을 사용할 수 없거나 우회할 때 적용됩니다. Docker Desktop이 선택한 송신은 프록시를 거치든 PAC `DIRECT`를 사용하든 로컬 연결 시점 강제의 범위를 벗어납니다. 사양이나 그 `servers` 항목이 localhost 또는 내부 네트워크를 대상으로 하는 것이 정당하다면 `allow_private_ips`로 허용하세요.

```yaml
toolsets:
  - type: openapi
    url: "http://localhost:8080/openapi.json"
    allow_private_ips: true
```

Docker Desktop이 실행 중이면 해당되는 공개 대상은 표준 환경 프록시 라우팅보다 Docker Desktop의 PAC 프록시를 먼저 사용합니다. PAC `DIRECT` 응답은 Docker Desktop의 직접 송신을 선택합니다. `NO_PROXY`는 Desktop의 PAC 선택을 우회하지 않습니다. 요청별로 Desktop 어댑터만 우회하고 표준 `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`, `NO_PROXY` 라우팅으로 되돌리려면 `DOCKER_AGENT_DISABLE_DESKTOP_PROXY=1`(또는 `true`, `yes`, `on`)을 설정하세요. 루프백은 항상 직접 연결됩니다. 보호되는 요청의 경우 Docker Desktop PAC 라우팅은 Docker 소유 호스트 이름(docker.com 및 docker.io 계열)으로 제한되며, 다른 모든 호스트는 SSRF로부터 보호되는 직접 경로를 사용합니다. 허용된 집합 안에서는 Docker Desktop이 선택되기 전에 로컬 DNS 사전 검사에서 공개 주소가 확인되어야 합니다. 이 조회는 2초로 제한되며, 요청 자체의 컨텍스트가 아직 유효한 동안 타임아웃되면 무한정 차단되는 대신 Docker Desktop 라우팅으로 넘어갑니다. NXDOMAIN, 빈 결과, 기타 리졸버 오류, 사설 주소 또는 섞인 응답은 여전히 SSRF로부터 보호되는 직접 경로에 남습니다. 이 사전 검사는 PAC가 프록시를 선택하든 `DIRECT`를 선택하든 Docker Desktop이 선택한 송신을 검증하지 않습니다. `allow_private_ips: true`는 신뢰할 수 있는 내부 서비스를 위해 직접 경로의 보호 장치를 제거하지만, 루프백이 아닌 해당 대상에는 여전히 Desktop PAC가 우선합니다. [Docker Desktop 프록시](../fetch/index.md#docker-desktop-proxy)를 참고하세요.

## 속성

| 속성                | 타입              | 필수     | 설명                                                                                                                                                                                                                                                              |
| ------------------- | ----------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `url`               | string            | ✓        | OpenAPI 사양의 URL입니다(JSON 또는 YAML 형식). `${env.VAR}` 보간을 지원합니다. |
| `headers`           | map[string]string | ✗        | 사양 가져오기와 생성된 모든 도구 호출을 포함한 모든 요청에 함께 전송되는 사용자 지정 HTTP 헤더입니다. 값에는 `${env.VAR}`와 `${headers.NAME}` 자리표시자를 사용할 수 있습니다(후자는 docker agent가 서버로 노출될 때 호출자가 보낸 요청의 헤더를 전달합니다). |
| `timeout`           | int               | ✗        | HTTP 클라이언트 타임아웃(초)입니다(기본값: `30`). 사양 가져오기와 생성된 도구의 요청에 모두 적용됩니다. |
| `max_output_bytes` | integer | ✗ | 반환되는 응답 텍스트의 최대 바이트 수입니다. 생략하면 30,000입니다. `0`은 1 MiB HTTP 읽기 제한을 유지하면서 이 잘라내기를 비활성화합니다. |
| `allow_private_ips` | boolean           | ✗        | **공개되지 않은** IP 주소(루프백, RFC1918, 링크 로컬(`169.254.169.254`의 클라우드 메타데이터 엔드포인트 포함), 멀티캐스트, 미지정 주소)로의 연결을 허용합니다. 사양이나 그 서버가 내부 서비스를 대상으로 하는 것이 정당한 경우에만 `true`로 설정하세요. 기본적으로 이러한 주소는 DNS 해석 이후 연결 시점에 거부되므로 DNS 리바인딩으로 검사를 우회할 수 없습니다. |

## 동작 방식

1. 시작할 때 구성된 `url`에서 사양을 가져옵니다.
2. 각 작업(GET, POST, PUT 등)은 `operationId`를 이름으로 하는 별도의 도구가 됩니다(`operationId`가 설정되지 않은 경우에는 `method_path`).
3. 경로 매개변수와 쿼리 매개변수는 도구 매개변수로 노출됩니다. 요청 본문의 속성에는 `body_` 접두사가 붙습니다.
4. 읽기 전용 작업(GET, HEAD, OPTIONS)에는 그에 맞는 어노테이션이 붙습니다.
5. 응답은 텍스트로 반환되며, 오류에는 HTTP 상태 코드가 포함됩니다.

## 반환되는 텍스트 크기

생성된 도구는 기본적으로 최대 30,000바이트의 응답 텍스트를 반환합니다. `max_output_bytes`를 더 큰 양수 한도로 설정하거나, `0`으로 설정하여 이 텍스트 잘라내기를 비활성화하세요.

```yaml
toolsets:
  - type: openapi
    url: https://raw.githubusercontent.com/PokeAPI/pokeapi/master/openapi.yml
    tools: [pokemon_retrieve]
    max_output_bytes: 0
```

이와 별개인 **1 MiB HTTP 응답 읽기 제한**은 계속 적용됩니다. 더 큰 출력에도 에이전트 수준의 `max_tool_result_tokens`, 컨텍스트 한도, 공급자 한도가 적용됩니다. 텍스트를 더 많이 가져오면 지연 시간과 토큰 비용이 늘어날 수 있으므로, 응답 대부분이 관련 없는 내용이라면 필드를 필터링하는 어댑터가 더 나을 수 있습니다.

## 제한 사항

- OpenAPI 사양은 **10 MB 이하**여야 합니다.
- 개별 API 응답은 **1 MB**에서 잘립니다.

## 예

작동하는 에이전트 구성은 전체 [Pet Store 예시](https://github.com/docker/docker-agent/blob/main/examples/openapi-petstore.yaml)를 참고하세요.
