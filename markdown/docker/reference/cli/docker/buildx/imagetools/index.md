<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/imagetools/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx imagetools

| 설명 | 레지스트리의 이미지 작업용 명령 |
| - | - |
| **사용법** | `docker buildx imagetools` |

## 설명

`imagetools` 명령에는 컨테이너 레지스트리의 매니페스트 목록을 다루는 하위 명령이 포함되어 있습니다. 이 명령들은 매니페스트를 검사하여 다중 플랫폼 구성과 증명을 확인할 때 유용합니다.

## 예제

### 구성된 빌더 인스턴스 재정의(--builder) {#builder}

[`buildx --builder`](../index.md#builder)와 같습니다.

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker buildx imagetools create`](create.md) | 소스 이미지를 기반으로 새 이미지 생성 |
| [`docker buildx imagetools inspect`](inspect.md) | 레지스트리에 있는 이미지의 상세 정보 표시 |
