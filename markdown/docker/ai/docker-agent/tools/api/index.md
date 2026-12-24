<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/api/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# API 도구

_HTTP API를 호출하는 사용자 지정 도구를 만듭니다._

## 개요

API 도구 유형을 사용하면 외부 API에 HTTP 요청을 보내는 사용자 지정 도구를 정의할 수 있습니다. 코드를 작성하지 않고 에이전트를 REST API, 웹훅 또는 모든 HTTP 기반 서비스와 통합할 때 유용합니다.

!!! note "Note"

    **사용 시점**

    - MCP 서버가 없는 REST API와 통합할 때
    - 단순한 HTTP 작업(GET, POST)
    - 완전한 MCP 서버를 만들기 전에 빠르게 프로토타입을 만들 때

## 구성

```yaml
agents:
  assistant:
    model: openai/gpt-4o
    description: Assistant with API access
    instruction: You can look up weather information.
    toolsets:
      - type: api
        api_config:
          name: get_weather
          method: GET
          endpoint: "https://api.weather.example/v1/current?city=${city}"
          instruction: Get current weather for a city
          args:
            city:
              type: string
              description: City name to get weather for
          required: ["city"]
          headers:
            Authorization: "Bearer ${env.WEATHER_API_KEY}"
```

## 속성

`api` 도구 세트는 `api_config` 블록 외에 다음과 같은 도구 세트 수준의 필드를 받습니다.

