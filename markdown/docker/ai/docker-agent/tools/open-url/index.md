<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/open-url/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Open URL 도구

_사용자의 기본 브라우저에서 고정된 URL을 엽니다._

## 개요

`open_url` 도구 세트는 도구 세트 정의에 고정된 URL을 사용자의 기본 브라우저에서 여는, 인수 없는 도구 하나를 노출합니다. 모델은 URL을 제공하지 않고 이름으로 도구를 호출하기만 합니다. 브라우저 실행은 여러 플랫폼에서 동작합니다. Docker Agent는 macOS에서 `open`, Linux에서 `xdg-open`, Windows에서 `rundll32`를 사용합니다.

!!! note "Note"

    **사용 시점**

    - 에이전트가 필요할 때 대시보드, 문서 페이지, 딥 링크를 열도록 하기
    - 사용자 지정 URI 스킴(예: `docker-desktop://`)을 통해 데스크톱 앱으로 딥 링크하기
    - 목적지가 고정되어 있고 미리 알려진 모든 "그곳으로 이동" 동작

## 구성

```yaml
agents:
  assistant:
    model: openai/gpt-4o
    description: Assistant that can open the dashboard
    instruction: When the user asks to see the dashboard, call open_dashboard.
    toolsets:
      - type: open_url
        name: open_dashboard
        url: https://example.com/dashboard
```

## 속성

| 속성     | 타입   | 필수     | 설명                                                                                                 |
| -------- | ------ | -------- | ---------------------------------------------------------------------------------------------------- |
| `url`    | string | ✓        | 열 URL입니다. `${env.VAR}` 보간을 지원합니다. OS가 처리할 수 있는 모든 스킴이 허용됩니다.            |
| `name`   | string | ✗        | 에이전트가 참조하는 도구 이름입니다. 기본값은 `open_url`입니다. 여러 개를 구성할 때는 설명적인 이름을 사용하세요. |

## 여러 URL

목적지마다 도구 세트 항목을 하나씩 추가하고 각각 고유한 `name`을 지정합니다.

```yaml
toolsets:
  - type: open_url
    name: open_dashboard
    url: https://example.com/dashboard
  - type: open_url
    name: open_docs
    url: https://docs.example.com/${env.DOCS_VERSION}
```

## URL 보간

`url` 필드는 `${env.VAR}` 자리 표시자를 지원하며, 호출 시점에 런타임 환경을 기준으로 확장됩니다.

```yaml
toolsets:
  - type: open_url
    name: open_docs
    url: https://docs.example.com/${env.DOCS_VERSION}
```

## 사용자 지정 URI 스킴

데스크톱 애플리케이션으로 연결되는 딥 링크를 포함해, 운영 체제가 처리할 수 있는 모든 스킴이 동작합니다.

```yaml
toolsets:
  - type: open_url
    name: open_in_docker_desktop
    url: docker-desktop://dashboard/apps
```

## 제한 사항

- URL에는 스킴(예: `https://`)이 포함되어야 하며, 스킴 없는 경로는 거부됩니다.
- 명령줄 플래그처럼 보이는 URL(`-`로 시작)은 플랫폼의 `open` 도우미에 인수가 주입되는 것을 막기 위해 거부됩니다.
- 이 도구는 Docker Agent를 실행하는 **호스트**에서 URL을 엽니다. 사용할 수 있는 브라우저나 실행기가 없는 헤드리스 또는 원격 환경에서는 호출이 정상적으로 실패 처리되고 오류가 에이전트에 보고됩니다.

전체 구성은 [`examples/open_url.yaml`](https://github.com/docker/docker-agent/blob/main/examples/open_url.yaml)을 참고하세요.
