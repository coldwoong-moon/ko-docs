<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/events/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose events

| 설명 | 컨테이너에서 실시간 이벤트 수신 |
| - | - |
| **사용법** | `docker compose events [OPTIONS] [SERVICE...]` |

## 설명

프로젝트의 모든 컨테이너에 대한 컨테이너 이벤트를 스트리밍합니다.

`--json` 플래그를 사용하면 다음 형식의 json 객체가 한 줄에 하나씩 출력됩니다.

```json
{
    "time": "2015-11-20T18:01:03.615550",
    "type": "container",
    "action": "create",
    "id": "213cf7...5fc39a",
    "service": "web",
    "attributes": {
      "name": "application_web_1",
      "image": "alpine:edge"
    }
}
```

이를 통해 수신할 수 있는 이벤트는 [여기](../system/events.md#object-types)에서 확인할 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--json` |  | 이벤트를 json 객체 스트림으로 출력 |
| `--since` |  | 타임스탬프 이후에 생성된 모든 이벤트 표시 |
| `--until` |  | 이 타임스탬프까지 이벤트 스트리밍 |