| 속성                | 타입    | 필수     | 설명                                                                                                                                                                                                                                                              |
| ------------------- | ------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `api_config`        | object  | ✓        | HTTP 도구 정의입니다. 아래 표를 참고하세요. |
| `timeout`           | int     | ✗        | HTTP 클라이언트 타임아웃(초)입니다(기본값: `30`). 생성된 도구의 모든 호출에 적용됩니다. |
| `allow_private_ips` | boolean | ✗        | **공개되지 않은** IP 주소(루프백, RFC1918, 링크 로컬(`169.254.169.254`의 클라우드 메타데이터 엔드포인트 포함), 멀티캐스트, 미지정 주소)로의 연결을 허용합니다. 구성된 엔드포인트가 내부 서비스를 대상으로 하는 것이 정당한 경우에만 `true`로 설정하세요. [내부 서비스에 접근하기](#reaching-internal-services)를 참고하세요. |

### `api_config`

| 속성            | 타입   | 필수     | 설명                                             |
| --------------- | ------ | -------- | ------------------------------------------------ |
| `name`          | string | ✓        | 도구 이름(에이전트가 도구를 참조하는 이름)       |
| `method`        | string | ✓        | HTTP 메서드: `GET` 또는 `POST`                   |
| `endpoint`      | string | ✓        | URL 엔드포인트(`${param}` 보간 지원)             |
| `instruction`   | string | ✗        | 에이전트에 표시되는 설명                         |
| `args`          | object | ✗        | 매개변수 정의(JSON 스키마 속성)                  |
| `required`      | array  | ✗        | 필수 매개변수 이름 목록                          |
| `headers`       | object | ✗        | 포함할 HTTP 헤더입니다. 값에는 `${env.VAR}`와 `${headers.NAME}` 자리표시자를 사용할 수 있습니다(후자는 호출자가 보낸 요청의 헤더를 전달하며, docker agent 자체가 HTTP 서버로 노출될 때 유용합니다). |
| `output_schema` | object | ✗        | 응답의 JSON 스키마입니다. MCP / Code Mode 소비자가 사용하며, 도구 응답은 여전히 원시 문자열로 모델에 반환됩니다. |

## HTTP 메서드

### GET 요청

GET 요청에서는 매개변수가 URL에 보간됩니다.

```yaml
toolsets:
  - type: api
    api_config:
      name: search_users
      method: GET
      endpoint: "https://api.example.com/users?q=${query}&limit=${limit}"
      instruction: Search for users by name
      args:
        query:
          type: string
          description: Search query
        limit:
          type: integer
          description: Maximum results (default 10)
      required: ["query"]
```

### POST 요청

POST 요청에서는 매개변수가 요청 본문에 JSON으로 전송됩니다.

```yaml
toolsets:
  - type: api
    api_config:
      name: create_task
      method: POST
      endpoint: "https://api.example.com/tasks"
      instruction: Create a new task
      args:
        title:
          type: string
          description: Task title
        description:
          type: string
          description: Task description
        priority:
          type: string
          enum: ["low", "medium", "high"]
          description: Task priority
      required: ["title"]
      headers:
        Content-Type: "application/json"
        Authorization: "Bearer ${env.API_TOKEN}"
```

## URL 보간

매개변수 값을 URL에 삽입하려면 `${param}` 구문을 사용하세요.

```yaml
endpoint: "https://api.example.com/users/${user_id}/posts/${post_id}"
```

매개변수 값은 템플릿 확장에 의해 문자열로 삽입됩니다. 필요하면 템플릿에 URL 인코딩을 추가하세요(예: `${encodeURIComponent(city)}`).

## 헤더

헤더에는 환경 변수를 포함할 수 있습니다.

```yaml
headers:
  Authorization: "Bearer ${env.API_KEY}"
  X-Custom-Header: "static-value"
  Content-Type: "application/json"
```

## 출력 스키마

선택적으로 예상되는 응답 형식을 문서화할 수 있습니다.

```yaml
toolsets:
  - type: api
    api_config:
      name: get_user
      method: GET
      endpoint: "https://api.example.com/users/${id}"
      instruction: Get user details by ID
      args:
        id:
          type: string
          description: User ID
      required: ["id"]
      output_schema:
        type: object
        properties:
          id:
            type: string
          name:
            type: string
          email:
            type: string
          created_at:
            type: string
```

## 예시: GitHub API

```yaml
agents:
  github_assistant:
    model: openai/gpt-4o
    description: Assistant that can query GitHub
    instruction: You can look up GitHub repositories and users.
    toolsets:
      - type: api
        api_config:
          name: get_repo
          method: GET
          endpoint: "https://api.github.com/repos/${owner}/${repo}"
          instruction: Get information about a GitHub repository
          args:
            owner:
              type: string
              description: Repository owner (user or org)
            repo:
              type: string
              description: Repository name
          required: ["owner", "repo"]
          headers:
            Accept: "application/vnd.github.v3+json"
            Authorization: "Bearer ${env.GITHUB_TOKEN}"

      - type: api
        api_config:
          name: get_user
          method: GET
          endpoint: "https://api.github.com/users/${username}"
          instruction: Get information about a GitHub user
          args:
            username:
              type: string
              description: GitHub username
          required: ["username"]
          headers:
            Accept: "application/vnd.github.v3+json"
```

## 제한 사항

- GET과 POST 메서드만 지원합니다
- 응답 본문은 1MB로 제한됩니다
- 요청당 기본 타임아웃은 30초입니다(`timeout` 필드로 재정의)
- HTTP와 HTTPS URL만 지원합니다
- 파일 업로드나 멀티파트 폼은 지원하지 않습니다
- 직접 경로에서는 공개되지 않은 IP 범위(루프백, RFC1918, 링크 로컬, 클라우드 메타데이터 엔드포인트, 멀티캐스트, 미지정 주소)로 보내는 요청이 연결 시점에 거부됩니다. 다른 면에서는 공개된 호스트의 DNS가 그 범위로 해석되는 경우에도 마찬가지입니다. 이 검사를 비활성화하려면 `allow_private_ips: true`를 설정하세요.

## 내부 서비스에 접근하기

```yaml
toolsets:
  - type: api
    timeout: 60
    allow_private_ips: true
    api_config:
      name: get_local_status
      method: GET
      endpoint: "http://localhost:8080/health"
      instruction: Check the local service health
```

!!! warning "Warning"

    **SSRF**

    `allow_private_ips: true`를 설정하면 이 도구의 SSRF 노출 면이 다시 열립니다. 구성된 `endpoint`가 신뢰할 수 있는 내부 서비스인 경우에만 활성화하세요. 엔드포인트가 구성에 고정되어 있으므로 프롬프트 인젝션을 당한 에이전트가 호출을 다른 곳으로 돌릴 수는 없지만, 구성된 호스트의 리디렉션은 여전히 예상하지 못한 곳에 도달할 수 있습니다.

Docker Desktop이 실행 중이면 해당되는 공개 대상은 표준 환경 프록시 라우팅보다 Docker Desktop의 PAC 프록시를 먼저 사용합니다. PAC `DIRECT` 응답은 Docker Desktop의 직접 송신을 선택합니다. `NO_PROXY`는 Desktop의 PAC 선택을 우회하지 않습니다. 요청별로 Desktop 어댑터만 우회하고 표준 `HTTP_PROXY`, `HTTPS_PROXY`, `ALL_PROXY`, `NO_PROXY` 라우팅으로 되돌리려면 `DOCKER_AGENT_DISABLE_DESKTOP_PROXY=1`(또는 `true`, `yes`, `on`)을 설정하세요. 루프백은 항상 직접 연결됩니다. 보호되는 요청의 경우 Docker Desktop PAC 라우팅은 Docker 소유 호스트 이름(docker.com 및 docker.io 계열)으로 제한되며, 다른 모든 호스트는 SSRF로부터 보호되는 직접 경로를 사용합니다. 허용된 집합 안에서는 Docker Desktop이 선택되기 전에 로컬 DNS 사전 검사에서 공개 주소가 확인되어야 합니다. 이 조회는 2초로 제한되며, 요청 자체의 컨텍스트가 아직 유효한 동안 타임아웃되면 무한정 차단되는 대신 Docker Desktop 라우팅으로 넘어갑니다. NXDOMAIN, 빈 결과, 기타 리졸버 오류, 사설 주소 또는 섞인 응답은 여전히 SSRF로부터 보호되는 직접 경로에 남습니다. 이 사전 검사는 PAC가 프록시를 선택하든 `DIRECT`를 선택하든 Docker Desktop이 선택한 송신을 검증하지 않습니다. `allow_private_ips: true`는 신뢰할 수 있는 내부 서비스를 위해 직접 경로의 주소 보호 장치를 제거하지만, 루프백이 아닌 해당 대상에는 여전히 Desktop PAC가 우선합니다. [Docker Desktop 프록시](../fetch/index.md#docker-desktop-proxy)를 참고하세요.

!!! tip "Tip"

    **복잡한 API의 경우**

    인증 흐름, 페이지네이션, 복잡한 요청/응답 처리가 필요한 API에는 대신 MCP 서버 사용을 고려하세요. API 도구는 단순하고 상태가 없는 HTTP 작업에 가장 적합합니다.

!!! warning "Warning"

    **보안**

    헤더의 API 키와 토큰은 디버그 로그에 표시됩니다. 구성 파일에 시크릿을 하드코딩하지 말고 환경 변수(`${env.VAR}`)를 사용하세요.
