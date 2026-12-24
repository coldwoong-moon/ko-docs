<!-- 원문: https://docs.docker.com/reference/cli/docker/context/import/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker context import

| 설명 | tar 또는 zip 파일에서 컨텍스트 가져오기 |
| - | - |
| **사용법** | `docker context import CONTEXT FILE\|-` |

## 설명

이전에 `docker context export`로 내보낸 컨텍스트를 가져옵니다. 표준 입력에서 가져오려면 파일 이름으로 하이픈(`-`)을 사용합니다.
