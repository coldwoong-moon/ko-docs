<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/push/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose push

| 설명 | 서비스 이미지 푸시 |
| - | - |
| **사용법** | `docker compose push [OPTIONS] [SERVICE...]` |

## 설명

서비스의 이미지를 각각의 레지스트리/저장소로 푸시합니다.

다음 사항을 가정합니다.

- 로컬에서 빌드한 이미지를 푸시합니다
- 빌드 키에 접근할 수 있습니다

예제

```yaml
services:
  service1:
    build: .
    image: localhost:5000/yourimage  ## goes to local registry

  service2:
    build: .
    image: your-dockerid/yourimage  ## goes to your repository on Docker Hub
```

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--ignore-missing` |  | 로컬에 없는 이미지의 푸시를 실패 처리하지 않고 건너뛰기 |
| `--include-deps` |  | 의존성으로 선언된 서비스의 이미지도 푸시 |
| `-q, --quiet` |  | 진행 상황 정보를 출력하지 않고 푸시 |
