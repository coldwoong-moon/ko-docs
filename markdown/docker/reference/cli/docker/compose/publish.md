<!-- 원문: https://docs.docker.com/reference/cli/docker/compose/publish/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# docker compose publish

| 설명 | compose 애플리케이션 게시 |
| - | - |
| **사용법** | `docker compose publish [OPTIONS] REPOSITORY[:TAG]` |

## 설명

compose 애플리케이션을 게시합니다.

## 옵션

| 옵션 | 기본값 | 설명 |
| - | - | - |
| `--app` |  | 게시된 compose 애플리케이션(참조된 이미지 포함) |
| `--oci-version` |  | OCI 이미지/아티팩트 사양 버전(기본적으로 자동 결정) |
| `--resolve-image-digests` |  | 이미지 태그를 다이제스트로 고정 |
| `--with-env` |  | 게시된 OCI 아티팩트에 환경 변수 포함 |
| `-y, --yes` |  | 모든 확인 메시지에 "yes"로 응답한 것으로 간주 |
