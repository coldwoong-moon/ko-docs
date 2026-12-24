<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/use/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx use

| 설명 | 현재 빌더 인스턴스 설정 |
| - | - |
| **사용법** | `docker buildx use [OPTIONS] NAME` |

## 설명

현재 빌더 인스턴스를 전환합니다. 이 명령 이후에 호출한 빌드 명령은 지정한 빌더에서 실행됩니다. 또는 컨텍스트 이름을 사용하여 해당 컨텍스트의 기본 빌더로 전환할 수 있습니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--default` |  | 현재 컨텍스트의 기본 빌더로 설정 |
| `--global` |  | 컨텍스트가 변경되어도 빌더 유지 |

## 예제

### 구성된 빌더 인스턴스 재정의(--builder) {#builder}

[`buildx --builder`](index.md#builder)와 같습니다.
