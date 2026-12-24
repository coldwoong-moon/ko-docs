<!-- 원문: https://docs.docker.com/reference/cli/docker/buildx/debug/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker buildx debug

| 설명 | 디버거 시작 |
| - | - |

**실험적**

**이 명령은 실험적입니다.**

실험적 기능은 테스트와 피드백을 위한 것으로, 기능이나 설계가 릴리스 간에 예고 없이 변경되거나 향후 릴리스에서 완전히 제거될 수 있습니다.

## 설명

디버거를 시작합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--invoke` |  | (실험적(CLI)) 지정한 명령을 실행하면서 모니터 시작 |
| `--on` | `error` | (실험적(CLI)) 모니터를 시작할 시점([always, error]) |

## 하위 명령

| 명령 | 설명 |
| - | - |
| [`docker buildx debug build`](build.md) | 빌드 시작 |
